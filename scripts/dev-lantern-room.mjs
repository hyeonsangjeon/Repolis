// Local browser fixture for the production presence, leaderboard and lantern
// handlers. Use Node 24 and the same optional ws package as dev_realtime.mjs.
// Start a static loopback server too, then open ?rt=ws://127.0.0.1:8788.
// No Worker credentials, external APIs or persistent records.
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import {RepolisRoom} from '../cloudflare/src/server.js';

const {WebSocketServer}=createRequire(import.meta.url)('ws');
const db=new DatabaseSync(':memory:');
const sql={exec(statement,...params){
  const rows=db.prepare(statement).all(...params);
  return {toArray:()=>rows,one:()=>rows[0]};
}};
const server=new RepolisRoom({
  id:'world',storage:{sql,get(){},setAlarm(){}},blockConcurrencyWhile:fn=>fn()
},{REPOLIS_ROOM:{idFromName:n=>n}});

const port=Number(process.argv[2]||8788);
const wss=new WebSocketServer({host:'127.0.0.1',port,maxPayload:16384,
  verifyClient:({origin})=>!origin||/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(origin)
});
wss.on('listening',()=>console.log('Local Repolis room on ws://127.0.0.1:'+port));
wss.on('connection',ws=>server.wire(ws));
setInterval(()=>server.alarm(),15000).unref();
