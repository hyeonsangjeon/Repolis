import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLetters,reunion,visitPlan,friends} from '../assets/seventh-house.js';
import {homewardTarget,homewardLines,homewardReply,duskPrint} from '../assets/seventh-homeward.js';
import {seventhDusk,sketch} from '../assets/seventh-dusk.js';

const today='2027-01-01',tomorrow='2027-01-02',key='repolis.seventh.v1';
const map=new Map();
const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const open=(day=today,store=storage)=>createLetters({storage:store,day:()=>day,publicHouse:r=>['fern','oak','ivy'].includes(r)});
const oak={repo:'oak',stars:0,clones:26493,views:36,tracked:true,trafficKnown:true};
const fern={...oak,repo:'fern',clones:0,views:59080};
const ivy={...oak,repo:'ivy',clones:8};
const catalog=[fern,ivy,oak],entry={repo:'oak',kind:'clones',value:26493};
const book=open().read();
assert.deepEqual(homewardTarget(catalog,book),entry);
assert.deepEqual(homewardTarget([ivy,{...ivy,repo:'tied'}],book),{repo:'ivy',kind:'clones',value:8});
assert.deepEqual(homewardTarget(catalog,{lights:[oak,ivy]}),{repo:'fern',kind:'visits',value:59080});
assert.equal(homewardTarget(catalog,{lights:catalog}),null);
for(const change of [{stars:1},{stars:null},{stars:'0'},{private:true},{visibility:'internal'},{archived:true},{_ruin:true},
  {repo:'hidden/path'},{repo:'<invalid>'},{trafficKnown:false},{tracked:false},{tracked:undefined},
  {views:0,clones:-3},{views:0,clones:1.5},{views:0,clones:'123'},{views:0,clones:0,release_tag:'release'}]){
  assert.equal(homewardTarget([{...oak,...change}],book),null);
}

// No replacement of an in-progress ballot, including a stale second tab.
const post=open(),other=open();
assert(!post.depart({repo:'outside',kind:'visits'}));
assert(!post.depart({repo:'ivy',kind:'quiet'}));
const ballot=['clones','clones','visits'];
assert(post.choose(entry,'rin',ballot));
assert.equal(homewardTarget(catalog,post.read()),null);
assert(!other.depart(entry));
assert(!other.light('oak','star'));
assert(post.light('oak'));
assert.deepEqual(post.read().lights,[{id:'rin',repo:'oak',kind:'clones',votes:ballot,day:today}]);
assert(!post.depart(entry));
post.clear();
assert(post.depart(entry));
post.cancel();
assert(!other.light('oak','flower'));

for(const mark of ['flower','star']){
  assert(post.depart({...entry,text:'visitor text'}));
  assert.deepEqual(other.read().route,{repo:'oak',id:'rin',kind:'clones',day:today,homeward:'walking'});
  assert(!other.depart({repo:'fern',kind:'visits'}));
  assert(!other.light('ivy',mark));
  assert(!other.light('oak'));
  assert(!other.light('oak','unrecognized'));
  assert(other.light('oak',mark));
  assert(!post.light('oak',mark));
  const saved=post.read(),lamp={repo:'oak',id:'rin',day:today,homeward:mark};
  assert.deepEqual(saved.lights,[lamp]);
  assert.equal(saved.route,null);
  assert.doesNotMatch(map.get(key),/26493|visitor text|votes|views|clones/);
  assert.equal(reunion(saved,{today:today}),null);
  const next=open(tomorrow),back=reunion(next.read(),{today:tomorrow});
  assert.equal(back.homeward,mark);
  assert.equal(back.theme,'return');
  for(const lang of ['ko','en']){
    const visit=homewardLines(visitPlan(lamp,'rin','lamp'),lang);
    assert.deepEqual(visit.map(t=>t.speaker).sort(),friends.slice().sort());
    const again=homewardLines(back,lang);
    assert.notDeepEqual(again,visit);
    for(const turn of [...visit,...again]){
      assert(friends.includes(turn.speaker));
      assert(['garden','stars','record','inspect','thanks'].includes(turn.action));
      assert(turn.line.length>0&&turn.line.length<=80);
    }
    const message=homewardReply(mark,lang);
    assert.match(message,mark==='star'?/별|seven stars/:/꽃|seven petals/);
    assert.doesNotMatch(JSON.stringify([visit,again,message]),/oak|26493|@|https?:/);
  }
  next.walk(back);
  assert.equal(reunion(next.read(),{today:tomorrow}),null);
  assert.equal(open('2027-01-14').read().lights.length,1);
  assert.equal(open('2027-01-15').read().lights.length,0);
  post.clear();
  assert.equal(map.size,0);
}
for(const store of [null,{getItem(){throw Error('denied');},setItem(){assert.fail();}}]){
  const ephemeral=open(today,store);
  assert(ephemeral.depart(entry)&&ephemeral.light('oak','star')&&ephemeral.temporary);
  assert.equal(ephemeral.read().lights[0].homeward,'star');
  assert.equal(map.size,0);
}
map.set(key,JSON.stringify({lights:[{id:'vega',repo:'ivy',day:today,homeward:'flower'},
  {id:'rin',repo:'oak',day:today,homeward:'invalid'}]}));
