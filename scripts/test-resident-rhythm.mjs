import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advancePlans,plansValid,residents} from '../assets/resident-plans.js';
import {doorstepPause,finishErrand,resetErrand} from '../assets/resident-day.js';
import {residentPastime,posePastime,poseExpression,clearPastime,consultTablet} from '../assets/resident-life.js';
import {rhythmCard,rhythmForecast,habitGreeting,sunsetStop} from '../assets/resident-rhythm.js';

const now=Date.parse('2026-12-31T11:00+09:00'),source=advancePlans(null,now,{weather:'clear'});
const saved=JSON.stringify(source);
const forecast=(part,weather='clear',s=source)=>rhythmForecast(s,part,weather,'en');
for(const part of ['morn','day','eve','night']){
  for(const sky of ['clear','snow','rain']){
    const cards=forecast(part,sky);
    assert.deepEqual(Object.keys(cards),residents);
    for(const id of residents){
      const en=cards[id],ko=rhythmCard(source,id,'ko',part,sky);
      assert.equal(en.activity,ko.activity);
      assert.equal(en.mood,ko.mood);
      assert.ok(!/[가-힣]/.test(en.label+en.line));
      assert.match(ko.label,/[가-힣]/);
      assert.match(ko.line,/[가-힣]/);
    }
  }
}
assert.equal(JSON.stringify(source),saved,'a visitor never advances or mutates the town diary');
assert.equal(forecast('morn').rin.activity,'breakfast');
assert.equal(forecast('day').nari.activity,'garden');
assert.equal(forecast('eve').rin.activity,'market');
assert.equal(forecast('night').rin.activity,'sleep');
assert.equal(forecast('night').vega.activity,'chart');
assert.equal(forecast('night','snow').vega.activity,'shelter');
const failed=advancePlans(null,now,{events:[{day:source.day,kind:'ci',repo:'bookshop',number:8}]});
assert.equal(forecast('day','clear',failed).remi.mood,'worried');
assert.equal(forecast('day','clear',failed).remi.line.includes('bookshop'),false);
assert.notEqual(forecast('day','clear',advancePlans(failed,now+86400000)).remi.mood,'worried');

// Allow a real promise to slip in bad weather, then be kept indoors.
const start=advancePlans(null,now,{hints:{nari:'garden',remi:'inspect'}});
assert.equal(start.promise.status,'accepted');
const due=s=>Date.parse(s.promise.dueDay)+s.promise.dueSlot*6*3600000-9*3600000;
const rainy=advancePlans(start,due(start),{weather:'rain'});
assert.equal(rainy.promise.status,'postponed');
assert.equal(forecast('day','rain',rainy).nari.mood,'wistful');
const done=advancePlans(rainy,due(rainy),{weather:'rain'});
assert.ok(plansValid(done));
assert.equal(done.promise.status,'done');
assert.equal(forecast('day','rain',done).nari.mood,'bright');
assert.equal(forecast('eve','clear',done).nari.bond,1);
assert.equal(forecast('eve','clear',done).nari.friend,'remi');
assert.match(forecast('eve','clear',done).nari.line,/Rémi/);
const ties=structuredClone(done);
ties.bonds['rin:nari']=1;
assert.equal(forecast('eve','clear',ties).nari.friend,'remi','current partner breaks a tie');
ties.bonds['rin:nari']=2;

