import assert from 'node:assert/strict';
import {lanternJournal,weeklyJournal} from '../assets/lantern-journal.js?v=2';
import {createLanternAlbum,clearLanternAlbum,printPhotos,printFormat} from '../assets/lantern-album.js';

const values=new Map();
const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
const week=Date.parse('2026-12-20T15:00:00Z'),next=week+7*86400000;
const photo='data:image/jpeg;base64,/9j/1234';
const photos=[photo,photo+'1111',null,photo+'3333'];
const omitted=new Set([0,3]);
assert.deepEqual(printPhotos(photos,omitted),[null,photos[1],null,null,null,null,null]);
assert.equal(photos[0],photo,'excluding a cover from the print never mutates its source');
const mounted={width:48,height:31,naturalWidth:390,naturalHeight:844};
assert.deepEqual(printFormat(mounted),{portrait:true,width:1000,height:1540},'ignore thumbnail CSS dimensions');
assert.deepEqual(printFormat(printPhotos([mounted],omitted)[0]),{portrait:false,width:1500,height:1100});
omitted.delete(0);
assert.equal(printPhotos(photos,omitted)[0],photo);
const journal=lanternJournal(storage);
assert.equal(journal.read(week).week,'2026-12-21');
assert.equal(journal.read(week).today,0);
assert.equal(journal.read(week,true),null);
assert.equal(journal.read(next-1).today,6);
assert(!journal.record({now:week,kind:'constructor'}));
assert(!journal.keep(week,'https://example.org'));
assert(!journal.keep(week,photo+'a'.repeat(210000)));
assert.equal(values.size,0);
for(let i=0;i<7;i++){
  const now=week+i*86400000;
  const sig=i===1?[1,0,0]:[0,1,2],data=photo+i.toString().repeat(4);
  for(let n=0;n<24;n++){
    for(const kind of ['lit','sent','parade','lock','play']){
      assert.ok(journal.record({now,house:i,kind,signal:sig,game:'fish',caption:'PRIVATE'}));
    }
  }
  assert(journal.keep(now,data));
  const state=journal.read(now);
  assert.equal(journal.picture(state.week,i),data);
  assert.deepEqual(state.days[i],{house:i,signal:sig,games:['fish'],events:['play','sent','lock','lit','parade']});
}
assert.equal(values.size,8);
assert(!JSON.stringify([...values]).includes('PRIVATE'));
const saved=lanternJournal(storage),last=saved.read(next-1);
assert.equal(last.days[6].house,6);
assert.equal(saved.picture(last.week,2),photo+'2222');
saved.forget(last.week,2);
assert.equal(saved.picture(last.week,2),'');
assert.equal(saved.picture(last.week,3),photo+'3333');
const prior=new Map(values);
assert.equal(saved.read(next).week,'2026-12-28');
assert.deepEqual(saved.read(next,true),last);
saved.forget(last.week,3);
assert.equal(saved.picture(last.week,3),photo+'3333','the previous week is read-only');
assert(!saved.keep(next-1,photo));
assert(!saved.record({now:next-1,kind:'sent'}));
assert.deepEqual(values,prior,'the Monday rollover never copies the previous week');
saved.record({now:next,kind:'sent',house:1,signal:[2,2,2]});
assert.equal(saved.read(next).days[0].signal,null);
saved.record({now:next,kind:'sent',house:0,signal:[0,1,0]});
saved.record({now:next,kind:'play',game:'__proto__'});
assert.equal(saved.read(next).days[0].house,0);
assert.deepEqual(saved.read(next).days[0].games,[]);
saved.keep(next,photo);
assert.equal(saved.picture('2026-12-28',0),photo);
assert.equal(saved.picture(last.week,0),photo+'0000');
const reopened=lanternJournal(storage);
assert.deepEqual(reopened.read(next,true),last);
assert.equal(reopened.picture(last.week,0),photo+'0000');
clearLanternAlbum(storage);
assert.equal(values.size,0);
assert(!saved.picture('2026-12-28',0));
assert(!saved.picture(last.week,0));

