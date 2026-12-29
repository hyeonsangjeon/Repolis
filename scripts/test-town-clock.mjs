// Exercise the real scheduler and public GitHub reader against local response
// fixtures. No network, credentials, clocks, model calls or production writes.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {patrolSource,patrol,TownClock,villageTick,villageSnapshot} from '../cloudflare-taxi/src/town-clock.js';
import {RESIDENT_HOME_INDEX} from '../cloudflare-taxi/src/generated/resident-registry.js';
import {advancePlans,planDay,plansValid} from '../assets/resident-plans.js';

const hour=3600000, morning=Date.parse('2026-12-29T07:25:00+09:00');
const today=planDay(morning), checkedAt=new Date(morning).toISOString();
const updatedAt='2026-12-28T22:10:00Z';
const active=Object.values(RESIDENT_HOME_INDEX).filter(r=>!r.archived);
const [repo,other]=active.slice(0,2).map(r=>r.repo);
const owner='hyeonsangjeon', full=owner+'/'+repo;
const catalogUrl='https://hyeonsangjeon.github.io/Repolis/repos.json';
const host='https://api.github.com', api=host+'/repos/'+full;
const row=slug=>({repo:slug,url:'https://github.com/'+owner+'/'+slug,archived:false});
const issue=(slug,n,state='open',merged_at=null)=>({
  repository_url:host+'/repos/'+owner+'/'+slug,html_url:'https://github.com/'+owner+'/'+slug+'/pull/'+n,
  number:n,state,pull_request:{merged_at},title:'sensitive-pr-title',user:{login:'visitor-name'}
});
const assertPrivateSafe=value=>assert.doesNotMatch(JSON.stringify(value),/sensitive-|visitor-name|unlisted-slug/);
const originalFetch=globalThis.fetch, originalTime=Date.now;
let now=morning, metadata, results, pause, outage=false;
const calls=[],bad=[];
const json=value=>Response.json(value);
const answer=value=>typeof value==='function'?value():json(value);
const head='a'.repeat(40);
const repoInfo={full_name:full,archived:false,private:false,visibility:'public'};
const pr={...issue(repo,54),draft:false,updated_at:updatedAt,head:{sha:head},
  base:{repo:repoInfo},user:{type:'Bot',login:'dependabot[bot]',id:49699333}};
const query=async()=>{
  const controller=new AbortController();
  return patrolSource(now,controller.signal);
};
globalThis.fetch=async (url,init={})=>{
  try {
    assert.equal(init.method||'GET','GET');
    assert.equal(init.redirect,'manual');
    assert.equal(new Headers(init.headers).has('Authorization'),false,'ambient data reads are anonymous');
    assert.ok(init.signal instanceof AbortSignal);
    calls.push(url);
    if (outage) return new Response('sensitive-error',{status:503});
    if (url===catalogUrl) {
      const response=answer(metadata);
      if (pause) await pause;
      return response;
    }
    if (url.startsWith(host+'/search/issues?')) {
      const params=new URL(url).searchParams;
      assert.equal(params.get('q'),'user:'+owner+' is:pr is:public');
      assert.equal(params.get('per_page'),'20');
      assert.equal(params.get('sort'),'updated');
      return answer(results);
    }
    if (url===api) return json(repoInfo);
    if (url===api+'/pulls?state=open&sort=updated&direction=desc&per_page=3') return json([pr]);
    if (url===api+'/commits/'+head+'/check-runs?filter=latest&per_page=50')
      return json({total_count:1,check_runs:[{head_sha:head,status:'completed',conclusion:'failure'}]});
    if (url===api+'/commits/'+head+'/status?per_page=1')
      return json({sha:head,repository:repoInfo,total_count:0,state:'pending'});
    assert.fail('unplanned request');
  } catch (error) {
    // Source failures are intentionally caught by production code. Record any
    // assertion here as well so a fallback cannot make this suite pass.
    bad.push(error);
    throw error;
  }
};
Date.now=()=>now;

