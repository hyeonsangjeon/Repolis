// A whole KST news day with SQLite, anonymous GitHub and the five pinned
// model operations. Network requests use fixtures, reservations use real SQL.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {RESIDENT_HOME_INDEX} from '../cloudflare-taxi/src/generated/resident-registry.js';
import {TownClock} from '../cloudflare-taxi/src/town-clock.js';
import {maximum,playEditorial} from '../cloudflare-taxi/src/starless.js';
import {TrioBudgetGovernor} from '../cloudflare-taxi/src/trio-budget.js';
import {planDay,planWords,advancePlans} from '../assets/resident-plans.js';
import {meetingResult} from '../assets/town-events.js';
import {createDaybook} from '../assets/town-daybook.js';
import {ballot,paper,pickStory,readSelection,shortlist,yesterdayTask} from '../assets/village-dispatch.js';

const [a,b,c]=Object.values(RESIDENT_HOME_INDEX).filter(r=>!r.archived).slice(0,3).map(r=>r.repo);
const morning=Date.parse('2026-12-31T06:07:00+09:00'),day=planDay(morning);
const first={kind:'first',repo:b,day},release={kind:'release',repo:c,day};
const bot={kind:'bot',repo:a,day,number:9},ci={...bot,kind:'ci'},merge={...bot,kind:'merge'};
const slate=[ci,first,release],kinds=slate.map(e=>e.kind);
assert.deepEqual(shortlist([...slate,bot,merge],day),[merge,first,release]);
assert.deepEqual(shortlist([{...ci,repo:'../internal'},{...bot,number:0},{...bot,number:2147483648},
  {...ci,day:'2026-12-24'},{...bot,day:'2027-01-01'},{...first,number:5},{...first,day:'2026-12-32'}],day),[]);
assert.deepEqual(pickStory(slate,['inspect','garden','visit']),first);
assert.deepEqual(pickStory(slate,['inspect','garden','record']),release);
assert.deepEqual(pickStory(slate,['inspect','inspect','visit']),ci);
assert.equal(pickStory(slate,['inspect','inspect','repair']),null);
for(const list of [kinds,['pr','ci','bot'],['commit','release'],['thanks']]){
  for(const id of ['rin','nari','vega']){
    assert.deepEqual(new Set(Object.values(ballot(id,list))),new Set(list));
  }
}
assert.equal(yesterdayTask({news:[{day:'2026-12-29',kind:'done',task:'sky'},
  {day:'2026-12-30',kind:'accepted',task:'record'}]},day),null);
const before={day:'2026-12-30',kind:'done',task:'sky'};
assert.equal(yesterdayTask({news:[before]},day),'sky');
const exchange={day,event:first,yesterday:'sky',actions:['inspect','garden','visit']};
const state=advancePlans(null,morning,{events:slate});
const fromRelease=tag=>paper({...state,signals:[release]},null,false,true,[{repo:c,release_date:day,release_tag:tag}]).headline;
assert.ok(fromRelease('v1.5.2').url.endsWith('/releases/tag/v1.5.2'));
for(const tag of ['','<a>','../other','hidden/path','%2F',123]){
  assert.ok(fromRelease(tag).url.endsWith('/releases'));
}
const cluster=paper({...state,signals:[a,b,c].map(repo=>({kind:'commit',repo,day}))},null,false,true);
assert.equal(new Set(cluster.stories.map(s=>s.speaker)).size,3);
assert.equal(new Set(cluster.stories.map(s=>s.headline)).size,3);
for(const bad of [null,{...exchange,day:'2026-12-30'},{...exchange,yesterday:'private-text'},
  {...exchange,event:{...first,repo:c}},{...exchange,event:{...first,kind:'constructor'}},
  {...exchange,actions:['visit','visit','inspect']},{...exchange,actions:['record','garden']}])
  assert.equal(readSelection(bad,state),null);
