// One schedule shared by the town worker and the offline, device-only fallback.
// The caller owns the clock and the current public catalog. No visitor identity,
// spoken lines, PR titles, branch names or model-generated prose cross this boundary.
export const residents = Object.freeze(['rin','nari','vega','remi']);
const goals = ['record','garden','sky','repair'];
const activities = [...goals,'inspect','visit','home'];
const places = ['home','library','garden','observatory','workshop','plaza','house'];
const moods = ['quiet','curious','glad','focused'];
const statuses = ['proposed','accepted','postponed','done'];
const weather = ['clear','rain','snow','unknown'];
const events = ['ci','bot','pr','merge','first','thanks','release','commit'];
const reports = [...statuses,...events];
const hints = {
  rin:['record','inspect','visit'], nari:['garden','inspect','visit'],
  vega:['record','home','visit'], remi:['repair','inspect','visit']
};
for (const list of [goals,activities,places,moods,statuses,weather,events,reports,...Object.values(hints)]) Object.freeze(list);
export const planWords = Object.freeze({goals,activities,places,moods,statuses,weather,events,reports,hints:Object.freeze(hints)});

const DAY = 86400000, SLOT = DAY / 4, KST = 9 * 3600000;
const MAX_STEPS = 28, MAX_FEED = 8, MAX_MEMORIES = 4, MAX_NEWS = 8;
export const planDay = ms => new Date(ms+KST).toISOString().slice(0,10);
export const planSlot = ms => Math.floor((ms+KST)/SLOT)%4;
const tickOf = (day,slot) => Date.parse(day)/SLOT+slot;
const dayOf = tick => planDay(tick*SLOT-KST);
const dayString = day => typeof day==='string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
  day>='1970-01-01' && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10)===day;
const count = (n,max) => Number.isSafeInteger(n) && n>=0 && n<=max;
const record = o => !!o && typeof o==='object' && !Array.isArray(o);
const repoName = repo => typeof repo==='string' && /^[a-zA-Z0-9_.-]{1,100}$/.test(repo) && !/^\.+$/.test(repo);
const number = n => count(n,2147483647) && n>0;
export const bondKey = (a,b) => residents.indexOf(a)<residents.indexOf(b) ? a+':'+b : b+':'+a;
const pairs = residents.flatMap((a,i)=>residents.slice(i+1).map(b=>bondKey(a,b)));
const goalOf = id => goals[residents.indexOf(id)];
const workplace = {record:'library',garden:'garden',sky:'observatory',repair:'workshop'};
const hours = {record:[1,2],garden:[1,2],sky:[3],repair:[1,2,3]};

function fields(o,keys,optional=[]) {
  return record(o) && keys.every(k=>Object.hasOwn(o,k)) &&
    Object.keys(o).every(k=>keys.includes(k)||optional.includes(k));
}
const list = (arr,cap,check) => Array.isArray(arr) && arr.length<=cap && [...arr].every(check);
function location(item) {
  return places.includes(item.place) && (Object.hasOwn(item,'repo') ? repoName(item.repo) : item.place!=='house') &&
    (!Object.hasOwn(item,'number') || (number(item.number) && repoName(item.repo)));
}
function pair(item,task) {
  return residents.includes(item.by) && residents.includes(item.with) && item.by!==item.with &&
    goalOf(item.by)===task && location(item);
}
function report(item,today) {
  return fields(item,['day','by','with','kind','place','task'],['repo','number']) &&
    dayString(item.day) && item.day<=today && reports.includes(item.kind) && pair(item,item.task);
}
function eventOK(e,today) {
  return record(e) && events.includes(e.kind) && dayString(e.day) && e.day<=today &&
    Date.parse(today)-Date.parse(e.day)<7*DAY && repoName(e.repo) &&
    (e.number==null || number(e.number));
}

