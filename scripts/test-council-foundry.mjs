import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import worker,{CouncilGovernor,TrioBudgetGovernor} from '../cloudflare-taxi/src/grounded.js';
import {definitions,provision} from './council-foundry.mjs';
import {namedProjects} from '../cloudflare-taxi/src/council-catalog.js';
import {studyCircle} from '../council/study.js';
import repos from '../repos.json' with {type:'json'};

test('only exact public names enter the archive hints, including Korean suffixes',()=>{
  assert.deepEqual(namedProjects('Repolis의 기록과 repolis. __not_in_the_public_catalog__'),['Repolis']);
  assert.deepEqual(namedProjects('prefix-repolis-suffix'),[]);
});

const project = 'https://fixture.services.ai.azure.com/api/projects/repolis-starless';
const tenant = '00000000-0000-0000-0000-000000000000';
const login = 'https://login.microsoftonline.com/'+tenant+'/oauth2/v2.0/token';
const origin = 'https://hyeonsangjeon.github.io';
const hour = 3_600_000;
const status = {action:'councilStatus'};
const live = {action:'councilLive',topic:'Can the plaza support a library?',lang:'en'};
const done = events=>events.at(-1);
const turn = (text,next='kronos')=>({type:'message',role:'assistant',
  content:[{type:'output_text',text:JSON.stringify({text,next})}]});
const chair = {type:'message',role:'assistant',content:[{type:'output_text',
  text:JSON.stringify({verdict:'Try a short loan.',basis:'Test the footfall.',signature:'Time will tell.',confidence:0.6})}]};
const call = (name,query)=>({type:'function_call',name,call_id:'call_fixture',status:'completed',arguments:JSON.stringify({query})});

function fixture(t) {
  let now = Date.UTC(2027,0,5,21);
  t.mock.method(Date,'now',()=>now);
  const env = {
    COUNCIL_LIVE_ENABLED:'true', COUNCIL_SALT:'only a local mock salt',
    NPC_AI_ENABLED:'true', NPC_AMBIENT_ENABLED:'true', NPC_PLAYER_CHAT_ENABLED:'true',
    TRIO_WEEK_CAP_USD:'200', TRIO_PROJECT:'repolis-starless',TRIO_ENABLED:'true',
    AOAI_DEPLOYMENT:'gpt-5.4-mini',AOAI_ENDPOINT:'https://fixture.openai.azure.com',
    MODEL_PRICE_IN_PER_1M_USD:'0.75',MODEL_PRICE_OUT_PER_1M_USD:'4.5',
    AAD_TENANT:tenant,AAD_CLIENT_ID:'mock',AAD_CLIENT_SECRET:'fixture-only',
  };
  function binding(Type,name) {
    const db = new DatabaseSync(':memory:');
    t.after(()=>db.close());
    const state = {storage:{
      sql:{exec(query,...args) {
        const rows=db.prepare(query).all(...args);
        return {toArray:()=>rows,one(){assert.equal(rows.length,1);return rows[0];}};
      }},
      transactionSync(fn) {
        db.exec('BEGIN');
        try {const value=fn();db.exec('COMMIT');return value;}
        catch(e){db.exec('ROLLBACK');throw e;}
      },
    }};
    let obj = new Type(state,env);
    return {
      getByName(id) {
        assert.equal(id,name);
        return {fetch:(url,opts)=>obj.fetch(new Request(url,opts))};
      },
      rows:table=>db.prepare('SELECT * FROM '+table).all(),
      restart:()=>{obj=new Type(state,env);},
    };
  }
  env.COUNCIL_GOVERNOR = binding(CouncilGovernor,'repolis-council-v1');
  env.TRIO_BUDGET = binding(TrioBudgetGovernor,'repolis-trio-v1');
  const requests = [], calls = [];
  const f = {
    env,requests,calls,tick:ms=>{now+=ms;},
    generate:id=>id==='kronos'?chair:turn('From '+id),
    async send(body,ip='192.0.2.8',extra={},signal) {
      const request = new Request('https://town.test/',{method:'POST',signal,
        headers:{Origin:origin,'CF-Connecting-IP':ip,'Content-Type':'application/json',...extra},
        body:JSON.stringify(body)});
      const response = await worker.fetch(request,env,{});
      if (body.action!=='councilLive') return response.json();
      assert.match(response.headers.get('content-type'),/^text\/event-stream/);
      return (await response.text()).trim().split('\n\n').map(chunk=>JSON.parse(chunk.slice(6)));
    },
  };
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    requests.push(url);
    assert.equal(options.redirect,'manual');
    if (url===login) return Response.json(f.failLogin ? {} : {access_token:'mock-token'});
    const {name}=definitions().find(a=>url===project+'/agents/'+a.name+'/endpoint/protocols/openai/responses?api-version=v1');
    const id=name.replace('repolis-council-','');
    const body=JSON.parse(options.body);
    assert.equal(options.headers.Authorization,'Bearer mock-token');
    assert.equal(body.store,false);
    assert.ok(body.max_output_tokens<=640);
    calls.push({id,body});
    const result=await f.generate(id,body);
    return Response.json({status:'completed',model:'gpt-5.4-mini',output:[result],
      usage:{input_tokens:100,output_tokens:60,total_tokens:160}});
  });
  return f;
}

