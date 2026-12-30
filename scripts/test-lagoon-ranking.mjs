import assert from 'node:assert/strict';
import {getEventListeners} from 'node:events';
import {rankDay,boards,validMark,placedResult} from '../assets/lagoon-ranking.js';
import {dailyKey,dailyRecords,requestBoard} from '../assets/lagoon-records.js';

const time=Date.parse('2026-12-31T14:59:59Z');
assert.equal(rankDay(time),'2026-12-31');
assert.equal(rankDay(time+1000),'2027-01-01');
assert.equal(placedResult('row',{won:false,players:1,perfect:6,best:6}),null);
assert.equal(placedResult('row',{won:true,players:3,perfect:7,best:7}),null);
const wins=[
  ['fish',{cm:37,score:2},[37,2]],
  ['row',{players:1,perfect:0,best:2},[0,2]],
  ['row',{players:2,perfect:6,best:5},[6,5]],
  ['stars',{score:2,firstTry:1},[2,1]],
  ['moon',{score:3,firstTry:0},[3,0]],
  ['bird',{score:3,replays:2},[3,-2]]
];
const cache=new Map();
const storage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)};
const log=dailyRecords(storage);
for(const [i,game] of boards.entries()){
  const [id,value,mark]=wins[i];
  assert.deepEqual(placedResult(id,{...value,won:true,summary:'excluded'}),{game,mark});
  for(const mode of ['practice','challenge','standard'])for(let stage=1;stage<=5;stage++){
    const placed=placedResult(id,{...value,won:true},mode,stage);
    assert.deepEqual(placed,mode==='standard'&&stage===1?{game,mark}:null);
  }
  for(const bad of [[mark[0]],[...mark,0],['1',2],[NaN,1],null,[mark[0],Infinity],{...mark}]){
    assert.equal(validMark(game,bad),false);
  }
  for(let k=0;k<12;k++)log.add({game,mark},time);
  const view=log.view(game,time);
  assert.equal(view.rows.length,10);assert.equal(view.rows[0].minute,1439);
  assert.equal(view.player,'');assert(view.rows.every(e=>e.rank===1));
}
for(const [game,mark] of [['fish',[45,3]],['pair',[3,1]],['stars',[2,3]],['bird',[3,1]],['row',[8,7]],['moon',[1,1]],['other',[1,1]]]){
  assert.equal(validMark(game,mark),false);
}
assert.equal(cache.size,1);assert(cache.get(dailyKey).length<4096);
assert(!cache.get(dailyKey).includes('excluded'));
log.add({game:'bird',mark:[3,-1]},time);
log.add({game:'bird',mark:[3,0]},time);log.add({game:'bird',mark:[3,0]},time);
assert.deepEqual(dailyRecords(storage).view('bird',time).rows.slice(0,5).map(r=>r.rank),[1,1,3,4,4]);
assert.equal(log.player('2026-12-30',time),'');
const token=log.player(rankDay(time),time);
assert.match(token,/^[0-9a-f]{32}$/);
assert.equal(dailyRecords(storage).view('pair',time).player,token);
assert.deepEqual(log.view('fish',time+1000),{day:'2027-01-01',rows:[],player:''});
assert(!cache.has(dailyKey));
for(const raw of ['!',' '.repeat(4200),'{"day":"2026-12-31","player":123,"runs":{"fish":[{"minute":1,"mark":[999,5]}]}}']){
  cache.set(dailyKey,raw);
  assert.deepEqual(log.view('fish',time),{day:rankDay(time),rows:[],player:''});
}
for(const broken of ['getItem','setItem']){
  const blocked=dailyRecords({...storage,[broken](){throw Error('storage disabled');}});
  blocked.add({game:'stars',mark:[3,1]},time);
  assert.equal(blocked.view('stars',time).rows[0].rank,1);
  assert.equal(blocked.view('stars',time+1000).rows.length,0);
}

// A ranking request borrows the town socket. Responses must be scoped to
// this board and read, with no delayed update after changing tabs or exiting.
class Socket extends EventTarget{
  send(data){this.sent=JSON.parse(data);}
  reply(patch){
    const {t,game,rid,day}=this.sent;
    this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({t,game,day,rid,...patch})}));
  }
}
const ws=new Socket(),req={game:'fish',day:rankDay(time),player:''};
const received=[],start=()=>{
  const ctrl=new AbortController();
  requestBoard(ws,req,ctrl.signal,r=>received.push(r));
  assert(!Object.hasOwn(ws.sent,'mark'));
  return ctrl;
};
const clean=()=>{for(const kind of ['message','close'])assert.equal(getEventListeners(ws,kind).length,0);};
const cancel=start(),old=ws.sent.rid;
ws.reply({game:'moon'});ws.reply({t:'sync'});cancel.abort();clean();
start();ws.reply({rid:old});assert.deepEqual(received,[]);
ws.reply({total:0,rows:[],mine:null});clean();assert.equal(received.pop().total,0);
start();ws.reply({total:1,rows:[{mark:[111,2],rank:1,alias:1}],mine:null});clean();
assert.equal(received.pop().error,'offline');
start();ws.reply({day:rankDay(time+1000)});clean();assert.equal(received.pop().error,'day');
start();ws.dispatchEvent(new Event('close'));clean();assert.equal(received.pop().error,'offline');
console.log('Lagoon daily rankings: six score rules, KST rollover, ties, local bounds, opt-in identity, cancellation and stale replies passed');