// Also validate data coming back from browser storage or the room. The state
// uses only ASCII. Its byte bound is therefore also a JSON character bound.
export function plansValid(s,ms) {
  if (!fields(s,['v','day','slot','rev','weather','people','bonds','promise','next','garden','ornament','news','signals','directed']) ||
      s.v!==1 || !dayString(s.day) || !count(s.slot,3) || !count(s.rev,Number.MAX_SAFE_INTEGER-1) ||
      !weather.includes(s.weather) || typeof s.directed!=='boolean' ||
      !count(s.garden,3) || !count(s.ornament,3) ||
      !fields(s.people,residents) || !fields(s.bonds,pairs) || !pairs.every(k=>count(s.bonds[k],10))) return false;
  if (ms!==undefined && (!Number.isFinite(ms) || s.day>planDay(ms))) return false;
  const p=s.promise, q=s.next;
  if (!fields(p,['by','with','kind','place','status','dueDay','dueSlot','guided','reason'],['repo','number']) ||
      !pair(p,p.kind) || !dayString(p.dueDay) || !count(p.dueSlot,3) || !statuses.includes(p.status) ||
      typeof p.guided!=='boolean' || !['weather','rest','none'].includes(p.reason) ||
      (q!==null && !(fields(q,['by','with','kind','place'],['repo','number']) && pair(q,q.kind)))) return false;
  const due=tickOf(p.dueDay,p.dueSlot)-tickOf(s.day,s.slot);
  if (p.status==='done' ? due!==0 : due<1 || due>6) return false;
  for (const id of residents) {
    const person=s.people[id];
    if (!fields(person,['goal','activity','place','partner','progress','mood','memories'],['repo']) ||
        person.goal!==goalOf(id) || !activities.includes(person.activity) || !location(person) ||
        !(person.partner===null || (residents.includes(person.partner) && person.partner!==id)) ||
        !moods.includes(person.mood) || !count(person.progress,9999) ||
        !list(person.memories,MAX_MEMORIES,e=>report(e,s.day) && (e.by===id || e.with===id))) return false;
  }
  return list(s.news,MAX_NEWS,e=>report(e,s.day)) &&
    list(s.signals,MAX_FEED,e=>fields(e,['day','repo','kind'],['number']) && eventOK(e,s.day)) &&
    JSON.stringify(s).length<=12*1024;
}

function blank() {
  return {v:1,rev:0,people:Object.fromEntries(residents.map(id=>[id,{goal:goalOf(id),progress:0,memories:[]}])),
    bonds:Object.fromEntries(pairs.map(k=>[k,0])),promise:null,next:null,garden:0,ornament:0,news:[],signals:[],directed:false};
}
function note(s,p,kind,day=s.day) {
  const entry={day,kind,by:p.by,with:p.with,task:p.kind,place:p.place};
  if (p.repo) entry.repo=p.repo;
  if (p.number) entry.number=p.number;
  for (const id of [p.by,p.with]) {
    const log=s.people[id].memories;
    log.unshift(entry);
    log.sort((a,b)=>b.day.localeCompare(a.day));
    if (log.length>MAX_MEMORIES) log.length=MAX_MEMORIES;
  }
  s.news.unshift(entry);
  s.news.sort((a,b)=>b.day.localeCompare(a.day));
  if (s.news.length>MAX_NEWS) s.news.length=MAX_NEWS;
}

// Merge the freshest trusted public signals, in a stable order even if a poll
// returns an earlier page out of order. A retained signature is never new twice.
const eventKey = e => [e.kind,e.repo.toLowerCase(),e.number||0,e.day].join('/');
const newest = (a,b) => b.day.localeCompare(a.day) || events.indexOf(a.kind)-events.indexOf(b.kind) ||
  (b.number||0)-(a.number||0) || (eventKey(a)<eventKey(b)?-1:eventKey(a)===eventKey(b)?0:1);
function ingest(s,input,inspection,newSlot) {
  const pending=new Map(s.signals.map(e=>[eventKey(e),e]));
  const known=new Set(pending.keys());
  let focus;
  if (Array.isArray(input)) for (const e of input.slice(0,64)) {
    if (!eventOK(e,s.day)) continue;
    const key=eventKey(e);
    if (!pending.has(key)) pending.set(key,{day:e.day,kind:e.kind,repo:e.repo,...(e.number?{number:e.number}:{})});
    // Rémi may choose one verified public PR. Keep that choice ahead of
    // higher numbers without making ordinary feed order significant.
    if (inspection?.repo===e.repo && inspection.number===e.number && e.day===s.day &&
        e.number && eventLead(e)==='remi') focus=pending.get(key);
  }
  const ranked=[...pending.values()].sort(newest);
  if (focus) ranked.unshift(...ranked.splice(ranked.indexOf(focus),1));
  const retained=ranked.slice(0,MAX_FEED);
  const fresh=retained.filter(e=>!known.has(eventKey(e)));
  // A new shift may return to the same open PR, or the agent may switch its
  // focus among already known PRs. Neither creates a duplicate headline.
  if (!fresh.length && !(focus && (newSlot || focus!==s.signals[0]))) return;
  s.signals=retained;
  for (const e of fresh.slice(0,2).reverse()) {
    const by=eventLead(e), partner=by==='rin'?'vega':'rin';
    note(s,{by,with:partner,kind:goalOf(by),place:'house',repo:e.repo,number:e.number},e.kind,e.day);
  }
  return focus||fresh[0];
}
function eventLead(e) {
  if (['ci','bot','pr'].includes(e.kind)) return 'remi';
  if (e.kind==='first') return 'vega';
  if (e.kind==='thanks') return 'nari';
  return 'rin';
}
function cueSet(input) {
  return Object.fromEntries(residents.filter(id=>record(input) && Object.hasOwn(input,id) && hints[id].includes(input[id]))
    .map(id=>[id,input[id]]));
}

