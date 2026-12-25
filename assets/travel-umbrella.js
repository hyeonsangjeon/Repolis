import * as THREE from 'three';
import { assembly } from './plaza.js?v=4';

const teal=0x116464, brass=0xffb43e, bronze=0x925731, wood=0x694126;

// Model space starts at the palm. Offset the shaft towards the outside
// of the beret, leaving the feather and the face clear on the other side.
function umbrellaGeometry(compact){
  const kit=assembly(), panels=8, steps=compact?4:6;
  // Tuck the smaller canopy forward so it fits the portrait follow camera.
  const span=compact?1.43:1.76;
  const crown=new THREE.Vector3(compact ? .46 : .132,2.72,compact ? .11 : -.33);
  const zero=new THREE.Vector3();
  const up=new THREE.Vector3(0,1,0),spindle=new THREE.Vector3();
  function rod(a,b,r,color){
    spindle.subVectors(b,a);
    const stem=new THREE.CylinderGeometry(r,r,spindle.length(),compact?5:7);
    stem.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,spindle.normalize()));
    kit.add(stem,color,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
  }
  function stud(point,r,color){
    kit.add(new THREE.IcosahedronGeometry(r,0),color,point.x,point.y,point.z);
  }
  function shaft(t){ return crown.clone().multiplyScalar(t); }
  rod(zero,shaft(1.045),.033,wood);
  rod(shaft(-.095),shaft(.087),.052,teal);
  for(const t of [.079,-.085,.799,.846,1.012]) rod(shaft(t),shaft(t+.015),.069,brass);
  const hook=new THREE.CatmullRomCurve3([
    shaft(-.092),new THREE.Vector3(.057,-.39,.048),
    new THREE.Vector3(.21,-.418,.069),new THREE.Vector3(.308,-.301,.086),
  ]);
  kit.add(new THREE.TubeGeometry(hook,compact?6:10,.05,6),teal);
  stud(hook.getPoint(1),.064,brass);
  stud(shaft(1.061),.09,brass);

  function cloth(i,r,t){
    const a=(i+t)*2*Math.PI/panels, arch=Math.sin(t*Math.PI)*r*r;
    const reach=r*(span-.10*arch);
    return new THREE.Vector3(crown.x+reach*Math.sin(a),crown.y-.67*r*r-.12*r**8+.085*arch,
      crown.z+reach*Math.cos(a));
  }
  for(let i=0;i<panels;i++){
    // The shared toon material is front-sided. Give the underside its own
    // warmer lining and reversed winding, with a continuous scalloped hem.
    function band(rings,outer,lining){
      const positions=[],indices=[];
      for(const r of rings)for(let j=0;j<=steps;j++)cloth(i,r,j/steps).toArray(positions,positions.length);
      for(let k=1;k<rings.length;k++)for(let j=0;j<steps;j++){
        const a=(k-1)*(steps+1)+j,b=a+steps+1;
        if(rings[k-1])indices.push(a,b,a+1);
        indices.push(b,b+1,a+1);
      }
      for(const inside of [false,true]){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
        g.setIndex(inside?indices.reverse():indices);
        g.computeVertexNormals();
        kit.add(g,inside?lining:outer);
      }
    }
    band(compact?[0,.4,.73,.9]:[0,.19,.39,.57,.74,.84,.9],i%2?0xffcf4d:0xffa916,i%2?0xffd66e:0xffbf3f);
    band([.9,.955],0xffefc5,0xffedba);
    band([.955,1],teal,teal);
    const rib=new THREE.CatmullRomCurve3([0,.25,.5,.75,.92,1].map(r=>cloth(i,r,0)));
    kit.add(new THREE.TubeGeometry(rib,compact?5:8,.014,4),bronze);
    rod(shaft(.82),cloth(i,.58,0),.015,bronze);
    stud(cloth(i,1,0),.044,brass);
  }
  return kit.finish();
}

export function createTravelUmbrella({traveler,player,material,compact}){
  const {armL}=traveler;
  const mesh=new THREE.Mesh(umbrellaGeometry(compact),material);
  mesh.name='TravelUmbrella'; mesh.visible=false;
  player.add(mesh);
  const holdX=-1.375,holdZ=-.606;
  let previousX=0,previousZ=0;
  function update(show,time,reduced){
    // Walking and gestures normally overwrite these angles before this call.
    // Only restore them if the arm is still in our grip when rain is stopped.
    const holding=mesh.visible&&armL.rotation.x===holdX&&armL.rotation.z===holdZ;
    if(!show){
      if(holding){armL.rotation.x=previousX;armL.rotation.z=previousZ;}
      mesh.visible=false;
      return;
    }
    if(!holding){previousX=armL.rotation.x;previousZ=armL.rotation.z;}
    armL.rotation.x=holdX; armL.rotation.z=holdZ;
    // Use the center of the palm from createTraveler, including stride and turn.
    // The petting pose adds a yaw and a forward bow above the model. Follow
    // the full chain up to the player so the handle stays inside the palm.
    mesh.position.set(0,-.683,.026);
    mesh.quaternion.identity();
    for(let joint=armL;joint&&joint!==player;joint=joint.parent){
      mesh.position.multiply(joint.scale).applyQuaternion(joint.quaternion).add(joint.position);
      if(joint!==armL) mesh.quaternion.premultiply(joint.quaternion);
    }
    if(!reduced)mesh.rotateX(.018*Math.sin(time*2.2));
    mesh.visible=true;
  }
  function dispose(){
    update(false,0,true);
    mesh.removeFromParent();
    mesh.geometry.dispose();
  }
  return {mesh,update,dispose};
}
