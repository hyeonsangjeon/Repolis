import assert from 'node:assert/strict';
import { PARK, parkPoint, bicycleStations, nearestRack, pedalLeg, createCycling } from '../assets/cycling.js';
import { createTownBicycles } from '../assets/town-bicycles.js';
import { parkTrees, createAcornPark } from '../assets/acorn-park.js';

const { hypot, sin, cos, PI } = Math;
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, `${a} should be close to ${b}`);
const distance = (a,b) => hypot(a.x-b.x,a.z-b.z);
const stations = bicycleStations(()=>true);
const square = stations.find(s=>s.id==='square');
assert.equal(new Set(stations.map(s=>s.id)).size,9);
for(const rack of stations){
  close(distance(rack,rack.front),2.35);
  close(rack.front.x-rack.x,2.35*sin(rack.yaw));
  close(rack.front.z-rack.z,2.35*cos(rack.yaw));
  assert.equal(nearestRack(stations,rack.front,4.25),rack);
  assert.equal(nearestRack(stations,rack.front,2),null);
}
// A house on the boarding lane should slide the rack along the curb.
const shifted = bicycleStations((x,z,r)=>distance({x,z},square.front)>r).find(s=>s.id==='square');
assert.notEqual(shifted.x,square.x);
close(shifted.z,square.z);
assert.deepEqual(bicycleStations(()=>false),[]);
assert.equal(nearestRack([],PARK),null);
assert.equal(nearestRack(stations,PARK).id,'park');
assert.deepEqual(parkPoint(0,0),{x:PARK.x,z:PARK.z});

// Exercise the real factories, reparenting and joint transforms without a
// renderer or CDN. Empty stamp buffers omit only the GPU vertex data.
class Vec {
  constructor(x=0,y=0,z=0){ this.set(x,y,z); }
  set(x,y,z){ assert.ok([x,y,z].every(Number.isFinite)); Object.assign(this,{x,y,z}); return this; }
  copy(p){ return this.set(p.x,p.y,p.z); }
  setScalar(x){ return this.set(x,x,x); }
  setFromQuaternion(){ return this; }
}
class Node {
  constructor(geometry,material){
    this.material=material; this.isMesh=!!geometry;
    this.geometry=geometry; this.children=[]; this.visible=true;
    this.position=new Vec(); this.rotation=new Vec(); this.scale=new Vec(1,1,1);
  }
  add(...nodes){
    for(const child of nodes){
      if(child.parent)child.parent.children.splice(child.parent.children.indexOf(child),1);
      child.parent=this; this.children.push(child);
    }
  }
  clone(){
    const copy=Object.assign(new Node(this.geometry,this.material),{name:this.name,visible:this.visible});
    copy.add(...this.children.map(c=>c.clone()));
    return copy;
  }
}
class Stamp {
  attributes={position:{count:0}};
  rotateY(){return this;} setAttribute(){} setIndex(){} dispose(){}
}
class Transform {
  compose(){} getNormalMatrix(){} setHex(){} multiplyScalar(){}
  setFromAxisAngle(){return this;} setFromEuler(){return this;} premultiply(){return this;}
}
const T={
  Group:Node, Mesh:Node, Vector3:Vec, Euler:Vec,
  Matrix3:Transform, Matrix4:Transform, Quaternion:Transform, Color:Transform,
  BoxGeometry:Stamp, OctahedronGeometry:Stamp, SphereGeometry:Stamp, CylinderGeometry:Stamp,
  TorusGeometry:Stamp, PlaneGeometry:Stamp, BufferGeometry:Stamp, Float32BufferAttribute:Stamp, MeshBasicMaterial:Stamp
};

const {pose}=createTownBicycles(T,{scene:new Node(),stations:[]});
const hip=pose.seat[0]+.096,knee={};
for(let i=0;i<360;i++){
  const angle=i*PI/180;
  const y=pose.crank[0]+pose.radius*cos(angle)+.174;
  const z=pose.crank[1]+pose.radius*sin(angle)-.055;
  assert.equal(pedalLeg(hip,y,z,knee),knee);
  close(hypot(knee.y-hip,knee.z),.4);
  close(hypot(knee.y-y,knee.z-z),.4);
  assert.ok(knee.z>0,'knees bend forwards');
}

