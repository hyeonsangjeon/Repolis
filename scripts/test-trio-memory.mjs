import assert from 'node:assert/strict';
import {createTrioMemory} from '../assets/trio-memory.js';

const key='repolis.trio.v1';
const empty=(today,pageOnly=false)=>({today,pageOnly,lastVisit:null,familiar:false,yesterday:false,
  met:{rin:null,nari:null,vega:null},memories:[]});
const all=['rin','nari','vega'];
let date=new Date(2026,11,31,23,59),writes=0;
const now=()=>date, store=new Map([['repolis.starless.v1','independent']]);
const storage={
  getItem(k){return store.get(k)??null;},
  setItem(k,data){writes++;store.set(k,data);},
  removeItem(k){store.delete(k);}
};
const open=()=>createTrioMemory({storage,now,isPublicRepo:repo=>repo==='public-house'});
const a=open(),b=open();
assert.equal(store.has(key),false);
assert.deepEqual(a.snapshot(),empty('2026-12-31'));
assert.equal(a.visit(),true);
assert.equal(b.visit(),false);
assert.equal(a.meet('rin'),true);
assert.equal(b.meet('nari'),true);
assert.equal(a.meet('rin'),false);
assert.deepEqual(open().snapshot(),empty('2026-12-31')); // Same-day refresh is not yesterday.
assert.equal(a.remember('snow',null,['rin']),true);
assert.equal(b.remember('snow',null,['nari','rin']),true);
assert.equal(a.remember('snow',null,['rin','nari']),false);
assert.equal(b.remember('first','public-house',all),true);
assert.equal(writes,6);
const before=b.snapshot();
assert.deepEqual(before.memories,[
  {day:'2026-12-31',kind:'first',repo:'public-house',actors:all},
  {day:'2026-12-31',kind:'snow',repo:null,actors:['rin','nari']},
]);
assert.throws(()=>{before.memories[0].actors.push('vega');},TypeError);
assert.throws(()=>{before.memories[0].kind='rain';},TypeError);
assert.throws(()=>{before.met.rin='2025-01-01';},TypeError);
assert.throws(()=>{before.memories.length=0;},TypeError);
assert.throws(()=>{before.yesterday=true;},TypeError);

date=new Date(2027,0,1,0,1);
const returned={today:'2027-01-01',pageOnly:false,lastVisit:'2026-12-31',familiar:true,yesterday:true,
  met:{rin:'2026-12-31',nari:'2026-12-31',vega:null},memories:before.memories};
assert.deepEqual(a.snapshot(),returned);
assert.equal(b.meet('vega'),true);
assert.equal(a.visit(),false);
assert.deepEqual(open().snapshot(),returned);
assert.equal(a.remember('snow',null,all),true);
assert.equal(before.memories.length,2);
date=new Date(2027,0,3);
assert.equal(b.snapshot().yesterday,false);
assert.equal(b.snapshot().lastVisit,'2027-01-01');
assert.deepEqual(b.snapshot().met,{rin:'2026-12-31',nari:'2026-12-31',vega:'2027-01-01'});
assert.equal(b.snapshot().memories[0].day,'2027-01-01');
date=new Date(2027,0,14);
assert.equal(a.snapshot().memories.length,1);
assert.equal(a.snapshot().met.rin,null);
date=new Date(2027,0,15);
assert.deepEqual(a.snapshot(),empty('2027-01-15'));
assert.equal(a.clear(),true);
assert.deepEqual(b.snapshot(),empty('2027-01-15'));
assert.deepEqual([...store],[['repolis.starless.v1','independent']]);

// Only the caller's current public catalog and reviewed vocabulary can be written.
for(const id of ['__proto__','mira','',undefined,null,{}])assert.equal(b.meet(id),false);
for(const args of [
  ['x',null,all], ['rain','another-house',all], ['home',null,[]], ['home',null,['rin','rin']],
  ['home',null,['vega','any']], ['night',null,new Array(1)], ['sky',null,'rin'],
  ['first',{repo:'public-house'},all],['release','public-house',{text:'free form'}],
])assert.equal(a.remember(...args),false);
assert.equal(store.has(key),false);
const noCatalog=createTrioMemory({storage,now});
assert.equal(noCatalog.remember('first','public-house',all),false);
const lenient=createTrioMemory({storage,now,isPublicRepo:()=>true});
for(const slug of ['','.', '..','owner/repo','a b','a\n','한글','a'.repeat(101)])
  assert.equal(lenient.remember('star',slug,all),false);
