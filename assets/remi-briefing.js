// Reconstruct a bounded shift report from the existing validated daybook.
// The day on a signal is when we observed the PR, never its creation date.
import {planDay} from './resident-plans.js';
import {publicSlug,isTime,checks} from './town-events.js';

const owner='hyeonsangjeon';
const idOK=n=>Number.isSafeInteger(n)&&n>0&&n<=2147483647;
const kinds=['merge','ci','bot','pr'];
export function briefing({state,patrol,houses},report,ko){
  const today=state.day,prior=new Date(Date.parse(today)-86400000).toISOString().slice(0,10);
  const days=[today,prior],seen=new Map();
  function add(repo,number,day,kind,extra={}){
    if(!houses.has(repo)||!publicSlug(repo)||!idOK(number)||!days.includes(day)||!kinds.includes(kind))return;
    const id=repo+'#'+number,key=day+'/'+id;
    const prev=seen.get(key);
    if(prev){
      // A merge is definitive. Otherwise prefer the latest timed inspection,
      // then the strongest signal when only day-level data is available.
      if(prev.kind==='merge')return;
      if(kind!=='merge'){
        if(prev.checkedAt&&(!extra.checkedAt||Date.parse(prev.checkedAt)>Date.parse(extra.checkedAt)))return;
        if(!extra.checkedAt&&kinds.indexOf(prev.kind)<=kinds.indexOf(kind))return;
      }
    }
    seen.set(key,{repo,number,day,kind,...extra,id,url:'https://github.com/'+owner+'/'+repo+'/pull/'+number});
  }
  for(const e of state.signals)add(e.repo,e.number,e.day,e.kind);
  const checked=x=>isTime(x?.checkedAt)&&planDay(Date.parse(x.checkedAt))===today&&houses.has(x.repo);
  function item(source,p){
    const ci=checks.includes(p.ci)?p.ci:'unknown';
    add(source.repo,p.number,today,ci==='fail'?'ci':p.dependabot?'bot':'pr',
      {ci,dependabot:p.dependabot,checkedAt:source.checkedAt,focus:source.focus===p.number});
  }
  if(checked(patrol))item(patrol,patrol);
  if(checked(report))for(const p of report.items)item(report,p);
  const all=Array.from(seen.values());
  const rows=all.filter(e=>e.day===today).sort((a,b)=>
    Number(b.kind==='ci')-Number(a.kind==='ci')||Number(!!b.focus)-Number(!!a.focus)||Number(!!b.checkedAt)-Number(!!a.checkedAt));
  const yesterday=all.filter(e=>e.day===prior);
  const first=rows[0],paired=rows.find(e=>e.kind==='merge'&&yesterday.some(y=>y.id===e.id&&y.kind!=='merge'));
  const last=[report,patrol].filter(checked).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0];
  const empty=last&&(Array.isArray(last.items)?last.items.length:last.items)===0;
  const label=e=>e.repo+' #'+e.number;
  const say=(k,e)=>ko?k:e;
  let line='';
  if(paired)line=say('어제 살펴본 '+label(paired)+'이 오늘 합쳐졌어요!','Yesterday’s '+label(paired)+' was merged today!');
  else if(first){
    const pr=label(first);
    if(first.kind==='ci')line=say('오늘 '+pr+'에서 실패한 검사를 봤어요. 같이 볼까요?','I spotted a failed check on '+pr+' today. Shall we look?');
    else if(first.kind==='merge')line=say('오늘 '+pr+'이 합쳐졌어요!','Good news! '+pr+' was merged today.');
    else line=say('오늘 '+(first.dependabot||first.kind==='bot'?'Dependabot ':'')+'PR을 찾았어요! '+pr+'부터 볼까요?',
      'I spotted '+(first.dependabot||first.kind==='bot'?'a Dependabot PR':'a PR')+' today! Start with '+pr+'?');
  }else if(empty)line=say('오늘 '+last.repo+' 점검 때는 열린 PR이 없었어요.','I saw no open PRs when I checked '+last.repo+' today.');
  return {rows,yesterday,line,empty,checked:last?.checkedAt};
}

// Anonymous one-PR detail. No raw patch, branch, author, diff or PR body
// enters the UI, persistent memory, model context or another request.
export function pullFacts(x,repo,number){
  const target=x?.base?.repo,full=owner+'/'+repo;
  if(!publicSlug(repo)||!idOK(number)||target?.full_name!==full||target.private!==false||target.visibility!=='public'||
    x.number!==number||x.html_url!=='https://github.com/'+full+'/pull/'+number||
    !['open','closed'].includes(x.state)||typeof x.merged!=='boolean'||x.merged&&x.state!=='closed'||
    ![x.additions,x.deletions,x.changed_files].every(n=>Number.isSafeInteger(n)&&n>=0)||
    typeof x.title!=='string'||!isTime(x.updated_at))return null;
  const title=Array.from(x.title.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/gu,' ')).slice(0,140).join('');
  return {state:x.merged?'merged':x.state,added:x.additions,removed:x.deletions,files:x.changed_files,updated:x.updated_at,title};
}
export async function readPull(e,signal){
  if(!publicSlug(e.repo)||!idOK(e.number))return null;
  const r=await fetch('https://api.github.com/repos/'+owner+'/'+e.repo+'/pulls/'+e.number,
    {signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
  if(!r.ok||!r.body||Number(r.headers.get('content-length'))>262144){await r.body?.cancel();return null;}
  const reader=r.body.getReader(),decoder=new TextDecoder();
  let length=0,text='';
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    if((length+=value.byteLength)>262144){await reader.cancel();return null;}
    text+=decoder.decode(value,{stream:true});
  }
  return pullFacts(JSON.parse(text+decoder.decode()),e.repo,e.number);
}