test('free status + curated examples, no inference or holds, fail closed on missing gates',async t=>{
  const f=fixture(t);
  const preview=await f.send({action:'council',topic:'css_center'});
  assert.equal(preview.live,false);
  assert.equal(preview.cost,0);
  assert.deepEqual(await f.send(status),{enabled:true,remaining:3,limit:3,reason:null,resetAt:'2027-01-06T00:00:00.000Z'});
  for (const key of ['COUNCIL_LIVE_ENABLED','COUNCIL_SALT','TRIO_ENABLED','NPC_PLAYER_CHAT_ENABLED','TRIO_BUDGET','COUNCIL_GOVERNOR','AAD_CLIENT_SECRET']) {
    const prev=f.env[key];delete f.env[key];
    assert.equal((await f.send(status)).enabled,false);
    assert.equal(done(await f.send(live)).endedBy,'blocked');
    f.env[key]=prev;
  }
  assert.equal(done(await f.send(live,'192.0.2.8',{Origin:'https://another.test'})).endedBy,'blocked');
  for (const bad of [{topic:' '},{topic:'x'.repeat(301)},{first:'kronos'},{tools:[]},{first:'constructor'}]) {
    assert.equal(done(await f.send({...live,...bad})).reason,'invalid');
  }
  assert.equal(f.env.COUNCIL_GOVERNOR.rows('council_claims').length,0);
  assert.equal(f.requests.length,0);
  assert.equal(f.env.TRIO_BUDGET.rows('trio_ledger').length,0);
});

test('the live census and practice agree on open houses and Korean speech hides wire keys',async t=>{
  const f=fixture(t);
  const open=repos.filter(r=>!r.archived),starless=open.filter(r=>r.stars===0).length;
  const spoken='확인한 자료의 마을 통계가 회의록과 같아요. 공방 사례는 저장소 기록과 비교해요.';
  const raw='evidence의 town_census가 transcript와 같아요. workshop_examples는 archive_entry와 비교해요.';
  f.generate=(id,payload)=>{
    if(id==='kronos')return {type:'message',role:'assistant',content:[{type:'output_text',
      text:JSON.stringify({verdict:'산책해요.',basis:raw,signature:'기록을 남겨요.',confidence:0.7})}]};
    if(id==='hearsay'&&payload.tool_choice==='auto')return call('town_census','');
    return turn(raw);
  };
  const events=await f.send({...live,first:'hearsay',lang:'ko'});
  const result=events.find(e=>e.phase==='tool');
  assert.equal(result.tool,'town_census');
  assert.ok(result.text.startsWith(`열린 집 ${open.length}채 · 별 없는 집 ${starless}채`));
  assert.ok(studyCircle(repos,'첫 산책','ko','hearsay').turns[0].text.includes(`별이 없는 집은 ${starless}채`));
  assert.equal(events.find(e=>e.phase==='turn').text,spoken);
  assert.equal(events.find(e=>e.phase==='verdict').basis,spoken);
});