for(const compact of [false,true])for(const reduced of [false,true]){
  const scene=new Node(),player=new Node();
  const traveler={model:new Node(),armL:new Node(),armR:new Node(),legL:new Node(),legR:new Node()};
  const material={},foreground={};
  const ride=createCycling(T,{scene,stations,compact,reduced,player,traveler,material,foreground});
  const {state,bike,racks}=ride;
  assert.equal(bike.visible,false);
  assert.equal(ride.nearby(square.front),square);
  assert.equal(racks.children.length,stations.length);
  assert.equal(new Set(racks.children.map(o=>o.geometry)).size,1,'shared rack geometry');
  assert.ok(racks.children.every(r=>r.material===foreground),'the rack shares the foreground paint');
  if(!reduced){
    const actor=new Node();
    for(const key of ['_legL','_legR','_armL','_armR','_shadow','_jobProp'])actor[key]=new Node();
    actor._shadow.position.y=.035;
    const loan=ride.lendBike(actor);
    assert.notEqual(loan.cycle,bike);
    assert.equal(loan.cycle.children[0].material,material);
    assert.equal(loan.cycle.children[0].geometry,bike.children[0].geometry);
    for(let i=0;i<256;i++){
      loan.ride(i);
      assert.ok(loan.cycle.visible&&!bike.visible&&!actor._legL.visible&&!actor._jobProp.visible);
      close(actor._shadow.position.y+actor.position.y,.035);
      close(loan.cycle.children[1].rotation.x,(i/pose.wheelRadius)%(2*PI));
      loan.dismount();
      assert.ok(!loan.cycle.visible&&actor._legL.visible&&actor._jobProp.visible);
      close(actor.position.y,0);close(actor._shadow.position.y,.035);
    }
    assert.equal(actor.children.length,1);
  }
  // Repeated road stops and returns must reuse the same rig.
  for(let trip=0;trip<24;trip++){
    ride.board(); ride.board();
    assert.equal(bike.parent,player);
    assert.equal(bike.visible,true);
    assert.equal(traveler.legL.visible,false);
    for(let i=0;i<20;i++)ride.stepDistance(.05,1);
    close(ride.stepDistance(.05,1),.9);
    close(ride.stepDistance(.05,.5),.45);
    ride.animate(PI/2*pose.wheelRadius,.25);
    const wheels=bike.children.filter(c=>c.name==='BicycleWheel');
    assert.equal(wheels.length,2);
    for(const wheel of wheels)close(wheel.rotation.x,state.phase);
    const [left,right]=bike.children.at(-1).children.filter(c=>c.name==='Shoe');
    close(left.position.y+right.position.y,2*(pose.crank[0]+.174));
    close(right.position.z-left.position.z,2*pose.radius*sin(state.phase));
    if(!trip)assert.equal(traveler.model.rotation.z===0,reduced);
    close(ride.stepDistance(.05,0),0);
    close(state.speed,0);
    const stop={x:42,y:.12,z:40};
    ride.leave(false,stop);
    assert.ok(state.parked&&!state.riding&&bike.visible);
    assert.equal(bike.parent,racks);
    assert.ok(bike.children.every(c=>!c.isMesh||c.material===foreground));
    assert.equal(ride.nearby(stop),bike);
    assert.equal(ride.nearby({x:45,z:40}),null);
    assert.ok(traveler.legL.visible&&traveler.legR.visible);
    close(traveler.model.position.y,0);
    close(traveler.armR.rotation.x,0);
    ride.board();
    assert.ok(state.riding&&!state.parked);
    assert.ok(bike.children.every(c=>!c.isMesh||c.material===material));
    assert.deepEqual(bike.position,new Vec());
    ride.leave(true);
    assert.ok(!bike.visible&&!state.parked&&!state.riding);
    assert.equal(ride.nearby(stop),null);
    assert.equal(racks.children.length,stations.length);
    assert.deepEqual(player.children,[bike]);
  }

  const trees=parkTrees(compact),colliders=[],benches=[];
  assert.deepEqual(trees,parkTrees(compact));
  assert.ok(parkTrees(true).length<parkTrees(false).length);
  for(const [kind,x,z,scale] of trees){
    const r=distance({x,z},PARK);
    assert.ok(kind&&scale>0&&(r<6.4||r>8.4),'no trunks on the circular promenade');
  }
  const park=createAcornPark(T,{scene,compact,reduced,colliders,bench:(...b)=>benches.push(b),signTexture:()=>null});
  assert.equal(benches.length,2);
  for(const side of [-1,1]){
    const p=parkPoint(5*side,-3);
    assert.ok(trees.some(([,x,z])=>distance(p,{x,z})<1e-8));
    assert.ok(colliders.some(c=>distance(p,c)<1e-8&&c.r>0));
  }
  const animals=park.root.children.filter(c=>c.name==='Squirrel'||c.name==='Songbird');
  assert.equal(animals.length,4);
  const poses=()=>animals.flatMap(c=>[c,...c.children].map(o=>[...Object.values(o.position),...Object.values(o.rotation)]));
  const initial=poses();
  park.update(6,PARK,parkPoint(0,70));
  assert.deepEqual(poses(),initial,'distant park stays at rest');
  const cheeks=animals.find(c=>c.name==='Squirrel').children.find(c=>c.name==='SquirrelCheeks');
  const before=cheeks.position.y;
  park.update(0,parkPoint(-1.28,1),PARK);
  assert.equal(cheeks.position.y>before,!reduced,'the visitor catches the squirrel’s attention');
  park.update(10,PARK,PARK);
  if(reduced)assert.deepEqual(poses(),initial);
  else assert.notDeepEqual(poses(),initial);
  const meadow=park.root.children.find(o=>o.name==='CloverClearing');
  const actors=[...meadow.children],hare=actors[0];
  const home=hare.position.x;
  assert.ok(park.nearby(parkPoint(0,5.35))&&!park.nearby(parkPoint(7,0)));
  for(let i=0;i<15;i++){
    assert.ok(park.meal.give()&&!park.meal.give());
    for(let j=0;j<18;j++)park.update(j/10,PARK,PARK,.1);
    assert.ok(hare.position.x>home+1);
    assert.ok(meadow.children.find(o=>o.name==='GardenPeas').visible);
    for(let j=18;j<94;j++)park.update(j/10,PARK,PARK,.1);
    close(hare.position.x,home);
    assert.ok(park.meal.hungry);
  }
  assert.deepEqual(meadow.children,actors,'one reusable colony for every snack');
}
console.log('Cycling and Acorn Park passed (rack placement, pedals, returns, wildlife and reduced motion)');
