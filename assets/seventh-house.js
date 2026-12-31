// "Seventh" means a story beyond the six profile pins. We have no pin list.
// Work only with the caller's current public, rendered houses. No new traffic lookup.
import {voteIndex} from './seventh-ballot.js?v=1';

export const friends=['rin','nari','vega'];
export const seals=['clones','visits','release','quiet'];
const newsTypes=['first','thanks','release','leaves','star','build'];
const key='repolis.seventh.v1', dayMs=86400000;
const slug=s=>typeof s==='string'&&/^[a-zA-Z0-9._-]{1,100}$/.test(s)&&s!=='.'&&s!=='..';
const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const usable=r=>r&&slug(r.repo)&&!r.archived&&!r._ruin&&r.private!==true;
const counted=(r,n)=>r.tracked===true&&r.trafficKnown===true&&Number.isSafeInteger(r[n])&&r[n]>0;
export function clueValue(r,seal){
  if(!usable(r))return null;
  if(seal==='clones'&&counted(r,'clones'))return r.clones;
  if(seal==='visits'&&counted(r,'views'))return r.views;
  if(seal==='release'&&typeof r.release_tag==='string'&&r.release_tag.trim()&&r.release_tag.length<=60)return r.release_tag;
  if(seal==='quiet'&&date(r.created))return r.created;
  return null;
}
export function candidates(catalog,lights=[],origin=''){
  const eligible=catalog.filter(r=>usable(r)&&r.stars===0&&seals.some(k=>clueValue(r,k)!==null));
  const fresh=eligible.filter(r=>r.repo!==origin&&!lights.some(l=>l.repo===r.repo));
  const pool=fresh.length?fresh:eligible;
  const result=[];
  // Prefer distinct kinds of evidence so every address has an unambiguous seal.
  for(const kind of seals){
    const matches=pool.filter(r=>!result.some(c=>c.repo===r.repo)&&clueValue(r,kind)!==null);
    if(kind==='clones'||kind==='visits')matches.sort((a,b)=>clueValue(b,kind)-clueValue(a,kind));
    if(!matches.length)continue;
    const r=matches[0];
    result.push({repo:r.repo,kind,value:clueValue(r,kind)});
    if(result.length===3)break;
  }
  return result;
}

export function gardenChoices(houses,diary,lights=[]){
  const out=[];
  // Among simultaneous garden events, revisit a gate we have lit first.
  const known=new Set(lights.map(l=>l.repo));
  const rows=known.size?houses.slice().sort((a,b)=>Number(known.has(b.house?.repo))-Number(known.has(a.house?.repo))):houses;
  // Preserve the public garden's own thresholds. The date distinguishes
  // two changes of the same kind at one house within the notebook window.
  for(const kind of newsTypes)for(const {house,news} of rows){
    if(!usable(house)||!news?.[kind])continue;
    const sourceDay=kind==='release'?house.release_date:kind==='build'?house.created:house.garden?.[kind];
    if(!date(sourceDay)||kind==='star'&&news.first&&sourceDay===house.garden?.first)continue;
    if(diary.memories.some(m=>m.repo===house.repo&&m.kind===kind&&m.sourceDay===sourceDay))continue;
    if(out.some(m=>m.repo===house.repo))continue;
    out.push({repo:house.repo,kind,sourceDay});
    if(out.length===3)return out;
    // Anonymous ballots need different signals, even on a busy release day.
    break;
  }
  return out;
}

