// Exercise the actual browser and Worker without credentials, network or model use.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {test} from 'node:test';
import {playSeventh} from '../src/starless.js';
import {seventhDecision,seventhInput} from '../../assets/seventh-ballot.js';
import {definition} from '../../scripts/starless-foundry.mjs';

const hooks=registerHooks({load(url,ctx,next){
  return next(url,url.endsWith('council/council.config.json')?{...ctx,importAttributes:{type:'json'}}:ctx);
}});
const {default:worker}=await import('../src/grounded.js');
hooks.deregister();

const origin='https://hyeonsangjeon.github.io',endpoint='https://test.invalid/';
const roles=['rin','nari','vega'];
const choices=['inspect','visit','record'];
const request={action:'seventh',lang:'ko',setting:'snow',options:['clones','visits','release'],recent:'garden'};
const off={live:false,turns:[]};
const dialogue={
  ko:['나리야, 정원등 옆 작은 발자국을 그릴까?','린아, 그건 내 화분이 걸어간 자국이야!',
    '나리야, 여행자랑 화분의 리본을 보러 갈까?'],
  en:['Nari, shall I draw those tiny tracks?','Rin, my little flowerpot grew feet!',
    'Nari, can we show the traveler the ribbon on the pot?'],
};
const lines=(lang='ko',actions=choices)=>roles.map((speaker,i)=>({speaker,action:actions[i],line:dialogue[lang][i]}));
let pageId=0;
const freshClient=async()=>(await import('../../assets/seventh-agents.js?page='+(++pageId))).askSeventh;

function setup(t,name) {
  let now=Date.UTC(2026,11,26,12);
  t.mock.method(Date,'now',()=>now);
  t.mock.method(console,'warn',()=>{});
  const originURL='https://'+name+'.services.ai.azure.com';
  const project=originURL+'/api/projects/repolis-starless';
  const tenant='00000000-0000-0000-0000-000000000000';
  const login='https://login.microsoftonline.com/'+tenant+'/oauth2/v2.0/token';
  const f={calls:[],ledger:[],posted:[],actions:choices,advance:ms=>{now+=ms;}};
  const env=f.env={
    TRIO_FOUNDRY_ORIGIN:originURL,TRIO_PROJECT:'repolis-starless',TRIO_ENABLED:'true',
    TRIO_WEEK_CAP_USD:'200',AOAI_DEPLOYMENT:'gpt-5.4-mini',MODEL_PRICE_IN_PER_1M_USD:'0.75',
    MODEL_PRICE_OUT_PER_1M_USD:'4.5',AAD_TENANT:tenant,AAD_CLIENT_ID:'test-only',AAD_CLIENT_SECRET:'test-only',
    NPC_AI_ENABLED:'true',NPC_AMBIENT_ENABLED:'true',
    TRIO_BUDGET:{getByName:()=>({async fetch(url,options){
      const op=new URL(url).pathname.slice(1),data=JSON.parse(options.body);
      f.ledger.push({op,...data});
      if(f.deny===f.ledger.length)return new Response(null,{status:409});
      return Response.json(op==='reserve'?{...data,id:crypto.randomUUID(),
        week:Math.floor((now+259200000)/604800000)}:data);
    }})},
  };
  const original=globalThis.REPOLIS_CONFIG;
  globalThis.REPOLIS_CONFIG={town:{canonical:true},services:{grounded:endpoint}};
  t.after(()=>{if(original===undefined)delete globalThis.REPOLIS_CONFIG;else globalThis.REPOLIS_CONFIG=original;});
  f.post=async(data=request,headers={},signal)=>worker.fetch(new Request(endpoint,{
    method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},
    signal,body:JSON.stringify(data)
  }),env,{});
  f.client={endpoint,lang:'ko',setting:'snow',recent:'garden',options:request.options};
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if(url===endpoint){
      f.posted.push(options);
      if(f.reply)return f.reply(options);
      return f.post(JSON.parse(options.body),{},options.signal);
    }
    if(url===login)return Response.json({access_token:'fixture-only'});
    const i=roles.findIndex(id=>url===project+'/agents/repolis-'+id+'/endpoint/protocols/openai/responses?api-version=v1');
    assert.ok(i>=0);
    const payload=JSON.parse(options.body),input=JSON.parse(payload.input);
    f.calls.push({i,input,payload,options});
    const part={type:'output_text',text:f.actions[i]+'\n'+dialogue[input.lang][i],annotations:[]};
    const result={model:'gpt-5.4-mini',status:'completed',usage:{input_tokens:200,output_tokens:15,total_tokens:215},
      output:[{type:'message',role:'assistant',content:[part]}]};
    f.change?.(i,result,part);
    return Response.json(result);
  });
  f.play=(data=request,signal=new AbortController().signal)=>playSeventh(data,env,signal,{getToken:async()=>'fixture-only'});
  return f;
}