const db=new DatabaseSync(':memory:');
const sql={exec(statement,...args){
  const rows=db.prepare(statement).all(...args);
  return {toArray:()=>rows};
}};
const home={storage:{sql}};
const live={TRIO_ENABLED:'false'};
let obj=new TownClock(home,live);
const seen=[];
const env={TOWN_CLOCK:{getByName(name){
  assert.equal(name,'repolis');
  return {fetch(url,init){
    const req=new Request(url,init);
    seen.push([new URL(url).pathname+new URL(url).search,req.method]);
    return obj.fetch(req);
  }};
}}};
const flags=async()=>({ambientEnabled:true});
const snapshot=()=>villageSnapshot(env);
const tick=()=>villageTick(env,flags);
try {
  const valid=issue(repo,1,'closed',updatedAt);
  metadata=[
    {...row(repo),garden:{first:today,leaves:'2025-01-01',thanks:'2026-12-35'}},
    {...row(other),release_tag:'v1',release_date:today,stars:1},
    {repo:'unlisted-slug',garden:{first:today}}
  ];
  results={items:[
    null,{},issue('unlisted-slug',2),{...valid,repository_url:{split:42}},
    {...valid,number:0},issue(repo,2147483648,'closed',updatedAt),
    {...valid,repository_url:api.replace(owner,'someone')},
    {...valid,html_url:valid.html_url+'?untrusted'},
    {...valid,pull_request:[]},{...valid,pull_request:{merged_at:[updatedAt]}},
    issue(repo,3,'closed','2026-12-30T00:00:00Z'),issue(repo,4,'closed','2026-12-24T00:00:00Z'),
    issue(repo,5,'closed'),valid,issue(other,6)
  ]};
  const trusted=await query();
  assert.equal(trusted.repo,other);
  assert.deepEqual(trusted.events,[
    {day:today,kind:'merge',repo,number:1},{day:today,kind:'first',repo},{day:today,kind:'release',repo:other}
  ],'only an actual recent merge, confirmed first star and dated release');
  assertPrivateSafe(trusted);
  assert.equal(calls.length,2);
  results={items:[issue(repo,1),issue(other,2),issue(repo,3)]};
  const earlier=(await query()).repo;
  now+=6*hour;
  assert.notEqual((await query()).repo,earlier,'rotate public houses by KST slot');
  now=morning;
  results={items:[...Array(20).fill(null),valid]};
  assert.ok((await query()).events.every(e=>e.kind!=='merge'));
  metadata=[...Array(100).fill(null),row(repo)];
  assert.deepEqual(await query(),{events:[],repo:null});
  metadata=[{...row(repo),archived:true},row('unlisted-slug')];
  assert.deepEqual(await query(),{events:[],repo:null});
  metadata=()=>new Response('[]',{headers:{'content-length':String(512*1024+1)}});
  results=()=>new Response(' '.repeat(768*1024+1));
  assert.deepEqual(await query(),{events:[],repo:null});
  metadata=()=>new Response('invalid-json');
  results=()=>new Response(null,{status:302,headers:{location:'https://untrusted.invalid'}});
  assert.deepEqual(await query(),{events:[],repo:null});

  // Active mornings alone may consult Foundry. No speech or PR text is
  // persisted, and the model can focus only on a verified PR from the list.
  const item=(number,ci,dependabot=false)=>({
    title:'sensitive-pr-title',number,ci,updatedAt,dependabot,draft:false,
    url:'https://github.com/'+full+'/pull/'+number
  });
  const items=[item(2,'fail'),item(3,'pass',true),item(4,'pending')];
  const report={repo,checkedAt,more:false,items,focus:3,live:true,line:'sensitive-response'};
  const decision={live:true,turns:[
    {speaker:'rin',action:'record',line:'오늘 수첩에 무얼 남길까?'},
    {speaker:'nari',action:'garden',line:'우리 별꽃을 심자!'},
    {speaker:'vega',action:'visit',line:'나리야, 여행자와 같이 볼까?'}
  ]};
  const visits=[],empty=Object.freeze([]);
  const services={
    source:async()=>({repo,events:empty}),
    remi:async body=>{visits.push(body);return report;},
    inspect:async key=>{visits.push(key);return {repo:key,checkedAt,items,more:false};},
    talk:async body=>{visits.push(body);return decision;}
  };
  const suggested=await patrol(morning,{},true,services);
  assert.equal(suggested.inspection.number,3);
  assert.equal(suggested.inspection.live,true);
  assert.equal(suggested.events[0].kind,'bot');
  assert.equal(suggested.events[0].number,3);
  const focused=advancePlans(null,morning,{...suggested,hints:{remi:'inspect'}});
  assert.equal(focused.signals[0].number,3);
  assert.equal(focused.promise.by,'remi');
  assert.equal(focused.promise.number,3);
  assert.equal(focused.people.remi.repo,repo);
  assert.deepEqual(advancePlans(focused,morning,{events:suggested.events}),focused);
  assert.deepEqual(suggested.hints,{remi:'inspect',rin:'record',nari:'garden',vega:'visit'});
  assert.deepEqual(visits.splice(0),[
    {action:'remi',repo,lang:'ko'},
    {action:'villageMeeting',lang:'ko',setting:'day',topic:'bot'}
  ]);
  assertPrivateSafe(suggested);
  assert.ok(!JSON.stringify(suggested).includes('수첩'));
  const ungrounded=await patrol(morning,{},true,{...services,remi:async()=>({...report,focus:999})});
  assert.notEqual(ungrounded.inspection?.number,999);
  assert.ok(ungrounded.events.every(e=>e.number!==999));
  visits.length=0;
  for (const broken of [
    {...report,repo:other},{...report,checkedAt:'no'},{...report,items:[null]},
    {...report,items:[{...items[0],ci:'sensitive-field'}]},
    {...report,items:[{...items[0],updatedAt:'2026-12-28'}]}
  ]) {
    const output=await patrol(morning,{},true,{...services,remi:async()=>broken,
      inspect:async()=>broken,talk:async()=>({live:true,turns:[{speaker:'visitor-name',action:'sensitive-action'}]})});
    assert.equal(output.inspection,null);
    assert.deepEqual(output.hints,{});
    assertPrivateSafe(output);
  }
  const off=await patrol(morning+6*hour,{},true,services);
  assert.deepEqual(visits.splice(0),[repo]);
  assert.equal(off.inspection.number,2);
  assert.equal(off.hints.remi,'repair');
  assert.equal(off.events[0].kind,'ci');
  assert.equal(off.inspection.live,false);
  const unavailable=async()=>{throw new Error('sensitive-outage');};
  const recovered=await patrol(morning,{},true,{...services,remi:unavailable,talk:unavailable});
  assert.deepEqual(recovered,off);
  assert.deepEqual(visits.splice(0),[repo]);
  const none=await patrol(morning,{},false,{...services,source:async()=>({repo:'unlisted-slug',events:[]})});
  assert.deepEqual(none,{hints:{},inspection:null,events:[]});
  assert.equal(visits.length,0);

  assert.deepEqual(await villageSnapshot({}),{state:null});
  await villageTick({},unavailable);
  const offline={TOWN_CLOCK:{getByName:()=>({fetch:async()=>new Response(null,{status:500})})}};
  await assert.rejects(villageSnapshot(offline),/village_read/);
  await assert.rejects(villageTick(offline,flags),/village_tick/);
  for (const [path,method] of [['advance','GET'],['read','POST'],['anything','POST']]) {
    assert.equal((await obj.fetch(new Request('https://clock.internal/'+path,{method}))).status,404);
  }
  assert.deepEqual(await snapshot(),{state:null,inspection:null});
  calls.length=0;
  metadata=[row(repo)];
  results={items:[issue(repo,54)]};
  const hold=Promise.withResolvers();
  pause=hold.promise;
  const underway=tick();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(calls.length,2);
  assert.deepEqual(await snapshot(),{state:null,inspection:null});
  await tick();
  assert.equal(calls.length,2,'duplicate same-slot scheduler does not trigger an extra patrol');
  hold.resolve();
  pause=null;
  await underway;
  const first=await snapshot();
  assert.ok(plansValid(first.state,now));
  assert.equal(first.inspection.number,54);
  assert.equal(first.inspection.dependabot,true);
  assert.equal(first.inspection.ci,'fail');
  assert.equal(first.inspection.live,false);
  assert.equal(first.state.signals[0].kind,'ci');
  assert.equal(first.state.people.remi.repo,repo);
  assert.equal(calls.length,6);
  assertPrivateSafe(first);
  assertPrivateSafe(db.prepare('SELECT book FROM resident_plans').get());
  assertPrivateSafe(db.prepare('SELECT report FROM town_clock').get());
  obj=new TownClock(home,live);
  assert.deepEqual(await snapshot(),first,'eviction recovers the same public edition');
  await tick();
  assert.equal(calls.length,6);
  assert.ok(seen.some(([path,method])=>path==='/advance?live=1'&&method==='POST'));
  now+=6*hour;
  const prior=Promise.withResolvers();
  pause=prior.promise;
  const late=tick();
  await new Promise(resolve=>setImmediate(resolve));
  pause=null;
  assert.deepEqual(await snapshot(),first);
  now+=6*hour;
  outage=true;
  await villageTick(env,unavailable);
  assert.deepEqual(seen.at(-1),['/advance','POST'],'flags failure disables live inference');
  const next=await snapshot();
  assert.equal(next.inspection,null,'outage cannot announce a stale inspection');
  assert.equal(next.state.slot,3);
  assert.equal(next.state.rev,first.state.rev+2);
  assert.ok(plansValid(next.state,now));
  outage=false;
  prior.resolve();
  await late;
  assert.deepEqual(await snapshot(),next,'stale completion does not overwrite a later slot');
  assert.deepEqual(bad,[]);
  assert.deepEqual(db.prepare('SELECT count(*) n FROM town_clock').get().n,1);
  console.log('Town clock passed · bounded sources, actor focus, private schedule, outages and real SQLite overlap');
} finally {
  globalThis.fetch=originalFetch;
  Date.now=originalTime;
  db.close();
}
