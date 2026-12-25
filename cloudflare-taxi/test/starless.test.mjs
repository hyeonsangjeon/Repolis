import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { playTrio, projectEndpoint } from '../src/starless.js';

// Wrangler supplies the JSON import type when bundling the existing Worker.
// Supply that type to Node so the HTTP boundary tests run its real handler.
const hook = registerHooks({load(url, context, next) {
  return next(url, url.endsWith('/council/council.config.json')
    ? {...context, importAttributes:{type:'json'}} : context);
}});
const {default:worker} = await import('../src/grounded.js');
hook.deregister();

const project = 'https://fixture.services.ai.azure.com/api/projects/repolis-starless';
const provider = id=>project+'/agents/repolis-'+id+'/endpoint/protocols/openai/responses?api-version=v1';
const isAgent = url=>roles.some(id=>url===provider(id));
const repo = 'hyeonsangjeon/foundry-cost-aware-model-routing';
const github = 'https://api.github.com/repos/' + repo;
const learn = 'https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-router';
const tenant = '00000000-0000-0000-0000-000000000000';
const login = 'https://login.microsoftonline.com/' + tenant + '/oauth2/v2.0/token';
const token = 'test-only-token', secret = 'test-only-secret';
const origin = 'https://hyeonsangjeon.github.io';
const body = {action:'starless',lang:'ko',memory:'garden'};
const records = {rin:{description:'A routing demo',stars:0},nari:'Look up routing',vega:'Official docs'};
const roles = ['rin','nari','vega'];
const lines = ['나리야, 어느 길로 보낼까요?', '린아, 화분마다 물이 달라요.', '나리야, 비용도 생각해 봐요.'];
const intents = ['inspect','garden','record'];
const webSource = {type:'url_citation',title:'Routing',url:'https://example.org/routing'};
function completion(i) {
  const part = {type:'output_text',text:intents[i]+'\n'+lines[i],annotations:[]};
  const output = [{type:'message',role:'assistant',content:[part]}];
  if (i===1) {
    part.text += ' [source](https://example.org/routing)';
    part.annotations.push(webSource);
    output.push({type:'web_search_call',status:'completed',action:{sources:[
      {type:'url',url:webSource.url}, {type:'url',url:'http://example.org/ignored'},
      {type:'url',url:'https://user:pass@example.org/ignored'},
      {type:'url',url:'https://example.org/secondary'},
    ]}});
  }
  return {model:'gpt-5.4-mini-2026-01-01',status:'completed',output,
    usage:{input_tokens:400,output_tokens:10,total_tokens:410}};
}

function setup(t) {
  const now = Date.UTC(2026,11,24,12);
  t.mock.method(Date,'now',()=>now);
  const signal = new AbortController().signal;
  const calls = [], ledger = [], warnings = [];
  const f = {signal,calls,ledger,warnings,provider: i=>Response.json(completion(i))};
  const env = f.env = {
    TRIO_ENABLED:'true',TRIO_WEEK_CAP_USD:'200',TRIO_PROJECT:'repolis-starless',
    AOAI_DEPLOYMENT:'gpt-5.4-mini',AOAI_ENDPOINT:'https://fixture.openai.azure.com/',
    MODEL_PRICE_IN_PER_1M_USD:'0.75',MODEL_PRICE_OUT_PER_1M_USD:'4.5',
    AAD_TENANT:tenant,AAD_CLIENT_ID:'test-only-client',AAD_CLIENT_SECRET:secret,
    NPC_AI_ENABLED:'true',NPC_AMBIENT_ENABLED:'true',
    // The companion trio-budget suite exercises the actual SQLite transitions.
    TRIO_BUDGET:{getByName:()=>({async fetch(url,options) {
      const op = new URL(url).pathname.slice(1), data = JSON.parse(options.body);
      ledger.push({op,...data});
      if (ledger.length===f.denyAt) return new Response(null,{status:409});
      return Response.json(op==='reserve'
        ? {...data,id:crypto.randomUUID(),week:Math.floor((now+259200000)/604800000)} : data);
    }})},
  };
  const deps = f.deps = {
    getToken:t.mock.fn(async()=>token), readRecords:t.mock.fn(async()=>records),
  };
  f.play = (payload=body,params=deps)=>playTrio(payload,env,signal,params);
  f.request = async (site=origin,type='application/json',data=body)=>{
    const r = await worker.fetch(new Request('https://worker.invalid/',{
      method:'POST',headers:{Origin:site,'Content-Type':type},body:JSON.stringify(data),
    }),env,{});
    assert.equal(r.status,200);
    return r.json();
  };
  t.mock.method(console,'warn',(...args)=>warnings.push(args));
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    calls.push({url,options});
    if (isAgent(url)) return f.provider(calls.filter(c=>isAgent(c.url)).length-1);
    if (url===login) return f.login?.() ?? Response.json({access_token:token});
    if (url===github) return f.github?.() ?? Response.json({private:false,full_name:repo,
      description:'Routing demo',stargazers_count:0});
    if (url===learn+'?accept=text/markdown') return f.learn?.() ?? new Response('Model router in Microsoft Foundry helps select models.');
    throw Error('Unexpected request in offline fixture');
  });
  return f;
}

