import {advancePlans,planDay,planSlot,plansValid,residents} from './resident-plans.js';
import {gardenEvents,publicHouse,reviewEvents,checks,isTime} from './town-events.js';
import {paper,readSelection} from './village-dispatch.js?v=1';

export const bookKey='repolis:canal:daybook:v1';
const today=(s,now)=>s.day===planDay(now)&&s.slot===planSlot(now);
function publicOnly(s,now,houses){
  if(!plansValid(s,now)||s.day===planDay(now)&&s.slot>planSlot(now))return false;
  const known=e=>!e?.repo||houses.has(e.repo);
  return known(s.promise)&&known(s.next)&&s.news.every(known)&&s.signals.every(known)&&
    residents.every(id=>known(s.people[id])&&s.people[id].memories.every(known));
}

function extractPatrol(x,houses){
  if(!houses.has(x?.repo)||!isTime(x.checkedAt)||typeof x.live!=='boolean'||typeof x.more!=='boolean'||
    !Number.isInteger(x.items)||x.items<0||x.items>5)return null;
  const patrol={repo:x.repo,live:x.live,checkedAt:x.checkedAt,items:x.items,more:x.more};
  if(!x.items)return patrol;
  if(!Number.isSafeInteger(x.number)||x.number<1||x.number>2147483647||!checks.includes(x.ci)||typeof x.dependabot!=='boolean')return null;
  return {...patrol,number:x.number,ci:x.ci,dependabot:x.dependabot};
}

// The shared edition is authoritative at the start of each shift. A visitor's
// fork of that edition stays on this device. Never POST a notebook to the server.
export function createDaybook({catalog,storage,now=Date.now,weather,changed}){
  const houses=new Set(catalog.filter(publicHouse).map(r=>r.repo));
  let state=null,shared=false,personal=false,patrol=null,missed=0,stored=false;
  let selection=null,edition=null,editionKo;
  const start=now();
  try{
    const raw=storage.getItem(bookKey);
    if(raw&&raw.length<=12500){
      const obj=JSON.parse(raw);
      if(publicOnly(obj.state,start,houses)){
        state=obj.state;
        stored=true;
        personal=today(state,start)&&obj.personal===true;
        missed=Math.min(28,Math.max(0,(Date.parse(planDay(start))-Date.parse(state.day))/21600000+planSlot(start)-state.slot));
      }
    }
  }catch{}
  function save(next){
    edition=null;
    state=next;
    try{storage.setItem(bookKey,JSON.stringify({state,personal}));stored=true;}catch{stored=false;}
    changed(state);
  }
  function advance(){
    const time=now();
    const fresh=state&&today(state,time);
    const sky=weather();
    if(fresh&&(shared||state.weather===sky))return false;
    if(!fresh){shared=false;personal=false;patrol=null;selection=null;}
    save(advancePlans(state,time,{weather:sky,events:gardenEvents(catalog,planDay(time))}));
    return !fresh;
  }
  const initial=state;
  advance();
  if(state===initial)changed(state);
  return {
    get state(){return state;}, get shared(){return shared;},get personal(){return personal;},
    get patrol(){return patrol;},get missed(){return missed;},get stored(){return stored;},houses,advance,
    edition(ko){
      if(!edition||editionKo!==ko){
        edition=paper(state,selection,shared,ko,catalog);
        editionKo=ko;
      }
      return edition;
    },
    readEdition(value){
      const time=now();
      if(personal||!publicOnly(value?.state,time,houses)||!today(value.state,time)||
        shared&&today(state,time)&&value.state.rev<state.rev)return false;
      patrol=extractPatrol(value.inspection,houses);
      selection=readSelection(value.dispatch,value.state);
      shared=true;
      save(value.state);
      return true;
    },
    forget(){
      // Unlink only this browser. Shared friendships belong to the town.
      state=advancePlans(null,now(),{weather:weather()});
      missed=0;personal=false;shared=false;patrol=null;stored=false;
      selection=null;edition=null;
      try{storage.removeItem(bookKey);}catch{}
      changed(state);
    },
    inspect(report){
      if(!houses.has(report?.repo)||!report.items.length)return;
      const time=now();
      advance();
      shared=false;personal=true;
      const events=reviewEvents(report,planDay(time));
      save(advancePlans(state,time,{events,inspection:events[0],weather:weather()}));
    },
    agree(turns){
      advance();
      if(state.directed)return false;
      shared=false;personal=true;
      const hints=Object.fromEntries(turns.map(t=>[t.speaker,t.action]));
      save(advancePlans(state,now(),{hints,weather:weather()}));
      return state.directed;
    }
  };
}

// Short, explicitly labelled local lines. Their verbs use the same constrained
// vocabulary as Foundry, so an offline walk can still change the next plan.
export function localConversation(topic,ko){
  const workshop=['pr','ci','bot','repair'].includes(topic);
  const sky=topic==='sky'||topic==='first';
  const variant=workshop?[
    ['inspect','레미의 점검표를 같이 볼까?','Shall we look at Rémi’s checklist?'],
    ['inspect','내가 돋보기를 가져갈게.','I’ll bring the magnifying glass.'],
    ['visit','정비소 시계 아래에서 만날래요?','Meet under the workshop clock?']
  ]:sky?[
    ['record','오늘 하늘은 무슨 색으로 그릴까?','What color should I paint the sky?'],
    ['visit','꽃잎 같은 분홍색은 어때?','How about a soft petal pink?'],
    ['record','그럼 내가 그 위에 별을 그려도 될까?','Then can I draw the stars on top?']
  ]:[
    ['record','수첩 한 쪽을 비워 뒀어. 뭘 그릴까?','I left a page blank. What should I draw?'],
    ['garden','물가에 심을 꽃을 그려 줄래?','Could you draw flowers for the canal bank?'],
    ['visit','난 등불을 들게. 같이 걸을래요?','I’ll hold the lantern. Walk with us?']
  ];
  return variant.map(([action,k,e],i)=>({speaker:residents[i],action,line:ko?k:e}));
}
