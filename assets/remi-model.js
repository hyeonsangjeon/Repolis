// The repair shop streams independently on approach. Its animation mixer
// and meshes belong to the shop, never to the shared town library.
import {packPaint} from './town-art.js?v=2';
import * as T from 'three';

const faces=['Eyes','Blink','Curious','Focused','Glad'];
const expressions={quiet:'Eyes',curious:'Curious',focused:'Focused',glad:'Glad'};
const house=['Workshop','Honey','Snow','ClockMinute','ClockHour','Bicycle'];
const actor=['Head','Coat','ArmL','ArmR','BootL','BootR','Wrench'];

function release(scene){
  const resources=new Set();
  scene.traverse(o=>{if(o.isMesh){resources.add(o.geometry);resources.add(o.material);}});
  for(const resource of resources)resource.dispose();
}

export async function loadAtelier(compact,signal){
  const file=compact?'canal-small.glb':'canal.glb';
  const url=new URL('./remi/'+file+'?v=1',import.meta.url);
  const [{GLTFLoader},{MeshoptDecoder},{mergeGeometries},bytes]=await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
    import('three/addons/utils/BufferGeometryUtils.js'),
    fetch(url,{signal,credentials:'omit'}).then(r=>{
      if(!r.ok)throw Error('Workshop export unavailable');
      return r.arrayBuffer();
    })
  ]);
  signal.throwIfAborted();
  const {scene,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes,'');
  try{
    signal.throwIfAborted();
    const meshes={},materials=new Set();
    for(const name of [...house,...actor,...faces]){
      const mesh=scene.getObjectByName(name);
      if(!mesh?.geometry?.attributes.color)throw Error('Invalid workshop mesh '+name);
      meshes[name]=mesh;
      materials.add(mesh.material);
      packPaint(T,mesh.geometry);
    }
    const tracks=animations.flatMap(a=>a.tracks);
    if(!tracks.some(t=>t.name==='Wrench.position'))throw Error('Missing repair animation');
    // All five faces share a pivot. One draw range handles every expression
    // and blink, so showing a new mood never creates another GPU resource.
    const slices={};
    let end=0;
    const geometry=mergeGeometries(faces.map(id=>{
      const geo=meshes[id].geometry;
      slices[id]=[end,geo.index.count];end+=geo.index.count;
      return geo;
    }));
    for(const id of faces){
      meshes[id].geometry.dispose();
      if(id!=='Eyes'){
        meshes[id].removeFromParent();
        delete meshes[id];
      }
    }
    meshes.Eyes.geometry=geometry;
    for(const material of materials)material.dispose();
    return {meshes,slices,clip:new T.AnimationClip('Axle repair',-1,tracks),release:()=>release(scene)};
  }catch(e){
    release(scene);throw e;
  }
}

export function attachAtelier(model,{root,remi,lit,skin,glowing,detail,winter,reduced}){
  const {meshes:m,slices,clip}=model;
  const rig=new T.Group();
  rig.name='Rémi · work clothes';
  remi.add(rig);
  for(const id of house){
    const mesh=m[id];
    mesh.material=id==='Honey'?glowing:lit;
    mesh.receiveShadow=true;
    root.add(mesh);
  }
  m.Snow.visible=winter;
  m.Workshop.castShadow=true;
  for(const id of actor){
    const mesh=m[id];
    mesh.material=id==='Head'?skin:lit;
    mesh.receiveShadow=true;
    rig.add(mesh);
  }
  m.Eyes.material=detail;
  const mixer=new T.AnimationMixer(rig);
  mixer.clipAction(clip).play();
  // When walking, the spanner rides in the glove at its authored bind
  // transform. During repair Blender keys both the glove and the axle end.
  const grip=m.Wrench.position.clone().sub(m.ArmR.position);
  const handle=m.Wrench.quaternion.clone();
  let elapsed=0,working=false,walk=0,wave=0,look=0,minute=-1;
  function clock(ms){
    const now=Math.floor(ms/60000);
    if(now===minute)return;
    minute=now;
    m.ClockMinute.rotation.z=-Math.PI*2*(minute%60)/60;
    m.ClockHour.rotation.z=-Math.PI*2*((minute+540)%720)/720;
  }
  clock(Date.now());
  function animate(t,dt,pose,mood){
    const phase=reduced?0:t,a=reduced||!dt?1:1-Math.exp(-10*dt);
    const face=!reduced&&Math.abs(phase%3.87-3.67)<.064?'Blink':
      (pose==='repair'?'Focused':expressions[mood]||'Eyes');
    const slice=slices[face];
    m.Eyes.geometry.setDrawRange(slice[0],slice[1]);
    if(pose==='repair'){
      elapsed=working?elapsed+dt:dt?0:1.66;
      working=true;walk=wave=look=0;
      rig.position.y=0;rig.rotation.z=0;
      m.BootL.rotation.x=m.BootR.rotation.x=0;
      mixer.setTime(reduced?1.66:Math.min(elapsed,clip.duration-.001));
      return;
    }
    if(working){mixer.setTime(0);working=false;}
    walk+=((pose==='walk'?1:0)-walk)*a;
    wave+=((pose==='wave'?1:0)-wave)*a;
    look+=((pose==='inspect'?1:0)-look)*a;
    const stride=walk*Math.sin(phase*8);
    rig.position.y=.052*Math.abs(stride)+.013*Math.sin(phase*2.53);
    rig.rotation.z=-.024*stride;
    m.Head.position.set(0,1.982-.068*look,.045*look);
    m.Head.rotation.set(.34*look-.063*wave,.145*Math.sin(phase*1.4),.053*Math.sin(phase*1.8)+.16*look);
    m.ArmL.rotation.set(-.12-.53*stride-1.09*look+.23*wave,0,-.134-wave*(1.966+.29*Math.sin(phase*6)));
    m.ArmR.rotation.set(-.18+.51*stride-.44*look,0,.18);
    m.Wrench.quaternion.copy(m.ArmR.quaternion).multiply(handle);
    m.Wrench.position.copy(grip).applyQuaternion(m.ArmR.quaternion).add(m.ArmR.position);
    m.BootL.rotation.x=.59*stride;m.BootR.rotation.x=-.59*stride;
  }
  animate(0,0,'idle','quiet');
  return {animate,bike:m.Bicycle,clock,rig,
    restartRepair(){mixer.setTime(0);working=false;elapsed=0;},
    dispose(){mixer.stopAllAction();mixer.uncacheRoot(rig);}};
}
