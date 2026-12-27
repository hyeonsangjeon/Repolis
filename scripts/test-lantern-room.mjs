// Real room and SQL, deterministic clock, private in-memory visitor sockets.
import assert from 'node:assert/strict';
import {getEventListeners} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {RepolisRoom} from '../cloudflare/src/server.js';
import {clearLanternClaim,lanternWire} from '../assets/lantern-wire.js';
import {LOCK_COUNT,seoulDay,seoulWeek} from '../assets/lantern-protocol.js';

const DateClass=Date,cryptoDescriptor=Object.getOwnPropertyDescriptor(globalThis,'crypto');
let now=Date.parse('2026-12-27T14:59:59.999Z'),nonce=0;
globalThis.Date=class extends DateClass{
  constructor(...args){super(...(args.length?args:[now]));}
  static now(){return now;}
};
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{
  randomUUID:()=>(++nonce).toString(16).padStart(32,'0'),
  getRandomValues:a=>a.fill(++nonce)
}});
const db=new DatabaseSync(':memory:');
let statements=0,fail=false;
const sql={exec(statement,...params){
  if(statement.includes('lantern_')){
    statements++;
    if(fail)throw Error('quota');
  }
  const rows=db.prepare(statement).all(...params);
  return {toArray:()=>rows,one:()=>{assert.equal(rows.length,1);return rows[0];}};
}};
function room(name='world'){
  return new RepolisRoom({
    id:name,storage:{sql,setAlarm(){},get(){}},blockConcurrencyWhile:fn=>fn()
  },{REPOLIS_ROOM:{idFromName:n=>n}});
}
function peer(server,id){
  const events={},inbox=[];
  const ws={inbox,send:s=>inbox.push(JSON.parse(s)),addEventListener:(k,f)=>events[k]=f,
    post:data=>events.message({data:JSON.stringify(data)}),close:()=>events.close(),
    request:(op,props={})=>{
      const n=inbox.length;
      ws.post({t:'lantern',rid:9,op,...props});
      assert.equal(inbox.length,n+1);
      assert.equal(inbox.at(-1).rid,9);
      assert.equal(inbox.at(-1).t,'lantern');
      return inbox.at(-1);
    },join:()=>ws.post({t:'join',id,name:'Private '+id})};
  server.wire(ws);return ws;
}
const claim='a'.repeat(32),second='b'.repeat(32),seq=[2,1,0],send={house:0,pattern:seq,claim};
const world=room(),a=peer(world,'a'),b=peer(world,'b'),c=peer(world,'c');
const list=(ws,claim='')=>ws.request('list',{claim});
try{
  const foreign=peer(room('foreign'),'foreign');
  foreign.join();
  assert.equal(foreign.inbox[0].lantern,undefined);
  const ping={t:'lantern',op:'list',rid:1,claim:''};
  foreign.post(ping);assert.equal(foreign.inbox.length,1);
  a.post(ping);assert.equal(a.inbox.length,0,'requires join');
  a.join();b.join();c.join();
  assert.equal(a.inbox[0].lantern,1);
  assert.equal(a.inbox[0].lagoon,1);
  const initial=world.counterSnapshot();
  for(const patch of [
    {house:7},{house:'1'},{house:-1},{house:1},{pattern:[1,2]},{pattern:[1,2,-1]},
    {pattern:[2,3,0]},{pattern:['1',2,0]},{pattern:'210'},{claim:'bad'},{claim:[claim]},
    {name:'private'},{op:'__proto__'},{op:'join'},{op:'host'},{op:'constructor'}
  ])assert.equal(a.request('send',{...send,...patch}).error,'invalid');
  assert.equal(a.request('list',{claim:'',more:'no'}).error,'invalid');
  assert.equal(a.request('join',{code:'12--'}).error,'invalid');
  assert.equal(statements,0,'invalid and non-world messages do no relay SQL');
  const observer=c.inbox.length;
  const first=a.request('send',send);
  const {id}=first.mine;
  assert.equal(first.day,'2026-12-27');assert.equal(first.week,'2026-12-21');
  assert.deepEqual(first.boats,[]);
  assert.deepEqual(first.mine,{day:first.day,house:0,id,pattern:seq,done:false,doneDay:null});
  assert.equal(a.request('send',{...send,claim:second}).error,'pending');
  assert.equal(a.request('send',send).error,'pending');
  assert.equal(a.request('answer',{claim:'',id,pattern:seq}).error,'gone');
  assert.deepEqual(list(a).boats,[]);
  assert.deepEqual(list(b).boats,[{id,day:first.day,house:0,pattern:seq}]);
  assert.equal(b.request('answer',{claim:'',id,pattern:[0,0,0]}).error,'wrong');
  assert.deepEqual(list(b).lit,[]);
  assert.equal(c.inbox.length,observer,'no room broadcast');
  assert(!JSON.stringify(b.inbox).includes(claim));
  const other=b.request('send',{...send,claim:second,house:1,pattern:[0,1,0]});
  const solved=c.request('answer',{id:other.mine.id,claim:'',pattern:[0,1,0]});
  assert.deepEqual(solved.lit,[1]);
  assert.equal(a.request('answer',{id:other.mine.id,claim,pattern:[0,1,0]}).error,'gone');
  assert.equal(list(b,second).mine.done,true);

  now++; // Sunday -> Monday, still the same UTC day.
  assert.equal(seoulDay(now),'2026-12-28');assert.equal(seoulWeek(now),'2026-12-28');
  assert.deepEqual(list(b).lit,[],'weekly lights roll over');
  assert.equal(list(b).boats[0].id,id,'pending survives KST midnight');
  const redelivered=b.request('answer',{claim:second,id,pattern:seq});
  assert.deepEqual(redelivered.lit,[0]);
  assert.deepEqual(redelivered.boats,[]);
  assert.equal(c.request('answer',{claim:'',id,pattern:seq}).error,'gone');
  assert.equal(list(a,claim).mine.doneDay,'2026-12-28');
  assert.deepEqual(world.counterSnapshot(),initial,'UTC counts stay separate');
  const next=a.request('send',{...send,claim:'c'.repeat(32),house:5});
  assert.equal(next.mine.house,5);
  const restarted=peer(room(),'fresh');restarted.join();
  assert.deepEqual(list(restarted,claim).mine,list(a,claim).mine,'private receipt after restart');
  const before=statements;
  list(restarted);list(restarted);
  assert.equal(statements,before,'cached reads');
  now+=86400000;
  assert.equal(list(restarted,second).mine,null,'older receipt expired');
  assert.equal(list(restarted,claim).mine.done,true,'next day after receipt');
  assert.equal(list(restarted).boats.length,1,'pending survives through next day');
  now+=86400000;
  assert.equal(list(restarted,claim).mine,null);
  assert.equal(list(restarted).boats.length,0,'expired pending boat');
  assert.equal(db.prepare('SELECT COUNT(*) n FROM lantern_boats').get().n,0);
  assert.deepEqual(list(restarted).lit,[0],'week aggregate outlives the claim');
  now+=5*86400000;
  assert.deepEqual(list(restarted).lit,[],'new week clears last week');
  fail=true;
  assert.equal(a.request('send',send).error,'offline');
  const failed=statements;
  a.post({t:'wave',to:'b'});assert.equal(b.inbox.at(-1).t,'wave');
  assert.equal(list(a).error,'offline');
  assert.equal(statements,failed,'outage retries do not repeatedly scan receipts');

  // The two seats can still finish together during a storage failure.
  const unrelated=c.inbox.length;
  const waiting=a.request('host');
  assert.match(waiting.code,/^\d{6}$/);
  const code=waiting.code;
  assert.equal(waiting.role,'nav');assert.equal(waiting.phase,'waiting');
  assert.equal(a.request('join',{code}).error,'busy');
  assert.equal(c.request('join',{code:'000000'}).error,'gone');
  const ready=b.request('join',{code});
  assert.equal(ready.role,'pilot');assert.equal(ready.phase,'hint');
  assert.equal(ready.route,undefined,'pilot does not get the map');
  assert.equal(ready.symbol,null);
  assert.equal(c.request('join',{code}).error,'gone');
  const map=a.inbox.at(-1);
  assert.equal(map.gates,undefined,'navigator does not see the lanes');
  assert.equal(map.route.length,LOCK_COUNT);
  assert.equal(map.rid,0);
  const route=map.route;
  let turn=0;
  assert.equal(b.request('hint',{code,turn,symbol:route[0]}).error,'invalid');
  assert.equal(a.request('steer',{code,turn,side:0}).error,'invalid');
  assert.equal(b.request('steer',{code,turn,side:0}).error,'invalid');
  assert.equal(c.request('hint',{code,turn,symbol:route[0]}).error,'gone');
  assert.equal(a.request('hint',{code,turn,symbol:(route[0]+1)%3}).fault,true);
  assert.equal(a.request('hint',{code,turn,symbol:route[0]}).error,'invalid','stale frame ignored');
  turn++;
  a.request('hint',{code,turn:turn++,symbol:route[0]});
  const miss=b.request('steer',{code,turn:turn++,side:1-ready.gates.indexOf(route[0])});
  assert.equal(miss.step,0);assert.equal(miss.phase,'hint');assert.equal(miss.fault,true);
  const prev=c.inbox.length;
  for(const [i,symbol] of route.entries()){
    const signal=a.request('hint',{code,turn:turn++,symbol});
    assert.equal(signal.phase,'steer');
    const {gates,symbol:received}=b.inbox.at(-1);
    assert.equal(received,symbol);
    const step=b.request('steer',{code,turn:turn++,side:gates.indexOf(symbol)});
    assert.equal(step.step,i+1);
  }
  assert.equal(a.inbox.at(-1).phase,'won');
  assert.equal(b.inbox.at(-1).phase,'won');
  for(const p of [a,b]){
    assert.deepEqual(p.inbox.at(-1).sequence,route.slice(0,3));
    assert.equal(p.inbox.at(-1).house,0);
    assert.equal(p.inbox.at(-1).shared,null,'no phantom shared lights during an outage');
  }
  assert.equal(c.inbox.length,prev);
  assert.equal(prev,unrelated+3,'only direct replies visible to a spectator');
  assert.equal(world.lantern.rooms.size,0);
  assert.equal(world.lantern.seats.size,0);
  assert.equal(c.request('join',{code}).error,'gone');
  const invitation=a.request('host');
  now+=120000;
  await world.alarm();
  assert.equal(a.inbox.at(-2).error,'timeout');
  assert.equal(b.request('join',{code:invitation.code}).error,'gone');
  // A player can hit the clock boundary before the next 15-second alarm.
  // This must produce exactly one response on each seat.
  const late=a.request('host');b.request('join',{code:late.code});
  now+=240000;
  const prior=b.inbox.length;
  assert.equal(a.request('hint',{code:late.code,turn:0,symbol:0}).error,'timeout');
  assert.equal(b.inbox.length,prior+1);
  assert.equal(b.inbox.at(-1).error,'timeout');
  assert.equal(world.lantern.rooms.size,0);
  const fresh=a.request('host');b.request('join',{code:fresh.code});
  a.request('leave',{code:late.code});
  assert.equal(world.lantern.seats.size,2,'a stale leave cannot remove a new pair');
  b.readyState=2;
  assert.equal(a.request('hint',{code:fresh.code,turn:0,symbol:0}).error,'left');
  assert.equal(world.lantern.seats.size,0);
  b.readyState=1;
  const retry=a.request('host');b.request('join',{code:retry.code});
  a.request('leave');assert.equal(b.inbox.at(-1).error,'left');
  b.request('join',{code:a.request('host').code});
  a.close();
  assert.equal(b.inbox.findLast(m=>m.t==='lantern').error,'left');
  assert.equal(world.lantern.seats.size,0);
  fail=false;
  now+=5000;

  // A fake browser peer drives the actual client adapter through the room.
  const transport=new EventTarget(),receiver=peer(world,'browser');
  receiver.send=text=>transport.dispatchEvent(new MessageEvent('message',{data:text}));
  receiver.join();
  Object.assign(transport,{send:s=>receiver.post(JSON.parse(s)),readyState:1});
  const ac=new AbortController();
  const wire=lanternWire({socket:()=>transport,signal:ac.signal});
  assert.deepEqual(await wire.list(),{error:'offline'},'capability flag required');
  transport.lanternReady=true;
  assert.equal(wire.online(),true);
  assert.deepEqual(await wire.send(1,seq),{error:'invalid'});
  const boat=await wire.send(0,seq);
  assert.equal(boat.mine.done,false);
  assert.equal((await wire.send(0,seq)).error,'pending');
  assert.equal((await wire.answer(boat.mine.id,seq)).error,'gone');
  b.request('answer',{claim:'',id:boat.mine.id,pattern:seq});
  assert.equal((await wire.list()).mine.done,true);
  const boat2=await wire.send(1,[0,1,0]);
  assert.notEqual(boat2.mine.id,boat.mine.id);
  const events=[],pair=wire.pair(msg=>events.push(msg));pair.act('host');
  assert.equal(events[0].phase,'waiting');
  b.request('join',{code:events[0].code});
  assert.equal(events[1].phase,'hint');
  const chart=events[1].route,roomCode=events[0].code;
  assert.ok(chart.slice(0,3).every(x=>x===0||x===1),'the second house takes single and double jumps only');
  assert.notEqual(chart[0],chart[1]);
  for(const [i,symbol] of chart.entries()){
    pair.act('hint',{code:roomCode,turn:i*2,symbol});
    const side=b.inbox.at(-1).gates.indexOf(symbol);
    b.request('steer',{code:roomCode,turn:i*2+1,side});
  }
  for(const end of [events.at(-1),b.inbox.at(-1)]){
    assert.equal(end.phase,'won');
    assert.deepEqual(end.sequence,chart.slice(0,3),'actual signals, same for both seats');
    assert.equal(end.house,1,'next unlit house');
    assert.deepEqual(end.shared,{day:seoulDay(now),week:seoulWeek(now),lit:[0,1]});
  }
  const otherRoom=peer(room(),'late');otherRoom.join();
  assert.deepEqual(list(otherRoom).lit,[0,1],'shared pair credit survives a room restart');
  const again=wire.pair(msg=>events.push(msg));again.act('host');
  b.request('join',{code:events.at(-1).code});
  ac.abort();
  assert.equal(b.inbox.at(-1).error,'left');
  assert.equal(world.lantern.seats.size,0);
  assert.equal(wire.online(),false);
  receiver.close();

  // A stale response from a previous presence socket or duplicate push
  // must never resolve a newer ticket or resurrect a cleared local claim.
  clearLanternClaim();
  const mock=new EventTarget();
  let active=mock;
  Object.assign(mock,{readyState:1,lanternReady:true,send:s=>{mock.last=JSON.parse(s);}});
  const reply=body=>mock.dispatchEvent(new MessageEvent('message',{
    data:JSON.stringify({t:'lantern',rid:mock.last.rid,...body})
  }));
  const stop=new AbortController();
  const client=lanternWire({socket:()=>active,signal:stop.signal});
  const empty={day:seoulDay(now),week:seoulWeek(now),lit:[],boats:[],mine:null};
  const noAck=client.send(2,seq);
  reply(empty);
  assert.equal((await noAck).error,'offline','a read is not a send acknowledgment');
  clearLanternClaim();
  const noProof=client.answer(boat2.mine.id,seq);
  reply(empty);
  assert.equal((await noProof).error,'offline','a delivery must light a house');
  const received=[],connection=client.pair(r=>received.push(r));
  connection.act('host');
  const seat={code:'123456',role:'nav',ms:30000};
  reply({...seat,phase:'waiting'});
  const initialState={...seat,phase:'hint',step:0,turn:0,route:[1,2,0,1,0],rid:0};
  reply(initialState);
  connection.act('hint',{code:seat.code,turn:0,symbol:1});
  const ticket=mock.last.rid;
  reply(initialState);
  assert.equal(received.length,2);
  reply({...initialState,phase:'steer',turn:1,rid:ticket});
  assert.equal(received.at(-1).phase,'steer');
  connection.close();
  assert.equal(mock.last.op,'leave');
  assert.equal(mock.last.code,seat.code);
  const wait=client.list(),replaced=client.list();
  assert.equal((await client.list()).error,'busy');
  active=null;
  reply(empty);
  assert.equal((await replaced).error,'offline');
  stop.abort();
  assert.equal((await wait).error,'offline');
  for(const event of ['message','error','close'])assert.equal(getEventListeners(mock,event).length,0);

  // Fail closed on unobserved, mismatched or invalid victory payloads.
  for(const patch of [{sequence:[0,2,0]},{house:7},{sequence:[1,1,1]},{shared:{lit:[1]}},{shared:null}]){
    const socket=new EventTarget();
    const frames=[];
    Object.assign(socket,{readyState:1,lanternReady:true,send:s=>{
      const m=JSON.parse(s);
      if(m.op==='leave')return;
      const fake={t:'lantern',rid:m.rid,role:'pilot',code:'123456',turn:10,step:LOCK_COUNT,ms:45000,
        phase:'won',house:1,sequence:[0,1,0],shared:{day:seoulDay(now),week:seoulWeek(now),lit:[1]},...patch};
      socket.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(fake)}));
    }});
    lanternWire({socket:()=>socket}).pair(r=>frames.push(r)).act('join',{code:'123456'});
    assert.deepEqual(frames,[{error:'offline'}]);
  }
  for(let i=0;i<100;i++)list(c);
  assert.equal(list(c).error,'busy','load shedding');
  now+=60000;
  assert.equal(list(c).boats[0].id,boat2.mine.id);
  const day=seoulDay(now);
  const seats=db.prepare('SELECT COUNT(*) n FROM lantern_boats WHERE day = ?').get(day).n;
  db.prepare(`WITH RECURSIVE fill(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM fill WHERE n<?)
              INSERT INTO lantern_boats (id,day,claim,house,pattern)
              SELECT printf('%032x',n+9000),?,printf('%032x',n+11000),n%7,'010' FROM fill`)
    .run(512-seats,day);
  const full=peer(room(),'last-seat');full.join();
  const limited=list(full);
  assert.equal(limited.boats.length,7);
  assert(!JSON.stringify(limited).includes('claim'));
  assert.equal(full.request('send',{...send,claim:'f'.repeat(32)}).error,'busy');
  // Completed boats still count against the daily write budget. The next
  // KST day allows a fresh batch without expiring yesterday's pending boats.
  const oldest=limited.boats[0];
  assert(!full.request('answer',{id:oldest.id,claim:'',pattern:oldest.pattern}).error);
  assert.equal(full.request('send',{...send,claim:'f'.repeat(32)}).error,'busy');
  now+=86400000;
  const tomorrow=full.request('send',{...send,claim:'f'.repeat(32)});
  assert.equal(tomorrow.boats.length,7);
  assert.equal(tomorrow.mine.day,seoulDay(now));
  const stale=tomorrow.boats[0];
  db.prepare('DELETE FROM lantern_boats WHERE id = ?').run(stale.id);
  assert.equal(full.request('answer',{id:stale.id,claim:'',pattern:stale.pattern}).error,'gone',
    'an absent SQL row must not mint a reward from the cache');
  assert(!list(full).boats.some(b=>b.id===stale.id),'reload after a stale update');
  console.log('Lantern room: anonymous relay, week rollover, receipt expiry, two-device locks and teardown passed');
}finally{
  globalThis.Date=DateClass;
  Object.defineProperty(globalThis,'crypto',cryptoDescriptor);
  db.close();
}
