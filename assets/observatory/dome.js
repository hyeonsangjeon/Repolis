// A page owns at most one dome. All three parts borrow the town's existing
// ceramic paint, including its ledge snow and night-glass uniforms.
export async function bringDome({parent,paint,T,pack,signal,glaze}){
  const [{GLTFLoader},{MeshoptDecoder},bytes]=await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
    fetch(new URL('./dome.glb?v=1',import.meta.url),{signal,credentials:'omit'}).then(r=>{
      if(!r.ok)throw Error('Dome unavailable');
      return r.arrayBuffer();
    })
  ]);
  signal.throwIfAborted();
  const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes,'');
  const geometries=new Set(),materials=new Set();
  scene.traverse(m=>{
    if(!m.isMesh)return;
    geometries.add(m.geometry);materials.add(m.material);
  });
  const dispose=()=>{
    scene.removeFromParent();
    for(const g of geometries)g.dispose();
  };
  try{
    signal.throwIfAborted();
    const [east,west,desk]=['East','West','Library'].map(n=>scene.getObjectByName(n));
    for(const part of [east,west,desk]){
      if(!part?.geometry?.attributes?.color)throw Error('Missing observatory detail');
      pack(T,part.geometry);
      glaze(T,part.geometry,'O_Dial');
      part.material=paint;
      part.receiveShadow=true;
    }
    parent.add(scene);
    let angle=0;
    return {dispose,update(dt,distance,reduce){
      // The two leaves swing out on pivots above the brass rail.
      const target=reduce?.18:Math.min(.29,Math.max(0,(28-distance)*.024));
      angle+=(target-angle)*(reduce?1:1-Math.exp(-2.35*dt));
      east.rotation.z=-angle;
      west.rotation.z=angle;
    }};
  }catch(error){
    dispose();throw error;
  }finally{
    for(const m of materials)m.dispose();
  }
}