test('three pinned agents receive their own evidence and only earlier public lines',async t=>{
  const f=setup(t);
  const scene=await f.play();
  assert.equal(projectEndpoint({...f.env,AOAI_ENDPOINT:'https://fixture.services.ai.azure.com'}),project);
  assert.deepEqual(f.deps.getToken.mock.calls[0].arguments,[f.env,f.signal]);
  assert.deepEqual(f.deps.readRecords.mock.calls[0].arguments,[f.signal,{ATELIER_GITHUB_TOKEN:undefined}]);
  assert.equal(f.calls.length,3);
  assert.equal(scene.live,true);
  assert.deepEqual(scene.turns.map(t=>t.action),intents);
  assert.deepEqual(scene.turns.map(t=>t.source),['GitHub','Web IQ','Microsoft Learn']);
  assert.deepEqual(scene.turns.map(t=>t.line),lines);
  assert.deepEqual(scene.turns.map(t=>t.speaker),roles);
  assert.deepEqual(scene.turns[1].citations,[
    {title:'Routing',url:webSource.url},{title:'example.org',url:'https://example.org/secondary'},
  ]);
  assert.equal(scene.turns[0].citations[0].url,'https://github.com/'+repo);
  assert.equal(scene.turns[2].citations[0].url,learn);
  for (const [i,{url,options:o}] of f.calls.entries()) {
    assert.equal(url,provider(roles[i]));
    assert.equal(o.method,'POST');
    assert.equal(o.redirect,'manual');
    assert.equal(o.headers.Authorization,'Bearer '+token);
    assert.equal(o.signal,f.signal);
    const {input,...rest}=JSON.parse(o.body);
    assert.deepEqual(rest,{
      store:false,max_output_tokens:640,...(i===1?{max_tool_calls:1,tool_choice:'required',
        include:['web_search_call.action.sources']}:{})});
    const {cue,address,scene:setting,...evidence}=JSON.parse(input);
    assert.ok(address.includes(lines[i].split(',')[0]));
    assert.match(setting,/편지/);
    assert.match(cue,[/나리/,/린/,/등불/][i]);
    assert.deepEqual(evidence,{lang:'ko',keepsake:'garden',record:records[roles[i]],
      earlier:roles.slice(0,i).map((speaker,j)=>({speaker,line:lines[j]}))});
    assert.doesNotMatch(o.body,/test-only|example\.org/);
  }
  assert.deepEqual(f.ledger.map(x=>x.maximum??x.used),[403200,450,856400,50450,403200,450]);
  assert.doesNotMatch(JSON.stringify([scene,f.ledger]),/test-only|Bearer|earlier|Routing demo/);
});

function english(i) {
  const response=completion(i);
  const part=response.output[0].content[0];
  part.text=part.text.replace(lines[i],['Nari, which path?', 'Rin, one drop for the little pot.', 'Nari, let us match all three.'][i]);
  return response;
}

test('foreign scripts in an English turn end the exchange before another call',async t=>{
  const f=setup(t);
  f.provider=i=>{
    const r=english(i);
    if (i===1) r.output[0].content[0].text='garden\nA full rain桶 is too much.';
    return Response.json(r);
  };
  await assert.rejects(f.play({...body,lang:'en'}),/starless_language/);
  assert.equal(f.calls.length,2);
});

