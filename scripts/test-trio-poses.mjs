import assert from 'node:assert/strict';
import {poseTrio,resetTrioPose} from '../assets/trio-poses.js';

function vector(x=0,y=0,z=0){
  return {x,y,z,set(x,y,z){Object.assign(this,{x,y,z});},setScalar(n){this.set(n,n,n);}};
}
function part(x=0,y=0,z=0){
  return {position:vector(x,y,z),rotation:vector(),isMesh:true};
}
const snapshot=obj=>JSON.parse(JSON.stringify(obj));
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,`${x} differs from ${y}`);
function run(group,id,action,seconds,craft){
  for(let frame=0;frame<seconds*60;frame++)poseTrio(group,id,action,frame/60,1/60,false,craft);
}

for(const id of ['rin','nari']){
  const g={...part(3,0,-2),_head:part(0,2),_armL:part(-.43,1.34),_armR:part(.43,1.34),
    _legL:part(),_jobProp:{visible:id==='nari'}};
  g.rotation.y=1.2;
  g._armR.rotation.set(.1,-.03,.08);
  const craft={item:{...part(),geometry:{name:'lunch'},visible:false,scale:vector(.81,.9,.83)},
    prop:{name:id==='rin'?'book':'flower'}};
  const before=snapshot({g,craft}),oldGeometry=craft.item.geometry;
  const action=id==='rin'?'record':'garden';
  run(g,id,action,1,craft);
  assert.equal(craft.item.geometry,craft.prop);
  assert.ok(craft.item.visible&&craft.item.scale.x>.99&&!g._jobProp.visible);
  assert.ok(g._head.rotation.x>.15&&g._armL.rotation.x<-1);
  run(g,id,'listen',1,craft);
  assert.ok(!craft.item.visible);
  assert.equal(g.rotation.y,1.2);
  assert.deepEqual(snapshot(g._legL),before.g._legL);
  resetTrioPose(g);
  assert.equal(craft.item.geometry,oldGeometry);
  assert.deepEqual(snapshot({g,craft}),before);
  for(const move of ['visit','thanks','inspect','stars','home','listen',action]){
    poseTrio(g,id,move,0,1/30,true);
    const still=snapshot(g);
    poseTrio(g,id,move,6.44,1/10,true);
    assert.deepEqual(snapshot(g),still,'reduced motion is still');
    resetTrioPose(g);
  }
  run(g,id,'visit',.6);
  assert.ok(g._armL.rotation.x<-1.5);
  run(g,id,'thanks',.65);
  assert.ok(g._head.rotation.x>.31);
  resetTrioPose(g);
  resetTrioPose(g);
  assert.deepEqual(snapshot({g,craft}),before);
}

const head=part(0,2.1),rim=part(.2,2.1,.47),brim=part(0,2.5);
brim.rotation.x=-Math.PI/2;
const plate={...part(0,3.5),isMesh:false,isSprite:true};
const glint={...part(0,3.32,-.02),isMesh:false,isSprite:true};
const g={children:[head,rim,brim,plate,glint],_head:head,
  _armL:part(-.52,1.36),_armR:part(.52,1.36),_tablet:{book:part(.5,1.18,.3),screen:part(.5,1.2,.36)}};
const before=snapshot(g);
for(let i=0;i<12;i++){
  run(g,'vega','record',1);
  const {book,screen}=g._tablet;
  assert.ok(book.position.y>1.36);
  close(screen.position.z-book.position.z,.06);
  run(g,'vega','stars',3);
  assert.ok(glint.position.z<-.4&&head.rotation.x<-.28);
  close(brim.rotation.x-head.rotation.x,-Math.PI/2);
  const hp=head.position,rp=rim.position;
  close(Math.hypot(rp.y-hp.y,rp.z-hp.z),.47);
  const arm=g._armL.position;
  close(Math.hypot(arm.x+.52,arm.y-1.58,arm.z),.22);
  assert.deepEqual(snapshot(plate),before.children[3]);
  resetTrioPose(g);
  assert.deepEqual(snapshot(g),before,'interruption restores every part');
}
// The painted scholar already has a shoulder pivot. The sleeve must stay
// attached when Vega lifts the tablet or points to a star.
const shoulder=part(-.427,1.337);
shoulder.name='Sleeve';
const shoulderHome=snapshot(shoulder.position);
const scholar={_armL:shoulder};
for(const act of ['inspect','stars','visit']){
  run(scholar,'vega',act,1);
  assert.deepEqual(snapshot(shoulder.position),shoulderHome);
  resetTrioPose(scholar);
}

for(const group of [null,{}, {_head:part()}, {_armL:part()}]){
  poseTrio(group,'vega','stars',NaN,0,false);
  resetTrioPose(group);
}
console.log('Trio poses passed (hands, props, grouped gaze, interruptions and reduced motion)');
