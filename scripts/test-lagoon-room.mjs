// The production WebSocket handler and SQL queries run against in-memory
// SQLite. No live Worker, network, storage, or real clock is involved.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {RepolisRoom} from '../cloudflare/src/server.js';

const RealDate=Date;
let now=Date.parse('2026-12-26T14:59:54.999Z');
globalThis.Date=class extends RealDate {
  constructor(...args){super(...(args.length?args:[now]));}
  static now(){return now;}
};
const db=new DatabaseSync(':memory:');
let statements=0,writes=0,fail=false;
const sql={exec(query,...values){
  if(query.includes('lagoon_best')){
    statements++;
    if(fail)throw Error('storage unavailable');
    if(query.startsWith('INSERT'))writes++;
  }
  const rows=db.prepare(query).all(...values);
  return {toArray:()=>rows,one:()=>{assert.equal(rows.length,1);return rows[0];}};
}};
function room(name='world'){
  return new RepolisRoom({
    id:'room-'+name,storage:{sql,setAlarm(){},get(){}},blockConcurrencyWhile:fn=>fn()
  },{REPOLIS_ROOM:{idFromName:n=>'room-'+n}});
}
function socket(server){
  const events={},inbox=[];
  const ws={inbox,send:s=>inbox.push(JSON.parse(s)),addEventListener:(k,f)=>events[k]=f,
    raw:data=>events.message({data}),post:m=>ws.raw(JSON.stringify(m)),
    one:m=>{const n=inbox.length;ws.post(m);assert.equal(inbox.length,n+1);return inbox.at(-1);},
    join:id=>ws.one({t:'join',id,name:'Private '+id}),close:()=>events.close()};
  server.wire(ws);
  return ws;
}
const p='c'.repeat(32),q='f'.repeat(32);
const first={t:'lagoon',game:'fish',rid:1,day:'2026-12-26',player:p};
const send=(ws,fields={})=>ws.one({...first,...fields});
try{
  const server=room(),a=socket(server),b=socket(server),elsewhere=socket(room('elsewhere'));
  const leaving=socket(server);
  let ack=0;
  leaving.readyState=2;
  const peerClose=leaving.close;
  leaving.close=code=>{ack=code;leaving.readyState=3;};
  peerClose();
  assert.equal(ack,1000,'complete the closing handshake even before join');
  leaving.post({t:'join',id:'stale'});
  assert(!server.sessions.has(leaving),'a stale join cannot resurrect a closed connection');
  a.post(first);
  assert.equal(a.inbox.length,0,'join required');
  assert.equal(elsewhere.join('stray').lagoon,undefined);
  elsewhere.post(first);
  assert.equal(elsewhere.inbox.length,1,'another room cannot start a board');
  assert.equal(a.join('one').lagoon,1);
  assert.equal(b.join('two').lagoon,1);
  assert.equal(a.inbox.at(-1).lagoon,undefined,'only welcome advertises the extension');
  const initial=server.counterSnapshot();
  const n=a.inbox.length;
  for(const packet of [null,'null','{','x'.repeat(64000),JSON.stringify({...first,player:'a'.repeat(4097)})])a.raw(packet);
  assert.equal(a.inbox.length,n);
  for(const patch of [{player:'',mark:[32,2]},{player:'A'.repeat(32)},{player:[p]},{game:'__proto__'},
    {rid:0},{rid:Number.MAX_SAFE_INTEGER+1},{name:'Nobody'},{mark:null},{mark:[3,2,1]},
    {mark:[45,1]},{mark:['32',2]},{game:'bird',mark:[3,1]},{game:'stars',mark:[2,3]}]){
    const r=send(a,patch);
    assert.equal(r.error,'invalid');
    assert(!JSON.stringify(r).includes('Nobody'));
  }
  assert.equal(send(a,{day:'2026-12-27'}).error,'day');
  assert.equal(statements,0,'no schema, reads, or writes during join and invalid requests');
  assert.deepEqual(send(b,{player:''}),{t:'lagoon',rid:1,day:first.day,game:'fish',total:0,rows:[],mine:null});
  const observer=b.inbox.length;
  const published=send(a,{mark:[32,2]});
  const row={rank:1,alias:1,mark:[32,2]};
  assert.deepEqual(published,{t:'lagoon',rid:1,day:first.day,game:'fish',total:1,rows:[row],mine:row});
  assert.equal(b.inbox.length,observer,'no presence broadcast or shared player token');
  const baseline=statements;
  assert.deepEqual(send(b,{player:q}).rows,[row]);
  assert.deepEqual(send(a,{mark:[32,1]}),published);
  assert.deepEqual(send(a,{mark:[32,2]}),published);
  assert.equal(statements,baseline,'repeat reads and weaker/equal results use the cached board');
  assert.equal(send(a,{player:q,mark:[42,3]}).error,'busy','one daily publisher per socket');
  const tie=send(b,{player:q,mark:[32,2]});
  assert.deepEqual(tie.rows,[row,{...row,alias:2}]);
  assert.equal(tie.mine.rank,1);
  const ahead=send(b,{player:q,mark:[32,3]});
  assert.deepEqual(ahead.rows.map(r=>r.alias),[2,1]);
  assert.equal(send(a).mine.rank,2);
  assert.equal(send(a,{mark:[42,3]}).mine.alias,1);
  assert.equal(writes,4);
  for(const [game,mark] of Object.entries({stars:[3,3],moon:[3,1],bird:[3,-2],row:[6,5],pair:[6,7]})){
    const r=send(a,{game,mark});
    assert.equal(r.total,1);
    assert.deepEqual(r.mine.mark,mark);
  }
  assert.deepEqual(server.counterSnapshot(),initial,'scores leave the UTC visitor counters untouched');

  // Eleven tied leaders plus one trailing entry. Show only ten labels but
  // preserve the exact shared place for all players, even beyond the cutoff.
  for(let i=0;i<10;i++){
    const extra=socket(server);
    extra.join('extra-'+i);
    const r=send(extra,{player:i.toString(16).padStart(32,'0'),mark:[42,3]});
    assert.equal(r.mine.rank,1);
    extra.close();
  }
  const outside=send(b,{player:q});
  assert.equal(outside.total,12);
  assert.equal(outside.rows.length,10);
  assert.equal(outside.mine.rank,12);
  assert(outside.rows.every(r=>r.rank===1));
  const restarted=socket(room());
  restarted.join('reload');
  assert.deepEqual(send(restarted,{player:q}),outside,'restart retains ranks and stable alias order');
  assert.equal(send(restarted,{player:q,mark:[42,1]}).mine.rank,12);

  fail=true;
  assert.equal(send(a,{mark:[44,3]}).error,'offline');
  const failed=statements;
  assert.equal(send(a).error,'offline');
  assert.equal(statements,failed,'do not rescan the board on every request during a storage failure');
  a.post({t:'wave',to:'two'});
  assert.equal(b.inbox.at(-1).t,'wave');
  fail=false;
  now+=5000;
  assert.deepEqual(send(a).mine.mark,[42,3],'failed write never enters the cache');

  now++; // KST midnight, still the same UTC day.
  assert.equal(server.today(),first.day);
  const tomorrow={day:'2026-12-27',player:'b'.repeat(32)};
  assert.equal(send(a,{mark:[44,3]}).error,'day');
  assert.equal(send(a,tomorrow).total,0);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM lagoon_best').get().n,0);
  assert.equal(send(a,{...tomorrow,mark:[32,1]}).mine.alias,1);
  assert.equal(send(b,{...tomorrow,player:'',game:'stars'}).total,0);
  for(let i=0;i<100;i++)send(b,{...tomorrow,player:''});
  assert.equal(send(b,tomorrow).error,'busy');
  now+=60000;
  assert.equal(send(b,{...tomorrow,player:''}).total,1);

  // A full board still admits improvements from existing players.
  db.exec(`WITH RECURSIVE seats(n) AS (
    SELECT 1 UNION ALL SELECT n+1 FROM seats WHERE n<2000
  ) INSERT INTO lagoon_best SELECT '2026-12-27','stars',printf('%032x',n),n,2,1 FROM seats`);
  const full=socket(room());
  full.join('latecomer');
  const stars={day:tomorrow.day,game:'stars',mark:[3,3]};
  assert.equal(send(full,stars).error,'busy');
  assert.equal(send(full,{...tomorrow,player:q,mark:[44,3]}).mine.mark[0],44,
    'the full board did not pin an unpublished player token');
  const old=socket(room());
  old.join('returning');
  const improved=send(old,{...stars,player:'1'.padStart(32,'0')});
  assert.equal(improved.total,2000);
  assert.deepEqual(improved.mine,{rank:1,alias:1,mark:[3,3]});
  // Durable storage failures can arrive via Promise rejection after the
  // current socket event. Keep the session available and allow a retry.
  const transient=room();
  transient.state.storage.setAlarm=()=>Promise.reject(Error('quota'));
  transient.state.storage.put=()=>Promise.reject(Error('quota'));
  transient.reqDirty=499;
  assert(transient.allow());
  const ghost=socket(transient);
  ghost.join('transient');
  await Promise.resolve();
  assert.equal(transient._alarmSet,false);
  ghost.readyState=3;
  await transient.alarm();
  assert.equal(transient.sessions.size,0);
  assert.equal(transient._alarmSet,false,'closed sockets cannot keep the alarm alive');
  console.log('Lagoon room: welcome, opt-in scores, ties, privacy, limits, KST reset, recovery and presence passed');
}finally{
  globalThis.Date=RealDate;
  db.close();
}