test('chosen opener, autonomous nominations, actual local calls, evidence and rebuttals reach the chair',async t=>{
  const f=fixture(t);
  const tools = {hearsay:['town_census',''],livewire:['workshop_examples','python'],olddoc:['archive_entry','Repolis']};
  f.generate=(id,payload)=>{
    if (id==='kronos') return chair;
    if (payload.tool_choice==='auto') return call(...tools[id]);
    if (Array.isArray(payload.input)) {
      const result=payload.input.at(-1);
      assert.equal(result.type,'function_call_output');
      assert.equal(result.call_id,'call_fixture');
      assert.ok(result.output.length);
      return turn('A new idea by '+id,{hearsay:'livewire',livewire:'olddoc',olddoc:'hearsay'}[id]);
    }
    return turn('Challenge by '+id,{hearsay:'olddoc',olddoc:'livewire',livewire:'kronos'}[id]);
  };
  const events=await f.send({...live,first:'hearsay',fp:'never forwarded'});
  assert.equal(events[0].remaining,2);
  assert.deepEqual(events.filter(e=>e.phase==='turn').map(e=>e.sage),
    ['hearsay','livewire','olddoc','hearsay','olddoc','livewire']);
  const evidence=events.filter(e=>e.phase==='tool');
  assert.match(evidence[0].text,/public projects/);
  assert.match(evidence[1].text,/Python/);
  assert.equal(events.find(e=>e.phase==='verdict').unverified,true);
  assert.equal(done(events).rounds,2);
  const context=JSON.parse(f.calls.at(-1).body.input);
  assert.equal(context.transcript.length,6);
  assert.equal(context.evidence.length,3);
  assert.equal(f.calls.length,10);
  assert.doesNotMatch(JSON.stringify(f.calls),/never forwarded|192\.0\.2\.8/);
  const [row]=f.env.COUNCIL_GOVERNOR.rows('council_claims');
  assert.match(row.who,/^[0-9a-f]{64}$/);
  assert.equal(row.charged,4000);
  assert.equal(f.env.TRIO_BUDGET.rows('trio_ledger')[0].charged,4000);
  assert.equal(f.env.TRIO_BUDGET.rows('trio_holds').length,0);
});

test('concurrent requests, changed browser fingerprint, restart and midnight UTC',async t=>{
  const f=fixture(t);
  const race=await Promise.all(Array.from({length:5},(_,fp)=>f.send({...live,fp})));
  assert.equal(race.filter(events=>done(events).endedBy==='chair').length,1);
  assert.equal(race.filter(events=>done(events).reason==='cooldown').length,4);
  assert.equal((await f.send(status)).retryAt,'2027-01-05T22:00:00.000Z');
  f.env.COUNCIL_GOVERNOR.restart();
  for (const remaining of [1,0]) {
    f.tick(hour);
    assert.equal((await f.send(live))[0].remaining,remaining);
  }
  assert.equal(done(await f.send(live)).reason,'daily_count');
  assert.equal((await f.send(status,'192.0.2.9')).remaining,3);
  assert.equal(f.calls.length,12);
  f.tick(hour);
  assert.equal((await f.send(status)).remaining,3);
  assert.equal(done(await f.send(live)).endedBy,'chair');
});

for (const [boundary,dayOffset,retryAt] of [
  ['day',0,'2027-01-06T00:55:00.000Z'],
  ['month',26,'2027-02-01T00:55:00.000Z'],
]) test('rolling cooldown survives the UTC '+boundary+' boundary without delaying quota reset',async t=>{
  const f=fixture(t);
  f.tick(dayOffset*24*hour+3*hour-300_000); // 23:55 UTC
  f.env.COUNCIL_DAY_LIVE_MAX='1';
  f.env.COUNCIL_DAY_CAP_USD='4.48'; // Exactly one maximum hold at the 90% cutoff.
  if (boundary==='month') f.env.COUNCIL_MONTH_CAP_USD='4.48';
  assert.equal(done(await f.send(live)).endedBy,'chair');
  assert.equal((await f.send(status)).retryAt,retryAt);
  f.tick(300_000);
  f.env.COUNCIL_GOVERNOR.restart();
  assert.equal((await f.send(status,'192.0.2.9')).reason,null);
  assert.equal(done(await f.send(live)).reason,'cooldown');
  const after=await f.send(status);
  assert.equal(after.remaining,3);
  assert.equal(after.retryAt,retryAt);
  f.tick(hour-300_001);
  assert.equal(done(await f.send(live)).reason,'cooldown');
  assert.equal(f.calls.length,4);
  f.tick(1);
  assert.equal(done(await f.send(live)).endedBy,'chair');
  const rows=f.env.COUNCIL_GOVERNOR.rows('council_claims');
  assert.equal(rows.length,boundary==='month'?1:2);
  assert.equal(rows.filter(r=>r.who!==null).length,1);
});

