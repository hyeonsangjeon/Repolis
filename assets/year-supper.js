// Rémi reads a public fact from the annual album. The three guests receive
// only the scene and a language, never the album, a wish or the walk journal.
import {ballotActions,validSeventhLine} from './seventh-ballot.js?v=1';
import {publicHouse} from './town-events.js';

// Keep the server and the invitation on the same Korean calendar, including
// after midnight when the house in the story belongs to the previous year.
export function supperYear(ms){
  const d=new Date(ms+9*3600000),month=d.getUTCMonth(),day=d.getUTCDate();
  if(month===11&&day>=30)return d.getUTCFullYear();
  if(month===0&&day<=3)return d.getUTCFullYear()-1;
  return null;
}

export function validSupperLine(line,speaker,lang){
  return validSeventhLine(line,speaker,lang)&&
    !/[\p{N}\p{Cf}]|사용자|방문객|인기|순위|조회|커밋|복제|깃허브|\b(?:users?|visitors?|popular|ranking|views?|commits?|clones?|github)\b/iu.test(line);
}

const guests=['rin','nari','vega'];
function featured({house}={}){
  return publicHouse(house)&&!house._ruin&&(house.stars===undefined||house.stars===0)&&
    house.tracked!==false&&house.trafficKnown!==false&&Number.isSafeInteger(house.clones)&&house.clones>0;
}
function welcome(summary,ko){
  const h=summary?.house;
  if(!featured(summary))return ko?'마지막 빵은 식기 전에 나눠요. 올해 수첩 맨 끝엔 뭘 그릴까요?':
    'Let’s share the last warm roll. What goes on the last page of the year?';
  const n=h.clones.toLocaleString(ko?'ko-KR':'en-US');
  return ko?h.repo+' 집엔 아직 별이 없어요. 그래도 코드가 '+n+'번 복제된 기록이 있네요.':
    h.repo+' has no stars yet. We have a record of '+n+(h.clones===1?' clone.':' clones.');
}

export function supperLocal(summary,ko){
  const lines=ko?[
    '나리야, 올해 마지막 장에 저 창문을 그릴까? 창턱이 조금 비었어.',
    '린아, 거긴 내 화분 자리야! 봄에 제일 먼저 핀 꽃을 가져다줄게.',
    '나리야, 새해 첫 산책은 여행자랑 그 꽃 보러 갈까?'
  ]:[
    'Nari, shall I sketch that window on our last page? The sill looks bare.',
    'Rin, save a spot for my pot! I’ll bring the first flower of spring.',
    'Nari, shall we take the traveler to see that flower in the new year?'
  ];
  return [{id:'remi',line:welcome(summary,ko)},...guests.map((id,i)=>({id,line:lines[i]}))];
}

// Page-local, including cancelled or unsuccessful starts. No polling, disk
// cache or cross-visitor state. The Worker separately coalesces visitors.
let started=false;
export function supperCanStart({summary,endpoint}={}){
  const config=globalThis.REPOLIS_CONFIG;
  return !started&&!globalThis.document?.hidden&&!!config?.town?.canonical&&
    typeof endpoint==='string'&&/^https:\/\/[a-z0-9.-]+\/?$/i.test(endpoint)&&
    config.services?.grounded===endpoint&&Number.isInteger(summary?.year)&&
    summary.year===supperYear(Date.now())&&featured(summary);
}

async function readScene(res,signal){
  const max=4096;
  if(!res.ok||!res.body||Number(res.headers.get('content-length'))>max){
    await res.body?.cancel();
    return null;
  }
  const reader=res.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0,text='';
  try{
    for(;;){
      const {value,done}=await reader.read();
      if(done)return JSON.parse(text+decoder.decode());
      size+=value.byteLength;
      if(size>max||signal.aborted){await reader.cancel();return null;}
      text+=decoder.decode(value,{stream:true});
    }
  }finally{reader.releaseLock();}
}

export async function supperLive({summary,ko,endpoint,signal}){
  const local=reason=>({live:false,reason,turns:reason==='cancelled'?[]:supperLocal(summary,ko)});
  if(signal?.aborted)return local('cancelled');
  if(!supperCanStart({summary,endpoint}))return local(started?'used':'disabled');
  started=true;
  const lang=ko?'ko':'en',ctrl=new AbortController();
  const abort=()=>ctrl.abort(),timer=setTimeout(abort,54000);
  signal?.addEventListener('abort',abort,{once:true});
  const failed=()=>local(signal?.aborted?'cancelled':ctrl.signal.aborted?'timeout':'unavailable');
  try{
    const response=await fetch(endpoint,{
      method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'application/json'},signal:ctrl.signal,
      body:JSON.stringify({action:'yearSupper',lang})
    });
    const result=await readScene(response,ctrl.signal);
    if(ctrl.signal.aborted||summary.year!==supperYear(Date.now())||result?.live!==true||
      !Array.isArray(result.turns)||result.turns.length!==guests.length)return failed();
    const turns=[{id:'remi',line:welcome(summary,ko)}];
    for(const [i,id] of guests.entries()){
      const turn=result.turns[i];
      if(turn?.speaker!==id||turn.source!=='Foundry'||!ballotActions[id].includes(turn.action)||
        !validSupperLine(turn.line,id,lang))return failed();
      turns.push({id,line:turn.line});
    }
    return {live:true,reason:'ok',turns};
  }catch{return failed();}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
