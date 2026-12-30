import * as THREE from 'three';
import { alleyPropGeometry } from './alley-props.js?v=3';
import { createScarfCat } from './scarf-cat.js?v=4';
import { assembly } from './plaza.js?v=5';

import { createGestures } from './traveler-gestures.js?v=3';

// Four outdoor dogs and Cheese share one pool. Stamp by distance, so pausing to
// sniff never leaves a stack of prints or a trail across a teleport.
function pawTracks(group,dogs,compact,ginger){
  const batch=assembly(),cap=compact?24:44;
  function pad(x,z,w,h){
    batch.add(new THREE.CircleGeometry(1,7).rotateX(-Math.PI/2).scale(w,1,h),0xffffff,x,0,z);
  }
  pad(0,-.046,.096,.067);
  for(const side of [-1,1]){
    pad(.043*side,.085,.035,.049);
    pad(.109*side,.025,.029,.039);
  }
  const mesh=new THREE.InstancedMesh(batch.finish(),new THREE.MeshBasicMaterial({
    color:0x4a6283,transparent:true,depthWrite:false,opacity:.47,polygonOffset:true,polygonOffsetUnits:-1
  }),cap);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.name='SnowPaws'; mesh.visible=false;mesh.frustumCulled=false;mesh.count=0;
  group.add(mesh);
  const pose=new THREE.Object3D(),dogsOnFoot=dogs.filter(d=>d.userData.wld);
  dogsOnFoot.push(ginger);
  const anchors=dogsOnFoot.map(()=>({x:NaN,z:NaN,side:1}));
  const tracks=Array.from({length:cap},()=>({x:0,z:0,angle:0,age:8}));
  let cursor=0,catCount=0;
  function update(dt,snow,focus){
    catCount=0;
    if(!snow){
      if(mesh.visible){
        for(const slot of tracks)slot.age=8;
        for(const mark of anchors)mark.x=NaN;
        mesh.count=0; mesh.visible=false;
      }
      return;
    }
    for(let i=0;i<dogsOnFoot.length;i++){
      const dog=dogsOnFoot[i],{x,z}=dog.position,p=anchors[i];
      const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;
      const cat=dog===ginger;
      if(d2<(cat?.095:.46))continue;
      p.x=x; p.z=z;
      if(!(d2<4)||(x-focus.x)**2+(z-focus.z)**2>900)continue;
      const slot=tracks[cursor++%cap],d=Math.sqrt(d2);
      const back=cat?.22:.39,side=p.side*(cat?.11:.18);
      slot.cat=cat;
      slot.x=x-(dx*back+dz*side)/d;
      slot.z=z-(dz*back-dx*side)/d;
      slot.angle=Math.atan2(dx,dz);
      slot.age=0; p.side=-p.side;
    }
    mesh.count=0;
    for(const slot of tracks){
      if(slot.age>=5)continue;
      if(slot.cat)catCount++;
      slot.age+=dt;
      pose.position.set(slot.x,.028,slot.z);pose.rotation.y=slot.angle;
      pose.scale.setScalar((slot.cat?.76:1)*(1-THREE.MathUtils.smoothstep(slot.age,3,5)));
      pose.updateMatrix();mesh.setMatrixAt(mesh.count++,pose.matrix);
    }
    mesh.visible=mesh.count>0;
    if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
  }
  return {mesh,update,get catCount(){return catCount;},release(){mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();}};
}

// Small lawns between the six avenues, inside the first ring of repo lots.
// [kind, x, z, facing, radius, side offset for a pair of collision circles]
const corners = [
  ['bakery', .42, -16.45, -.13, 1.37, .91],
  ['cafe', 1.88, -12.92, -.53, 1.06, .81],
  ['bicycle', -2.38, -14.61, .67, .76, .78],
  ['ivy', -2.08, -16.46, .31, .78],
  ['bicycle', -11.38, 5.28, 2.02, .76, .78],
  ['laundry', -12.38, -5.18, .34, 1.14, 1],
  ['ivy', -14.2, -6.98, 1.15, .78],
  ['postbox', 10.32, 5.53, -2.35, .77],
  ['postbox', 12.76, -3.88, -.55, .77],
];

