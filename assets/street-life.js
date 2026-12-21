import * as THREE from 'three';
import { alleyPropGeometry } from './alley-props.js?v=1';
import { createScarfCat } from './scarf-cat.js?v=2';
import { createGestures } from './traveler-gestures.js?v=2';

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

export function createStreetLife({scene,player,traveler,material,toon,compact,reduced,colliders}){
  const group=new THREE.Group();
  group.name='PlazaCorners';
  const shapes=new Map(),obstacles=[],props=[];
  let laundry;
  function reserve(x,z,r){
    const circle={x,z,r,cameraBlocking:false,cameraOwner:'town-decor',cameraType:'decor'};
    obstacles.push(circle);
    colliders.push(circle);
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
  reserve(ginger.position.x,ginger.position.z,1.04);
  group.add(ginger);
  scene.add(group);
  const gestures=reduced?null:createGestures({player,traveler,scene,material,cat:ginger});
  const limit=compact?45:78;
  const showAt=limit*limit, hideAt=(limit+5)**2;
  let attention=0,disposed=false;

  function update(dt,time,enabled,seated,moving,ambientDue,sheltering=false){
    if(disposed) return;
    const pet=gestures?gestures.update(dt,time,enabled,seated,moving,sheltering):0;
    if(!group.visible) return;
    // Visibility still follows the player when decorative animation is paused.
    for(const prop of props) prop.visible=player.position.distanceToSquared(prop.position)<(prop.visible?hideAt:showAt);
    const d=player.position.distanceToSquared(ginger.position);
    ginger.visible=d<(ginger.visible?hideAt:showAt);
    if(reduced) return;
    if(ambientDue && laundry.morphTargetInfluences && player.position.distanceToSquared(laundry.position)<36*36){
      laundry.morphTargetInfluences[0]=.5+.32*Math.sin(1.9*time)+.17*Math.sin(3.3*time);
    }
    if(!ginger.visible || (d>12 && !ambientDue)) return;
    attention+=((d<12?1:0)-attention)*Math.min(1,dt*4);
    const angle=Math.atan2(player.position.x-ginger.position.x,player.position.z-ginger.position.z);
    const delta=THREE.MathUtils.euclideanModulo(angle-facing+Math.PI,Math.PI*2)-Math.PI;
    ginger.rotation.y=facing+attention*THREE.MathUtils.clamp(delta,-.87,.87);
    cat.pose(time,attention,pet,false);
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
    return {action:'idle',...(gestures?.state),compact,reduced,disposed,props:corners.length,
      shapes:shapes.size,cat:ginger.position.toArray(),visible:group.visible&&ginger.visible};
  }
  return {group,ginger,update,tap,inspect,releaseGpu,dispose};
}
