import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mealClock,inClearing,MEAL_SECONDS} from '../assets/park-friends.js';
import {dayPlan,finishErrand,resetErrand,commuter} from '../assets/resident-day.js';
import {residentPastime,consultTablet} from '../assets/resident-life.js';
import {createStarlightRoutes} from '../assets/starlight-routes.js';

assert.ok(inClearing(0,2.67)&&inClearing(0,5.35));
assert.ok(!inClearing(0,9)&&!inClearing(3.2,2)&&!inClearing(0,-3));
const meal=mealClock();
assert.equal(meal.step(.1),MEAL_SECONDS);
for(let i=0;i<32;i++){
  assert.ok(meal.hungry&&meal.give()&&!meal.hungry&&!meal.give());
  assert.equal(meal.step(-1),0);
  assert.equal(meal.step(50),.15,'a slow frame cannot skip supper');
  for(let j=0;j<90;j++)meal.step(.1);
  assert.ok(meal.hungry);
}

const cast=['sol','jun','nari','tae','rin','mira','kai','noa','auri'].map((id,index)=>({
  res:{id},house:{index},home:{x:index*9,z:81},bub:{speaking:false}
}));
const [sol,jun,nari,tae,rin]=cast;
const plan=(live,part)=>dayPlan(live,cast,part,192,()=>({x:14,z:-6}));
assert.equal(plan(sol,'morn').kind,'walk');
assert.equal(plan(rin,'morn').kind,'library');
assert.equal(plan(nari,'eve').kind,'flowers');
assert.equal(plan(tae,'eve').kind,'market');
assert.notEqual(plan(sol,'eve').z,plan(tae,'eve').z);
assert.equal(plan(rin,'night'),null);
assert.equal(plan({...tae,house:null},'day'),null);
for(const owner of ['_stroll','_pNear','_joy','_meeting','_joinWalk','_commute','_rt','_rest']){
  assert.equal(plan({...rin,[owner]:true},'morn'),null);
}
const lunch=plan(tae,'day');
tae._dayPart='day';
finishErrand(tae,lunch,7);
assert.equal(residentPastime(tae,10),'lunch');
assert.equal(plan(tae,'day'),null,'once per phase');
assert.equal(residentPastime({...tae,_gt:1},10),null);
resetErrand(tae,10);
assert.equal(tae._rp,10);
assert.equal(residentPastime(tae,10),'count');
jun._atHome=true;
assert.equal(plan(jun,'night'),null,'wait for the host to return');
sol._atHome=true;
const visit=plan(jun,'night');
assert.equal(plan(sol,'night').kind,'host');
assert.equal(visit.host,sol);
assert.ok(Math.abs(visit.x-sol.home.x)>1.8);
finishErrand(jun,visit,30);
assert.equal(jun._facePeer,sol);
assert.equal(residentPastime(jun,32),null);
assert.equal(residentPastime(jun,35),'basket');
assert.equal(plan(jun,'night').kind,'return');
jun._rt={x:12,z:7};
resetErrand(jun,34);
assert.equal(jun._rt.x,12,'other routes survive a sky change');
jun._rt.day=visit;
resetErrand(jun,35);
assert.equal(jun._rt,null);
assert.deepEqual([true,false].map(c=>cast.filter(l=>commuter(l.house.index,c)).length),[2,4]);
const direct=createStarlightRoutes([{x:0,z:0,r:4}],[]).direct;
assert.ok(direct({x:-9,z:0},{x:9,z:0}).some(p=>Math.abs(p.z)>4));

const vec=()=>({set(x,y,z){Object.assign(this,{x,y,z});},copy(p){this.set(p.x,p.y,p.z);}});
const item=()=>({position:vec(),rotation:vec()});
const vega={_tablet:{book:item(),screen:item()},_head:item(),_armL:item(),_armR:item()};
consultTablet(vega,6.4,false,true);
assert.ok(vega._head.rotation.x<-.25&&vega._armL.rotation.x<-2);
consultTablet(vega,6.4,true,true);
assert.equal(Math.abs(vega._head.rotation.x),0);
assert.equal(vega._tablet.raised,false);

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.match(html,/nearSupper.*shareSupper\(/);
assert.match(html,/if\(!REDUCED\).*'residents:bicycles'/);
for(const module of ['park-friends','resident-day','street-life']){
  const source=readFileSync(new URL('../assets/'+module+'.js',import.meta.url),'utf8');
  assert.doesNotMatch(source,/setInterval|setTimeout|requestAnimationFrame|addEventListener|fetch\(/);
}
console.log('Living day passed (feed cycle, visitor priority, work, outings, home visits and stargazing)');
