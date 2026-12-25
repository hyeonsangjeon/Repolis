import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTrioMemory} from '../assets/trio-memory.js';
import {houseNews} from '../assets/house-garden.js';
import {friends,makeRoom,outingLines,outingTitle,planOuting,welcomeBack} from '../assets/trio-life.js';

const repo='quiet-house';
const then=new Date(2026,11,25,23,55),next=new Date(2026,11,26,0,5);
const first=new Date('2026-12-25T00:00:00Z').getTime();
const catalog=(facts={})=>({repo,house:facts,news:houseNews({stars:1,...facts},first,true)||{}});
const news=[catalog({garden:{id:1,star:'2026-12-25',first:'2026-12-25'}})];
let time=then;
const open=()=>createTrioMemory({now:()=>time,isPublicRepo:s=>s===repo});
const play=(memory,options={})=>planOuting({diary:memory.snapshot(),news:[],setting:'snow',...options});
function checkTurns(plan){
  for(const lang of ['en','ko']){
    const lines=outingLines(plan,lang);
    assert.equal(lines.length,plan.recall?4:3);
    assert.deepEqual(new Set(lines.map(t=>t.speaker)),new Set(friends));
    assert.ok(lines.every((t,i)=>t.line.trim()&&t.line.length<=80&&t.action&&t.speaker!==lines[i-1]?.speaker));
    assert.ok(lines.every(t=>lang==='ko'?/[가-힣]/.test(t.line):!/[가-힣]/.test(t.line)));
    assert.ok(outingTitle(plan.kind,lang));
  }
}
for(const [choice,leader] of [['garden','nari'],['record','rin'],['sign','vega']]){
  time=then;
  const memory=open();
  for(const id of friends)memory.meet(id);
  memory.remember(choice,repo,friends);
  const keepsake={choice,day:'2026-12-25',repo};
  assert.equal(welcomeBack(leader,memory.snapshot(),'ko'),'');
  assert.equal(play(memory,{keepsake}).repo,null,'a new tab today is not a return tomorrow');
  time=next;
  for(const lang of ['ko','en']){
    const hello=friends.map(id=>welcomeBack(id,memory.snapshot(),lang));
    assert.equal(new Set(hello).size,3);
    assert.ok(hello.every(line=>/어제|yesterday/.test(line)));
  }
  const promise=play(memory,{keepsake,opening:true,news});
  assert.equal(promise.revisit,true);
  checkTurns(promise);
  const trip=play(memory,{keepsake,news});
  assert.deepEqual(trip,{leader,kind:'walk',theme:choice,repo});
  checkTurns(trip);
  assert.equal(play(memory,{keepsake:{...keepsake,day:'2026-12-26'},news}).kind,'first');
  assert.equal(play(memory,{keepsake:null,news}).kind,'first');
  memory.remember(trip.kind,trip.repo,friends);
  assert.equal(play(memory,{keepsake,news}).kind,'first','do not revisit the same lamp twice');
  memory.remember('first',repo,friends,'2026-12-25');
  assert.equal(play(memory,{news}).repo,null,'first star is not also a generic star outing');
}
time=then;
const replay=open();
replay.meet('nari');
for(const choice of ['garden','record','garden'])replay.remember(choice,repo,friends);
time=next;
assert.deepEqual(replay.snapshot().memories.map(e=>e.kind),['garden']);
assert.match(welcomeBack('nari',replay.snapshot(),'ko'),/어제 같이 켠 정원등/);
const updates=open();
const release=day=>play(updates,{news:[catalog({release_tag:'v1',release_date:day})]});
const prev=release('2026-12-20');
assert.equal(prev.sourceDay,'2026-12-20');
updates.remember(prev.kind,prev.repo,friends,prev.sourceDay);
assert.equal(release('2026-12-20').repo,null);
assert.equal(release('2026-12-23').kind,'release');
assert.equal(updates.remember('release',repo,friends,'2026-02-30'),false);
assert.equal(updates.remember('garden',repo,friends,'2026-12-22'),false);
updates.remember('release',repo,friends,'2026-12-23');
assert.equal(release('2026-12-23').repo,null);
const other=play(updates,{news:[{...catalog({release_tag:'v2',release_date:'2026-12-24'}),repo:'second-house'}]});
assert.equal(other.leader,'nari');
assert.match(outingLines(other,'ko')[0].line,/아까 그 집/);
checkTurns(other);
const building=open();
building.remember('build',repo,friends,'2026-12-22');
const otherLot=play(building,{news:[{...catalog({created:'2026-12-23'}),repo:'second-house'}]});
assert.equal(otherLot.another,true);
checkTurns(otherLot);
const memory=open();
assert.equal(play(memory,{news:[catalog()]}).repo,null,'one star is not evidence of a change');
for(const [kind,row] of [
  ['first',news[0]],['star',catalog({garden:{id:1,star:'2026-12-25'}})],
  ['leaves',catalog({garden:{id:1,leaves:'2026-12-25'}})],
  ['thanks',catalog({garden:{id:1,thanks:'2026-12-25'}})],
  ['release',catalog({release_tag:'1.0',release_date:'2026-12-22'})],
  ['build',catalog({created:'2026-12-17'})]
]){
  const trip=play(memory,{news:[row]});
  assert.equal(trip.kind,kind);
  checkTurns(trip);
}
for(const setting of ['snow','rain','day','night']){
  for(const [intents,id] of [[{vega:'home'},'vega'],[{nari:'garden'},'nari'],[{rin:'inspect'},'rin']]){
    const trip=play(memory,{opening:true,setting,news,intents});
    assert.equal(trip.leader,id);
    assert.ok([setting,'walk'].includes(trip.kind));
    checkTurns(trip);
  }
  const topics=new Set();
  for(let i=0;i<8;i++){
    const p=play(memory,{setting,round:i});
    checkTurns(p);topics.add(p.kind);
    memory.remember(p.kind,p.repo,friends);
  }
  assert.ok(topics.size>=3);
}
const at=(x,arrived=false)=>({group:{position:{x,z:0}},arrived});
const fixed=at(2,true),free=at(2);
makeRoom([fixed,free],()=>{});
assert.deepEqual(fixed.group.position,{x:2,z:0});
assert.ok(Math.abs(free.group.position.x-2)>=1.42-1e-8);
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const walking=html.slice(html.indexOf('const trioTown='),html.indexOf('function preparePlazaTalk('));
// Replay the actual stop picker on rotated house lots. The centre strip
// through the front gate should stay open, even for a diagonal facade.
class Point {
  constructor(x,y,z){Object.assign(this,{x,y,z});}
  distanceToSquared(q){return (this.x-q.x)**2+(this.z-q.z)**2;}
}
const pick=new Function('THREE','resolveColliders','walkProps','scenerySeason',
  walking.slice(walking.indexOf('function trioStops('),walking.indexOf('function beginTrioWalk('))+';return trioStops;');