// A character can earn one stamp per kind of shared activity on each day.
// A stamp does not grow by reopening a panel or repeatedly clicking a prop.
const souvenirs={rin:['petal','ticket'],nari:['poppy','daisy'],vega:['cat','bird']};
const mailCodes=['start','news','reply','hello','out',...friends,...Object.values(souvenirs).flat()];
export const availableSouvenirs=id=>friends.includes(id)?souvenirs[id].slice():[];
export function affinity(book,id){
  const activities=new Set(book.stamps.filter(s=>s.id===id).map(s=>s.kind));
  return activities.size;
}
export function localDecision(choices,book,diary){
  const preferred={rin:['clones','leaves','build'],nari:['visits','thanks','star'],vega:['release','quiet','first']};
  const memory=diary.memories.find(m=>['garden','record','sign'].includes(m.kind));
  const friend={garden:'nari',record:'rin',sign:'vega'}[memory?.kind];
  // Invite the least recent guide, then take their preference into account.
  const recent=book.lights[0]?.id;
  const rank=id=>(id===recent?-10:0)+(id===friend?2:0)+affinity(book,id);
  const leader=friends.slice().sort((a,b)=>rank(b)-rank(a))[0];
  const index=choices.findIndex(c=>preferred[leader].includes(c.kind));
  return {leader,pick:index<0?0:index,live:false};
}
export function visitPlan(entry,leader,mode){
  const theme=mode==='news'?entry.kind:mode;
  return {kind:mode==='news'?entry.kind:'walk',theme,leader,repo:entry.repo,sourceDay:entry.sourceDay,seventh:true,
    ...homewardMark(leader,entry.homeward)};
}
// A flower or a little constellation is a player's choice. It never acts
// as an agent vote, and the original ballots retain their exact shape.
function homewardMark(id,mark){
  return id==='rin'&&(mark==='flower'||mark==='star')?{homeward:mark}:{};
}
function onTheWay(id,kind){
  return id==='rin'&&(kind==='clones'||kind==='visits');
}
export function reunion(book,diary){
  const last=book.lights[0];
  if(!last||last.day>=diary.today||book.returns.some(e=>e.repo===last.repo&&e.day>last.day))return null;
  return visitPlan(last,last.id,'return');
}

// Positions in a ballot are meaningful only during the consultation. Keep
// the clue types in speaking order so tomorrow's catalog cannot change them.
export function clueVotes(items,answer){
  if(answer?.live!==true||answer.turns?.length!==friends.length||![2,3].includes(items.length))return;
  const votes=[];
  let index=0;
  for(const id of friends){
    const turn=answer.turns[votes.length];
    if(turn?.speaker!==id)return;
    index=voteIndex(id,turn.action,items.length,index);
    const kind=items[index]?.kind;
    if(!seals.includes(kind))return;
    votes.push(kind);
  }
  return votes;
}

function voteRecord(id,kind,votes){
  if(!Array.isArray(votes)||votes.length!==3||!votes.every(v=>seals.includes(v)))return {};
  // Only display a complete ballot whose winning clue and first supporter
  // agree with the route. A legacy letter retains the single guide seal.
  const winner=votes[0]===votes[1]?votes[0]:votes[2];
  return winner===kind&&friends[votes.indexOf(winner)]===id?{kind,votes:votes.slice()}:{};
}

