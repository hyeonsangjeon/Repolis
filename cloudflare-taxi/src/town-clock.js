// The Worker can read the public edition. Only the scheduled handler can
// advance this object. No public POST, webhook or browser clock can write it.
import {ResidentPlans} from '../../cloudflare/src/resident-plans.js';
import {planDay,planSlot} from '../../assets/resident-plans.js';
import {gardenEvents,reviewEvents,publicSlug,publicHouse,inspectResult,meetingResult,isTime} from '../../assets/town-events.js';
import {RESIDENT_HOME_INDEX} from './generated/resident-registry.js';
import {playPlanning,boundedText} from './starless.js';
import {playRemi} from './remi.js';
import {inspectPublicRepo} from './remi-github.js';

const BASE='https://hyeonsangjeon.github.io/Repolis/';
const OWNER='hyeonsangjeon';
const approved=key=>{
  if(!publicSlug(key))return false;
  const r=RESIDENT_HOME_INDEX[key.toLowerCase()];
  return r?.repo===key&&!r.archived;
};
async function source(url,signal,limit){
  const r=await fetch(url,{signal,redirect:'manual',headers:{'User-Agent':'Repolis-Daybook',Accept:'application/json'}});
  return JSON.parse(await boundedText(r,limit));
}
export async function patrolSource(now,signal){
  const day=planDay(now),slot=planSlot(now);
  const [catalog,result]=await Promise.all([
    source(BASE+'repos.json',signal,512*1024).catch(()=>null),
    source('https://api.github.com/search/issues?q=user%3A'+OWNER+'+is%3Apr+is%3Apublic&sort=updated&order=desc&per_page=20',
      signal,768*1024).catch(()=>null)
  ]);
  const rows=Array.isArray(catalog)?catalog.slice(0,100).filter(row=>publicHouse(row)&&approved(row.repo)):[];
  const events=gardenEvents(rows,day);
  const candidates=new Set();
  for(const pr of Array.isArray(result?.items)?result.items.slice(0,20):[]){
    if(typeof pr?.repository_url!=='string'||pr.number>2147483647||!pr.pull_request||
       typeof pr.pull_request!=='object'||Array.isArray(pr.pull_request))continue;
    const repo=pr.repository_url.split('/').at(-1);
    if(!approved(repo)||!rows.some(r=>r.repo===repo)||!Number.isSafeInteger(pr.number)||pr.number<1||
      pr.repository_url!=='https://api.github.com/repos/'+OWNER+'/'+repo||
      pr.html_url!=='https://github.com/'+OWNER+'/'+repo+'/pull/'+pr.number||!pr.pull_request)continue;
    if(pr.state==='open')candidates.add(repo);
    if(!isTime(pr.pull_request.merged_at))continue;
    const ms=Date.parse(pr.pull_request.merged_at);
    if(pr.state==='closed'&&ms<=now&&now-ms<2*86400000)
      events.unshift({kind:'merge',day:planDay(ms),repo,number:pr.number});
  }
  // Vary the house under inspection, even with a long-lived open PR.
  const round=Math.floor(Date.parse(day)/86400000)*4+slot;
  const queue=candidates.size?[...candidates]:rows.map(row=>row.repo);
  return {events:events.slice(0,6),repo:queue.length?queue[round%queue.length]:null};
}
export async function patrol(now,env,live,services={}){
  const day=planDay(now),slot=planSlot(now);
  const {events:feed,repo}=await (services.source||patrolSource)(now,AbortSignal.timeout(10000));
  const events=feed.slice(0,6);
  let inspection=null;
  if(approved(repo)){
    let report;
    if(live&&slot===1){
      report=await (services.remi||playRemi)({action:'remi',repo,lang:'ko'},env,AbortSignal.timeout(35000)).catch(()=>null);
    }
    if(!report?.items)report=await (services.inspect||inspectPublicRepo)(repo,AbortSignal.timeout(12000),{limit:2}).catch(()=>null);
    report=inspectResult({...report,live:report?.live===true},repo);
    if(report){
      events.unshift(...reviewEvents(report,day));
      const first=report.items.find(p=>p.number===report.focus)||report.items.find(p=>p.ci==='fail')||report.items.find(p=>p.dependabot)||report.items[0];
      inspection={repo,checkedAt:report.checkedAt,live:report.live===true,
        items:report.items.length,more:report.more===true,
        ...(first?{number:first.number,ci:first.ci,dependabot:first.dependabot}:{})};
    }
  }
  // One morning discussion at most. The public status is the only evidence
  // passed between agents; the diary never receives raw speech or PR text.
  const hints={};
  if(inspection?.number)hints.remi=inspection.ci==='fail'?'repair':'inspect';
  if(live&&slot===1){
    const topic=events[0]?.kind||'garden';
    const decision=await (services.talk||playPlanning)({action:'villageMeeting',lang:'ko',setting:'day',topic},
      env,AbortSignal.timeout(50000)).catch(()=>null);
    for(const t of meetingResult(decision,true)||[])hints[t.speaker]=t.action;
  }
  return {events,hints,inspection};
}

export class TownClock {
  constructor(state,env){
    this.env=env;
    this.sql=state.storage.sql;
    this.plans=new ResidentPlans(this.sql);
    this.sql.exec('CREATE TABLE IF NOT EXISTS town_clock (id INTEGER PRIMARY KEY, tick TEXT NOT NULL, report TEXT)');
  }
  row(){return this.sql.exec('SELECT tick, report FROM town_clock WHERE id=1').toArray()[0];}
  async fetch(request){
    const url=new URL(request.url);
    const now=Date.now();
    if(url.pathname==='/read'&&request.method==='GET'){
      const state=this.plans.read(now);
      const data=this.row()?.report;
      return Response.json({state,inspection:data?JSON.parse(data):null});
    }
    if(url.pathname!=='/advance'||request.method!=='POST')return new Response(null,{status:404});
    const key=planDay(now)+'/'+planSlot(now);
    if((this.row()?.tick||'')>=key)return new Response(null,{status:204});
    // Reserve before the first await. A duplicate invocation cannot spend a
    // second model budget or apply a second friendship bump.
    this.sql.exec("INSERT INTO town_clock(id,tick) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET tick=excluded.tick",key);
    const live=!!(this.env.TRIO_ENABLED==='true'&&url.search==='?live=1');
    let result;
    try {result=await patrol(now,this.env,live);}catch{result={};}
    if(this.row()?.tick===key){
      this.plans.advance(now,result);
      this.sql.exec('UPDATE town_clock SET report=? WHERE id=1',result.inspection?JSON.stringify(result.inspection):null);
    }
    return new Response(null,{status:204});
  }
}

export async function villageTick(env,flags){
  if(!env.TOWN_CLOCK)return;
  const options=await flags(env).catch(()=>null);
  const live=!!options?.ambientEnabled;
  const res=await env.TOWN_CLOCK.getByName('repolis').fetch('https://clock.internal/advance'+(live?'?live=1':''),{method:'POST'});
  if(!res.ok)throw Error('village_tick');
}
export async function villageSnapshot(env){
  if(!env.TOWN_CLOCK)return {state:null};
  const r=await env.TOWN_CLOCK.getByName('repolis').fetch('https://clock.internal/read');
  if(!r.ok)throw Error('village_read');
  return r.json();
}
