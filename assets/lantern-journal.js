import {seoulWeek,seoulDay,houseId,pattern} from './lantern-protocol.js?v=1';

const journalKey='repolis:lantern:journal:v1';
const banks=[journalKey,journalKey+':alt'];
const photoKey=(bank,i)=>bank+':'+i;
const dayMs=86400000;
const photoLimit=210000;
export const kinds=['play','sent','lock','lit','parade'];
export const games=['fish','row','bird','stars','moon'];
export const weekSlots=Array.from({length:7},(_,i)=>i);
export const jpeg=value=>typeof value==='string'&&value.length<=photoLimit&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value);

function purge(storage){
  for(const bank of banks)for(const key of [bank,...weekSlots.map(i=>photoKey(bank,i))]){
    try{storage?.removeItem(key);}catch{}
  }
}

function projectDay(raw){
  const house=houseId(raw?.house)?raw.house:null;
  return {
    events:kinds.filter(k=>Array.isArray(raw?.events)&&raw.events.includes(k)),
    games:games.filter(k=>Array.isArray(raw?.games)&&raw.games.includes(k)),
    house,signal:house!==null&&pattern(raw.signal,house)?raw.signal.slice():null
  };
}

// Compact activity is separate from opt-in photos so recording a game never
// serializes a week's worth of images. A quota failure keeps the new photo
// in memory only. No user caption, route token or account enters the journal.
export function lanternJournal(storage){
  const temporary=new Map();
  let current='',previous='',live,archive;
  function get(key){
    if(temporary.has(key))return temporary.get(key);
    try{return storage?.getItem(key);}catch{return null;}
  }
  function set(key,value){
    try{
      if(storage){
        storage.setItem(key,value);temporary.delete(key);return;
      }
    }catch{}
    temporary.set(key,value);
  }
  function drop(key){
    temporary.delete(key);
    try{storage?.removeItem(key);}catch{}
  }
  function parse(raw){
    try{if(typeof raw==='string'&&raw.length<4096)return JSON.parse(raw);}catch{}
    return null;
  }
  // Reuse the existing week's keys in place. On Monday its bank becomes
  // read-only, even if it contains just photos. No image copies or writes
  // are needed for rollover, so a full store can still print last week.
  function rotate(now){
    const monday=seoulWeek(now);
    if(current===monday)return;
    current=monday;previous=seoulWeek(now-7*dayMs);
    const valid=tag=>tag===current||tag===previous;
    const tags=banks.map(bank=>{
      const raw=get(bank);
      let tag=parse(raw)?.week;
      if(!valid(tag)){if(raw!=null)drop(bank);tag=null;}
      for(const i of weekSlots){
        const key=photoKey(bank,i),data=get(key);
        if(data==null)continue;
        const week=typeof data==='string'&&data.slice(0,10);
        if(!valid(week)||(tag&&tag!==week)||data[10]!=='|'||!jpeg(data.slice(11)))drop(key);
        else tag=week;
      }
      return tag;
    });
    const flip=tags[1]===current||tags[0]===previous;
    live=banks[flip?1:0];archive=banks[flip?0:1];
  }
  function read(now,past=false){
    rotate(now);
    const week=past?previous:current;
    const item=parse(get(past?archive:live));
    const days=weekSlots.map(i=>projectDay(item?.week===week?item.days?.[i]:null));
    if(past&&!days.some(d=>d.events.length)&&!weekSlots.some(i=>picture(week,i)))return null;
    const today=past?6:Math.round((Date.parse(seoulDay(now))-Date.parse(week))/dayMs);
    return {week,days,today};
  }
  function record({now=Date.now(),kind,house,signal,game}){
    if(!kinds.includes(kind)||seoulWeek(now)<current)return false;
    const {week,days,today}=read(now);
    const day=days[today];
    if(!day.events.includes(kind))day.events.push(kind);
    if(kind==='play'&&games.includes(game)&&!day.games.includes(game))day.games.push(game);
    if(houseId(house)){
      if(day.house!==house)day.signal=null;
      day.house=house;
      if(pattern(signal,house))day.signal=signal.slice();
    }
    const next=JSON.stringify({week,days});
    if(next!==get(live))set(live,next);
    return true;
  }
  function picture(week,i){
    if(!week||!weekSlots.includes(i)||(week!==current&&week!==previous))return '';
    const data=get(photoKey(week===current?live:archive,i));
    if(data?.startsWith(week+'|')&&jpeg(data.slice(11)))return data.slice(11);
    return '';
  }
  function keep(now,data){
    if(!jpeg(data)||seoulWeek(now)<current)return false;
    const {week,today}=read(now);
    set(photoKey(live,today),week+'|'+data);
    return true;
  }
  function forget(week,i){
    if(!week||week!==current||!weekSlots.includes(i))return;
    const key=photoKey(live,i);
    if(get(key)?.startsWith(week+'|'))drop(key);
  }
  function clear(){
    current=previous='';temporary.clear();purge(storage);
  }
  return {read,record,picture,keep,forget,clear,get ephemeral(){return !storage||temporary.size>0;}};
}

// The pier, relay and reset action all refer to the same book. If storage
// is unavailable, an exit to the market or back to town still keeps it alive.
let current,source;
export function weeklyJournal(storage){
  if(!current||source!==storage){
    source=storage;
    current=lanternJournal(storage);
  }
  return current;
}
export function clearLanternAlbum(storage){
  if(current&&source===storage)current.clear();
  else purge(storage);
}