assert(post.read().lights.every(l=>!('homeward'in l)));
assert.match(duskPrint(),/aria-hidden="true"/);
assert.doesNotMatch(duskPrint(),/href|script|style=/i);

// Minimal geometry doubles exercise the real cinematic at both budgets.
// No WebGL, DOM, render loop or wall clock is needed for the gate.
class Vector{set(...xyz){assert(xyz.every(Number.isFinite));this.xyz=xyz;}}
class Resource{
  constructor(props){Object.assign(this,props);this.disposals=0;}
  setAttribute(k,v){this[k]=v;}
  setDrawRange(start,count){assert(count<=this.position.data.length/3);this.count=count;}
  dispose(){this.disposals++;}
}
class Group{
  rotation={};position=new Vector();
  scale={setScalar(n){assert(n>0&&n<1);}};
  add(...children){this.children=children;}
  removeFromParent(){this.removed=true;}
}
class Mesh{constructor(geometry,material){Object.assign(this,{geometry,material});}}
class Buffer{
  constructor(data){this.data=data;}
  setXYZ(i,...xyz){this.data.set(xyz,i*3);}
  setX(i,x){this.data[i]=x;}
}
const T={Group,Color:class{},Line:Mesh,Points:Mesh,BufferGeometry:Resource,Float32BufferAttribute:Buffer,
  BufferAttribute:Buffer,LineBasicMaterial:Resource,ShaderMaterial:Resource};
globalThis.innerHeight=844;
globalThis.devicePixelRatio=2;
for(const mark of ['flower','star'])for(const compact of [false,true])for(const reduced of [false,true]){
  const pattern=sketch(mark);
  assert.equal(new Set(pattern.points.map(p=>p.join(','))).size,7);
  assert.equal(pattern.lines.length,mark==='star'?8:119);
  const scene=new Group(),camera={position:new Vector(),aspect:compact?390/844:1220/810,lookAt(){}};
  const stage=seventhDusk(T,{scene,mark,compact,reduced,gate:{x:10,z:-8,yaw:.35},lang:'ko'});
  const [root]=scene.children;
  assert.equal(root.children.length,2);
  const [line,sparks]=root.children;
  assert.equal(sparks.geometry.strength.data.length,compact?71:127);
  const frame=t=>stage.frame(t,camera,new Vector());
  assert(frame(0));
  const initial=camera.position.xyz;
  assert(frame(5));
  assert.equal(line.geometry.count,pattern.lines.length);
  assert(sparks.geometry.position.data.every(Number.isFinite));
  assert(sparks.geometry.strength.data.some(v=>v>.5));
  if(reduced)assert.deepEqual(camera.position.xyz,initial);
  else assert.notDeepEqual(camera.position.xyz,initial);
  assert(!frame(8));
  stage.dispose();stage.dispose();
  assert(root.removed);
  for(const {geometry,material} of root.children){
    assert.equal(material.disposals,1);assert.equal(geometry.disposals,1);
  }
  let released=0;
  const lantern=seventhDusk(T,{scene,mark,compact,reduced,gate:{x:10,z:-8,yaw:.35},shared:true,onDispose(){released++;}});
  const [small]=scene.children,glow=small.children[1].geometry;
  assert.equal(glow.strength.data.length,43);
  lantern.tick(4.5);
  const pose=glow.position.data.slice();
  lantern.hide();assert.equal(small.visible,false);
  lantern.tick(8);assert.equal(small.visible,true);
  assert(glow.strength.data.some(v=>v>.5),'the small lantern lasts throughout the dialogue');
  if(reduced)assert.deepEqual(glow.position.data,pose);
  else assert.notDeepEqual(glow.position.data,pose);
  lantern.dispose();lantern.dispose();lantern.tick(1);
  assert(small.removed);
  assert.equal(released,1);
  for(const {geometry,material} of small.children){
    assert.equal(material.disposals,1);assert.equal(geometry.disposals,1);
  }
}
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
for(const file of ['assets/seventh-homeward.js','assets/seventh-dusk.js']){
  assert.doesNotMatch(source(file),/\b(fetch|localStorage|setTimeout|setInterval|requestAnimationFrame)\b/);
}
assert.match(source('assets/seventh-runtime.js'),/if\(!api\.film\)api\.homewardEvent/);
assert.match(source('index.html'),/storage:FILM\?null/);
console.log('Rin’s Way Home: public clues, branch continuity, local replies, film isolation and reversible effects passed.');
