// Explicit, owner-town consultation only. Never poll during movement.
// Failed or cancelled starts count toward the page limit. Do not retry.
import {seventhInput,seventhDecision} from './seventh-ballot.js?v=1';

let starts=0,pending=null;
const answered=new Map();

export function forgetSeventhConsultations(){
  pending?.abort();
  answered.clear();
}

async function answer(response,signal){
  const limit=4096;
  if(!response.ok||Number(response.headers.get('Content-Length'))>limit||!response.body){
    await response.body?.cancel();
    return null;
  }
  const reader=response.body.getReader(),decoder=new TextDecoder();
  let size=0,text='';
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)return JSON.parse(text+decoder.decode());
      size+=value.byteLength;
      if(signal.aborted||size>limit){await reader.cancel();return null;}
      text+=decoder.decode(value,{stream:true});
    }
  }finally{reader.releaseLock();}
}

export async function askSeventh({endpoint,signal,lang,setting,options,recent='none'}){
  const config=globalThis.REPOLIS_CONFIG;
  const body=seventhInput({action:'seventh',lang,setting,options,recent});
  if(!body||signal?.aborted||!config?.town?.canonical||config.services?.grounded!==endpoint||
    typeof endpoint!=='string'||!endpoint.startsWith('https://'))return null;
  const key=JSON.stringify(body);
  if(answered.has(key))return structuredClone(answered.get(key));
  if(starts>=2||pending)return null;
  const ctrl=new AbortController(),abort=()=>ctrl.abort();
  starts++; pending=ctrl;
  const timer=setTimeout(abort,25000);
  signal?.addEventListener('abort',abort,{once:true});
  try{
    const response=await fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',
      cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal,
      headers:{'Content-Type':'application/json'},body:key});
    const data=await answer(response,ctrl.signal);
    if(ctrl.signal.aborted||data?.live!==true)return null;
    const decision=seventhDecision(data.turns,body);
    if(!decision||decision.pick!==data.pick||decision.leader!==data.leader)return null;
    answered.set(key,structuredClone(decision));
    return decision;
  }catch{return null;}
  finally{
    clearTimeout(timer);
    signal?.removeEventListener('abort',abort);
    pending=null;
  }
}
