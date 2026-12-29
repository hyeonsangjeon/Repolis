// Deterministic Seoul clock and an actual in-memory SQLite database. No
// network, visitor data, WebGL, browser storage or agent credentials.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {
  residents, planWords, planDay, planSlot, bondKey, advancePlans, plansValid
} from '../assets/resident-plans.js';
import {ResidentPlans} from '../cloudflare/src/resident-plans.js';

const slot=6*3600000, day=4*slot;
const morning=Date.parse('2026-12-29T06:00:00+09:00');
const latest=now=>({day:planDay(now),repo:'public-home',kind:'bot',number:54});
const voices={hints:{remi:'inspect',nari:'garden',vega:'home'}};
const nextAt=p=>Date.parse(p.dueDay+'T00:00:00+09:00')+p.dueSlot*slot;
const owned=(a,b)=>Object.hasOwn(a,b);

assert.equal(planDay(morning-slot-1),'2026-12-28');
assert.equal(planDay(morning-slot),'2026-12-29');
assert.deepEqual([-1,0,1,2,3].map(n=>planSlot(morning+n*slot)),[0,1,2,3,0]);
assert.equal(planSlot(morning-1),0);
assert.throws(()=>advancePlans(null,NaN),RangeError);
assert.equal(bondKey('remi','nari'),'nari:remi');
assert.deepEqual(planWords.hints.remi,['repair','inspect','visit']);

// A new invitation gives the other resident an opportunity to respond.
const start=advancePlans(null,morning);
assert.ok(plansValid(start,morning));
assert.equal(start.promise.status,'proposed');
assert.equal(start.people[start.promise.by].partner,start.promise.with);
assert.deepEqual(advancePlans(start,morning+11),start);
assert.deepEqual(advancePlans(start,morning-slot),start,'clock rewind preserves current book');
const accepted=advancePlans(start,nextAt(start.promise));
assert.equal(accepted.promise.status,'accepted');
assert.equal(accepted.promise.by,start.promise.by);
assert.equal(start.promise.status,'proposed','pure plan does not modify caller state');
assert.equal(accepted.news[0].kind,'accepted');

// Compatible action hints can change the proposed plan. Bad weather delays
// the meeting once. A second storm moves the friends indoors.
const joint=advancePlans(start,morning,voices);
assert.deepEqual([joint.promise.by,joint.promise.with,joint.promise.kind],['nari','remi','garden']);
assert.equal(joint.promise.status,'accepted');
assert.equal(joint.promise.guided,true);
assert.equal(joint.people.vega.activity,'home');
assert.equal(joint.directed,true);
assert.deepEqual(advancePlans(joint,morning+1,voices),joint);
assert.deepEqual(advancePlans(joint,morning+2,{hints:{rin:'record',vega:'visit'}}),joint);
const rain=advancePlans(joint,nextAt(joint.promise),{weather:'rain',hints:{rin:'record',vega:'visit'}});
assert.equal(rain.promise.status,'postponed');
assert.equal(rain.promise.reason,'weather');
assert.equal(rain.people.nari.place,'workshop');
assert.equal(rain.next.by,'rin','a new invitation cannot cancel existing plans');
assert.equal(rain.garden,0);
assert.equal(rain.bonds['nari:remi'],0);
const sheltered=advancePlans(rain,nextAt(rain.promise),{weather:'snow'});
assert.equal(sheltered.promise.status,'done');
assert.equal(sheltered.people.remi.place,'workshop');
assert.equal(sheltered.people.nari.partner,'remi');
assert.equal(sheltered.people.nari.progress,1);
assert.equal(sheltered.bonds['nari:remi'],1);
assert.equal(sheltered.garden,1);
const clear=advancePlans(rain,nextAt(rain.promise),{weather:'clear'});
assert.equal(clear.people.remi.place,'garden');
assert.equal(clear.people.remi.memories[0].kind,'done');
assert.equal(clear.people.nari.mood,'glad');
assert.equal(clear.people.vega.memories.some(e=>e.by==='nari' && e.with==='remi'),false);
const queued=advancePlans(clear,nextAt(clear.promise)+slot);
assert.equal(queued.promise.by,'rin');
assert.equal(queued.promise.with,'vega');
assert.equal(queued.next,null);
assert.equal(queued.promise.guided,true);

// Work hours and the response to an invitation straddling KST midnight.
const supper=morning+2*slot, invitation=advancePlans(null,supper);
const sleep=advancePlans(invitation,supper+slot);
assert.equal(sleep.promise.reason,'rest');
assert.ok(residents.every(id=>sleep.people[id].activity==='home'));
assert.equal(advancePlans(sleep,supper+2*slot).promise.status,'accepted');

// Only fixed categories and public address metadata survive a GitHub event.
const event={...latest(morning),title:'visitor-secret',body:'visitor-secret',branch:'visitor-secret'};
const report=advancePlans(null,morning,{events:[event,event],hints:{remi:'inspect'}});
assert.equal(report.promise.by,'remi');
assert.equal(report.promise.guided,false,'a patrol is not a negotiation');
assert.equal(report.people.remi.activity,'inspect');
assert.equal(report.people.remi.repo,event.repo);
assert.equal(report.signals.length,1);
assert.equal(report.news.filter(n=>n.kind==='bot').length,1);
assert.equal(JSON.stringify(report).includes('visitor-secret'),false);
assert.deepEqual(advancePlans(report,morning,{events:[event]}),report);
const failed=advancePlans(report,morning,{events:[{...event,kind:'ci'}]});
assert.equal(failed.news[0].kind,'ci');
assert.equal(failed.news[0].number,54);
const merged=advancePlans(failed,morning,{events:[{...event,kind:'merge'}]});
assert.equal(merged.news[0].by,'rin');
assert.equal(merged.people.rin.repo,'public-home');
assert.equal(JSON.stringify(merged).includes('visitor-secret'),false);
assert.deepEqual(advancePlans(merged,morning,{events:[
  {...event,day:'2026-12-22'},{...event,day:'2026-12-30'}, {...event,day:'2026-02-31'},
  {...event,repo:'../private'}, {...event,repo:'...'}, {...event,repo:'two/accounts'},
  {...event,number:'54'}, {...event,number:-1}, {...event,kind:'constructor'}, null
],hints:{vega:'read-all',remi:'delete',visitor:'inspect'},weather:'unexpected'}),merged);