assert.equal(a.remember('first','public-house',all),true);
assert.equal(noCatalog.snapshot().memories.length,0); // The project left the catalog.
assert.equal(a.remember('walk',null,['vega']),true);
assert.equal(a.snapshot().familiar,false); // An autonomous walk doesn't record a visitor.

// Invalid / out-of-window and unexpected fields cannot reach the snapshot or next write.
for(const raw of ['{','null','[]','x'.repeat(4097),JSON.stringify({visits:[],memories:Array(13).fill(null)})]){
  store.set(key,raw);
  assert.deepEqual(a.snapshot(),empty('2027-01-15'));
}
date=new Date(2027,2,2);
const row={day:'2027-03-01',kind:'garden',repo:null,actors:all,text:'never store this'};
store.set(key,JSON.stringify({
  visits:[row,{...row,day:'2027-03-03'},{...row,day:'2026-13-10'}],
  memories:[row,{...row,day:'2027-02-29'}, {...row,day:'2026-13-10'}, {...row,repo:'missing'}, {...row,kind:'any'},null],
}));
assert.deepEqual(a.snapshot().memories,[{day:row.day,kind:row.kind,repo:null,actors:all}]);
assert.equal(a.snapshot().yesterday,true);
a.meet('vega');
assert.doesNotMatch(store.get(key),/never store|missing|2027-02-29|2027-03-03|2026-13-10/);

// Worst case stays well below the read cap, even after many days and events.
for(let day=1;day<=30;day++){
  date=new Date(2027,2,day);
  for(const id of all)lenient.meet(id);
  for(let i=1;i<=12;i++)lenient.remember('release',String(i).padStart(100,'X'),all);
}
assert.equal(JSON.parse(store.get(key)).visits.length,14);
assert.equal(lenient.snapshot().memories.length,12);
assert.equal(lenient.snapshot().memories[0].repo,'12'.padStart(100,'X'));
assert.ok(store.get(key).length<4096);
assert.equal(lenient.clear(),true);
assert.deepEqual(open().snapshot(),empty('2027-03-30'));

// A local day can span 23 or 25 hours. Running with TZ=America/New_York
// exercises both changes without depending on the machine's time zone.
for(const [month,day] of [[2,14],[10,7]]){
  date=new Date(2027,month,day,0,1);
  const local=createTrioMemory({now});
  local.visit();
  date=new Date(2027,month,day+1,0,1);
  assert.equal(local.snapshot().yesterday,true);
}

// A quota error can't undo yesterday's visit or today's in-memory events.
date=new Date(2027,4,2);
a.meet('nari');
date=new Date(2027,4,3);
const full=createTrioMemory({storage:{...storage,setItem(){throw Error('quota');}},now});
assert.equal(full.snapshot().pageOnly,false);
full.remember('home',null,['rin']);
assert.equal(full.snapshot().pageOnly,true);
assert.equal(full.snapshot().met.nari,'2027-05-02');
assert.equal(full.snapshot().memories[0].kind,'home');
assert.equal(open().snapshot().memories.length,0);
assert.equal(full.clear(),true);
assert.deepEqual(full.snapshot(),empty('2027-05-03'));

for(const unavailable of [null,
  {getItem(){throw Error('blocked');},removeItem(){throw Error('blocked');}},
  {getItem:()=>null,setItem(){throw Error('quota');},removeItem(){}}
]){
  date=new Date(2028,1,29);
  const local=createTrioMemory({storage:unavailable,now});
  local.meet('vega');
  local.remember('sky',null,['vega']);
  date=new Date(2028,2,1);
  assert.equal(local.snapshot().met.vega,'2028-02-29');
  assert.equal(local.snapshot().yesterday,true);
  assert.equal(local.snapshot().pageOnly,true);
  assert.equal(local.snapshot().memories.length,1);
  const cleared=local.clear();
  assert.deepEqual(local.snapshot(),empty('2028-03-01',!unavailable||!cleared));
}
console.log('Trio memory: distinct local days, encounters, events, catalog guard, retention, tabs, reset and private mode passed');
