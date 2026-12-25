import assert from 'node:assert/strict';
import {BANDSTAND,fairPoint,fairProgram} from '../assets/chestnut-fair.js';
import {scenicViews,eveningReel,frameScenicView,reelTime,scenicSeconds} from '../assets/scenic-walk.js';
import {createFilteredLight} from '../assets/filtered-light.js';
import {createStarShower} from '../assets/town-night.js';

const {hypot}=Math;
for(let weekday=0;weekday<7;weekday++){
  for(const sky of [0,.15999,.16,.45,.62499,.625,.83,.84,.99]){
    const {market,concert,shower}=fairProgram(weekday,sky);
    assert.equal(market,weekday===0||weekday===6);
    assert.equal(concert,sky<.16||sky>=.625);
    assert.equal(shower,sky<.16||sky>=.84);
  }
}
// Even a populated overflow ring (radius 178) clears the bandstand.
// The landing is on the aisle between two reachable, inward-facing seats.
const landing=fairPoint(0,7.5);
assert.ok(hypot(BANDSTAND.x,BANDSTAND.z)>178+18&&hypot(landing.x,landing.z)<205);
for(const side of [-1,1]){
  const seat=fairPoint(2.33*side,8.05),stall=fairPoint(5.64*side,2.85);
  assert.ok(hypot(seat.x-landing.x,seat.z-landing.z)<2.5);
  assert.ok(hypot(stall.x-landing.x,stall.z-landing.z)>6);
}
class V{
  set(x,y,z){Object.assign(this,{x,y,z});return this;}
}
const v=new V(),p=new V();
for(const local of [true,false]){
  const views=scenicViews(local?{x:81,z:81}:null,local?{porch:{x:77,z:83},rot:1.17}:null,
    {x:3,z:-3},{x:180,z:-80},null);
  const ids=views.map(o=>o.id);
  const film=eveningReel(views);
  assert.equal(film.length*scenicSeconds,120);
  assert.deepEqual(views.map(o=>o.id),ids,'the normal walking tour stays intact');
  assert.equal(film[0].id,local?'lane':'square');
  assert.equal(film.at(-2).id,local?'porch':'bread');
  assert.equal(film.at(-1).id,'wishes');
  for(const aspect of [390/844,1,1.6,2.4])for(const reduced of [true,false]){
    let last=0;
    for(const shot of film){
      assert.ok(shot.ko&&shot.en);
      let still;
      for(let i=0;i<=60;i++){
        const time=i*scenicSeconds/60,sky=reelTime(shot,time,reduced);
        assert.ok(sky>=last&&sky<1);
        last=sky;
        const cover=frameScenicView(shot,time,aspect,reduced,v,p);
        assert.ok(v.y>.3&&Number.isFinite(v.x+v.y+v.z+p.x+p.y+p.z));
        if(!i||i===60)assert.equal(cover,1);
        if(reduced){
          const state=[v.x,v.y,v.z,p.x,p.y,p.z,sky];
          if(i)assert.deepEqual(state,still);
          still=state;
        }
      }
    }
  }
}
// The meteor cluster is a single reusable mesh with a quiet period between showers.
class Resource{
  constructor(options){Object.assign(this,options);}
  dispose(){this.calls=(this.calls||0)+1;}
}
class Batch extends Resource{
  constructor(geometry,material,count){super({geometry,material,count});}
}
const camera={getWorldDirection(v){v.set(1,0,0);}};
const shower=createStarShower({PlaneGeometry:Resource,ShaderMaterial:Resource,InstancedMesh:Batch,Vector3:V});
const {mesh}=shower;
assert.equal(mesh.count,3);
for(let i=0;i<120;i++){
  shower.frame(camera,6.8*i+1,false);
  assert.ok(mesh.visible);
  assert.equal(mesh.material.uniforms.bearing.value,Math.PI/2);
  shower.frame(camera,6.8*i+4,true);
  assert.ok(!mesh.visible);
  assert.ok(mesh.material.uniforms.strength.value<1);
}
shower.release();
for(const object of [mesh,mesh.geometry,mesh.material])assert.equal(object.calls,1);
// Exercise the actual frame writer with a crowded grove, a single occupied
// porch and an empty frustum. The same backing store serves all three.
class Vector extends V{
  copy(other){return this.set(other.x,other.y,other.z);}
  multiplyScalar(q){return this.set(this.x*q,this.y*q,this.z*q);}
}
class Attribute{
  constructor(array){this.array=array;}
  setUsage(){}
}
class LightBatch extends Batch{
  instanceMatrix=new Attribute();
  setMatrixAt(i){assert.ok(i<this.instanceColor.array.length/3);}
}
const lightTypes={
  Vector3:Vector,ShaderMaterial:Resource,InstancedMesh:LightBatch,InstancedBufferAttribute:Attribute,
  PlaneGeometry:class{rotateX(){return this;}},Sphere:class{},
  Object3D:class{rotation={};scale=new V();position=new V();matrix={clone(){return {};}};updateMatrix(){}},
  Matrix4:class{multiplyMatrices(projection){return projection;}},
  Frustum:class{setFromProjectionMatrix(p){this.visible=p;}intersectsSphere(){return this.visible;}}
};
for(const compact of [true,false]){
  const cam={position:{x:0,z:0},projectionMatrix:true},sun={x:58,y:110,z:131};
  const home={x:2,z:3,rot:.37,occupied:false};
  const light=createFilteredLight(lightTypes,{lots:[],homes:[home],batches:[],compact,reduced:compact,
    trees:Array.from({length:320},(_,i)=>[6+ i/100,4,1.2])});
  const data=light.mesh.instanceColor.array;
  light.frame(cam,sun,.8,false,'clear',12);
  assert.equal(light.mesh.count,compact?84:192);
  assert.equal(light.mesh.material.uniforms.time.value,compact?0:12);
  assert.equal(data.some((value,i)=>i%3===0&&value===3),!compact,'no vertical shafts on compact screens');
  light.frame(cam,sun,-.2,true,'snow',14);
  const empty=data[4];
  home.occupied=true;
  light.frame(cam,sun,-.2,true,'snow',15);
  assert.ok(empty>0&&data[4]>empty*4,'the returning resident brightens the porch');
  cam.projectionMatrix=false;
  light.frame(cam,sun,.8,false,'clear',17);
  assert.ok(!light.mesh.visible&&!light.mesh.count);
  assert.equal(light.mesh.instanceColor.array,data);
}
console.log('Chestnut Fair: weekend calendar, cab and seats, eight cuts, reduced motion, solo fallback and pooled meteors passed');
