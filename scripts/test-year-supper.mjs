import assert from 'node:assert/strict';
import {test} from 'node:test';
import {supperYear,supperLocal,validSupperLine} from '../assets/year-supper.js';
import worker from '../cloudflare-taxi/src/grounded.js';
import {maximum} from '../cloudflare-taxi/src/starless.js';

const before=Date.parse('2026-12-29T15:00Z'),after=Date.parse('2027-01-03T15:00Z');
const summary={year:2026,count:34,quiet:10,house:{repo:'a-small-house',clones:1061},
  visitor:'PRIVATE',wish:'PRIVATE',messages:['PRIVATE']};
const ko=true,endpoint='https://fixture.example/',args={summary,ko,endpoint};
const actors=['rin','nari','vega'],verbs=['record','garden','visit'];
const lines={
  ko:['나리야, 올해 마지막 창에 불빛을 그릴까?', '린아, 내일은 창가에 꽃을 놓을게!', '나리야, 새해에 여행자랑 꽃을 보러 갈까?'],
  en:['Nari, shall we sketch a winter window?', 'Rin, leave a spot for a tulip!', 'Nari, shall we take the traveler to see the tulip in the new year?']
};
const scene=lang=>({live:true,turns:actors.map((speaker,i)=>({
  speaker,action:verbs[i],line:lines[lang][i],source:'Foundry',citations:[]
}))});
let page=0;
const fresh=()=>import('../assets/year-supper.js?page='+(++page));
function browser(t){
  const config=globalThis.REPOLIS_CONFIG;
  globalThis.REPOLIS_CONFIG={town:{canonical:true},services:{grounded:endpoint}};
  t.after(()=>{if(config)globalThis.REPOLIS_CONFIG=config;else delete globalThis.REPOLIS_CONFIG;});
  t.mock.method(Date,'now',()=>before+1000);
}

test('the four seats span one Korean year boundary with a dated, factual local lead',()=>{
  assert.deepEqual([before-1,before,after-1,after].map(supperYear),[null,2026,2026,null]);
  assert.equal(supperYear(Date.parse('2031-01-01T00:00Z')),2030);
  for(const korean of [true,false]){
    const turns=supperLocal(summary,korean);
    assert.deepEqual(turns.map(t=>t.id),['remi',...actors]);
    assert.match(turns[0].line,/a-small-house.*1,061/);
    assert.doesNotMatch(JSON.stringify(turns),/PRIVATE/);
    for(const data of [{private:true},{visibility:'private'},{archived:true},{repo:'owner/name'},{clones:0},
      {clones:NaN},{clones:'23'},{stars:2},{tracked:false},{trafficKnown:false}]){
      const rows=supperLocal({...summary,house:{...summary.house,...data}},korean);
      assert.doesNotMatch(rows[0].line,/a-small-house|1,061/);
    }
    for(const [i,id] of actors.entries()){
      assert.ok(validSupperLine(lines[korean?'ko':'en'][i],id,korean?'ko':'en'));
    }
  }
  for(const unsupported of ['린아, 조회수 많네','린아, 3명이래','린아, ２명이래','린아, 인기 최고야','린아, 주소는 a.b야'])
    assert.equal(validSupperLine(unsupported,'nari','ko'),false);
});

test('one deliberate start sends a language only and resolves all three turns together',async t=>{
  browser(t);
  const {supperCanStart,supperLive}=await fresh();
  let calls=0;
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    calls++;
    assert.equal(url,endpoint);
    assert.deepEqual([init.method,init.credentials,init.redirect,init.referrerPolicy,init.cache],
      ['POST','omit','error','no-referrer','no-store']);
    assert.deepEqual(JSON.parse(init.body),{action:'yearSupper',lang:'ko'});
    return Response.json(scene('ko'));
  });
  for(const invalid of [{endpoint:'https://different.example/'},{summary:{...summary,year:2025}},
    {summary:{...summary,house:null}},{summary:{...summary,house:{...summary.house,private:true}}}])
    assert.equal((await supperLive({...args,...invalid})).reason,'disabled');
  globalThis.REPOLIS_CONFIG.town.canonical=false;
  assert.equal((await supperLive(args)).reason,'disabled');
  globalThis.REPOLIS_CONFIG.town.canonical=true;
  assert.equal((await supperLive({...args,signal:AbortSignal.abort()})).reason,'cancelled');
  assert.ok(supperCanStart(args));
  assert.equal(calls,0);
  const [one,two]=await Promise.all([supperLive(args),supperLive(args)]);
  assert.equal(one.live,true);
  assert.deepEqual(one.turns.slice(1),actors.map((id,i)=>({id,line:lines.ko[i]})));
  assert.equal(one.turns[0].line,supperLocal(summary,true)[0].line);
  assert.equal(two.reason,'used');
  assert.equal(supperCanStart(args),false);
  assert.equal((await supperLive(args)).reason,'used');
  assert.equal(calls,1);
});

