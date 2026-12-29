// Translate only dated public signals. A low star count, an old tag or a PR
// title alone says nothing about the event that happened.
export const publicSlug=s=>typeof s==='string'&&/^[a-z0-9_.-]{1,100}$/i.test(s)&&!/^\.+$/.test(s);
export const publicHouse=row=>publicSlug(row?.repo)&&!row.archived&&!row.private&&
  (row.visibility===undefined||row.visibility==='public');
export function gardenEvents(catalog,day){
  const cutoff=Date.parse(day)-6*86400000;
  const events=[];
  for(const row of catalog){
    if(!publicHouse(row))continue;
    for(const [kind,date] of [['first',row.garden?.first],['thanks',row.garden?.thanks],
        ['release',row.release_tag&&row.release_date],['commit',row.garden?.leaves]]){
      if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||date>day||
         !(Date.parse(date)>=cutoff)||new Date(date).toISOString().slice(0,10)!==date)continue;
      events.push({kind,repo:row.repo,day:date});
    }
  }
  return events.sort((a,b)=>b.day.localeCompare(a.day)||Number(a.kind==='commit')-Number(b.kind==='commit')).slice(0,5);
}

export const isTime=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s)&&
  Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z');
export const checks=['pass','fail','pending','none','unknown'];
export function inspectResult(value,repo){
  if(!publicSlug(repo)||value?.repo!==repo||typeof value.live!=='boolean'||typeof value.more!=='boolean'||
    !Array.isArray(value.items)||value.items.length>5||!isTime(value.checkedAt))return null;
  const items=[];
  for(const row of value.items){
    const n=row?.number;
    if(!Number.isSafeInteger(n)||n<1||n>2147483647||items.some(x=>x.number===n)||!checks.includes(row.ci)||
       typeof row.title!=='string'||row.title.length>280||typeof row.dependabot!=='boolean'||
       typeof row.draft!=='boolean'||!isTime(row.updatedAt)||
       row.url!=='https://github.com/hyeonsangjeon/'+repo+'/pull/'+n)return null;
    items.push({number:n,title:row.title,ci:row.ci,url:row.url,draft:row.draft,dependabot:row.dependabot,updatedAt:row.updatedAt});
  }
  const line=value.live&&typeof value.line==='string'&&value.line.length<=200?value.line:'';
  const focus=value.live&&items.some(p=>p.number===value.focus)?value.focus:null;
  return {live:value.live,line,focus,repo,checkedAt:value.checkedAt,items,more:value.more};
}

export function reviewEvents(report,day){
  if(!report)return [];
  // This is the day Rémi *observed* a current status, not the creation day.
  return [...report.items].sort((a,b)=>Number(b.number===report.focus)-Number(a.number===report.focus)||
    Number(b.ci==='fail')-Number(a.ci==='fail')||
    Number(b.dependabot)-Number(a.dependabot)).map(p=>({
      repo:report.repo,day,number:p.number,kind:p.ci==='fail'?'ci':p.dependabot?'bot':'pr'
    }));
}
export const topics=['garden','repair','sky','record','ci','pr','bot','merge','first','thanks','release','commit'];
export function meetingResult(value,ko){
  const cast=['rin','nari','vega'],verbs=[['record','inspect','visit'],['garden','inspect','visit'],['home','record','visit']];
  if(value?.live!==true||!Array.isArray(value.turns)||value.turns.length!==3)return null;
  const turns=[];
  for(const [i,row] of value.turns.entries()){
    if(!row||row.speaker!==cast[i]||!verbs[i].includes(row.action)||typeof row.line!=='string'||
      row.line.length>(ko?55:75)||!row.line.trim()||/[<>@\u0000-\u001f]|https?:/i.test(row.line))return null;
    turns.push({speaker:row.speaker,action:row.action,line:row.line});
  }
  return turns;
}