test('English Worker scene uses bounded public evidence, first visit has no keepsake',async t=>{
  const f=setup(t);
  f.provider=i=>Response.json(english(i));
  const result=await f.request(origin,'application/json; charset=utf-8',{...body,lang:'en',memory:null});
  assert.equal(result.live,true);
  assert.equal(f.calls.length,6);
  assert.deepEqual(f.calls.slice(0,3).map(c=>c.url).sort(),[login,github,learn+'?accept=text/markdown'].sort());
  const inputs=f.calls.slice(3).map(c=>JSON.parse(JSON.parse(c.options.body).input));
  assert.ok(inputs.every(x=>x.keepsake===null && x.lang==='en' && x.scene.includes('envelopes')));
  assert.deepEqual(inputs[0].record,{description:'Routing demo',stars:0});
  assert.match(inputs[1].record,/Web IQ/);
  assert.match(inputs[2].record,/Model router in Microsoft Foundry/);
  assert.doesNotMatch(JSON.stringify([result,inputs,f.ledger,f.warnings]),/test-only|Bearer/);
});

test('raw prompts, caller-chosen destinations, identity overrides and pricing drift fail before reads',async t=>{
  const f=setup(t);
  for (const override of [{question:'raw'},{history:[]},{record:{}},{action:'other'},{prompt:'raw'},
    {memory:'arbitrary text'},{memory:['sign']},{lang:'fr'},{endpoint:provider('rin')},{tools:[]}]) {
    await assert.rejects(f.play({...body,...override}),/starless_input/);
  }
  for (const override of [{TRIO_PROJECT:'other'},{TRIO_ENABLED:'false'},{AOAI_DEPLOYMENT:'changed'},
    {AOAI_ENDPOINT:'https://fixture.openai.azure.com.example.org'},{MODEL_PRICE_OUT_PER_1M_USD:'0'}]) {
    await assert.rejects(playTrio(body,{...f.env,...override},f.signal,f.deps),/starless_(disabled|configuration)/);
  }
  assert.equal(f.calls.length+f.ledger.length,0);
  assert.equal(f.deps.getToken.mock.callCount()+f.deps.readRecords.mock.callCount(),0);
});

test('public source checks reject wrong, private, oversized, or missing evidence before spending',async t=>{
  const f=setup(t);
  const deps={getToken:f.deps.getToken};
  for (const override of [{private:true},{full_name:'other/project'},{description:''},{description:'   '},{stargazers_count:-1}]) {
    f.github=()=>Response.json({private:false,full_name:repo,description:'demo',stargazers_count:1,...override});
    await assert.rejects(f.play(body,deps),/starless_repository/);
  }
  f.github=()=>new Response('x'.repeat(65537));
  await assert.rejects(f.play(body,deps),/starless_limit/);
  f.github=undefined;
  f.learn=()=>new Response('missing article');
  await assert.rejects(f.play(body,deps),/starless_learn/);
  f.learn=()=>new Response(secret,{status:503});
  await assert.rejects(f.play(body,deps),/starless_source/);
  assert.equal(f.ledger.length,0);
  assert.ok(f.calls.every(c=>[github,learn+'?accept=text/markdown'].includes(c.url)));
});

test('failed Entra identity never reaches the model and client credentials stay at login',async t=>{
  const f=setup(t),deps={readRecords:f.deps.readRecords};
  f.login=()=>new Response(secret,{status:401});
  await assert.rejects(f.play(body,deps),/starless_auth/);
  f.login=()=>Response.json({access_token:''});
  await assert.rejects(f.play(body,deps),/starless_token/);
  f.env.AAD_CLIENT_SECRET='';
  await assert.rejects(f.play(body,deps),/starless_identity/);
  assert.equal(f.calls.length,2);
  for (const call of f.calls) {
    assert.equal(call.url,login);
    assert.equal(call.options.redirect,'manual');
    assert.equal(call.options.body.get('scope'),'https://ai.azure.com/.default');
    assert.equal(call.options.body.get('client_secret'),secret);
  }
  assert.equal(f.ledger.length,0);
});

test('failed reservation or failed settlement never dispatches the next speaker',async t=>{
  const f=setup(t);
  for (const denyAt of [1,2,3,4,5,6]) {
    f.ledger.length=f.calls.length=0;
    f.denyAt=denyAt;
    await assert.rejects(f.play(),/trio_budget_(reserve|settle)_denied/);
    assert.equal(f.calls.length,Math.floor(denyAt/2));
    assert.equal(f.ledger.length,denyAt);
  }
});

