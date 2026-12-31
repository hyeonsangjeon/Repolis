import * as T from 'three';
import {assembly} from './plaza.js?v=5';
import {bloomLevels} from './gazette-garden.js?v=1';

// Tiny enamel window boxes fastened to existing fences. The brass rim,
// star-petalled flowers and oil light are one vertex-painted piece per stage.
function planter(stage,compact){
  const a=assembly(),jade=0x036461,gold=0xffbd4c;
  const block=(x,y,z,w,h,d,c)=>a.add(new T.BoxGeometry(w,h,d),c,x,y,z);
  const leaf=(x,y,z,w,h,angle,c)=>a.add(new T.IcosahedronGeometry(1,0).scale(w,h,.065).rotateZ(angle),c,x,y,z);
  const gem=(x,y,z,r,c)=>a.add(new T.OctahedronGeometry(r),c,x,y,z);
  block(0,0,0,1.26,.29,.39,jade);block(0,.13,0,1.35,.05,.44,gold);
  block(0,-.13,0,1.26,.04,.405,0xa36135);
  for(const x of [-.49,.49])block(x,0,0,.048,.28,.405,gold);
  for(const x of [-.27,0,.27])gem(x,0,.2,x?.042:.083,0xffe7a8);
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const x=side*(.09+i*.165);
    leaf(x,.245,.095,.117,.245,side*(.28+i*.49),i%2?0x429343:0x91bf44);
    if(!compact)leaf(x,.19,-.065,.145,.27,-side*.79,0x126448);
  }
  for(const side of [-1,0,1]){
    const x=side*.405,y=side?.37:.46;
    if(stage===1){
      leaf(x,y,.15,.117,.15,-side*.49,side?0xe95063:0xffad33);
      continue;
    }
    for(let i=0;i<5;i++){
      const u=i*2*Math.PI/5;
      leaf(x+.119*Math.sin(u),y+.119*Math.cos(u),.151,.085,.123,-u,side?0xfd5572:0xfff8db);
    }
    gem(x,y,.224,.099,side?0xffdf74:0xff9230);
  }
  if(stage===3){
    block(0,.663,-.102,.056,.94,.058,jade);
    gem(0,.947,0,.252,0xffbf37);
    gem(0,.955,.082,.193,0xfff4bd);
    a.add(new T.ConeGeometry(.256,.201,6),jade,0,1.175,0);
    gem(0,1.31,0,.079,gold);
  }
  return a.finish();
}

// A small enamel flower pressed into the paving for each stage. These
// marks are flat and flush with the path, including on a compact device.
function mosaic(){
  const a=assembly();
  const plate=(r,depth,ink)=>a.add(new T.CircleGeometry(r,12).rotateX(-Math.PI/2),ink,0,depth);
  plate(.267,0,0x246564);
  plate(.227,.003,0xe69a35);
  for(let i=0;i<5;i++){
    const u=i*Math.PI*.4;
    a.add(new T.CircleGeometry(1,6).scale(.05,.088,1).rotateX(-Math.PI/2).rotateY(u),
      0xfff3bc,.125*Math.sin(u),.006,.125*Math.cos(u));
  }
  plate(.071,.009,0xb44325);
  return a.finish();
}

