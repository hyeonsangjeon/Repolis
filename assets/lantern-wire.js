import {BOAT_LIMIT,LOCK_COUNT,code,houseId,mark,pattern,seoulDay,seoulWeek,token} from './lantern-protocol.js?v=1';

const key='repolis:lantern:claim:v1';
const date=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&seoulDay(Date.parse(s))===s;
const validBoat=b=>token(b?.id)&&houseId(b.house)&&pattern(b.pattern,b.house)&&date(b.day);
const lights=s=>date(s?.day)&&seoulWeek(Date.parse(s.day))===s.week&&Array.isArray(s.lit)&&
  s.lit.length<=7&&s.lit.every(houseId)&&new Set(s.lit).size===s.lit.length;
const offline=()=>({error:'offline'});
let sequence=0,memory,volatile=false;

// This one opaque receipt cannot be used as a ranking or presence identity.
// Hold it locally for the lifetime of a pending boat and its next-day reply.
function save(receipt){
  memory=receipt;
  if(volatile)return;
  try{
    if(receipt)localStorage.setItem(key,JSON.stringify(receipt));
    else localStorage.removeItem(key);
  }catch{volatile=true;}
}
export function clearLanternClaim(){
  memory=null;
  try{localStorage.removeItem(key);volatile=false;}catch{volatile=true;}
}
function read(){
  if(!volatile){
    try{
      const raw=localStorage.getItem(key);
      try{memory=raw&&raw.length<=128?JSON.parse(raw):null;}catch{memory=null;}
      if(raw&&!memory)save(null);
    }catch{volatile=true;}
  }
  if(memory){
    const now=Date.now();
    if(!token(memory.secret)||!date(memory.day)||memory.day<seoulDay(now-2*86400000)||memory.day>seoulDay(now))save(null);
  }
  return memory;
}
function secret(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
}

function parse(e){
  if(typeof e.data!=='string'||e.data.length>4096)return;
  let r;
  try{r=JSON.parse(e.data);}catch{return;}
  if(r?.t==='lantern')return r;
}
function check(r,op,request){
  if(r.error)return ['invalid','busy','pending','wrong','gone'].includes(r.error)?{error:r.error}:offline();
  const {day,week,boats,lit,mine}=r;
  if(!lights(r)||!Array.isArray(boats)||boats.length>BOAT_LIMIT)return offline();
  const yesterday=seoulDay(Date.parse(day)-86400000);
  const pending=b=>validBoat(b)&&b.day>=yesterday&&b.day<=day;
  if(!boats.every(pending)||new Set(boats.map(b=>b.id)).size!==boats.length)return offline();
  if(mine!==null){
    if(!request.claim||!validBoat(mine)||typeof mine.done!=='boolean'||boats.some(b=>b.id===mine.id))return offline();
    if(mine.done){
      if(!date(mine.doneDay)||mine.doneDay<yesterday||mine.doneDay>day||mine.day>mine.doneDay||
         mine.day<seoulDay(Date.parse(mine.doneDay)-86400000)||(mine.doneDay>=week&&!lit.includes(mine.house)))return offline();
    }else if(!pending(mine)||mine.doneDay!==null)return offline();
  }
  // Never turn a stale landing snapshot into a successful delivery.
  if(op==='send'&&(!mine||mine.done||mine.day!==day||mine.house!==request.house||
      mine.pattern.some((value,i)=>value!==request.pattern[i])))return offline();
  if(op==='answer'&&(!lit.length||mine?.id===request.id||boats.some(b=>b.id===request.id)))return offline();
  return {day,week,boats,lit,mine};
}

function checkLock(r){
  if(r.error)return ['invalid','busy','gone','timeout','left'].includes(r.error)?{error:r.error}:offline();
  if(!code(r.code)||!['nav','pilot'].includes(r.role)||!Number.isInteger(r.ms)||r.ms<=0||r.ms>240000)return offline();
  if(r.phase==='waiting'&&r.role==='nav')return r;
  if(!Number.isSafeInteger(r.turn)||r.turn<0||!Number.isInteger(r.step)||r.step<0)return offline();
  if(r.phase==='won'){
    if(r.step!==LOCK_COUNT||!houseId(r.house)||!pattern(r.sequence,r.house)||
       (r.shared!==null&&(!lights(r.shared)||!r.shared.lit.includes(r.house))))return offline();
    return r;
  }
  if(r.step>=LOCK_COUNT||!['hint','steer'].includes(r.phase))return offline();
  if(r.role==='nav')return Array.isArray(r.route)&&r.route.length===LOCK_COUNT&&r.route.every(mark)?r:offline();
  return Array.isArray(r.gates)&&r.gates.length===2&&r.gates.every(mark)&&r.gates[0]!==r.gates[1]&&
    (r.phase==='steer'?r.gates.includes(r.symbol):r.symbol===null)?r:offline();
}