test('an explicit choice reaches the three pinned street roles and returns a consistent ballot',async t=>{
  const f=setup(t,'full');
  const ask=await freshClient();
  const result=await ask({...f.client,repo:'forbidden',history:['forbidden']});
  assert.deepEqual(result,{live:true,pick:2,leader:'vega',turns:lines()});
  assert.equal(f.posted.length,1);
  const sent=f.posted[0];
  assert.equal(sent.credentials,'omit');
  assert.equal(sent.referrerPolicy,'no-referrer');
  assert.equal(sent.redirect,'error');
  assert.deepEqual(JSON.parse(sent.body),request);
  assert.deepEqual(f.calls.map(c=>c.i),[0,1,2]);
  for(const {i,payload,input,options} of f.calls){
    assert.match(definition(roles[i]).instructions,/setting/);
    assert.equal(options.headers.Authorization,'Bearer fixture-only');
    assert.equal(options.redirect,'manual');
    assert.equal(payload.store,false);
    assert.equal(payload.tool_choice,i===1?'none':undefined);
    assert.equal(payload.max_output_tokens,640);
    assert.equal(input.setting,'snow');
    assert.match(input.scene,/눈/);
    assert.match(input.sharedMemory,/정원등/);
    assert.equal(input.suggestions.length,3);
    assert.ok(input.suggestions.some(item=>item.action===choices[i]));
    assert.deepEqual(input.earlier,roles.slice(0,i).map((speaker,j)=>({speaker,line:dialogue.ko[j]})));
    assert.deepEqual(input.prior.map(v=>v.clue),['코드가 복제된 기록','조회 기록'].slice(0,i));
    assert.doesNotMatch(payload.input,/forbidden|https?:|fixture-only/);
  }
  assert.deepEqual(f.ledger.map(l=>l.maximum??l.used),[403200,275,403200,275,403200,275]);
  result.turns[0].line='mutated';
  assert.deepEqual((await ask(f.client)).turns,lines());
  assert.equal(f.posted.length,1);
});

test('two or three options, majority, tie, same clue, and the previous choice gesture',async t=>{
  const f=setup(t,'pair');
  const pair={...request,lang:'en',options:['first','leaves'],recent:'none'};
  f.actions=['record','inspect','home'];
  const result=await f.play(pair);
  assert.deepEqual(result,{live:true,pick:1,leader:'rin',turns:lines('en',f.actions)});
  assert.equal(f.calls[2].input.suggestions.find(c=>c.agreed).action,'visit');
  assert.deepEqual(f.calls[2].input.prior.map(p=>p.clue),['a new leaf for a commit','a new leaf for a commit']);
  assert.equal(f.calls[0].input.sharedMemory,undefined);
  for(const [actions,pick,leader] of [
    [['inspect','garden','visit'],0,'rin'],[['inspect','visit','visit'],1,'nari'],
    [['visit','garden','record'],2,'rin'],[['record','garden','record'],2,'vega'],
  ]){
    const plan=seventhDecision(lines('ko',actions),{...request,options:['clones','clones','quiet']});
    assert.deepEqual([plan.pick,plan.leader],[pick,leader]);
  }
  for(const cue of ['first','star','thanks','build','leaves','release','clones','visits','quiet'])
    assert.ok(seventhInput({...request,options:['clones',cue]}));
});

test('HTTP owner, operator and closed-vocabulary gates apply to warm responses too',async t=>{
  const f=setup(t,'guards');
  assert.equal((await (await f.post()).json()).live,true);
  for(const override of [
    {lang:'fr'},{setting:'hurricane'},{recent:null},{recent:'user-defined'},{options:'clones'},
    {options:['quiet']},{options:['quiet','clones','release','star']},{options:['visits','__proto__']},
    {options:['quiet',{}]},{repo:'owner/name'},{prompt:'x'},{history:[]},{tools:['web_search']},
    {endpoint:'https://example.org'},{memory:'garden'},{options:['quiet','garden']},
  ])assert.deepEqual(await (await f.post({...request,...override})).json(),off);
  for(const headers of [{Origin:'https://other.github.io'},{'Content-Type':'application/jsonp'}])
    assert.deepEqual(await (await f.post(request,headers)).json(),off);
  for(const [key,val] of Object.entries({NPC_AI_ENABLED:'false',NPC_AMBIENT_ENABLED:'false',NPC_LIVE_TOGGLE:'true',
      TRIO_ENABLED:'false',TRIO_BUDGET:null,MODEL_PRICE_OUT_PER_1M_USD:'0',AOAI_DEPLOYMENT:'other'})){
    const old=f.env[key];f.env[key]=val;
    assert.deepEqual(await (await f.post()).json(),off);
    f.env[key]=old;
  }
  assert.equal(f.ledger.length,6);
  assert.equal(f.calls.length,3);
});