export function flowerTrail(scene,catalog,shop,compact){
  const landmarks=new Map(catalog.filter(r=>r._group&&!r._ruin&&!r.archived&&!r.private).map(r=>[r.repo,r]));
  const group=new T.Group();group.name='Nari · newspaper garden';
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  const beds=[1,2,3].map(stage=>{
    const mesh=new T.InstancedMesh(planter(stage,compact),mat,8*2+2);
    mesh.count=0;mesh.name='Canal flowers '+stage;
    group.add(mesh);return mesh;
  });
  const marks=new T.InstancedMesh(mosaic(),mat,8*3);
  marks.name='Garden path · inlaid starflowers';marks.count=0;
  group.add(marks);
  // Keep the original glass pigment for day/night switches. No real-time
  // lights, emissive atlas, shader variants or per-lantern draw calls.
  const {position,color}=beds[2].geometry.attributes,glass=[];
  for(let i=0;i<position.count;i++){
    if(position.getY(i)>.72&&color.getX(i)>.96)glass.push([i,color.getX(i),color.getY(i),color.getZ(i)]);
  }
  const batches=[...beds,marks],stamp=new T.Object3D();
  let levels=new Map(),print='',dirty=true;
  scene.add(group);
  function pot(stage,x,z,yaw,offset,y,front,scale,turn=0){
    const batch=beds[stage-1],s=Math.sin(yaw),c=Math.cos(yaw);
    stamp.position.set(x+c*offset+s*front,y,z+c*front-s*offset);
    stamp.rotation.y=yaw+turn;stamp.scale.setScalar(scale);stamp.updateMatrix();
    batch.setMatrixAt(batch.count++,stamp.matrix);
  }
  function update(state){
    const next=bloomLevels(state,landmarks);
    const key=JSON.stringify([...next]);
    if(key===print)return;
    print=key;levels=next;
    dirty=true;
  }
  const eye=new T.Vector3();
  let check=-1,night,visibleMask=-1;
  function frame(now,camera,hidden,dark){
    group.visible=!hidden&&levels.size>0;
    if(!group.visible)return;
    if(night!==dark){
      night=dark;
      mat.emissive.setHex(dark?0x26130a:0);
      const gain=dark?5:1;
      for(const [i,r,g,b] of glass)color.setXYZ(i,r*gain,g*gain,b*gain);
      color.needsUpdate=true;
    }
    if(!dirty&&now<check&&eye.distanceToSquared(camera.position)<16)return;
    // Stable idle views never re-upload the matrices or recompute bounds.
    check=now+.45;eye.copy(camera.position);
    const range=compact?74:123;
    let mask=eye.distanceToSquared(shop.position)<range*range?1:0,bit=2;
    for(const name of levels.keys()){
      const g=landmarks.get(name)._group;
      if(g.visible&&eye.distanceToSquared(g.position)<=range*range)mask|=bit;
      bit*=2;
    }
    if(mask===visibleMask&&!dirty)return;
    visibleMask=mask;dirty=false;bit=1;
    for(const b of batches)b.count=0;
    let richest=0;
    for(const [name,stage] of levels){
      const h=landmarks.get(name),g=h._group;
      richest=Math.max(richest,stage);
      bit*=2;
      if(!(mask&bit))continue;
      const r=h._yard+.157,spec=h._lodSpec;
      if(spec){
        // Stay on the flagstones between the steps and the two gateposts.
        const porch=spec.d*.5+(['manor','mansion'].includes(spec.kind)?2:spec.kind==='house'?1.55:.33);
        const forward=h._yard-.47;
        for(let i=0;i<stage&&forward-i*.74>porch+.26;i++){
          const d=forward-i*.74;
          stamp.position.set(g.position.x+Math.sin(g.rotation.y)*d,g.position.y+.065,
            g.position.z+Math.cos(g.rotation.y)*d);
          stamp.rotation.y=g.rotation.y;stamp.scale.setScalar(1-i*.09);stamp.updateMatrix();
          marks.setMatrixAt(marks.count++,stamp.matrix);
        }
      }
      for(const side of [-1,1]){
        // The existing release hamper and first-star pots sit outside the
        // pickets. Move their planter to the top rail instead of clipping it.
        const garden=h._gardenNews;
        const raised=side===(h._lodSpec?.gardenSide||1)?garden?.release:garden?.star;
        const t=side*(raised?2.61:2.235)/r;
        const rail=raised?r-.18:r+.193;
        pot(stage,g.position.x,g.position.z,g.rotation.y,rail*Math.sin(t),raised?1.04:.774,
          rail*Math.cos(t),.93,t);
      }
    }
    // Growth reaches the workshop windows across the street from the water.
    if(richest&&(mask&1)){
      for(const side of [-1,1])pot(richest,shop.position.x,shop.position.z,shop.rotation.y,side*2.3,1.12,3.38,1.12);
    }
    for(const b of batches){
      b.visible=!!b.count;
      if(b.count){b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere();}
    }
  }
  function releaseGpu(){for(const b of batches){b.dispose();b.geometry.dispose();}mat.dispose();}
  return {frame,update,releaseGpu,level:repo=>levels.get(repo)||0,
    debug:()=>({levels:[...levels],count:beds.map(b=>b.count),marks:marks.count,visible:group.visible})};
}
