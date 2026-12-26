import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { houseNews } from '../assets/house-garden.js';
import { createTrioMemory } from '../assets/trio-memory.js';
import {
  friends, seals, clueValue, candidates, gardenChoices, availableSouvenirs,
  affinity, localDecision, visitPlan, reunion, createLetters
} from '../assets/seventh-house.js';

// Exercise the shipping owner snapshot without pinning a mutable count, date
// or repository name. A newly refreshed catalog can have no eligible houses.
const origin='foundry-cost-aware-model-routing';
const publicRows=JSON.parse(readFileSync(new URL('../repos.json',import.meta.url),'utf8'))
  .map(r=>({...r,trafficKnown:true}));
const real=candidates(publicRows,[],origin);
const eligible=publicRows.filter(r=>r.stars===0&&seals.some(k=>clueValue(r,k)!==null));
assert.equal(real.length>0,eligible.length>0);
assert.deepEqual(real,candidates(publicRows,[],origin));
assert.ok(real.length<=3);
assert.equal(new Set(real.map(c=>c.kind)).size,real.length);
assert.equal(new Set(real.map(c=>c.repo)).size,real.length);
for(const c of real){
  const r=publicRows.find(h=>h.repo===c.repo);
  assert.ok(r&&!r.private&&!r.archived&&r.stars===0);
  if(eligible.some(h=>h.repo!==origin))assert.notEqual(c.repo,origin);
  const source={clones:'clones',visits:'views',release:'release_tag',quiet:'created'}[c.kind];
  if(['views','clones'].includes(source))assert.ok(r.tracked&&r[source]>0);
  assert.deepEqual(c,{repo:r.repo,kind:c.kind,value:r[source]});
}

const day0='2028-02-29',day1='2028-03-01';
const quiet={repo:'quiet',stars:0,created:day0};
const count={repo:'copies',stars:0,clones:12,views:260,tracked:true,trafficKnown:true};
const viewed={...count,repo:'views',clones:2,views:45,visitors:7};
const tag={repo:'tag',stars:0,release_tag:'v2.0'};
const pool=[quiet,tag,viewed,count];
const picks=candidates(pool);
assert.deepEqual(picks,[
  {repo:'copies',kind:'clones',value:12},
  {repo:'views',kind:'visits',value:45},
  {repo:'tag',kind:'release',value:'v2.0'}
]);
assert.deepEqual(candidates([count,{...count,repo:'tie'}]).map(p=>p.repo),['copies','tie']);
assert.deepEqual(candidates(pool,[count,viewed],'tag'),[{repo:'quiet',kind:'quiet',value:day0}]);
assert.deepEqual(candidates(pool,pool,origin),picks,'all lit permits another walk');
assert.deepEqual(candidates([quiet],[],quiet.repo),candidates([quiet]));
assert.deepEqual(candidates([]),[]);
for(const change of [{private:true},{_ruin:true},{archived:true},{repo:'owner/name'},{repo:'..'},
  {repo:'.'},{repo:'a'.repeat(101)},{repo:''},{stars:1},{stars:-1},{stars:null},{stars:'0'}])
  assert.deepEqual(candidates([{...count,...change}]),[]);
for(const change of [{trafficKnown:false},{tracked:false},{tracked:undefined},{trafficKnown:undefined}])
  assert.deepEqual(candidates([{...count,...change}]),[]);
for(const bad of [0,-1,'12',null,Infinity,NaN,1.2,Number.MAX_SAFE_INTEGER+1])
  assert.deepEqual(candidates([{...count,views:bad,clones:bad}]),[]);
assert.deepEqual(candidates([{...viewed,tracked:false,created:day0}]),
  [{repo:'views',kind:'quiet',value:day0}]);
for(const created of ['2027-02-29','2028-13-01','2028-03-01T00:00:00Z',null])
  assert.equal(clueValue({...quiet,created},'quiet'),null);
for(const release_tag of ['  ','x'.repeat(61),42])assert.equal(clueValue({...tag,release_tag},'release'),null);

// Compare the source day, rather than the traveler's local visit date.
const garden=(house,owner=true)=>({house,news:houseNews(house,Date.parse(day1),owner)});
const diary=(...memories)=>({today:day1,memories});
const events=(list,...seen)=>gardenChoices(list,diary(...seen));
const first=garden({repo:'one',stars:1,garden:{id:1,first:day0,star:day0}});
const thanks=garden({repo:'two',garden:{id:2,thanks:day1,leaves:day1}});
const release=garden({...tag,release_date:day0});
const firstNote={repo:'one',kind:'first',sourceDay:day0};
const otherFirst=garden({...first.house,repo:'lit'});
assert.equal(gardenChoices([first,otherFirst],diary(),[{repo:'lit'}])[0].repo,'lit');
assert.equal(gardenChoices([first,otherFirst],diary())[0].repo,'one');
const releaseNote={repo:'tag',kind:'release',sourceDay:day0};
assert.deepEqual(events([garden(quiet),release,thanks,first]),[
  firstNote,{repo:'two',kind:'thanks',sourceDay:day1},releaseNote
]);
assert.deepEqual(events([thanks],{repo:'two',kind:'thanks',sourceDay:day1}),
  [{repo:'two',kind:'leaves',sourceDay:day1}]);