assert.equal(readSelection(exchange,{...state,slot:0}),null);
assert.equal(readSelection({...exchange,event:ci},{...state,signals:[ci,merge]}),null);
const copy=readSelection({...exchange,debug:'private-text',event:{...first,title:'private-text'}},state);
assert.deepEqual(copy,exchange);
assert.equal(paper(state,exchange,false,true).meeting.chosen,false);
assert.equal(paper({...state,signals:[]},exchange,true,true).meeting,null);
for(const kind of planWords.events){
  const event=['pr','bot','ci','merge'].includes(kind)?{...bot,kind}:{...first,kind};
  for(const ko of [true,false])for(const task of planWords.goals){
    for(const x of planWords.hints.rin)for(const y of planWords.hints.nari)for(const z of planWords.hints.vega){
      const front=paper({...state,signals:[event]},
        {...exchange,event,yesterday:task,actions:[x,y,z]},true,ko);
      assert.equal(front.meeting.chosen,true);
      assert.equal(front.meeting.ai,false);
      assert.equal(front.meeting.repo,event.repo);
      assert.equal(front.headline.kind,kind);
      assert.equal(front.meeting.slot,day+'/1');
      assert.deepEqual(meetingResult({live:true,turns:front.meeting.lines},ko),front.meeting.lines);
      assert.match(front.meeting.lines[0].line,ko?/어제/:/yesterday/);
      assert.ok(front.headline.url.startsWith('https://github.com/hyeonsangjeon/'+event.repo+'/'));
      if(event.number)assert.ok(front.headline.url.endsWith('/pull/'+event.number));
    }
  }
}
const getDesk=async(desk,signal=new AbortController().signal)=>playEditorial({
  action:'villageMeeting',setting:'day',lang:'ko',topic:'ci'}, {},signal,desk);
await assert.rejects(getDesk({kinds:['ci','bad'],yesterday:null}),/starless_input/);
await assert.rejects(getDesk({kinds:['ci'],yesterday:'secret'}),/starless_input/);

const db=new DatabaseSync(':memory:');
const storage={sql:{exec(sql,...values){
  const rows=db.prepare(sql).all(...values);
  return {toArray:()=>rows,one(){assert.equal(rows.length,1);return rows[0];}};
}},transactionSync(run){
  db.exec('BEGIN');
  try{const result=run();db.exec('COMMIT');return result;}
  catch(error){db.exec('ROLLBACK');throw error;}
}};
const originalFetch=globalThis.fetch,originalNow=Date.now;
const messages=[],holds=[],settled=[],errors=[];
let now=morning,broken=false,outage=false;
const auth=Promise.withResolvers(),arrived=Promise.withResolvers();
const model='gpt-5.4-mini';
const config=readFileSync(new URL('../cloudflare-taxi/wrangler.toml',import.meta.url),'utf8');
const cap=config.match(/^TRIO_WEEK_CAP_USD\s*=\s*"(\d+)"/m)?.[1];
assert.equal(cap,'200');
const env={TRIO_ENABLED:'true',TRIO_WEEK_CAP_USD:cap,TRIO_PROJECT:'repolis-starless',
  AAD_TENANT:'0'.repeat(36),AAD_CLIENT_ID:'fake',AAD_CLIENT_SECRET:'fake',
  TRIO_FOUNDRY_ORIGIN:'https://fixture.services.ai.azure.com',AOAI_DEPLOYMENT:model,
  MODEL_PRICE_IN_PER_1M_USD:'0.75',MODEL_PRICE_OUT_PER_1M_USD:'4.5',
  TRIO_BUDGET:{getByName(name){
    return {async fetch(url,init){
      if(name!=='repolis-trio-v1')errors.push('wrong budget');
      const data=JSON.parse(init.body);
      if(url.endsWith('/reserve'))holds.push(data.maximum);
      else settled.push(data.used);
      return governor.fetch(new Request(url,init));
    }};
  }}
};
const governor=new TrioBudgetGovernor({storage},env);
const ledger=()=>db.prepare('SELECT * FROM trio_ledger ORDER BY week DESC LIMIT 1').get();
let clock=new TownClock({storage},env);
const tick=()=>clock.fetch(new Request('https://clock.internal/advance?live=1',{method:'POST'}));
const read=async()=>(await clock.fetch(new Request('https://clock.internal/read'))).json();
const catalog=[{repo:a},{repo:b,garden:{first:day}},{repo:c,release_tag:'v1',release_date:day}]
  .map(row=>({...row,url:'https://github.com/hyeonsangjeon/'+row.repo}));