// A resident with an unfinished dream gets first pick. Work hours, who led
// yesterday, weather and a friend's actual action all influence the invitation.
function choose(s,cues,event) {
  const rotation=(tickOf(s.day,s.slot)>>>2)%4;
  const order=residents.slice(rotation).concat(residents.slice(0,rotation));
  const best=(ids,score)=>ids.reduce((a,b)=>score(a)>=score(b)?a:b);
  // A run of dependency updates or repeated suggestions must not starve
  // quieter residents. A friend can also opt out of this gathering.
  const available=order.filter(id=>cues[id]!=='home');
  const least=Math.min(...available.map(id=>s.people[id].progress));
  const leader=best(available,id=>{
    const goal=goalOf(id), action=cues[id], person=s.people[id];
    return (least-person.progress)*10 + (hours[goal].includes(s.slot)?2:0) +
      (event && eventLead(event)===id?10:0) + (s.promise?.by===id?-5:0) +
      (action===goal?32:action==='inspect'?12:action?5:0) -
      (['rain','snow'].includes(s.weather) && ['garden','sky'].includes(goal)?4:0);
  });
  const companion=best(available.filter(id=>id!==leader),id=>{
    const last=s.people[leader].memories.find(m=>m.kind==='done');
    return Math.min(3,s.bonds[bondKey(leader,id)]) + (id===last?.with || id===last?.by ? -5:0) +
      (cues[id]==='inspect'?14:cues[id]?10:0) +
      (leader==='nari' && id==='remi'?1:0);
  });
  const kind=goalOf(leader);
  const p={by:leader,with:companion,kind,place:workplace[kind]};
  if (event && eventLead(event)===leader) {
    p.place='house';
    p.repo=event.repo;
    if (event.number) p.number=event.number;
  }
  return p;
}

function settle(p,tick,status) {
  p.status=status;
  p.dueDay=dayOf(tick);
  p.dueSlot=tick%4;
}
function offer(s,tick,p,guided,agreed) {
  s.promise={...p,guided,reason:'none'};
  settle(s.promise,tick+1,'proposed');
  note(s,p,'proposed');
  if (agreed) accept(s,tick);
}
function accept(s,tick) {
  const p=s.promise;
  let due=tick+1;
  while (!hours[p.kind].includes(due%4)) due++;
  settle(p,due,'accepted');
  note(s,p,'accepted');
}
function attend(s,tick) {
  const p=s.promise;
  if (p.status==='proposed') {
    // A sleeping neighbour answers after breakfast. This reschedules the
    // conversation rather than counting a refusal as a successful meeting.
    if (s.slot===0) {
      settle(p,tick+1,'proposed');
      p.reason='rest';
      return;
    }
    p.reason='none';
    accept(s,tick);
    return;
  }
  const storm=['rain','snow'].includes(s.weather);
  if (storm && p.status!=='postponed' && ['garden','observatory','house'].includes(p.place)) {
    p.reason='weather';
    let due=tick+1;
    while (!hours[p.kind].includes(due%4)) due++;
    settle(p,due,'postponed');
    note(s,p,'postponed');
    return;
  }
  // Even a long storm has an indoor alternative (seedlings or star charts).
  if (storm && p.status==='postponed') p.place=p.kind==='sky'?'library':'workshop';
  settle(p,tick,'done');
  p.reason='none';
  const key=bondKey(p.by,p.with);
  s.bonds[key]=Math.min(10,s.bonds[key]+1);
  const owner=s.people[p.by];
  owner.progress=Math.min(9999,owner.progress+1);
  if (p.kind==='garden') s.garden=Math.min(3,s.garden+1);
  else s.ornament=Math.min(3,s.ornament+1);
  note(s,p,'done');
}