export function createStreetLife({scene,player,traveler,material,toon,compact,reduced,colliders,dogs=[]}){
  const group=new THREE.Group();
  group.name='PlazaCorners';
  const shapes=new Map(),obstacles=[],props=[];
  let laundry;
  function reserve(x,z,r){
    const circle={x,z,r,cameraBlocking:false,cameraOwner:'town-decor',cameraType:'decor'};
    obstacles.push(circle);
    colliders.push(circle);
    return circle;
  }
  for(const [kind,x,z,yaw,r,span] of corners){
    if(!shapes.has(kind)) shapes.set(kind,alleyPropGeometry(kind,compact,!reduced));
    const prop=new THREE.Mesh(shapes.get(kind),material);
    prop.name='Alley_'+kind;
    prop.position.set(x,0,z);
    prop.rotation.y=yaw;
    prop.receiveShadow=true;
    prop.castShadow=kind!=='laundry';
    prop.updateMatrix();
    prop.matrixAutoUpdate=false;
    props.push(prop);
    group.add(prop);
    if(kind==='laundry') laundry=prop;
    if(span){
      const dx=span*Math.cos(yaw),dz=-span*Math.sin(yaw);
      reserve(x+dx,z+dz,r); reserve(x-dx,z-dz,r);
    }else reserve(x,z,r);
  }
  const cat=createScarfCat(compact,toon),ginger=cat.group;
  ginger.position.set(3.8,0,-3.48);
  const facing=-2.68;
  ginger.rotation.y=facing;
  const catCircle=reserve(ginger.position.x,ginger.position.z,1.04);
  group.add(ginger);
  scene.add(group);
  const gestures=reduced?null:createGestures({player,traveler,scene,material,cat:ginger});
  const limit=compact?45:78;
  const showAt=limit*limit, hideAt=(limit+5)**2;
  let attention=0,sleep=0,disposed=false,view=player.position,dark=false,scenic=false;
  const tracks=reduced?null:pawTracks(group,dogs,compact,ginger);
  let sniff=0,rest=3.5,snowy=false;
  // Short padded bounds beside the fountain. Keep Cheese still for a portrait
  // or a pet, then finish the same route at ground level with no jump cut.
  function snowWalk(dt,quiet){
    const p=ginger.position;
    if(!quiet){
      p.y=ginger.rotation.x=0;return false;
    }
    if(!sniff){
      if(!snowy||dark||(rest-=dt)>0)return false;
    }
    sniff+=dt;
    const u=Math.max(0,Math.min(1,sniff/2,(5.5-sniff)/2));
    p.x=catCircle.x=3.8+.75*u;p.z=catCircle.z=-3.48+1.92*u;
    p.y=.098*Math.sin(4*Math.PI*u)**2;
    ginger.rotation.x=sniff>2&&sniff<3.5?.23*Math.sin((sniff-2)*Math.PI*2)**2:-p.y;
    const dir=sniff<2.6?.37:facing;
    ginger.rotation.y+=Math.atan2(Math.sin(dir-ginger.rotation.y),Math.cos(dir-ginger.rotation.y))*Math.min(dt*7,1);
    if(sniff>=5.5){sniff=0;rest=17;}
    return true;
  }
  function surroundings(dt,focus,night,snow){
    view=focus||player.position; scenic=!!focus; dark=night;snowy=snow;
    tracks?.update(dt,snow&&group.visible,view);
  }

  function update(dt,time,enabled,seated,moving,ambientDue,sheltering=false,cheer=0){
    if(disposed) return;
    const pet=gestures?gestures.update(dt,time,enabled,seated,moving,sheltering):0;
    if(!group.visible) return;
    // Visibility still follows the player when decorative animation is paused.
    for(const prop of props) prop.visible=view.distanceToSquared(prop.position)<(prop.visible?hideAt:showAt);
    const d=view.distanceToSquared(ginger.position);
    ginger.visible=d<(ginger.visible?hideAt:showAt);
    if(reduced) return;
    if(ambientDue && laundry.morphTargetInfluences && view.distanceToSquared(laundry.position)<36*36){
      laundry.morphTargetInfluences[0]=.5+.32*Math.sin(1.9*time)+.17*Math.sin(3.3*time);
    }
    if(!ginger.visible || (d>12 && !ambientDue)) return;
    attention+=((!scenic&&d<12?1:0)-attention)*Math.min(1,dt*4);
    const walking=snowWalk(dt,enabled&&!scenic&&!pet&&d>12&&!sheltering);
    if(!walking)ginger.position.y=pet?0:cheer;
    const sleepy=!pet&&!walking&&attention<.1&&(dark||sheltering||time%37>23);
    sleep+=((sleepy?1:0)-sleep)*Math.min(1,dt*(sleepy?1.4:5.6));
    const angle=Math.atan2(player.position.x-ginger.position.x,player.position.z-ginger.position.z);
    const delta=THREE.MathUtils.euclideanModulo(angle-facing+Math.PI,Math.PI*2)-Math.PI;
    if(!walking)ginger.rotation.y=facing+attention*THREE.MathUtils.clamp(delta,-.87,.87);
    cat.pose(time,attention,pet,false,sleep);
  }
  function tap(ray){
    if(disposed || !gestures?.state.nearCat || !ginger.visible || !group.visible) return false;
    if(!ray.intersectObject(ginger,true).length) return false;
    gestures.tap();
    return true;
  }
  // Disposing a Three.js buffer releases its renderer bindings. The vertex
  // arrays and the current pose survive for re-upload after context restore.
  function releaseGpu(){
    if(disposed) return;
    gestures?.releaseGpu();
    tracks?.release();
    traveler.plume?.geometry.dispose();
    traveler.scarfEnds?.geometry.dispose();
    for(const shape of shapes.values()) shape.dispose();
    cat.dispose();
  }
  function dispose(){
    if(disposed) return;
    releaseGpu();
    disposed=true;
    gestures?.detach();
    traveler.plume?.removeFromParent();
    traveler.scarfEnds?.removeFromParent();
    group.visible=ginger.visible=false;
    group.removeFromParent();
    for(const circle of obstacles){
      const i=colliders.indexOf(circle);
      if(i>=0) colliders.splice(i,1);
    }
  }
  function inspect(){
    return {action:'idle',...(gestures?.state),compact,reduced,disposed,props:corners.length,sleep,paws:tracks?.mesh.count||0,
      catPaws:tracks?.catCount||0,shapes:shapes.size,cat:ginger.position.toArray(),visible:group.visible&&ginger.visible};
  }
  return {group,ginger,surroundings,update,tap,inspect,releaseGpu,dispose};
}