test('incorrect, incomplete, oversized and offline results never replace part of a scene',async t=>{
  browser(t);
  let send;
  t.mock.method(globalThis,'fetch',()=>send());
  for(const respond of [()=>Response.json({...scene('ko'),live:false}),()=>Response.json(scene('en')),
    ()=>Response.json({live:true,turns:scene('ko').turns.slice(0,2)}),()=>new Response('x'.repeat(4097)),
    ()=>new Response('x',{headers:{'Content-Length':'9999'}}),()=>new Response('bad',{status:500}),
    ()=>{throw Error('disconnected');},()=>{const s=scene('ko');s.turns[2].line='나리야, 여행자 42명이래?';return Response.json(s);}]) {
    send=respond;
    const {supperLive}=await fresh();
    assert.deepEqual(await supperLive(args),{live:false,reason:'unavailable',turns:supperLocal(summary,true)});
    assert.equal((await supperLive(args)).reason,'used');
  }
});

test('closing mid-request cancels the fetch and leaves no delayed dialogue',async t=>{
  browser(t);
  const {supperLive}=await fresh(),ctrl=new AbortController();
  let request;
  t.mock.method(globalThis,'fetch',(_,init)=>new Promise((resolve,reject)=>{
    request=init.signal;
    request.addEventListener('abort',()=>reject(Error('cancel')),{once:true});
  }));
  const answer=supperLive({...args,signal:ctrl.signal});
  ctrl.abort();
  assert.ok(request.aborted);
  assert.deepEqual(await answer,{live:false,reason:'cancelled',turns:[]});
  assert.equal((await supperLive(args)).reason,'used');
});

// Drive the public Worker route with a fake Entra exchange, budget binding
// and three pinned agent endpoints. Any other destination fails this test.
function service(t,day){
  const tenant='00000000-0000-0000-0000-000000000000',base='https://fixture.services.ai.azure.com';
  const s={time:before+day*86400000,calls:[],holds:[],charges:[],auth:0};
  t.mock.method(Date,'now',()=>s.time);
  const env=s.env={
    NPC_AI_ENABLED:'true',NPC_AMBIENT_ENABLED:'true',TRIO_ENABLED:'true',TRIO_WEEK_CAP_USD:'200',
    AAD_TENANT:tenant,AAD_CLIENT_ID:'test',AAD_CLIENT_SECRET:'test',
    TRIO_PROJECT:'repolis-starless',TRIO_FOUNDRY_ORIGIN:base,AOAI_DEPLOYMENT:'gpt-5.4-mini',
    MODEL_PRICE_IN_PER_1M_USD:'0.75',MODEL_PRICE_OUT_PER_1M_USD:'4.5',
    TRIO_BUDGET:{getByName(name){
      assert.equal(name,'repolis-trio-v1');
      return {async fetch(url,init){
        const data=JSON.parse(init.body);
        if(url.endsWith('/reserve')){
          s.holds.push(data.maximum);
          if(s.deny===s.holds.length)return new Response(null,{status:409});
          return Response.json({...data,id:crypto.randomUUID(),week:Math.floor((s.time+3*86400000)/(7*86400000))});
        }
        assert.ok(url.endsWith('/settle'));
        s.charges.push(data.used);
        return Response.json(data);
      }};
    }}
  };
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(init.redirect,'manual');
    if(url==='https://login.microsoftonline.com/'+tenant+'/oauth2/v2.0/token'){
      s.auth++;
      return Response.json({access_token:'test'});
    }
    const who=actors.findIndex(id=>url===base+'/api/projects/repolis-starless/agents/repolis-'+
      id+'/endpoint/protocols/openai/responses?api-version=v1');
    assert.notEqual(who,-1);
    assert.equal(init.headers.Authorization,'Bearer test');
    const payload=JSON.parse(init.body),input=JSON.parse(payload.input);
    s.calls.push({actor:actors[who],payload,input});
    const line=s.bad?.[who]??lines[input.lang][who];
    const part={type:'output_text',text:verbs[who]+'\n'+line};
    return Response.json({status:'completed',model:env.AOAI_DEPLOYMENT,
      output:[{type:'message',role:'assistant',content:[part]}],
      usage:{input_tokens:130,output_tokens:30,total_tokens:160}});
  });
  s.post=async(data={},headers={})=>(await worker.fetch(new Request('https://fixture.test',{
    method:'POST',headers:{Origin:'https://hyeonsangjeon.github.io','Content-Type':'application/json',...headers},
    body:JSON.stringify({action:'yearSupper',lang:'ko',...data})
  }),env,{})).json();
  return s;
}