function schedule(s,cues,event) {
  const p=s.promise;
  for (const id of residents) {
    const person=s.people[id], goal=person.goal;
    let activity=hours[goal].includes(s.slot)?goal:s.slot===0?'home':s.slot===3?'visit':'inspect';
    if (cues[id]) activity=cues[id];
    const out=activity==='sky' || activity==='garden';
    if (out && ['rain','snow'].includes(s.weather)) activity='inspect';
    let place=activity==='home'?'home':activity==='visit'?'plaza':workplace[goal];
    if (activity==='inspect' && out) place=goal==='sky'?'library':'workshop';
    let partner=null,mood=activity==='home'?'quiet':activity==='inspect'||activity==='visit'?'curious':'focused';
    delete person.repo;
    if (id===p.by || id===p.with) {
      if (p.status==='done') {
        place=p.place;
        partner=id===p.by?p.with:p.by;
        activity=id===p.by?p.kind:'visit';
        if (p.repo && p.place==='house') person.repo=p.repo;
        mood='glad';
      } else if (p.status==='proposed' && s.slot!==0) {
        place='plaza';
        partner=id===p.by?p.with:p.by;
        activity=id===p.by?'visit':'inspect';
        mood='curious';
      } else if (p.status==='postponed') {
        place='workshop';
        activity='inspect';
        mood='quiet';
      }
    }
    if (event && eventLead(event)===id && !(p.status==='done' && partner)) {
      place='house';
      activity='inspect';
      mood='focused';
      partner=null;
      person.repo=event.repo;
    }
    Object.assign(person,{place,activity,partner,mood});
  }
  for (const id of residents) {
    const person=s.people[id];
    if (person.partner && s.people[person.partner].partner!==id) person.partner=null;
  }
}

function step(s,tick,options) {
  const day=dayOf(tick);
  const newSlot=s.day!==day || s.slot!==tick%4;
  if (newSlot) {
    s.day=day;
    s.slot=tick%4;
    s.directed=false;
    s.weather='unknown';
    s.signals=s.signals.filter(e=>eventOK(e,day));
    const recent=e=>Date.parse(day)-Date.parse(e.day)<30*DAY;
    for (const id of residents) s.people[id].memories=s.people[id].memories.filter(recent);
    s.news=s.news.filter(recent);
  }
  const changedWeather=weather.includes(options.weather) && s.weather!==options.weather;
  if (changedWeather) s.weather=options.weather;
  const event=ingest(s,options.events,options.inspection,newSlot);
  const cues=s.directed?{}:cueSet(options.hints);
  const directed=Object.values(cues).filter(action=>action!=='home').length>=2;
  if (!newSlot && !changedWeather && !event && !directed) return;
  if (directed) s.directed=true;
  const p=s.promise;
  if (!p || (newSlot && p.status==='done')) {
    const queued=s.next;
    const proposal=queued||choose(s,cues,event);
    s.next=null;
    offer(s,tick,proposal,!!queued||directed,!!queued||!!(cues[proposal.by] && cues[proposal.with]));
  } else if (!newSlot && directed && p.status==='proposed' && !p.guided) {
    const proposal=choose(s,cues,event);
    offer(s,tick,proposal,true,!!(cues[proposal.by] && cues[proposal.with]));
  } else {
    if (directed && !s.next) {
      const proposal=choose(s,cues,event);
      if (cues[proposal.by] && cues[proposal.with]) s.next=proposal;
    }
    if (newSlot && tickOf(p.dueDay,p.dueSlot)<=tick) attend(s,tick);
  }
  schedule(s,cues,event);
  s.rev++;
}

// Catch up a week at most. A newly observed signal, weather or a real agent
// action is applied only to the present slot, never invented for missed ones.
export function advancePlans(previous,ms,options={}) {
  if (!Number.isFinite(ms) || ms<0 || ms>=Date.UTC(9999,0)) throw new RangeError('invalid town clock');
  const target=Math.floor((ms+KST)/SLOT);
  const valid=plansValid(previous);
  const current=valid ? tickOf(previous.day,previous.slot) : target-1;
  const s=valid ? JSON.parse(JSON.stringify(previous)) : blank();
  if (target<current) return s;
  for (let tick=Math.max(current+1,target-MAX_STEPS+1);tick<target;tick++) step(s,tick,{});
  step(s,target,options||{});
  return s;
}
