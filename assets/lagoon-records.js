import {boards,rankDay,compareMarks,validMark} from './lagoon-ranking.js?v=1';

export const dailyKey='repolis:lagoon:daily:v1';
function readDay(day,raw){
  let src;
  try{if(typeof raw==='string'&&raw.length<=4096)src=JSON.parse(raw);}catch{}
  if(src?.day!==day)src={};
  const data={day,player:typeof src.player==='string'&&/^[a-f0-9]{32}$/.test(src.player)?src.player:'',runs:{}};
  for(const game of boards){
    const list=src.runs?.[game];
    data.runs[game]=Array.isArray(list)?list.slice(0,10)
      .filter(x=>validMark(game,x?.mark)&&Number.isInteger(x.minute)&&x.minute>=0&&x.minute<1440)
      .map(({mark,minute})=>({mark,minute})).sort((a,b)=>compareMarks(a.mark,b.mark)):[];
  }
  return data;
}

// A short personal history even when the town is solo. The player key is
// random, distinct from the public avatar ID and only minted on submission.
export function dailyRecords(storage){
  let memory;
  function read(ms){
    const day=rankDay(ms);
    if(storage){
      try{
        const raw=storage.getItem(dailyKey);
        memory=readDay(day,raw);
        if(raw&&memory.player===''&&boards.every(g=>!memory.runs[g].length))storage.removeItem(dailyKey);
      }catch{storage=null;}
    }
    if(memory?.day!==day)memory=readDay(day);
    return memory;
  }
  function write(data){
    try{storage?.setItem(dailyKey,JSON.stringify(data));}catch{storage=null;}
  }
  return {
    view(game,ms){
      const data=read(ms);
      const runs=data.runs[game];
      let rank=1;
      const rows=runs.map(({mark,minute},i)=>{
        if(i&&compareMarks(mark,runs[i-1].mark))rank=i+1;
        return {mark,minute,rank};
      });
      return {day:data.day,player:data.player,rows};
    },
    add({game,mark},ms){
      if(!validMark(game,mark))return;
      const data=read(ms),runs=data.runs[game];
      const minute=(Math.floor(ms/60000)+540)%1440;
      runs.push({minute,mark});
      runs.sort((a,b)=>compareMarks(a.mark,b.mark));
      runs.length=Math.min(10,runs.length);
      write(data);
    },
    player(day,ms){
      const data=read(ms);
      if(data.day!==day)return '';
      if(!data.player){
        data.player=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
        write(data);
      }
      return data.player;
    }
  };
}

// One unicast reply on the existing presence socket. Leave older rooms alone.
// Detaching a panel or changing the selected game cancels the pending read.
let requestId=0;
export function requestBoard(socket,{game,day,player,mark},signal,receive){
  if(signal.aborted)return;
  const rid=++requestId;
  const done=data=>{
    clearTimeout(timer);
    socket.removeEventListener('message',message);
    socket.removeEventListener('close',closed);
    signal.removeEventListener('abort',closed);
    if(!signal.aborted)receive(data);
  };
  const closed=()=>done({error:'offline'});
  function message(event){
    let r;
    try{r=JSON.parse(event.data);}catch{return;}
    if(r?.t!=='lagoon'||r.rid!==rid||r.game!==game)return;
    if(r.error||r.day!==day)return done({error:r.error||'day'});
    const valid=row=>Number.isSafeInteger(row?.alias)&&row.alias>0&&
      Number.isInteger(row.rank)&&row.rank>0&&row.rank<=r.total&&validMark(game,row.mark);
    if(!Number.isSafeInteger(r.total)||r.total<0||!Array.isArray(r.rows)||
      r.rows.length!==Math.min(10,r.total)||!r.rows.every(valid)||
      (r.mine!==null&&!valid(r.mine))||(mark&&!r.mine))return closed();
    done(r);
  }
  const timer=setTimeout(closed,4500);
  signal.addEventListener('abort',closed,{once:true});
  socket.addEventListener('message',message);
  socket.addEventListener('close',closed);
  try{socket.send(JSON.stringify({t:'lagoon',rid,game,day,player,mark}));}catch{closed();}
}