// Four complete books over a year boundary. Every new Monday frees exactly
// the slots it needs. No stale photos, even after a long break.
for(let j=0;j<4;j++){
  const book=lanternJournal(storage);
  for(let i=0;i<7;i++){
    const now=week+(7*j+i)*86400000;
    book.record({now,kind:'lit',house:j});
    book.keep(now,photo+String(j).repeat(4));
    const selected=book.read(now),past=book.read(now,true);
    if(j){
      assert.equal(past.days[i].house,j-1);
      assert.equal(book.picture(past.week,i),photo+String(j-1).repeat(4));
    }else assert(!past);
    assert.equal(book.picture(selected.week,i),photo+String(j).repeat(4));
    assert(values.size<=16);
  }
  assert.equal(values.size,j===0?8:16);
}
assert.equal(lanternJournal(storage).read(week+80*86400000,true),null);
assert.equal(values.size,0);

const bare=lanternJournal(storage);
bare.keep(week,photo);
assert(bare.read(next,true),'a week with just a photo can be printed');
bare.record({now:next,kind:'sent'});
const third=next+7*86400000;
assert.equal(bare.read(third,true).days[0].events[0],'sent','an event-only week can be printed');
assert.equal(values.size,1);
bare.clear();
const denied=()=>{throw new Error('denied');};
for(const restricted of [null,{getItem:denied,setItem:denied,removeItem:denied}]){
  const local=lanternJournal(restricted);
  local.record({now:week,kind:'parade'});
  assert.deepEqual(local.read(week).days[0].events,['parade']);
  assert(local.keep(week,photo)&&local.ephemeral);
  assert.equal(local.picture('2026-12-21',0),photo);
  local.keep(next,photo+'7777');
  assert.deepEqual(local.read(next,true).days[0].events,['parade']);
  assert.equal(local.picture('2026-12-21',0),photo);
  assert.equal(local.picture('2026-12-28',0),photo+'7777');
  local.clear();
  assert.equal(local.picture('2026-12-21',0),'');
  assert.equal(local.picture('2026-12-28',0),'');
}
const quota=lanternJournal({...storage,setItem:denied});
assert(quota.keep(week,photo));assert.equal(quota.picture('2026-12-21',0),photo);
assert(quota.ephemeral);
assert(lanternJournal(storage).keep(week,photo));
const mixed=lanternJournal({...storage,setItem:denied});
mixed.record({now:week,kind:'play',game:'row'});
assert.equal(mixed.picture('2026-12-21',0),photo,'previously saved photos survive a quota error on a mark');
mixed.keep(next,photo+'2222');
assert.equal(mixed.picture('2026-12-21',0),photo,'a new photo at quota cannot displace a saved one');
assert.equal(mixed.picture('2026-12-28',0),photo+'2222');
assert.deepEqual(mixed.read(next,true).days[0].games,['row']);
mixed.clear();assert.equal(values.size,0);
const album=createLanternAlbum({storage,lang:'en'});
assert(!album.capture(null));
assert(!album.capture({width:0,height:0}));
assert(!album.hasToday(week));
weeklyJournal(storage).keep(week,photo);
assert(album.hasToday(week));
assert(!album.hasToday(week+86400000));
weeklyJournal(storage).keep(next,photo);
assert(album.hasToday(next));
assert(weeklyJournal(storage).read(next,true));
album.clear();
assert.equal(weeklyJournal(storage).read(next,true),null);
assert(!album.hasToday(week));
album.dispose();
const tab=weeklyJournal(null);
tab.record({now:week,kind:'play',game:'fish'});
const guest=createLanternAlbum({storage:null,lang:'ko'});
guest.record({now:week,kind:'sent',house:1,signal:[0,1,0]});guest.dispose();
assert.deepEqual(weeklyJournal(null).read(week).days[0].events,['play','sent']);
clearLanternAlbum(null);
assert.equal(tab.read(week).days[0].events.length,0);
console.log('Lantern album · cover choices, two KST weeks, photo caps, quota fallback and reset passed');