const center=new Point(21,0,-17);
const stops=pick({Vector3:Point},()=>{},{clear:()=>false},'winter');
for(const yaw of [0,Math.PI*.25,Math.PI*.5,Math.PI,5.2]){
  const cast=stops(center,yaw,true);
  assert.equal(cast.length,3);
  for(const p of cast){
    assert.ok(Math.abs((p.x-center.x)*Math.cos(yaw)-(p.z-center.z)*Math.sin(yaw))>=1.3);
    assert.ok(cast.every(q=>q===p||p.distanceToSquared(q)>=4));
  }
}
assert.equal(pick({Vector3:Point},()=>{},{clear:()=>true},'winter')(center,0,true),null);
assert.match(walking,/cityMode==='owner'&&TOWN_PROJECTION.kind==='owner'/);
assert.match(walking,/clearTrioNav\(\)/);
assert.match(walking,/resetTrioPose\(group\)/);
assert.ok(!/setInterval|setTimeout|requestAnimationFrame|fetch\(|_emitMetric\(|new THREE\.(?:Group|Mesh|Texture)/.test(walking));
for(const name of ['life','memory','poses','notebook']){
  const text=readFileSync(new URL('../assets/trio-'+name+'.js',import.meta.url),'utf8');
  assert.doesNotMatch(text,/setInterval|setTimeout|requestAnimationFrame|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
}
console.log('Trio life passed: reunion, keepsakes, garden facts, changing intentions, spacing and local-only follow-up');