// Reuse the presence socket only through the trusted canonical/loopback gate.
// No timer, storage read, message or network connection on construction.
export function lanternWire({socket,signal}){
  let inFlight=0;
  function current(){
    const ws=!signal?.aborted&&socket?.();
    return ws?.lanternReady&&ws.readyState===1?ws:null;
  }
  function request(op,data){
    const ws=current();
    if(!ws)return Promise.resolve(offline());
    // Rapid back/refresh input must not keep adding handlers to the town
    // socket during a slow connection.
    if(inFlight>=2)return Promise.resolve({error:'busy'});
    inFlight++;
    return new Promise(resolve=>{
      const rid=++sequence;
      let finished=false;
      function finish(result){
        if(finished)return;
        finished=true;inFlight--;
        clearTimeout(timer);
        ws.removeEventListener('message',message);
        ws.removeEventListener('close',stop);
        ws.removeEventListener('error',stop);
        signal?.removeEventListener('abort',stop);
        resolve(result);
      }
      const stop=()=>finish(offline());
      function message(e){
        const r=parse(e);
        if(r?.rid!==rid)return;
        if(current()!==ws||(data.claim&&read()?.secret!==data.claim))return stop();
        finish(check(r,op,data));
      }
      const timer=setTimeout(stop,5000);
      ws.addEventListener('message',message);
      ws.addEventListener('close',stop);
      ws.addEventListener('error',stop);
      signal?.addEventListener('abort',stop,{once:true});
      try{ws.send(JSON.stringify({t:'lantern',op,rid,...data}));}catch{stop();}
    });
  }
  function list(){
    return request('list',{claim:read()?.secret||''});
  }
  async function send(house,seq){
    if(!houseId(house)||!pattern(seq,house))return {error:'invalid'};
    if(!current())return offline();
    const previous=read();
    if(previous){
      const status=await list();
      if(status.error)return status;
      if((status.mine&&!status.mine.done)||previous.secret!==read()?.secret)return {error:'pending'};
    }
    if(!current())return offline();
    const claim=secret();
    // Persist before transmission. An interrupted ACK can be recovered on
    // re-entry via list(). Only roll back upon a definite server refusal.
    save({day:seoulDay(Date.now()),secret:claim});
    const result=await request('send',{claim,house,pattern:seq});
    if(result.error&&result.error!=='offline'&&read()?.secret===claim)save(previous);
    return result;
  }
  function answer(id,seq){
    if(!token(id)||!pattern(seq))return Promise.resolve({error:'invalid'});
    return request('answer',{claim:read()?.secret||'',id,pattern:seq});
  }

  // One dedicated subscription for the pair. rid=0 is an unsolicited update
  // for the other seat. Neither seat can impersonate the other with a code.
  function pair(notify){
    const ws=current();
    if(!ws)return null;
    let ticket,timer,room,seat,previous,closed=false,seated=false;
    const signals=[];
    function close(){
      if(closed)return;
      closed=true;
      clearTimeout(timer);
      ws.removeEventListener('message',message);
      ws.removeEventListener('close',stop);
      ws.removeEventListener('error',stop);
      signal?.removeEventListener('abort',close);
      if(seated&&ws.readyState===1){
        try{ws.send(JSON.stringify({t:'lantern',op:'leave',rid:++sequence,code:room}));}catch{}
      }
    }
    function stop(){
      if(closed)return;
      close();notify(offline());
    }
    function message(e){
      const r=parse(e);
      if(!r)return;
      if(!(ticket&&r.rid===ticket)&&!(r.rid===0&&room&&room===r.code))return;
      if(current()!==ws)return stop();
      const result=checkLock(r);
      if(!result.error){
        if((room&&room!==result.code)||(seat&&seat!==result.role))return stop();
        if(result.phase==='waiting'){
          if(room)return stop();
        }else if(previous){
          // A duplicate push cannot satisfy a pending input. Keep its
          // timeout alive until the next authoritative turn arrives.
          if(!r.rid&&result.turn<=previous.turn)return;
          const advanced=previous.phase==='steer'&&!result.fault;
          if(result.turn!==previous.turn+1||result.step!==previous.step+Number(advanced))return stop();
        }else if(result.phase!=='hint'||result.step!==0||result.turn!==0)return stop();
        if(result.phase!=='waiting')previous=result;
        room=result.code;seat=result.role;
        // Check both players' souvenir against the actual signals observed
        // before victory. Reject a stale completion even with a valid shape.
        if(result.phase==='steer'&&result.step<3){
          signals[result.step]=seat==='nav'?result.route[result.step]:result.symbol;
        }
        if(result.phase==='won'){
          if(result.sequence.some((n,i)=>signals[i]!==n))return stop();
          seated=false;
        }
      }
      clearTimeout(timer);ticket=null;
      if(result.error||result.phase==='won')close();
      notify(result);
    }
    ws.addEventListener('message',message);
    ws.addEventListener('close',stop);
    ws.addEventListener('error',stop);
    signal?.addEventListener('abort',close,{once:true});
    function act(op,data={}){
      if(closed||ticket)return;
      if(current()!==ws)return stop();
      ticket=++sequence;
      timer=setTimeout(stop,6000);
      seated=true;
      try{ws.send(JSON.stringify({t:'lantern',op,rid:ticket,...data}));}catch{stop();}
    }
    return {act,close};
  }
  return {online:()=>!!current(),list,send,answer,pair};
}
