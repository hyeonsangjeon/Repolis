// The room owns these two meshes for its entire lifetime, including during a
// late delivery. No additional render loop, material per repo or image maps.
export function createParlor(T,room,mesh,compact,packPaint) {
  const ctrl=new AbortController(),parts=new Map();
  let status='loading',bytes=0;
  for(const name of ['WinterGarden','HouseEnamel']){
    const part=mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({vertexColors:true}));
    part.name='Atelier'+name;
    part.visible=false;
    part.layers.mask=room.avatar.layers.mask;
    room.group.add(part);
    parts.set(name,part);
  }
  const file=compact?'parlor-small.glb':'parlor.glb';
  async function read(){
    const timer=setTimeout(()=>ctrl.abort(),6500);
    let gltf;
    try{
      const [loader,decoder,buffer]=await Promise.all([
        import('three/addons/loaders/GLTFLoader.js'),import('three/addons/libs/meshopt_decoder.module.js'),
        fetch(new URL('./town/'+file+'?v=1',import.meta.url),{signal:ctrl.signal,credentials:'omit',redirect:'error'}).then(r=>{
          if(!r.ok)throw Error('Parlor unavailable');
          return r.arrayBuffer();
        })
      ]);
      ctrl.signal.throwIfAborted();
      gltf=await new loader.GLTFLoader().setMeshoptDecoder(decoder.MeshoptDecoder).parseAsync(buffer,'');
      ctrl.signal.throwIfAborted();
      for(const [name] of parts){
        const g=gltf.scene.getObjectByName(name)?.geometry;
        if(!g?.index||!g.attributes.color||!g.attributes.normal||g.attributes.position.count!==g.attributes.color.count)
          throw Error('Invalid parlor paint');
        packPaint(T,g);
      }
      for(const [name,part] of parts){
        const g=gltf.scene.getObjectByName(name).geometry;
        part.geometry.copy(g);part.visible=true;
      }
      status='ready';bytes=buffer.byteLength;
    }catch{
      ctrl.abort();
      status='fallback';
    }finally{
      clearTimeout(timer);
      gltf?.scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});
    }
  }
  function releaseGpu(){for(const p of parts.values()){p.geometry.dispose();p.material.dispose();}}
  const ready=read();
  return {ready,releaseGpu,dispose(){ctrl.abort();releaseGpu();},
    bind(accent){parts.get('HouseEnamel').material.color.set(accent);},
    snapshot(){return {status,bytes,file};}};
}