assert.deepEqual(events([first],firstNote),[],'one change cannot earn a second generic star event');
assert.deepEqual(events([garden({...first.house,garden:{id:1,first:day0,star:day1}})],firstNote),
  [{repo:'one',kind:'star',sourceDay:day1}]);
assert.deepEqual(events([release],{...releaseNote,day:day1}),[]);
assert.deepEqual(events([release,garden({...tag,repo:'other',release_date:day1}),garden(quiet)]).map(e=>e.kind),
  ['release','build'],'do not present a choice between identical anonymous release cues');
assert.deepEqual(events([garden({...tag,release_date:day1})],releaseNote),
  [{...releaseNote,sourceDay:day1}]);
assert.deepEqual(events([garden(quiet)]),[{repo:'quiet',kind:'build',sourceDay:day0}]);
assert.deepEqual(events([garden(quiet,false),garden({repo:'one',stars:1}),
  garden({...quiet,private:true}),garden({...quiet,archived:true}),garden({...quiet,_ruin:true}),
  {house:{...quiet,created:'2028-02-30'},news:{build:1}}]),[]);
assert.deepEqual(visitPlan(firstNote,'vega','news'),{...firstNote,theme:'first',leader:'vega',seventh:true});
// Replay the journey with the existing diary, including two different release
// days noticed on the same local day. A later date must be eligible exactly once.
const journal=createTrioMemory({now:()=>new Date(2028,2,1,12),isPublicRepo:r=>r===tag.repo});
for(const sourceDay of [day0,day1]){
  const scene=[garden({...tag,release_date:sourceDay})];
  const [change]=gardenChoices(scene,journal.snapshot());
  const plan=visitPlan(change,'vega','news');
  assert.equal(journal.remember(plan.kind,plan.repo,friends,plan.sourceDay),true);
  assert.deepEqual(gardenChoices(scene,journal.snapshot()),[]);
}

const key='repolis.seventh.v1';
const empty={lights:[],stamps:[],returns:[],route:null,read:[]};
const stored=new Map([['repolis.trio.v1','separate']]);
const storage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)};
let now=day0;
const allowed=new Set(pool.map(h=>h.repo));
const open=(backend=storage)=>createLetters({storage:backend,day:()=>now,publicHouse:repo=>allowed.has(repo)});
const mail=open(),otherTab=open();
assert.deepEqual(mail.read(),empty);
for(const [kind,leader,pick] of [['record','rin',0],['garden','nari',1],['sign','vega',2]]){
  assert.deepEqual(localDecision(picks,mail.read(),diary({kind})),{leader,pick,live:false});
  assert.deepEqual(localDecision([...picks].reverse(),mail.read(),diary({kind})),
    {leader,pick:picks.length-1-pick,live:false});
}
assert.deepEqual(localDecision([firstNote],mail.read(),diary()),{leader:'rin',pick:0,live:false});
for(const id of friends){
  const items=availableSouvenirs(id);
  assert.equal(items.length,2);
  items.length=0;
  assert.equal(availableSouvenirs(id).length,2);
}
for(const id of ['sol','constructor','__proto__']){
  assert.deepEqual(availableSouvenirs(id),[]);
  assert.equal(mail.visit(id,'petal'),false);
  assert.equal(mail.choose(picks[0],id),false);
}
assert.equal(mail.visit('rin','poppy'),false);
assert.equal(mail.choose({...picks[0],kind:'arbitrary'},'rin'),false);
assert.equal(mail.choose({...picks[0],repo:'hidden'},'rin'),false);
assert.equal(stored.has(key),false);
assert.equal(mail.choose({...picks[0],text:'ignored',value:12345},'rin'),true);
assert.doesNotMatch(stored.get(key),/ignored|12345|text|value/);
assert.deepEqual(otherTab.read().route,{repo:'copies',kind:'clones',id:'rin',day:day0});
assert.equal(mail.light('views'),false);
mail.cancel();
assert.equal(otherTab.light('copies'),false);
mail.choose(picks[0],'rin');
assert.equal(otherTab.light('copies'),true);
assert.equal(mail.light('copies'),false);
assert.equal(reunion(mail.read(),{today:day0}),null);
assert.notEqual(localDecision(picks,mail.read(),diary({kind:'record'})).leader,'rin');
mail.visit('rin','petal');mail.visit('rin','ticket');
assert.equal(mail.read().stamps.length,2);
assert.equal(mail.read().stamps[0].item,'ticket');
assert.equal(affinity(mail.read(),'rin'),2);
now=day1;
const returning=reunion(open().read(),diary());
assert.deepEqual(returning,{repo:'copies',kind:'walk',theme:'return',leader:'rin',sourceDay:undefined,seventh:true});
mail.walk(returning);mail.walk(returning);
assert.equal(reunion(otherTab.read(),diary()),null);
assert.equal(affinity(mail.read(),'rin'),3);
assert.equal(mail.read().stamps.length,3);
mail.mark('rin');mail.mark('rin');mail.mark('private text');
assert.deepEqual(mail.read().read,[{code:'rin',day:day1}]);
for(const entry of [...picks,candidates([quiet])[0]]){
  mail.choose(entry,'nari');
  mail.light(entry.repo);
  mail.walk(visitPlan(entry,'nari','return'));
}
assert.deepEqual(mail.read().lights.map(l=>l.repo),['quiet','tag','views']);
assert.equal(mail.read().returns.length,3);
assert.equal(reunion(mail.read(),{today:'2028-03-02'}).repo,'quiet');
for(let i=1;i<=12;i++){
  now='2028-03-'+String(i).padStart(2,'0');
  for(const id of friends)mail.visit(id,availableSouvenirs(id)[0]);
}
assert.equal(mail.read().stamps.length,24);
assert.ok(stored.get(key).length<8192);
mail.clear();
assert.deepEqual(otherTab.read(),empty);
assert.deepEqual([...stored],[['repolis.trio.v1','separate']]);