// Catchup is replayable with the same clock, even across New Year. Never
// backdate a signal or extrapolate a present storm to absent days.
let live=report;
for (let i=1;i<=28;i++) live=advancePlans(live,morning+slot*i);
assert.deepEqual(advancePlans(report,morning+7*day),live);
const muchLater=morning+3650*day;
const caughtUp=advancePlans(report,muchLater,{events:[latest(muchLater)],weather:'rain'});
assert.ok(plansValid(caughtUp,muchLater));
assert.equal(caughtUp.rev-report.rev,28);
assert.equal(caughtUp.signals.length,1);
assert.equal(caughtUp.signals[0].day,planDay(muchLater));
assert.ok(caughtUp.news.every(e=>Date.parse(e.day)>=Date.parse(planDay(muchLater))-7*day));
assert.ok(caughtUp.news.every(e=>e.kind!=='postponed'||e.day===planDay(muchLater)));
assert.deepEqual(advancePlans(caughtUp,muchLater,{events:[latest(muchLater)],weather:'rain'}),caughtUp);

// Frequent notifications must not crowd quieter dreams out. Exercise the
// maximum repository basename length, bounded personal history and byte cap.
let state;
for (let t=0;t<240;t++) {
  const now=morning+t*slot;
  const events=Array.from({length:18},(_,i)=>({
    ...latest(now),repo:'a'.repeat(96)+String(i).padStart(4,'0'),number:2147483647-t*18-i
  }));
  const hints=planSlot(now)===1?{...voices.hints,rin:'record'}:{remi:'inspect'};
  state=advancePlans(state,now,{events,hints,weather:t%9===0?'snow':'clear'});
  assert.ok(plansValid(state,now));
  assert.deepEqual(advancePlans(state,now,{events:events.reverse(),hints}),state);
  assert.ok(Buffer.byteLength(JSON.stringify(state))<=12288);
  assert.ok(state.signals.length<=8 && state.news.length<=8);
  for (const id of residents) {
    const person=state.people[id];
    if (person.partner) assert.equal(state.people[person.partner].partner,id);
    assert.ok(person.memories.length<=4);
    assert.equal(owned(person,'repo'),person.place==='house');
  }
}
assert.equal(state.garden,3);
assert.equal(state.ornament,3);
assert.ok(residents.every(id=>state.people[id].progress>0));
assert.ok(Object.values(state.bonds).every(level=>level<=10));

for (const corrupt of [
  s=>s.people.rin.chat='private', s=>s.people.vega.partner='unknown',
  s=>s.news[0].repo='../a', s=>s.news[0].line='Forged', s=>s.people.remi.memories[0].task='bad',
  s=>s.signals[0].repo='https://github.com', s=>s.bonds['rin:vega']=11,
  s=>s.promise.dueDay='2099-12-29', s=>s.garden=Infinity, s=>s.slot=-1
]) {
  const invalid=structuredClone(state);
  corrupt(invalid);
  assert.equal(plansValid(invalid),false);
  assert.deepEqual(advancePlans(invalid,morning),start,'untrusted local storage resets cleanly');
}

const fixture=()=>{
  const db=new DatabaseSync(':memory:');
  let fail=false, writes=0;
  const sql={exec(statement,...args){
    if (statement.startsWith('INSERT')) {
      if (fail) throw new Error('quota');
      writes++;
    }
    const rows=db.prepare(statement).all(...args);
    return {toArray:()=>rows};
  }};
  return {sql, db, fail:value=>fail=value, writes:()=>writes};
};
const home=fixture(),other=fixture();
try {
  const worker=new ResidentPlans(home.sql);
  assert.equal(worker.read(morning),null);
  assert.deepEqual(worker.advance(morning),start);
  assert.deepEqual(worker.advance(morning,voices),joint);
  assert.equal(home.writes(),2);
  assert.equal(new ResidentPlans(other.sql).read(morning),null);
  const cold=new ResidentPlans(home.sql);
  assert.deepEqual(cold.read(muchLater),joint,'a public read cannot advance promises');
  assert.deepEqual(cold.advance(morning,voices),joint);
  assert.equal(home.writes(),2,'no-op tick does not write');
  home.fail(true);
  assert.throws(()=>cold.advance(nextAt(joint.promise)),/quota/);
  assert.deepEqual(cold.read(),joint);
  home.fail(false);
  const done=cold.advance(nextAt(joint.promise));
  assert.equal(done.garden,1);
  assert.equal(worker.advance(nextAt(joint.promise)).garden,1);
  assert.equal(home.writes(),3,'a retry awards friendship once');
  assert.deepEqual(new ResidentPlans(home.sql).read(),done);
  home.db.exec("UPDATE resident_plans SET book='{}'");
  assert.throws(()=>worker.advance(muchLater),/invalid resident book/);
  assert.equal(home.writes(),3);
} finally {
  home.db.close();
  other.db.close();
}
console.log('Resident plans passed · negotiated promises, KST catchup, public events, bounded memories and SQLite recovery');
