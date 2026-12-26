// A take is local to one boarding. Only pass the current town's rendered,
// public houses. No network, star writes, progress storage or generated text.
import {clueValue} from './seventh-house.js?v=2';

export const couriers=[
  {id:'rin',pattern:'bird',tint:0xff6881,seal:'letter',want:'clones'},
  {id:'nari',pattern:'flower',tint:0xffb538,seal:'flower',want:'visits'},
  {id:'vega',pattern:'cat',tint:0x6edfff,seal:'star',want:'release'}
];
const order=['clones','visits','release','quiet'];
const address=s=>typeof s==='string'&&/^[a-zA-Z0-9._-]{1,100}$/.test(s)&&s!=='.'&&s!=='..';
const indexOK=i=>Number.isInteger(i)&&i>=0&&i<couriers.length;

// A lit gate is an invitation, never a new source of public data. If it is
// missing, choose another home. Prefer houses without stars, then the best
// clue of each friend's kind. The day rotates ties without changing city RNG.
export function mailRoute(catalog,gates=[],day=''){
  const distinct=new Set();
  const rows=Array.isArray(catalog)?catalog.filter(r=>{
    if(!r||r.fork===true||!order.some(k=>clueValue(r,k)!==null))return false;
    const key=r.repo.toLowerCase();
    if(distinct.has(key))return false;
    distinct.add(key);return true;
  }):[];
  if(rows.length<3)return [];
  const preferred=new Map();
  const claimed=new Set();
  for(const gate of Array.isArray(gates)?gates:[]){
    if(!gate)continue;
    const {repo,id}=gate;
    if(!preferred.has(id)&&couriers.some(c=>c.id===id)&&!claimed.has(repo)&&rows.some(r=>r.repo===repo)){
      preferred.set(id,repo);
      claimed.add(repo);
    }
  }
  const seen=new Set();
  let seed=0;
  for(const c of typeof day==='string'?day:'')seed=(seed*31+c.charCodeAt(0))>>>0;
  const start=seed%rows.length;
  const rotated=rows.slice(start).concat(rows.slice(0,start));
  return couriers.map(({id,pattern,want})=>{
    const quality=r=>Number(r.stars===0)*2+Number(clueValue(r,want)!==null);
    const gate=preferred.get(id);
    const row=rows.find(r=>r.repo===gate)||rotated.filter(r=>!claimed.has(r.repo)&&!seen.has(r.repo))
      .reduce((a,b)=>!a||quality(b)>quality(a)?b:a,null);
    seen.add(row.repo);
    const kind=[want,...order].find(k=>clueValue(row,k)!==null);
    return {id,pattern,repo:row.repo,kind,value:clueValue(row,kind),lit:!!gate,starless:row.stars===0};
  });
}

// XZ metres in the private canal scene, from the bow to the three quays.
// The first three bends are playable. The paper boat glides the last span.
export const lanes=[
  [[-.46,-2.6],[-1.85,-3.6],[-2.35,-5.46],[-4.1,-6.53],[-4.58,-8.61]],
  [[0,-2.6],[1.23,-4.45],[-1.26,-8.05],[1.25,-12.08],[.91,-18.85]],
  [[.46,-2.6],[1.7,-3.95],[3.7,-4.9],[3.21,-6.95],[4.58,-8.61]]
];
export function mailJourney(replies){
  let phase='choose', index=-1, taps=0, elapsed=0, travel=0, mask=0, lead=-1;
  if(replies?.mask===7&&indexOK(replies.lead)){
    phase='sky';lead=replies.lead;mask=7;
  }
  function start(next){
    if(phase!=='choose'||!Number.isInteger(next)||!couriers[next]||mask&(1<<next))return false;
    index=next;phase='sail';taps=travel=elapsed=0;
    return true;
  }
  function light(n){
    if(phase!=='sail'||taps!==n)return false;
    if(++taps===3)phase='arrive';
    return true;
  }
  function next(){
    if(phase!=='letter')return false;
    phase=mask===7?'sky':'choose';
    elapsed=travel=taps=0;index=-1;
    return true;
  }
  function tick(dt,reduced){
    const delta=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;
    elapsed+=delta;
    if(phase==='sail'||phase==='arrive'){
      const dest=taps===3?4:taps;
      travel=reduced?dest:Math.min(dest,travel+delta*(travel<3?2.42:1.48));
      if(travel===4){
        if(lead<0)lead=index;
        mask|=1<<index;phase='letter';elapsed=0;
      }
    }else if(phase==='sky'&&(elapsed>=5||reduced)){
      phase='done';elapsed=0;
    }
  }
  function replay(){
    if(phase!=='done')return false;
    phase='choose';index=lead=-1;taps=elapsed=travel=mask=0;
    return true;
  }
  return {start,light,next,tick,replay,get phase(){return phase;},get index(){return index;},
    get taps(){return taps;},get mask(){return mask;},get lead(){return lead;},
    get age(){return elapsed;},get progress(){return travel;},
    get sky(){return phase==='done'?1:phase==='sky'?Math.min(1,elapsed/5):0;}};
}

// The postmaster remembers one completed route until the tab is closed.
// Stamps belong to an exact friend/address pair. Never grant one based on
// an open repo card, a taxi request, an out-of-range click or stale mail.
export function replyBook(){
  let pages=[],mask=0,lead=-1;
  function finish(letters,first){
    if(!indexOK(first)||!Array.isArray(letters)||letters.length!==3||
      !couriers.every((c,i)=>letters[i]?.id===c.id&&address(letters[i].repo))||
      new Set(letters.map(l=>l.repo.toLowerCase())).size!==3)return false;
    mask=letters.reduce((m,l,i)=>m|(pages[i]?.repo===l.repo?mask&(1<<i):0),0);
    pages=letters.map(l=>({...l}));lead=first;
    return true;
  }
  function stamp(i,repo,near){
    if(near!==true||!indexOK(i)||!pages[i]||pages[i].repo!==repo||mask&(1<<i))return false;
    mask|=1<<i;return true;
  }
  return {finish,stamp,get letters(){return pages;},get mask(){return mask;},get lead(){return lead;},
    get collected(){return pages.filter((_,i)=>mask&(1<<i)).length;}};
}