now=day0;
mail.choose(picks[0],'nari');mail.light('copies');
mail.walk(visitPlan(picks[0],'nari','walk'));
mail.choose(picks[1],'rin');mail.mark('reply');
allowed.delete('views');
assert.equal(otherTab.read().route,null);
assert.equal(mail.light('views'),false);
allowed.add('views');
assert.equal(mail.choose(picks[1],'rin'),true);
now='2028-03-13';
assert.equal(mail.read().lights.length,1);
assert.equal(mail.read().route.repo,'views');
now='2028-03-14';
assert.deepEqual(mail.read(),empty,'the fourteenth elapsed day expires every old note');
assert.equal(mail.light('views'),false);

// Malformed or excessive input fails closed. Only the schema's public fields
// may survive a reload and the next successful write.
now=day1;
for(const bad of ['{','null','[]',JSON.stringify({id:'x'.repeat(8192)}),42]){
  stored.set(key,bad);
  assert.deepEqual(mail.read(),empty);
}
const note={day:day0,id:'rin',repo:'quiet',text:'untrusted',value:123456,owner:'untrusted'};
stored.set(key,JSON.stringify({
  lights:[{...note,day:'2028-02-30'},{...note,repo:'hidden'},note],
  stamps:[{...note,kind:'room',item:'cat'},{...note,kind:'lamp',item:'untrusted'},
    {...note,kind:'room',item:'ticket'},{...note,kind:'foo'}],
  returns:[{...note,day:'2028-03-02'},note],
  route:{...note,kind:'quiet'},read:[{...note,code:'news'},{...note,code:'unknown'}]
}));
const safe={id:'rin',repo:'quiet',day:day0};
assert.deepEqual(mail.read(),{
  lights:[safe],stamps:[{id:'rin',kind:'lamp',day:day0},{id:'rin',kind:'room',day:day0,item:'ticket'}],
  returns:[{repo:'quiet',day:day0}],route:{...safe,kind:'quiet'},read:[{code:'news',day:day0}]
});
mail.mark('start');
assert.doesNotMatch(stored.get(key),/untrusted|123456|hidden|unknown|2028-02-30|2028-03-02/);
stored.set(key,JSON.stringify({read:Array(15).fill({day:day0,code:'rin'}),
  route:{...note,kind:'quiet',id:'constructor'},lights:[note,note,note]}));
assert.ok(mail.read().read.length<=12);
assert.deepEqual(mail.read().lights,[safe]);
assert.equal(mail.read().route,null);
mail.clear();
for(const backend of [null,{getItem(){throw Error('blocked');}},{...storage,setItem(){throw Error('quota');}}]){
  const fallback=open(backend);
  fallback.visit('vega','bird');
  assert.equal(fallback.temporary,true);
  assert.equal(fallback.read().stamps[0].item,'bird');
  fallback.clear();assert.deepEqual(fallback.read(),empty);
}
console.log('Seventh house: public clues, garden days, guide decisions, reunions, stamps, retention and private storage passed');