test('daily, monthly, shared weekly and capacity limits precede paid work',async t=>{
  const f=fixture(t);
  for (const key of ['COUNCIL_DAY_LIVE_MAX','COUNCIL_DAY_CAP_USD','COUNCIL_MONTH_CAP_USD']) {
    f.env[key]='0';
    assert.equal(done(await f.send(live)).reason,'budget');
    delete f.env[key];
  }
  f.env.TRIO_WEEK_CAP_USD='0.01';
  assert.equal((await f.send(status)).reason,'budget');
  assert.equal(done(await f.send(live)).reason,'budget');
  assert.equal(f.calls.length,0);
  assert.equal(f.env.COUNCIL_GOVERNOR.rows('council_claims').length,0);
  f.env.TRIO_WEEK_CAP_USD='200';
  f.failLogin=true;
  assert.equal(done(await f.send(live)).endedBy,'error');
  assert.equal((await f.send(status)).remaining,3);
  f.failLogin=false;
  const lock=Promise.withResolvers(), ready=Promise.withResolvers();
  let openings=0;
  f.generate=async id=>{
    if (++openings===3) ready.resolve();
    await lock.promise;
    return id==='kronos'?chair:turn('Answer');
  };
  const running=[1,2,3].map(n=>f.send(live,'192.0.2.'+n));
  await ready.promise;
  assert.equal(done(await f.send(live,'192.0.2.4')).reason,'busy');
  lock.resolve();
  await Promise.all(running);
  assert.equal(f.calls.length,12);
});

test('bad tools, repeated calls and poor chair output cannot fabricate a verdict or cause extra dispatches',async t=>{
  const f=fixture(t);
  for (const [i,bad] of [call('town_census',''),call('archive_entry','https://invalid.test'),call('web_search','x'),call('archive_entry','Repolis')].entries()) {
    f.generate=()=>bad;
    const events=await f.send(live,'192.0.2.'+i);
    assert.equal(done(events).endedBy,'error');
    assert.ok(!events.some(e=>e.phase==='verdict'));
    assert.equal(events.at(-2).remaining,2);
  }
  assert.equal(f.calls.length,5);
  f.generate=()=>turn('Only an opinion');
  const events=await f.send(live);
  assert.equal(done(events).endedBy,'error');
  assert.ok(!events.some(e=>e.phase==='verdict'));
  assert.ok(f.requests.every(u=>u===login||u.startsWith(project+'/agents/repolis-council-')));
});

test('provisioner rejects other projects, pins only reviewed prompt versions and never infers',async t=>{
  t.mock.method(console,'log',()=>{});
  const records = new Map();
  const token=()=>'mock';
  await assert.rejects(provision('https://invalid.test','--create',()=>assert.fail()),/Starless/);
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.ok(url.startsWith(project+'/agents/'));
    const [name,part]=new URL(url).pathname.split('/agents/')[1].split('/');
    assert.ok(definitions().some(def=>def.name===name));
    if (opts.method==='POST') {
      assert.equal(part,'versions');
      records.set(name,{body:JSON.parse(opts.body),agent:{versions:{latest:{version:'1'}}}});
    }
    const record=records.get(name);
    if (!record) return new Response(null,{status:404});
    if (opts.method==='PATCH') Object.assign(record.agent,JSON.parse(opts.body));
    return Response.json(part ? record.body : record.agent);
  });
  await provision(project,'--create',token);
  assert.equal(records.size,4);
  await assert.rejects(provision(project,'--check',token),/needs/);
  await provision(project,'--pin',token);
  await provision(project,'--check',token);
  records.get('repolis-council-olddoc').body.definition.tools.push({type:'web_search'});
  await assert.rejects(provision(project,'--pin',token),/differs/);
});

test('cancelling during the opening prevents follow-up calls and retains unknown usage',async t=>{
  const f=fixture(t);
  const cancel=new AbortController();
  f.generate=()=>{
    cancel.abort();
    return turn('This must never be delivered');
  };
  const events=await f.send(live,'192.0.2.8',{},cancel.signal);
  assert.ok(!events.some(e=>e.phase==='verdict'||e.phase==='turn'));
  assert.equal(f.calls.length,1);
  assert.equal((await f.send(status)).remaining,2);
  const [row]=f.env.COUNCIL_GOVERNOR.rows('council_claims');
  assert.equal(row.charged,403200);
  assert.equal(row.expires,0);
  assert.equal(f.env.TRIO_BUDGET.rows('trio_ledger')[0].charged,row.charged);
});