test('the seasonal Worker refuses out-of-window requests, caller clues and disabled service before authentication',async t=>{
  const s=service(t,0);
  t.mock.method(console,'warn',()=>{});
  for(const instant of [before-1,after]){
    s.time=instant;
    assert.equal((await s.post()).live,false);
  }
  s.time=before;
  for(const field of [{lang:'it'},{lang:['ko']},{repo:'public-house'},{prompt:'hello'},{wish:'private'},{setting:'snow'}])
    assert.equal((await s.post(field)).live,false);
  for(const h of [{Origin:'https://other.example'},{'Content-Type':'text/plain'}])
    assert.equal((await s.post({},h)).live,false);
  s.env.NPC_AMBIENT_ENABLED='false';
  assert.equal((await s.post()).live,false);
  s.env.NPC_AMBIENT_ENABLED='true';s.env.TRIO_ENABLED='false';
  assert.equal((await s.post()).live,false);
  assert.deepEqual([s.auth,s.calls.length,s.holds.length],[0,0,0]);
});

test('a denied reservation or invented figures never yield partial lines or send them to the next guest',async t=>{
  const s=service(t,1);
  t.mock.method(console,'warn',()=>{});
  s.deny=2;
  assert.deepEqual(await s.post(),{live:false,turns:[]});
  assert.equal(s.calls.length,1);
  assert.deepEqual(s.charges,[280]);
  s.deny=null;s.bad={1:'린아, 사람들이 99명이나 왔어!'};
  assert.deepEqual(await s.post(),{live:false,turns:[]});
  assert.deepEqual(s.calls.map(c=>c.actor),['rin','rin','nari']);
});

test('three consecutive Foundry turns use isolated hints, shared budget, and a single 12-minute scene per language',async t=>{
  const s=service(t,2);
  for(const lang of ['ko','en']){
    const [a,b]=await Promise.all([s.post({lang}),s.post({lang})]);
    assert.deepEqual(a,scene(lang));
    assert.deepEqual(b,a);
    for(const [i,{actor,payload,input}] of s.calls.slice(-3).entries()){
      assert.equal(actor,actors[i]);
      assert.deepEqual(Object.keys(input).sort(),['address','cue','earlier','lang','scene','setting']);
      assert.equal(input.setting,'night');
      assert.match(input.scene,/송년|Year-end/);
      assert.doesNotMatch(payload.input,/a-small-house|PRIVATE/);
      assert.deepEqual(input.earlier,a.turns.slice(0,i).map(({speaker,line})=>({speaker,line})));
      assert.equal(payload.store,false);
      assert.equal(payload.tool_choice,i===1?'none':undefined);
      assert.equal(payload.max_output_tokens,640);
    }
  }
  assert.equal(s.auth,2);
  assert.equal(s.calls.length,6);
  assert.deepEqual(s.holds,Array(6).fill(maximum(false)));
  assert.deepEqual(s.charges,Array(6).fill(280));
  s.time+=12*60*1000-1;
  await s.post();
  assert.equal(s.calls.length,6);
  s.time++;
  assert.ok((await s.post()).live);
  assert.equal(s.calls.length,9);
});
