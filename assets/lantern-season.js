// The wire carries stable book positions, never a person's identity or a
// repository name. A missing public entry keeps its position as a story only.
import {houseId,pattern,seoulDay,seoulWeek} from './lantern-protocol.js?v=1';

const stories=[
  ['polaris-agent','북극성의 집','The North Star','길을 잃은 배를 위해 밤하늘에 길을 그려 줄래요?','Could you draw a path in the sky for a lost boat?','stars','rin'],
  ['nextpb-jump','두 번 뛰는 집','Double Hop','줄넘기를 세는 집이에요. 한 번, 두 번을 섞어 세 박자를 만들어 봐요.','This house counts skips. Mix single and double jumps into three beats.','row','nari'],
  ['my-ai-video-cut','노을 극장','Sunset Cinema','영상을 편집하는 작은 극장이에요. 오늘의 하늘을 세 장면에 담아 봐요.','This little film editor needs three shots of tonight’s sky.','moon','vega'],
  ['im-not-ai-en','깃펜 서점','Quill Books','영어 문장을 다듬는 곳이에요. 낱말 대신 문양 세 개로 편지를 써 볼까요?','Here they polish English prose. Write a tiny letter in three signs.','bird','rin'],
  ['m1-my-voice-tts','메아리 공방','Echo Workshop','글에 목소리를 입히는 공방이에요. 물결이 따라 부를 세 음을 남겨 봐요.','This workshop turns text into speech. Leave three notes for the waves to sing back.','fish','nari'],
  ['nas-copilot-desk','강 건너 관제탑','River Lookout','멀리서도 기기를 살펴보는 집이에요. 강 건너 보일 신호를 만들어 봐요.','This lookout keeps watch over distant devices. Flash a signal across the river.','row','vega'],
  ['PDFtoQA-LLM-Trainer','물음표 도서관','The Book of Questions','문서에서 질문을 찾는 집이에요. 마지막 장에 나만의 수수께끼를 남겨요.','These pages turn documents into questions. Leave a riddle on the last page.','stars','rin']
];
const knownCount=n=>Number.isSafeInteger(n)&&n>=0;
export const lanternKey='repolis:lantern:week:v1';
export const playKinds=['fish','bird','moon','stars','row'];
export function addresses(catalog=[],ko=true){
  return stories.map(([slug,title,en,tip,hint,game,lead],index)=>{
    const r=catalog.find(r=>r?.repo===slug&&!r.archived&&!r._ruin&&!r.fork);
    const news=r?._gardenNews;
    const activity=['first','star','thanks','leaves','release','build'].find(n=>news?.[n]);
    const tracked=r?.tracked===true&&r.trafficKnown!==false;
    const count=tracked&&knownCount(r.clones)&&r.clones>0?r.clones:0;
    const views=tracked&&knownCount(r.views)&&r.views>0?r.views:0;
    const stars=knownCount(r?.stars)?r.stars:null;
    const cue=activity||(count?'clones':views?'visits':'quiet');
    // Use logarithmic steps so a busy house cannot dominate this street.
    const blooms=Math.min(6,1+Math.floor(Math.log2(1+views))+Number(!!activity));
    const windows=Math.min(3,1+Number(count>=30)+Number(count>=150));
    const name=index===0&&stars===0?(ko?'별 없는 북극성':'A Starless North Star'):(ko?title:en);
    return {index,name,repo:r?.repo||null,game,lead,tip:ko?tip:hint,stars,count,views,cue,blooms,windows};
  });
}

