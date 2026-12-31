import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspectPaintedGlb} from './painted-glb.mjs';
import {makePlazaLights,plazaCalendar,skyDigits,plazaReel} from '../assets/year-turn.js';

const midnight=Date.parse('2027-01-01T00:00:00+09:00'),day=86400000;
assert.equal(plazaCalendar(midnight-day*2-1).active,false);
assert.equal(plazaCalendar(midnight-day*2).active,true);
assert.equal(plazaCalendar(midnight-59999).remaining,60);
assert.equal(plazaCalendar(midnight-1).year,2026);
assert.equal(plazaCalendar(midnight-1).remaining,1);
const midnightShow=plazaCalendar(midnight);
assert(midnightShow.welcome&&midnightShow.finale&&midnightShow.hourly);
assert.equal(midnightShow.year,2027);
assert.equal(plazaCalendar(midnight+60000).finale,false);
assert.equal(plazaCalendar(midnight+3600000+30000).hourly,false);
assert.equal(plazaCalendar(midnight+day*3-1).welcome,true);
assert.equal(plazaCalendar(midnight+day*3).active,false);
assert(plazaCalendar(Date.parse('2028-02-13T15:00Z')).valentine);
assert.equal(plazaCalendar(Date.parse('2029-12-31T15:00Z')).year,2030);
for(const year of [2026,2027,2038,2049,2510]){
  const pts=skyDigits(year);
  assert(pts.every(([x,y])=>Math.abs(x)<=12.5&&Math.abs(y)<=3));
  assert.equal(pts.length,new Set(pts.map(String)).size);
}

// Draw against the public geometry interface, without a GPU or DOM.
let disposed=0;
class Disposable{dispose(){disposed++;}}
class Geometry extends Disposable{
  attributes={};
  setAttribute(name,a){this.attributes[name]=a;}
  setDrawRange(offset,n){assert.equal(offset,0);this.count=n;}
}
const T={BufferGeometry:Geometry,InterleavedBuffer:class{
  constructor(data){this.array=data;} setUsage(){}
},InterleavedBufferAttribute:class{constructor(data){this.data=data;}},
  ShaderMaterial:class extends Disposable{constructor(opts){super();this.uniforms=opts.uniforms;}},
  Vector2:class{},Points:class{constructor(g){this.geometry=g;}}};
const camera={aspect:390/844,matrixWorld:{elements:[1,0,0]},position:{set(){}},lookAt(){}};
const renderer={getDrawingBufferSize(){}};
for(const small of [true,false])for(const reduce of [true,false]){
  const lights=makePlazaLights(T,small,reduce);
  const g=lights.mesh.geometry,buffer=g.attributes.position.data.array;
  function update(time,near=true,enabled=true){
    lights.update(time,.1,camera,renderer,true,false,near,enabled,1);
    const {used,cap}=lights.debug();
    assert.equal(cap,small?640:1180);
    assert.equal(used>0,lights.mesh.visible);
    if(used)assert.equal(g.count,used);
    assert(used<cap);
    assert.equal(buffer,g.attributes.position.data.array);
    assert(buffer.subarray(0,8*used).every(Number.isFinite));
    return used;
  }
  assert.equal(update(midnight+2000,false)>0,!reduce);
  assert.equal(update(midnight+2000,false,false),0);
  assert.equal(update(midnight+day*4,false),0);
  assert.equal(lights.wish('remote'),false);
  assert.equal(lights.wish('local'),true);
  assert(update(midnight+day*4)>0);
  for(let j=0;j<73;j++)update(midnight+day*4);
  assert.equal(lights.wish('local'),false);
  for(let i=0;i<10;i++){
    const movie=plazaReel('2027',reduce,lights);
    assert(movie.frame(0,camera,{set(){}}));
    for(let f=0;f<79;f++){
      const n=update(midnight+342000);
      if(f===26){assert(n>40);assert(lights.lettering);}
    }
    assert(!movie.frame(8,camera,{set(){}}));
    movie.dispose();
    assert.equal(lights.debug().replay,false);
  }
  // Rehearsing the show in July must not issue a New Year passport stamp.
  const summer=midnight-150*day;
  const live=lights.update(summer,.1,camera,renderer,true,false,true,true,1,midnight+3000);
  assert.equal(live.active,false);assert.equal(live.year,2026);
  assert.equal(lights.calendar,live);assert.equal(lights.lettering,!reduce);
  if(!reduce)assert.equal(lights.debug().year,2027);
  lights.releaseGpu();
}
assert.equal(disposed,8);

for(const small of [true,false]){
  const file=small?'parlor-small.glb':'parlor.glb';
  const data=readFileSync(new URL('../assets/town/'+file,import.meta.url));
  const {g}=inspectPaintedGlb(data,file,small?120:220,small?7000:12500,small?200000:370000);
  assert.deepEqual(g.nodes.map(n=>n.name).sort(),['HouseEnamel','WinterGarden']);
  assert.equal(g.meshes.length,2);
}
console.log('Plaza: KST rollover, duet timing, presentation, fixed buffers, reduced motion and both parlor exports passed.');