test('anonymous choices deduplicate, expire, isolate project settings and evict old entries',async t=>{
  const f=setup(t,'cache');
  const [a,b]=await Promise.all([f.play(),f.play()]);
  a.turns[0].line='mutated';
  f.advance(720000-1);
  assert.deepEqual(await f.play(),b);
  assert.equal(f.calls.length,3);
  f.advance(1);
  await f.play();
  await f.play({...request,options:['release','visits','clones']});
  await f.play({...request,recent:'light'});
  await f.play({...request,lang:'en'});
  await f.play({...request,setting:'day'});
  assert.equal(f.calls.length,18);
  for(const recent of ['none','sign','record','first','star','leaves','release','thanks','build'])
    await f.play({...request,recent});
  const before=f.calls.length;
  await f.play();
  assert.equal(f.calls.length,before+3);
});

test('budget denial, cancellation, invented counts and unrequested tools stop all later speakers',async t=>{
  const f=setup(t,'failure');
  for(const deny of [1,2,3,6]){
    f.deny=deny;
    await assert.rejects(f.play(),/trio_budget_/);
    assert.equal(f.calls.length,Math.floor(deny/2));
    f.calls.length=f.ledger.length=0;
  }
  f.deny=undefined;
  for(const corrupt of [(_,p)=>p.text='inspect\n나리야, 200만 명이 맞아?',r=>r.output.push({type:'web_search_call'}),
      (_,p)=>p.text='inspect\n나리야, www.example.org?',r=>r.status='incomplete']){
    f.change=(i,r,p)=>{if(!i)corrupt(r,p);};
    assert.deepEqual(await (await f.post()).json(),off);
    assert.equal(f.calls.length,1);
    f.calls.length=0;
  }
  const ctrl=new AbortController();
  f.change=i=>{if(i===1)ctrl.abort();};
  await assert.rejects(f.play(request,ctrl.signal),/aborted/);
  assert.equal(f.calls.length,2);
  f.change=null;
  assert.equal((await f.play()).live,true);
  assert.equal(f.calls.length,5);
});

test('browser never sends invalid input, loses late results, caps starts and checks the computed vote',async t=>{
  const f=setup(t,'client');
  const ask=await freshClient(),ctrl=new AbortController();
  ctrl.abort();
  for(const override of [{endpoint:''},{endpoint:'https://other.invalid/'},{signal:ctrl.signal},{recent:'raw visitor text'},
    {options:[{},'first']},{options:['quiet']}])assert.equal(await ask({...f.client,...override}),null);
  globalThis.REPOLIS_CONFIG.town.canonical=false;
  assert.equal(await ask(f.client),null);
  globalThis.REPOLIS_CONFIG.town.canonical=true;
  assert.equal(f.posted.length,0);
  const first=new AbortController();
  let finish;
  f.reply=()=>new Promise(resolve=>{finish=resolve;});
  const pending=ask({...f.client,signal:first.signal});
  assert.equal(await ask({...f.client,lang:'en'}),null);
  first.abort();
  const result={live:true,pick:2,leader:'vega',turns:lines()};
  finish(Response.json(result));
  assert.equal(await pending,null);
  f.reply=()=>Response.json({...result,pick:1});
  assert.equal(await ask(f.client),null);
  f.reply=()=>Response.json(result);
  assert.equal(await ask(f.client),null);
  assert.equal(f.posted.length,2);
  for(const bad of [{...result,leader:'rin'},{...result,turns:lines().reverse()},
      {...result,debug:'a'.repeat(4100)},{...result,live:false}]){
    f.reply=()=>Response.json(bad);
    assert.equal(await (await freshClient())(f.client),null);
  }
  assert.equal(f.calls.length,0);
});

test('notebook reset cancels late speech and clears page reuse without resetting the cap',async t=>{
  const f=setup(t,'reset');
  const {askSeventh,forgetSeventhConsultations}=await import('../../assets/seventh-agents.js?page=reset');
  const first=await askSeventh(f.client);
  assert.equal(first.live,true);
  let finish;
  f.reply=()=>new Promise(resolve=>{finish=resolve;});
  const another=askSeventh({...f.client,recent:'sign'});
  forgetSeventhConsultations();
  assert.equal(f.posted[1].signal.aborted,true);
  finish(Response.json(first));
  assert.equal(await another,null);
  assert.equal(await askSeventh(f.client),null);
  assert.equal(f.posted.length,2);
});