const root='https://api.github.com/repos/hyeonsangjeon/'+a;
const meta={full_name:'hyeonsangjeon/'+a,private:false,archived:false,visibility:'public'};
const sha='a'.repeat(40);
const pr={number:9,repository_url:root,html_url:'https://github.com/'+meta.full_name+'/pull/9',pull_request:{},
  title:'DO NOT SEND',state:'open',draft:false,base:{repo:meta},head:{sha},updated_at:'2026-12-30T19:00:00Z',
  user:{type:'Bot',login:'dependabot[bot]',id:49699333}};
const answer=txt=>({type:'message',role:'assistant',content:[{type:'output_text',text:txt}]});
const replies={rin:'inspect\n나리야, 금빛 장식이 보이니?',nari:'garden\n린아, 장식에 꽃 한 송이는 어때?',
  vega:'visit\n나리야, 여행자와 꽃을 보러 갈까?'};
try{
  Date.now=()=>now;
  globalThis.fetch=async (url,init)=>{
    if(init.redirect!=='manual')errors.push('redirect');
    if(outage)return new Response(null,{status:503});
    if(url.endsWith('/Repolis/repos.json'))return Response.json(catalog);
    if(url.startsWith('https://api.github.com/search/issues?'))return Response.json({items:[pr]});
    if(url===root)return Response.json(meta);
    if(url.startsWith(root+'/pulls?'))return Response.json([pr]);
    if(url.startsWith(root+'/commits/')&&url.includes('/check-runs?'))return Response.json({total_count:0,check_runs:[]});
    if(url.startsWith(root+'/commits/')&&url.includes('/status?'))return Response.json({sha,total_count:0,repository:meta});
    if(url.startsWith('https://login.microsoftonline.com/')){
      arrived.resolve();await auth.promise;
      return Response.json({access_token:'fixture'});
    }
    const actor=url.match(/\/agents\/repolis-(rin|nari|vega|remi)\/endpoint/)?.[1];
    if(!actor){errors.push(url);throw Error('no network');}
    const payload=JSON.parse(init.body);
    messages.push({actor,payload});
    if(broken&&actor==='nari')return new Response(null,{status:503});
    const output=actor!=='remi'?answer(replies[actor]):
      payload.tool_choice==='required'?{type:'function_call',call_id:'one',name:'inspect_public_pull_requests',arguments:'{}'}:
      answer(JSON.stringify({focus:9,line:'돋보기를 가져갈게요.'}));
    return Response.json({model,status:'completed',output:[output],usage:{input_tokens:100,output_tokens:30,total_tokens:130}});
  };
  // The real town's previous day carries one completed task. Only its
  // public activity category may be shown to agents, with no house or names.
  const prior=advancePlans(null,morning-86400000);
  prior.news=[{...before,by:'vega',with:'nari',place:'house',repo:c}];
  db.prepare('INSERT INTO resident_plans(id,book) VALUES(1,?)').run(JSON.stringify(prior));
  const pending=tick();
  await Promise.race([arrived.promise,pending.then(()=>assert.fail('live morning ended before the first agent request'))]);
  await Promise.all(Array.from({length:12},tick));
  assert.equal(holds.length,0);
  auth.resolve();
  await pending;
  const issue=await read();
  assert.deepEqual(issue.dispatch,exchange);
  assert.equal(issue.inspection.number,9);
  assert.equal(issue.state.directed,true);
  assert.deepEqual(messages.map(m=>m.actor),['remi','remi','rin','nari','vega']);
  assert.deepEqual(holds,Array(5).fill(maximum(false)));
  assert.equal(maximum(false),403200);
  assert.deepEqual(settled,Array(5).fill(250));
  assert.equal(ledger().cap,200000000);
  assert.equal(ledger().charged,1250);
  assert.ok(messages.every(m=>!m.payload.store&&m.payload.max_output_tokens===640));
  const prompts=messages.slice(2).map(m=>JSON.parse(m.payload.input));
  assert.equal(prompts[0].yesterday,'charted stars');
  assert.deepEqual(prompts[2].earlier.map(t=>t.line),[replies.rin,replies.nari].map(s=>s.split('\n')[1]));
  assert.deepEqual(prompts[2].earlierChoices,[prompts[0].choices.inspect,prompts[1].choices.garden]);
  for(const prompt of prompts){
    assert.equal(new Set(Object.values(prompt.choices)).size,3);
    assert.ok(!JSON.stringify(prompt).includes('DO NOT SEND'));
    for(const repo of [a,b,c])assert.ok(!JSON.stringify(prompt).includes(JSON.stringify(repo)));
  }
  const slip=db.prepare('SELECT slip FROM morning_paper').get().slip;
  assert.deepEqual(JSON.parse(slip),exchange);
  assert.doesNotMatch(JSON.stringify(issue)+slip,/DO NOT SEND|금빛 장식|돋보기|꽃 한 송이/);
  let raw;
  const journal=createDaybook({catalog,storage:{getItem:()=>null,setItem:(k,v)=>{raw=v;}},
    now:()=>now,weather:()=>'clear',changed:()=>{}});
  assert.equal(journal.readEdition(issue),true);
  assert.equal(journal.edition(true).meeting.repo,b);
  assert.equal(journal.edition(true).headline.repo,b);
  assert.equal(journal.edition(true).stories.length,3);
  assert.equal(journal.edition(true).meeting.chosen,true);
  assert.match(journal.edition(false).meeting.source,/Foundry/);
  assert.doesNotMatch(raw,/dispatch|choices|Foundry/);
  clock=new TownClock({storage},env);
  assert.deepEqual(await read(),issue);
  now+=6*3600000;
  journal.advance();
  assert.equal(journal.edition(true).meeting.chosen,false);
  await tick();
  assert.equal(journal.readEdition(await read()),true);
  assert.equal(journal.edition(true).meeting.chosen,true);
  assert.equal(journal.edition(true).meeting.slot,day+'/2');
  assert.equal(messages.length,5);
  now=morning+86400000;
  // Fail after Rin has spoken. No reply from Vega, partial vote or retry.
  broken=true;
  await tick();await tick();
  assert.equal((await read()).dispatch,undefined);
  assert.deepEqual(messages.slice(5).map(m=>m.actor),['remi','remi','rin','nari']);
  assert.equal(ledger().charged,2000+maximum(false),'failed provider retains its entire hold');
  const attempts=ledger().attempts;
  now+=86400000;
  outage=true;
  await tick();
  assert.equal(ledger().attempts,attempts,'no desk to discuss during GitHub outage');
  now+=86400000;
  broken=outage=false;
  db.exec('UPDATE trio_ledger SET charged = cap');
  await tick();
  assert.equal((await read()).dispatch,undefined);
  assert.equal(messages.length,9,'no model request after the ledger refuses');
  assert.equal(ledger().attempts,attempts);
  assert.equal(ledger().charged,200000000);
  assert.equal((await read()).inspection.live,false);
  assert.equal((await read()).inspection.number,9,'public GitHub inspection survives a denied hold');
  assert.equal(db.prepare('SELECT count(*) n FROM morning_paper').get().n,0);
  assert.deepEqual(errors,[]);
  console.log('Village paper · four reporters, dated votes, five bounded calls, real SQLite replay and offline fallback passed.');
}finally{
  globalThis.fetch=originalFetch;
  Date.now=originalNow;
  db.close();
}
