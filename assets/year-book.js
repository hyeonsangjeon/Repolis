// The yearbook counts houses still standing in the current public catalogue.
// Never sum overlapping traffic windows or infer readers from clone counts.
import {publicHouse} from './town-events.js';

const hour=3600000;
const local=ms=>new Date(ms+9*hour);
export const koreanDay=ms=>local(ms).toISOString().slice(0,10);
export function albumYear(ms){
  const d=local(ms);
  return d.getUTCFullYear()-(d.getUTCMonth()===11?0:1);
}
export function annualBook(catalog,ms){
  const year=albumYear(ms),seen=new Set(),months=Array(12).fill(0);
  const list=[];
  for(const r of catalog){
    if(!publicHouse(r)||r._ruin||r._isLibrary||seen.has(r.repo.toLowerCase()))continue;
    if(typeof r.created!=='string'||!/^\d{4}-\d\d-\d\d(?:T.*(?:Z|[+-]\d\d:\d\d))?$/.test(r.created))continue;
    const civil=r.created.slice(0,10),day=Date.parse(civil);
    if(!Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==civil)continue;
    const time=Date.parse(r.created);
    if(!Number.isFinite(time)||time>ms||local(time).getUTCFullYear()!==year)continue;
    seen.add(r.repo.toLowerCase());
    const clones=r.trafficKnown===true&&r.tracked===true&&Number.isSafeInteger(r.clones)&&r.clones>0?r.clones:null;
    const row={repo:r.repo,day:koreanDay(time),clones,stars:Number.isSafeInteger(r.stars)&&r.stars>=0?r.stars:null};
    list.push(row);
    months[local(time).getUTCMonth()]++;
  }
  list.sort((a,b)=>a.day.localeCompare(b.day)||a.repo.localeCompare(b.repo,'en'));
  const quiet=list.filter(r=>r.stars===0&&r.clones);
  const house=quiet.reduce((best,r)=>best&&best.clones>=r.clones?best:r,null);
  const stops=[list[0],house||list[Math.floor(list.length/2)],list.at(-1)];
  return {year,months,count:list.length,quiet:quiet.length,house,stops:[...new Set(stops.filter(Boolean))]};
}
export function annualCue(ms){
  const day=koreanDay(ms);
  const d=local(ms),year=d.getUTCFullYear(),m=d.getUTCMonth(),date=d.getUTCDate();
  if(!(m===11&&date===31||m===0&&date===1))return null;
  const s=(ms-Date.UTC(year+(m===11?1:0),0,1,-9))/1000;
  if(s>=-10&&s<20)return {mode:'lanterns',progress:(s+10)/30,day};
  // This is the town's first light, set to 07:30 KST, not an astronomical prediction.
  const dawn=s-7.5*3600;
  if(dawn>=0&&dawn<20)return {mode:'dawn',progress:dawn/20,day};
  return null;
}
export function firstLetter(friends,ko,ms){
  const year=albumYear(ms)+1;
  const lines=[
    ['rin','새 수첩 첫 장을 비워 뒀어요. 우리 다음 산책길을 그릴 자리예요.',
      'I left the first page of my notebook blank for our next walk.'],
    ['nari','눈 밑에서 작은 새잎을 봤어요. 봄이 오면 제일 먼저 보여 줄게요.',
      'There’s a green shoot under the snow. Come spring, you’ll be the first to see it.'],
    ['vega','올해 첫 별을 지도에 찍었어요. 다음 별은 같이 찾을래요?',
      'I marked our first star on the map. Shall we find the next one together?'],
    ['remi','자전거 체인에 기름을 쳤어요. 첫 나들이 때 들러요!',
      'I oiled the bike chain. Stop by before your first ride!']
  ];
  const greetings=lines.map(([id,k,e])=>({id,line:ko?k:e}));
  if(friends?.enabled){
    for(const turn of greetings){
      const memory=friends.recall(turn.id,ko);
      if(memory)turn.line=memory+' '+turn.line;
    }
  }
  return {year,greetings};
}

// A single sealed note on this browser, plain text. Never attached to any
// network, model, exported image, URL or analytics event. No automatic erase.
export const capsuleKey='repolis:year-letter:v1';
export function capsule(storage,ms=Date.now){
  function read(){
    try{
      if(!storage)return {state:'unavailable'};
      const raw=storage.getItem(capsuleKey);
      if(raw===null)return {state:'empty'};
      if(raw.length>1800)return {state:'invalid'};
      const {day,text}=JSON.parse(raw),stamp=Date.parse(day);
      if(typeof day!=='string'||!/^20\d\d-\d\d-\d\d$/.test(day)||!Number.isFinite(stamp)||koreanDay(stamp)!==day||
        typeof text!=='string'||!text.trim()||text.length>240)return {state:'invalid'};
      const year=albumYear(stamp)+1;
      const opens=year+'-12-31';
      return koreanDay(ms())<opens?{state:'sealed',day,opens}:{state:'ready',day,opens,text};
    }catch(e){return {state:e instanceof SyntaxError?'invalid':'unavailable'};}
  }
  function seal(value){
    if(typeof value!=='string'||!value.trim()||value.length>240||read().state!=='empty')return false;
    const data=JSON.stringify({day:koreanDay(ms()),text:value.trim()});
    try{storage.setItem(capsuleKey,data);return storage.getItem(capsuleKey)===data;}catch{return false;}
  }
  function erase(){
    try{storage.removeItem(capsuleKey);return storage.getItem(capsuleKey)===null;}catch{return false;}
  }
  return {read,seal,erase};
}
