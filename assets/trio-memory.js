// Owner-town diary. The caller supplies the storage and the public catalog check.
// No visitor text, generated lines, account IDs or precise timestamps are saved.
import {keepsakeKinds} from './seventh-walks.js?v=1';
const KEY = 'repolis.trio.v1';
const DAYS = 14, EVENTS = 12;
const ACTORS = ['rin','nari','vega'];
export const gifts=Object.freeze(['garden','record','sign']);
export const newsKinds=Object.freeze(['first','thanks','release','leaves','star','build']);
const KINDS = new Set(['relay','walk','lamp','return','rain','snow','night','day','library','home','sky',...newsKinds,...gifts,...keepsakeKinds]);

function calendarDay(day){
  return typeof day==='string' && /^\d{4}-\d\d-\d\d$/.test(day) && Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0,10)===day;
}

function localDay(date){
  const pad=n=>String(n).padStart(2,'0');
  return date.getFullYear()+'-'+pad(date.getMonth()+1)+'-'+pad(date.getDate());
}

function validActors(ids){
  return Array.isArray(ids) && ids.length<=ACTORS.length &&
    [...ids].every(id=>ACTORS.includes(id)) && new Set(ids).size===ids.length;
}

function empty(){ return {visits:[],memories:[]}; }

// Each call re-reads the last completed write, including clears from other tabs.
// On read/write denial retain the last readable state and this page's new
// events in memory. Reset retries storage access and leaves other keys alone.
// Calendar labels are compared at UTC midnight to avoid 23/25-hour DST days.
// The values themselves come from the visitor's local calendar, like Starless.
export function createTrioMemory({storage=null, now=()=>new Date(), isPublicRepo=()=>false}={}){
  let fallback=null, pageOnly=!storage;
  function eventOK(kind,repo,actors){
    if(!KINDS.has(kind)||!validActors(actors)||!actors.length)return false;
    if(keepsakeKinds.includes(kind))return repo===null;
    return repo===null || (typeof repo==='string' && /^[A-Za-z0-9_.-]{1,100}$/.test(repo)
      && repo!=='.' && repo!=='..' && isPublicRepo(repo)===true);
  }
  function read(today){
    if(!pageOnly){
      try{ fallback=storage.getItem(KEY); }catch{ pageOnly=true; }
    }
    const state=empty();
    if(typeof fallback!=='string'||fallback.length>4096)return state;
    let parsed;
    try{ parsed=JSON.parse(fallback); }catch{ return state; }
    if(!Array.isArray(parsed?.visits)||parsed.visits.length>DAYS||
        !Array.isArray(parsed.memories)||parsed.memories.length>EVENTS)return state;
    const earliest=Date.parse(today)-(DAYS-1)*86400000;
    const recent=day=>calendarDay(day)&&day<=today&&Date.parse(day)>=earliest;
    for(const row of parsed.visits){
      if(!recent(row?.day)||!validActors(row.actors)||state.visits.some(v=>v.day===row.day))continue;
      state.visits.push({day:row.day,actors:row.actors});
    }
    for(const row of parsed.memories){
      if(!recent(row?.day)||!eventOK(row.kind,row.repo,row.actors))continue;
      const {day,kind,repo,actors}=row;
      if(state.memories.some(e=>e.day===day&&e.repo===repo&&
          (e.kind===kind||gifts.includes(kind)&&gifts.includes(e.kind))))continue;
      const item={day,kind,repo,actors};
      if(repo&&newsKinds.includes(kind)&&calendarDay(row.sourceDay))item.sourceDay=row.sourceDay;
      state.memories.push(item);
    }
    const newest=(a,b)=>Date.parse(b.day)-Date.parse(a.day);
    state.visits.sort(newest);
    state.memories.sort(newest);
    return state;
  }
  function save(state){
    fallback=JSON.stringify(state);
    if(!pageOnly){
      try{ storage.setItem(KEY,fallback); }catch{ pageOnly=true; }
    }
    return true;
  }
  function visit(id=null){
    const day=localDay(now()), state=read(day);
    let entry=state.visits[0];
    if(entry?.day!==day){
      entry={day,actors:[]};
      state.visits.unshift(entry);
    }else if(!id||entry.actors.includes(id))return false;
    if(id)entry.actors.push(id);
    return save(state);
  }
  function remember(kind,repo,actors,sourceDay=null){
    if(!eventOK(kind,repo,actors))return false;
    if(sourceDay!==null&&(!repo||!newsKinds.includes(kind)||!calendarDay(sourceDay)))return false;
    const day=localDay(now()),state=read(day);
    // The house displays just one keepsake. Replaying A → B → A on one
    // day must leave A as the story the friends remember tomorrow.
    if(gifts.includes(kind))state.memories=state.memories.filter(e=>
      e.day!==day||e.repo!==repo||!gifts.includes(e.kind)||e.kind===kind);
    const entry=state.memories.find(e=>e.day===day&&e.kind===kind&&e.repo===repo);
    if(entry){
      const joined=actors.filter(id=>!entry.actors.includes(id));
      if(sourceDay&&entry.sourceDay!==sourceDay)entry.sourceDay=sourceDay;
      else if(!joined.length)return false;
      entry.actors.push(...joined);
    }else{
      const item={day,kind,repo,actors:[...actors]};
      if(sourceDay)item.sourceDay=sourceDay;
      state.memories.unshift(item);
      state.memories.splice(EVENTS);
    }
    return save(state);
  }
  // Greetings always refer to an earlier day, even after reloading today.
  // Events include today so a repeated walk needn't repeat the same errand.
  function snapshot(){
    const today=localDay(now()),{visits,memories}=read(today);
    const past=visits.filter(v=>v.day<today);
    const lastVisit=past[0]?.day??null;
    const met={};
    for(const id of ACTORS)met[id]=past.find(v=>v.actors.includes(id))?.day??null;
    for(const entry of memories){
      Object.freeze(entry.actors);
      Object.freeze(entry);
    }
    return Object.freeze({today,pageOnly,lastVisit,familiar:lastVisit!==null,
      yesterday:lastVisit!==null&&Date.parse(today)-Date.parse(lastVisit)===86400000,
      met:Object.freeze(met),memories:Object.freeze(memories)});
  }
  function clear(){
    fallback=null;
    try{ storage?.removeItem(KEY); pageOnly=!storage; return true; }
    catch{ pageOnly=true; return false; }
  }
  return Object.freeze({snapshot,visit:()=>visit(),meet:id=>ACTORS.includes(id)&&visit(id),remember,clear});
}