const actor=(id,index,x=0)=>({res:{id},house:{index},group:{position:{x,z:0}},bub:{speaking:false},_ph:1});
const rin=actor('rin',4),nari=actor('nari',2,9),cast=[rin,nari];
const friendCards=forecast('eve','clear',ties);
rin._rhythm=friendCards.rin;
assert.equal(sunsetStop({...rin,_rhythm:forecast('eve','snow',ties).rin},cast).kind,'shelter');
for(const key of ['_pNear','_commute','_rest','_stroll','_joy','_meeting','_joinWalk','_rt']){
  assert.equal(sunsetStop({...rin,[key]:true},cast),null);
  assert.equal(doorstepPause({...rin,[key]:true},'morn',3,[],null),false);
  assert.equal(sunsetStop(rin,[{...nari,[key]:true}]).host,undefined,'pack bread, leave a busy friend alone');
}
const supper=sunsetStop(rin,cast);
assert.equal(supper.host,nari);
assert.equal(supper.x,6.8);
rin.group.position.x=supper.x;
finishErrand(rin,supper,11);
assert.equal(rin._facePeer,nari);
assert.equal(nari._facePeer,rin);
assert.equal(residentPastime(rin,12),null);
assert.equal(residentPastime(rin,14),'basket');
resetErrand(rin,20);
assert.equal(doorstepPause(rin,'morn',22,[],null),true);
assert.equal(residentPastime(rin,23),'breakfast');
assert.match(habitGreeting(rin,'ko'),/차도/);
assert.equal(doorstepPause(rin,'morn',45,[],null),false,'one tray per dawn');
resetErrand(rin,46);

const seat={_residentHome:'rin',x:6.8,z:1};
rin._atHome=true;
const nap=(seats,occupied=null,compact=false)=>doorstepPause(rin,'night',47,seats,occupied,compact);
assert.equal(nap([]),false);
assert.equal(nap([seat],seat),false,'the visitor owns this seat');
assert.equal(nap([{...seat,_occ:nari}]),false);
const taken={_occ:{_rest:{nap:true}}};
assert.equal(nap([taken,taken,seat],null,true),false);
assert.equal(nap([taken,taken,taken,seat]),false);
assert.equal(nap([seat]),true);
assert.equal(seat._occ,rin);
assert.equal(habitGreeting(rin,'en'),null);
rin._rest.phase='sit';
assert.match(habitGreeting(rin,'en'),/dream/);
assert.equal(residentPastime(rin,50),'nap');
assert.notEqual(residentPastime({...rin,_pNear:true},50),'nap');
const vec=()=>({x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});},copy(p){this.set(p.x,p.y,p.z);},setScalar(x){this.x=this.y=this.z=x;}});
const part=()=>({rotation:vec(),position:vec(),scale:vec()});
Object.assign(rin.group,{_head:part(),_armL:part(),_armR:part(),_jobProp:{visible:true}});
const usual={},napProp={},face={geometry:usual};
const craft=rin._craft={face,usual,faces:{joy:{},asleep:{},concern:{},wonder:{}},item:part(),elapsed:0,nap:napProp};
for(let i=0;i<600;i++){
  posePastime(rin,50+i/60,1/60,{x:6,z:1},true);
  poseExpression(rin,50+i/60,'dozy',1,true);
  if(i>30)assert.equal(craft.item.geometry,napProp);
  assert.equal(face.geometry,craft.faces.asleep);
  clearPastime(rin);
  assert.equal(face.geometry,usual);
  assert.equal(rin.group._jobProp.visible,true);
  assert.equal(rin.group._head.rotation.x,0);
}
rin._rest=null;
for(const [mood,name] of [['bright','joy'],['worried','concern'],['wistful','concern'],['curious','wonder']]){
  poseExpression(rin,21,mood,19**2,true);
  assert.equal(face.geometry,usual);
  poseExpression(rin,21,mood,19**2,false);
  assert.equal(face.geometry,craft.faces[name]);
  clearPastime(rin);
}
const vega={_tablet:{book:part(),screen:part()},_head:part(),_armL:part(),_armR:part()};
consultTablet(vega,6.4,false,true,forecast('night','rain').vega);
assert.equal(Math.abs(vega._head.rotation.x),0,'cloud cover keeps Vega reading');
consultTablet(vega,6.4,false,true,forecast('night').vega);
assert.ok(vega._head.rotation.x<-.25);
consultTablet(vega,6.4,true,true);
assert.equal(vega._tablet.raised,false);
for(const name of ['resident-day','resident-life','resident-rhythm']){
  const js=readFileSync(new URL('../assets/'+name+'.js',import.meta.url),'utf8');
  assert.doesNotMatch(js,/setInterval|setTimeout|requestAnimationFrame|addEventListener|fetch\(|localStorage|sessionStorage/);
}
console.log('Resident rhythm passed (two languages, meals, visitor seats, naps, weather, promises, empathy and pose reset)');