export function lanternSeason(storage,now=()=>Date.now()){
  let saved=null;
  function read(){
    const ms=now(),week=seoulWeek(ms),day=seoulDay(ms);
    let data={};
    try{if(storage)saved=storage.getItem(lanternKey);}catch{storage=null;}
    try{if(typeof saved==='string'&&saved.length<2048)data=JSON.parse(saved);}catch{}
    if(data?.week!==week)data={};
    const local=Array.from({length:7},(_,i)=>{
      const p=data.local?.[i];
      return pattern(p,i)?p.slice():null;
    });
    const shared=Array.isArray(data.shared)?[...new Set(data.shared.slice(0,7).filter(houseId))]:[];
    const lit=local.flatMap((p,i)=>p||shared.includes(i)?[i]:[]);
    const games=playKinds.filter(k=>Array.isArray(data.games)&&data.games.includes(k));
    const last=houseId(data.last)&&local[data.last]?data.last:null;
    // The postmarks belong to the walker, including at shared lights.
    // Never infer a delivery or a diary entry from these seven small flags.
    const visits=lit.filter(i=>Array.isArray(data.visits)&&data.visits.slice(0,7).includes(i));
    const companion=visits.length>0&&data.companion!==false;
    return {day,week,local,shared,lit,last,games,visits,companion,parade:lit.length===7,ephemeral:!storage};
  }
  function save({week,local,shared,last,games,visits,companion}){
    saved=JSON.stringify({week,local,shared,last,games,visits,companion});
    try{storage?.setItem(lanternKey,saved);}catch{storage=null;}
    return read();
  }
  return {
    read,
    complete(i,code){
      if(!houseId(i)||!pattern(code,i))return null;
      const book=read();book.local[i]=code.slice();book.last=i;
      return save(book);
    },
    join(world){
      const book=read();
      if(world?.week!==book.week||!Array.isArray(world.lit)||world.lit.length>7||!world.lit.every(houseId))return book;
      book.shared=[...new Set([...book.shared,...world.lit])];
      return save(book);
    },
    visit(i){
      const book=read();
      if(!book.lit.includes(i))return null;
      if(book.visits.includes(i))return book;
      if(!book.visits.length)book.companion=true;
      book.visits.push(i);return save(book);
    },
    follow(on){
      const book=read();
      if(!book.visits.length)return book;
      book.companion=on===true;return save(book);
    },
    play(id){
      const book=read();
      if(!playKinds.includes(id)||book.games.includes(id))return book;
      book.games.push(id);return save(book);
    },
    clear(){saved=null;try{storage?.removeItem(lanternKey);}catch{storage=null;}}
  };
}

// The first stop of the week is Polaris. Later, yesterday's visit and a
// recently earned stamp help the friends pick an unlit street.
export function nextStops(houses,book,memories=[]){
  const left=houses.filter(h=>!book.lit.includes(h.index));
  const choices=left.length?left:houses;
  function score(h){
    return (book.games.includes(h.game)?5:0)+(h.repo?3:0)+(h.stars===0?1:0)
      +(h.index===0&&!book.lit.length?10:0)
      +(!['quiet','visits','clones'].includes(h.cue)?2:0)
      -(memories.some(m=>m.repo&&m.repo===h.repo&&m.kind==='relay')?4:0);
  }
  return choices.slice().sort((a,b)=>score(b)-score(a)||a.index-b.index);
}
export function replyFor(id,diary,ko){
  const event=diary.memories.find(e=>e.kind==='relay'&&e.day<diary.today&&e.actors.includes(id));
  if(!event)return '';
  const name=stories.find(h=>h[0]===event.repo)?.[ko?1:2];
  if(!name)return '';
  const when=event.day===diary.lastVisit&&diary.yesterday;
  if(ko)return ({
    rin:`${when?'어제':'지난번'} 불을 켠 ${name}, 내 지도에 그려 놨어요. 다음엔 어느 집으로 갈까요?`,
    nari:`${name}에 등불을 달았잖아요. 오늘은 그 아래에 꽃을 심어 볼까요?`,
    vega:`${name} 창문이 별처럼 빛났어요. 다른 집과 이으면 어떤 모양일까요?`
  })[id]||'';
  return ({
    rin:`I drew the lantern at ${name} in my book ${when?'yesterday':'last time'}. Where next?`,
    nari:`We lit ${name}. Shall we plant flowers beneath the lantern today?`,
    vega:`That window at ${name} looked like a star. Which house connects to it?`
  })[id]||'';
}
