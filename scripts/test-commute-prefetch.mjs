import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {once} from 'node:events';
import {Worker} from 'node:worker_threads';
import {runInNewContext} from 'node:vm';
import {createCommutePrefetch,COMMUTE_LIMITS as limits} from '../assets/commute-prefetch.js';
import {createStarlightRoutes} from '../assets/starlight-routes.js';
import {starlightWalk} from '../assets/starlight-row.js';
import {resetErrand,doorstepPause} from '../assets/resident-day.js';
import {inHomeRange} from '../assets/resident-life.js';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const workerUrl=new URL('../assets/commute-worker.js',import.meta.url);
const workerSource=readFileSync(workerUrl,'utf8');
assert.match(workerSource,/from '.\/starlight-routes.js\?v=2'/);
assert.doesNotMatch(workerSource,/fetch\(|WebSocket|importScripts|setInterval|setTimeout|Math\.random/);
const circles=[{x:-29.445,z:-17,r:9.173,cameraId:'private-label'},{x:-39.187,z:-18.535,r:.7},
  {x:-38.702,z:-16.639,r:.5},{x:81,z:81,r:5.7}];
const route=createStarlightRoutes(circles,starlightWalk);
function actor(index=4){
  const work={x:-39.6+index-4,z:-22.8},home={x:67.5,z:84.6+index-4};
  return {res:{id:'private-id',color:0},house:{index},_atHome:false,_routineAt:4,_routineLock:0,
    group:{position:{...work}},work,home,_pNear:false,bub:{say(){}}};
}
const destination=(live,home=true)=>home?{...live.home,kind:'home'}:{...live.work,kind:'work'};
function harness(overrides={}){
  const workers=[],tasks=new Map();
  let timer=0,time=0;
  const timers={
    setTimeout(fn,ms){tasks.set(++timer,{fn,at:time+ms});return timer;},
    clearTimeout(id){tasks.delete(id);}
  };
  function advance(ms){
    time+=ms;
    for(const [id,task] of tasks)if(task.at<=time){tasks.delete(id);task.fn();}
  }
  function spawn(){
    assert.ok(workers.every(w=>w.stopped),'at most one worker');
    const worker={
      terminate(){assert.ok(!this.stopped);this.stopped=true;},
      postMessage(data,transfer){
        assert.ok(!this.request,'one batch per worker');
        this.request=structuredClone(data,{transfer});
        assert.equal(data.map.byteLength,0);
        this.deliver=this.onmessage;
        this.fail=this.onerror;
      },
      reply(){
        const self={postMessage:response=>this.deliver({data:structuredClone(response)})};
        runInNewContext(workerSource.replace(/^import .*$/m,''),{self,createStarlightRoutes});
        self.onmessage({data:this.request});
      }
    };
    workers.push(worker);
    return worker;
  }
  const options={spawn,timers,now:()=>time,...overrides};
  const api=createCommutePrefetch(options);
  function start(cast,home=true){api.prepare(cast,home,circles,starlightWalk);return workers.at(-1);}
  return {workers,tasks,api,start,advance,options};
}

// Exercise the actual module in another thread using only a local Web Worker adapter.
const bridge=`
  import {parentPort} from 'node:worker_threads';
  globalThis.self={postMessage:reply=>parentPort.postMessage(reply)};
  await import(${JSON.stringify(workerUrl.href)});
  parentPort.once('message',data=>self.onmessage({data}));
`;
for(const home of [true,false]){
  const {start,api,tasks}=harness();
  const cast=[actor(),actor(2),actor(7)];
  if(!home)for(const live of cast){live._atHome=true;live.group.position={...live.home};}
  const w=start(cast,home),before=JSON.stringify(cast);
  assert.equal(api.inspect().pending,true);
  assert.deepEqual(Object.keys(w.request).sort(),['home','id','jobs','map','walk']);
  assert.doesNotMatch(JSON.stringify(w.request),/private-|_routine|_atHome|res\b/);
  const thread=new Worker(new URL('data:text/javascript,'+encodeURIComponent(bridge)));
  try{
    thread.postMessage(w.request);
    const [data]=await once(thread,'message');
    w.deliver({data});
  }finally{await thread.terminate();}
  assert.equal(JSON.stringify(cast),before,'a response cannot mutate the cast');
  assert.ok(w.stopped&&!api.inspect().pending&&api.inspect().ready===cast.length);
  for(const live of cast.reverse()){
    const target=destination(live,home);
    const actual=api.take(live,target,true);
    assert.deepEqual(actual,route(live.group.position,target,home,live.house.index));
    assert.equal(api.take(live,target,true),undefined,'consume once');
  }
  assert.equal(api.inspect().hits,cast.length);
  assert.equal(tasks.size,0);
}

// A stale callback can still be queued when a new phase supersedes a batch.
{
  const {api,start,tasks}=harness(),live=actor();
  const old=start([live]),current=start([live]);
  old.reply();old.fail();
  assert.equal(api.inspect().completed,0);
  current.reply();current.reply();
  assert.equal(api.inspect().completed,1);
  assert.equal(api.inspect().cancelled,1);
  assert.ok(api.take(live,destination(live),true));
  assert.equal(tasks.size,0);
  const pending=start([live]);
  assert.equal(api.take(live,destination(live),true),undefined,'never wait');
  pending.reply();
  assert.ok(pending.stopped&&!api.inspect().ready&&!tasks.size);
}
for(const change of [
  l=>l.group.position.x+=1e-10,l=>l.group.position.z-=1e-10,l=>l.home.x+=1e-10,l=>l.home.z+=1e-10,
  l=>l.house.index++,l=>l._routineAt++,l=>l._routineLock++,l=>l._atHome=true
]){
  const {api,start}=harness(),live=actor();
  start([live]).reply();change(live);
  assert.equal(api.take(live,destination(live),true),undefined,'exact state and coordinates only');
  assert.equal(api.inspect().misses,1);
}
{
  const {api,start,advance,tasks}=harness(),live=actor();
  const slow=start([live]);
  advance(limits.waitMs);
  slow.reply();
  assert.equal(api.inspect().timeouts,1);
  assert.ok(slow.stopped&&!tasks.size);
  const next=start([live]);
  advance(100);next.reply();
  advance(limits.lifetimeMs-100);
  assert.equal(api.inspect().expired,1);
  assert.equal(api.take(live,destination(live),true),undefined);
  assert.equal(tasks.size,0);
}
for(const mode of ['unsupported','csp','load','clone','decode','wrong-batch','wrong-order','sparse','invalid-point','oversized']){
  const options=mode==='unsupported'?{enabled:false}:mode==='csp'?{spawn(){throw Error('CSP');}}:
    mode==='clone'?{spawn:()=>({postMessage(){throw Error('clone');},terminate(){}})}:{};
  const {api,start,tasks,workers}=harness(options),a=actor(),b=actor(7);
  const w=start([a,b]);
  if(mode==='load')w.fail({preventDefault(){}});
  else if(mode==='decode')w.onmessageerror({});
  else if(w){
    const routes=[{index:4,via:[]},{index:7,via:[]}];
    if(mode==='wrong-order')routes.reverse();
    if(mode==='sparse')delete routes[0];
    if(mode==='invalid-point')routes[0].via=[{x:Infinity,z:2}];
    if(mode==='oversized')routes[0].via=Array(limits.stops+1).fill({x:0,z:0});
    w.deliver({data:{id:mode==='wrong-batch'?0:w.request.id,routes}});
  }
  assert.ok(!api.inspect().enabled&&!api.inspect().ready&&!api.inspect().pending,mode);
  assert.equal(api.take(a,destination(a),true),undefined);
  start([a]);
  assert.ok(workers.length<=1&&workers.every(w=>w.stopped)&&!tasks.size);
}
{
  const {api,start,workers}=harness();
  start([]);api.prepare([actor()],true,Array(limits.circles+1),starlightWalk);
  assert.equal(workers.length,0);
  const w=start(Array.from({length:limits.jobs+5},(_,i)=>actor(i)));
  assert.equal(w.request.jobs.length,limits.jobs);
  api.cancel();
}

// Execute the shipped phase and departure adapters with a simulated clock.
function town(extra={}){
  const h=harness(),live=actor(),listeners={},state={part:'day'};
  const eventTarget={addEventListener(name,fn){listeners[name]=fn;}};
  const ctx={_residentRoutinePart:'day',_partOfDay:()=>state.part,_refreshRhythm(){},RESIDENTS_LIVE:[live],
    Worker:class {},LOW_END:false,IS_MOBILE:false,REDUCED:false,FILM:false,_DIAGNOSTICS:true,
    window:{...eventTarget},document:{...eventTarget,hidden:false},renderer:{domElement:eventTarget},graphics:{eco:false},
    arrivalContextLost:false,GROWTH_REPLAY:{active:false},NPC_CFG:{motionEnabled:true},RES_QUARTER:{},
    COLLIDERS:circles.slice(0,-1),RES_QUARTER_SITE:{x:81,z:81},starlightWalk,createStarlightRoutes,resetErrand,inHomeRange,
    createCommutePrefetch:o=>createCommutePrefetch({...h.options,...o}),_festival:null,_ambConv:null,
    shop:null,doorstepPause,trioTrip:null,seventh:null,relayWalk:null,SEATS:[],sitting:null,SURFACE_COMPACT:false,
    _beginErrand:()=>false,_residentSpeechLocked:l=>!!l._meeting,_resChatActive:()=>false,_residentCommuteLine(){},_hex(){},_emitMetric(){},...extra};
  const block=(from,to)=>html.slice(html.indexOf(from),html.indexOf(to,html.indexOf(from)));
  const code=block('function _setResidentAtHome(','function _beginErrand(')+
    block('function _startResidentCommute(','_refreshResidentHomeLights(isNight);');
  const decision=block('if(!L._rt && tt>=L._rp && !_residentSpeechLocked(L,tt)){','if(L._rt?.day)moving=');
  assert.ok(decision.includes('doorstepPause(')&&decision.includes('_resRoamTarget('));
  const runtime=runInNewContext(code+`\ncanalShop=shop;({sync:_syncResidentRoutine,start:_startResidentCommute,
    decide(L,tt){${decision}}})`,ctx);
  function night(){state.part='night';runtime.sync(100);}
  return {...h,ctx,live,listeners,night,runtime,state,inspect:ctx.window.__commutePrefetch};
}
// Early slots finish breakfast after their turn, late slots must wait on
// the porch without taking a random walk. Both keep the original itinerary.
for(const index of [4,9]){
  const cast=Array.from({length:index+1},(_,i)=>({...actor(i),_meeting:i!==index}));
  const live=cast[index];
  live._atHome=true;live._rp=0;
  live.group.position={...live.home,distanceToSquared:()=>100};
  const {state,runtime,workers,advance,inspect}=town({_residentRoutinePart:'night',RESIDENTS_LIVE:cast,shop:{meeting:{}}});
  state.part='morn';runtime.sync(100);
  workers[0].reply();
  runtime.decide(live,100);
  const breakfastEnd=100+7.5+index%3,departure=Math.max(breakfastEnd,live._routineAt);
  assert.equal(live._dayStop,'breakfast');
  assert.equal(live._rp,breakfastEnd,'breakfast starts at dawn, not at the departure slot');
  advance((breakfastEnd-100)*1000);
  if(breakfastEnd<departure){
    runtime.decide(live,breakfastEnd);
    assert.ok(!live._rt&&!live._rest&&!live._commute);
    advance((departure-breakfastEnd)*1000);
  }
  runtime.decide(live,departure);
  assert.equal(live._commute,'work');
  assert.equal(inspect().hits,1);
}
for(const active of [false,true]){
  const {live,state,runtime,workers,night,inspect}=town();
  night();
  live._atHome=true;
  live.group.position={...live.home};
  live._rp=104;
  live._meeting=active;
  state.part='day';runtime.sync(105);
  if(active){
    assert.equal(live._rp,104,'a conversation must not get a new movement deadline');
    assert.equal(inspect().pending,false);
  }else{
    assert.equal(live._rp,live._routineAt,'an idle resident will not start a new wander right before departure');
    workers.at(-1).reply();
    assert.ok(runtime.start(live,destination(live,false),107));
    assert.equal(inspect().hits,1);
    assert.equal(inspect().ready,0);
  }
}
{
  const {night,live,runtime,inspect,workers}=town();
  night();
  for(let i=0;i<240;i++)runtime.sync(100+i/120);
  assert.equal(workers.length,1);
  workers[0].reply();
  assert.equal(live._rt,undefined);
  assert.ok(runtime.start(live,destination(live),102));
  assert.deepEqual(live._rt.via,route(live.work,live.home,true,4));
  assert.equal(inspect().hits,1);
}
for(const option of [{LOW_END:true},{IS_MOBILE:true},{REDUCED:true},{FILM:true},{Worker:undefined},
  {graphics:{eco:true}},{arrivalContextLost:true},{GROWTH_REPLAY:{active:true}}]){
  const {night,workers,live,runtime}=town(option);
  night();
  assert.equal(workers.length,0);
  assert.ok(runtime.start(live,destination(live),102));
  assert.deepEqual(live._rt.via,route(live.work,live.home,true,4));
}
for(const owner of ['_rt','_pNear','_rest','_joy','_joinWalk','_meeting','_stroll','_commute']){
  const {night,workers,live}=town();
  live[owner]={};night();
  assert.equal(workers.length,0,owner);
}
for(const mode of ['chat','circle','forced','moved','late','replaced']){
  const {night,ctx,workers,live,runtime,inspect}=town();
  night();
  if(mode!=='late')workers[0].reply();
  if(mode==='chat')ctx._resChatActive=()=>true;
  if(mode==='circle')ctx._ambConv={members:[live]};
  if(mode==='moved')live.group.position.z+=1;
  if(mode==='replaced')live._routineAt=101;
  assert.ok(runtime.start(live,destination(live),102,mode==='forced'));
  const saved=live._rt;
  if(mode==='late')workers[0].reply();
  assert.equal(live._rt,saved);
  assert.deepEqual(saved.via,route(live.group.position,live.home,true,4));
  assert.equal(inspect().hits,0,mode);
}
for(const event of ['pagehide','visibilitychange','webglcontextlost']){
  for(const ready of [false,true]){
    const {night,ctx,workers,listeners,inspect,tasks}=town();
    night();
    if(ready)workers[0].reply();
    ctx.document.hidden=true;listeners[event]();workers[0].reply();
    assert.ok(workers[0].stopped&&!tasks.size&&!inspect().ready&&!inspect().pending,event);
  }
}
assert.match(html,/starlightRoutes=null;commutePrefetch.cancel\(\);/);
console.log('Commute prefetch passed (thread parity, bounded batch, late replies, fallback, lifecycle and live departure)');