test('invalid web provenance or role actions stop the handoff, incomplete usage charges the maximum',async t=>{
  const f=setup(t);
  for (const [modify,reason] of [
    [r=>r.output.pop(),/starless_tool/],
    [r=>r.output.push(r.output[1]),/starless_tool/],
    [r=>{r.output[0].content[0].annotations=[]; r.output[1].action.sources=[];},/starless_citation/],
    [r=>{r.output[0].content[0].text='home\n돌아가자.';},/starless_intent/],
    [r=>{r.output[0].content[0].text='garden\nhttps://example.org';},/starless_speech/],
    [r=>{r.output[0].content[0].text='garden\n나리야, 내가 물 줄게.';},/starless_addressee/],
  ]) {
    f.ledger.length=f.calls.length=0;
    f.provider=i=>{
      const r=completion(i);
      if (!i) delete r.usage;
      else modify(r);
      return Response.json(r);
    };
    await assert.rejects(f.play(),reason);
    assert.equal(f.calls.length,2);
    assert.equal(f.ledger[1].used,403200);
    assert.equal(f.ledger.length,3);
  }
});

test('Worker rejects off-origin and disabled scenes before any reads, strips provider failures',async t=>{
  const f=setup(t), fallback={live:false,turns:[]};
  assert.deepEqual(await f.request('https://other.github.io'),fallback);
  assert.deepEqual(await f.request(origin,'text/plain'),fallback);
  assert.deepEqual(await f.request(origin,'application/json',{...body,prompt:secret}),fallback);
  f.env.NPC_AMBIENT_ENABLED='false';
  assert.deepEqual(await f.request(),fallback);
  f.env.NPC_AMBIENT_ENABLED='true';
  assert.equal(f.calls.length+f.ledger.length,0);
  f.provider=()=>new Response(secret,{status:503});
  assert.deepEqual(await f.request(),fallback);
  assert.equal(f.calls.filter(c=>isAgent(c.url)).length,1);
  for (const {url,options} of f.calls.filter(c=>c.url!==login)) {
    assert.equal(options.redirect,'manual');
    assert.doesNotMatch(JSON.stringify(options),/test-only-secret/);
    if (!isAgent(url)) assert.doesNotMatch(JSON.stringify(options),/test-only-token/);
  }
  assert.doesNotMatch(JSON.stringify([f.warnings,f.ledger]),/test-only|Bearer/);
});

test('dedicated Foundry endpoint never accepts arbitrary credentials or redirect targets',()=>{
  const base={TRIO_PROJECT:'repolis-starless',AOAI_ENDPOINT:'https://main.openai.azure.com'};
  assert.equal(projectEndpoint({...base,TRIO_FOUNDRY_ORIGIN:'https://fixture.services.ai.azure.com'}),project);
  for (const value of ['https://fixture.services.ai.azure.com/redirect','http://fixture.services.ai.azure.com',
    'https://fixture.services.ai.azure.com@elsewhere.invalid','https://fixture.openai.azure.com.trap.example','']) {
    assert.throws(()=>projectEndpoint({...base,TRIO_FOUNDRY_ORIGIN:value}),/configuration/);
  }
});
test('wrong model stays fully reserved and stops the chain',async t=>{
  const f=setup(t);
  f.provider=()=>Response.json({...completion(0),model:'other-model'});
  await assert.rejects(f.play(),/starless_model/);
  assert.equal(f.ledger.length,1);
});

test('only exact GitHub metadata can receive an Atelier credential',async t=>{
  const f=setup(t);
  f.env.ATELIER_GITHUB_TOKEN='test-atelier';
  f.github=()=>new Response(null,{status:302,headers:{Location:'https://other.example'}});
  await assert.rejects(f.play(body,{getToken:f.deps.getToken}),/starless_source_git_302/);
  assert.equal(f.ledger.length,0);
  for(const {url,options} of f.calls){
    if(url===github) assert.equal(options.headers.Authorization,'Bearer test-atelier');
    else assert.doesNotMatch(JSON.stringify(options),/test-atelier/);
  }
});
