// A single speculative batch before staggered departures. The simulation
// never waits for it. Only take() may hand an itinerary to the main thread.
export const COMMUTE_LIMITS=Object.freeze({jobs:10,circles:4096,stops:512,waitMs:1500,lifetimeMs:15000});

function spawnWorker(){
  return new Worker(new URL('./commute-worker.js?v=1',import.meta.url),
    {type:'module',credentials:'omit',name:'repolis-commute'});
}
const point=({x,z})=>({x,z});
const finite=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z);
const same=(a,b)=>a.x===b.x&&a.z===b.z;
function validRoutes(routes,jobs){
  if(!Array.isArray(routes)||routes.length!==jobs.length)return false;
  for(let i=0;i<jobs.length;i++){
    const item=routes[i];
    if(item?.index!==jobs[i].index||!Array.isArray(item.via)||item.via.length>COMMUTE_LIMITS.stops)return false;
    for(const p of item.via)if(!finite(p))return false;
  }
  return true;
}

export function createCommutePrefetch({enabled=true,spawn=spawnWorker,now=()=>performance.now(),timers=globalThis}={}){
  let active=null,serial=0;
  const counts={batches:0,jobs:0,completed:0,hits:0,misses:0,cancelled:0,timeouts:0,errors:0,expired:0};
  function release(batch){
    timers.clearTimeout(batch.timer);
    const w=batch.worker;
    if(w){
      batch.worker=null;
      w.onmessage=w.onerror=w.onmessageerror=null;
      w.terminate();
    }
  }
  function finish(batch,reason){
    if(!batch||active!==batch)return;
    active=null;
    if(reason)counts[reason]++;
    release(batch);
  }
  function cancel(){finish(active,'cancelled');}
  function prepare(residents,home,circles,walk){
    cancel();
    if(!enabled||!residents.length||circles.length>COMMUTE_LIMITS.circles)return;
    const jobs=[],entries=new Map();
    for(const live of residents){
      const index=live.house.index,from=point(live.group.position),to=point(home?live.home:live.work);
      if(!finite(from)||!finite(to)||entries.has(live))continue;
      const slot=jobs.length;
      jobs.push({index,from,to});
      // Keep identity and routine state here. The worker receives geometry only.
      entries.set(live,{slot,atHome:live._atHome,departure:live._routineAt,lock:live._routineLock});
      if(jobs.length===COMMUTE_LIMITS.jobs)break;
    }
    if(!jobs.length)return;
    const batch=active={id:++serial,entries,jobs,home,started:now(),worker:null,results:null};
    function fail(event){
      event?.preventDefault?.();
      if(active!==batch||batch.results)return;
      enabled=false; // Includes blocked worker construction and module loads.
      finish(batch,'errors');
    }
    try{
      const worker=batch.worker=spawn();
      worker.onerror=worker.onmessageerror=fail;
      worker.onmessage=({data})=>{
        if(active!==batch||batch.worker!==worker)return;
        const age=now()-batch.started;
        if(age>=COMMUTE_LIMITS.waitMs)return finish(batch,'timeouts');
        if(data?.id!==batch.id||!validRoutes(data.routes,jobs))return fail();
        release(batch);
        batch.results=data.routes;
        counts.completed++;
        batch.timer=timers.setTimeout(()=>finish(batch,'expired'),COMMUTE_LIMITS.lifetimeMs-age);
      };
      // Preserve the exact Number coordinates, including fractional radii.
      // No camera metadata, repo names, models or Three.js objects cross over.
      const map=new Float64Array(circles.length*3);
      let i=0;
      for(const {x,z,r} of circles){map[i++]=x;map[i++]=z;map[i++]=r;}
      batch.timer=timers.setTimeout(()=>{if(batch.worker)finish(batch,'timeouts');},COMMUTE_LIMITS.waitMs);
      worker.postMessage({id:batch.id,map,walk,home,jobs},[map.buffer]);
      counts.batches++;
      counts.jobs+=jobs.length;
    }catch{fail();}
  }
  function take(live,target,eligible){
    const batch=active,entry=batch?.entries.get(live);
    if(!entry)return;
    batch.entries.delete(live);
    const {from,to,index}=batch.jobs[entry.slot];
    const valid=eligible&&batch.results&&now()-batch.started<COMMUTE_LIMITS.lifetimeMs&&
      live.house?.index===index&&live._atHome===entry.atHome&&live._routineAt===entry.departure&&
      live._routineLock===entry.lock&&target.kind===(batch.home?'home':'work')&&
      same(live.group.position,from)&&same(target,to);
    if(!batch.entries.size)finish(batch);
    if(valid){counts.hits++;return batch.results[entry.slot].via;}
    counts.misses++;
  }
  function inspect(){
    return {...counts,enabled,pending:!!active?.worker,ready:active?.results?active.entries.size:0};
  }
  return {prepare,take,cancel,inspect};
}