// Stored records contain enum values, local calendar days and current public
// slugs only. Generated text, player input, profiles and traffic never persist.
export function createLetters({storage,day,publicHouse}){
  let raw=null,temporary=!storage;
  const current=v=>slug(v)&&publicHouse(v)===true;
  const blank=()=>({lights:[],stamps:[],returns:[],route:null,read:[]});
  const stampKinds=['lamp','room','walk'];
  function read(){
    if(!temporary)try{raw=storage.getItem(key);}catch{temporary=true;}
    const state=blank();
    if(!raw||typeof raw!=='string'||raw.length>8192)return state;
    let data;
    try{data=JSON.parse(raw);}catch{return state;}
    if(!data||typeof data!=='object')return state;
    const today=day();
    const recent=d=>date(d)&&d<=today&&Date.parse(today)-Date.parse(d)<14*dayMs;
    const entries=(k,n)=>Array.isArray(data[k])?data[k].slice(0,n).filter(s=>s&&recent(s.day)):[];
    for(const {id,repo,day:d,kind,votes,homeward} of entries('lights',3))
      if(friends.includes(id)&&current(repo)&&!state.lights.some(l=>l.repo===repo))
        state.lights.push({id,repo,day:d,...(votes?voteRecord(id,kind,votes):homewardMark(id,homeward))});
    for(const {id,kind,item,day:d} of entries('stamps',24)){
      if(!friends.includes(id)||!stampKinds.includes(kind)||kind==='room'&&!souvenirs[id].includes(item))continue;
      state.stamps.push({id,kind,day:d,...(kind==='room'?{item}:{})});
    }
    for(const {repo,day:d} of entries('returns',3))if(current(repo))state.returns.push({repo,day:d});
    const route=data.route;
    if(recent(route?.day)&&current(route.repo)&&seals.includes(route.kind)&&friends.includes(route.id))
      state.route={repo:route.repo,id:route.id,day:route.day,kind:route.kind,...voteRecord(route.id,route.kind,route.votes),
        ...(!route.votes&&route.homeward==='walking'&&onTheWay(route.id,route.kind)?{homeward:'walking'}:{})};
    for(const {day:d,code} of entries('read',12))
      if(mailCodes.includes(code))state.read.push({day:d,code});
    return state;
  }
  function save(state){
    raw=JSON.stringify(state);
    if(!temporary)try{storage.setItem(key,raw);}catch{temporary=true;}
  }
  function stamp(state,id,kind,item){
    if(!friends.includes(id))return;
    const d=day();
    state.stamps=state.stamps.filter(s=>!(s.day===d&&s.id===id&&s.kind===kind));
    state.stamps.unshift({id,kind,day:d,...(item?{item}:{})});
    state.stamps.length=Math.min(state.stamps.length,24);
  }
  function choose(entry,id,votes){
    if(!friends.includes(id)||!current(entry?.repo)||!seals.includes(entry.kind))return false;
    const state=read();
    state.route={repo:entry.repo,id,kind:entry.kind,day:day(),...voteRecord(id,entry.kind,votes)};
    save(state);
    return true;
  }
  function depart(entry){
    if(!current(entry?.repo)||!onTheWay('rin',entry.kind))return false;
    const state=read();
    if(state.route||state.lights.some(l=>l.repo===entry.repo))return false;
    state.route={repo:entry.repo,id:'rin',kind:entry.kind,day:day(),homeward:'walking'};
    save(state);
    return true;
  }
  function light(repo,mark){
    const state=read();
    if(!state.route||state.route.repo!==repo)return false;
    const {id,kind,votes,homeward}=state.route;
    const gift=homewardMark(id,mark);
    if(homeward?!gift.homeward:mark!==undefined)return false;
    state.lights=[{repo,id,day:day(),...voteRecord(id,kind,votes),...gift},...state.lights.filter(l=>l.repo!==repo)].slice(0,3);
    stamp(state,id,'lamp');
    state.route=null;
    save(state);
    return true;
  }
  function walk(plan){
    if(!friends.includes(plan.leader))return;
    const stroll=plan.repo===null&&(souvenirs[plan.leader].includes(plan.kind)||
      ['walk','library','home','day','rain','night','snow','sky'].includes(plan.kind));
    if(!stroll&&!current(plan.repo))return;
    const state=read();
    if(!stroll&&plan.theme==='return')
      state.returns=[{repo:plan.repo,day:day()},...state.returns.filter(r=>r.repo!==plan.repo)].slice(0,3);
    stamp(state,plan.leader,'walk');
    save(state);
  }
  function visit(id,item){
    if(!friends.includes(id)||!souvenirs[id].includes(item))return false;
    const state=read();
    stamp(state,id,'room',item);save(state);
    return true;
  }
  function mark(code){
    if(!mailCodes.includes(code))return;
    const state=read(),d=day();
    if(state.read.some(r=>r.code===code&&r.day===d))return;
    // Keep completed activities and the once-daily greeting ahead of older
    // read receipts, even when all six keepsakes are tried in a single day.
    const rank=e=>e.day!==d?2:['news','reply','start',...friends].includes(e.code)?1:0;
    state.read=[{code,day:d},...state.read.filter(e=>e.code!==code)].sort((a,b)=>rank(a)-rank(b)).slice(0,12);
    save(state);
  }
  function cancel(){
    const state=read();state.route=null;save(state);
  }
  function clear(){
    raw=null;
    try{storage?.removeItem(key);temporary=!storage;return true;}
    catch{temporary=true;return false;}
  }
  return {read,choose,depart,light,visit,walk,mark,cancel,clear,get temporary(){return temporary;}};
}
