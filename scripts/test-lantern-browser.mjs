// Optional, local-only. Start a static server on 8000 and a fresh
// scripts/dev-lantern-room.mjs on 8788. Point NODE_PATH to an existing
// Playwright install (>=1.48) and REPOLIS_THREE_DIR to Three 0.160.0.
// Uses independent Chrome contexts, visible controls and real loopback WS.
import assert from 'node:assert/strict';
import {access,mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {lanternKey} from '../assets/lantern-season.js';

const {chromium}=createRequire(import.meta.url)('playwright');
const site=new URL(process.env.REPOLIS_TEST_URL||'http://127.0.0.1:8000/');
const room=new URL(process.env.REPOLIS_LANTERN_WS||'ws://127.0.0.1:8788');
for(const url of [site,room]){
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname),'Loopback only');
  assert(!url.username&&!url.password&&!url.search&&!url.hash);
}
assert(site.protocol==='http:'&&site.pathname.endsWith('/')&&room.protocol==='ws:'&&room.pathname==='/');
const dir=process.env.REPOLIS_LANTERN_OUTPUT||await mkdtemp(join(tmpdir(),'repolis-locks-'));
const three=process.env.REPOLIS_THREE_DIR||'local.data/street-perf/package';
await access(join(three,'build','three.module.js'));
await mkdir(dir,{recursive:true});
console.log('Lantern evidence:',dir);
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader']});
const errors=[],peers=[];
const prefix='https://cdn.jsdelivr.net/npm/three@0.160.0/';
const cors={'access-control-allow-origin':'*'};
async function guest(mobile){
  const context=await browser.newContext({
    isMobile:mobile,hasTouch:mobile,locale:mobile?'ko-KR':'en-US',serviceWorkers:'block',
    reducedMotion:mobile?'reduce':'no-preference',viewport:mobile?{width:390,height:844}:{width:1366,height:840}
  });
  const url=new URL(site);
  url.search=new URLSearchParams({rt:room.origin,dbg:'1',citySeason:'winter',lang:mobile?'ko':'en'});
  // Only the two explicit loopback servers may receive requests. Supply
  // local Three.js files in place of the CDN; no AI or real town traffic.
  await context.route('**/*',async route=>{
    const target=route.request().url();
    if(new URL(target).origin===site.origin)return route.continue();
    if(target.startsWith(prefix)){
      const path=new URL(target).pathname.slice(new URL(prefix).pathname.length);
      assert(/^[a-zA-Z0-9._/-]+$/.test(path)&&!path.includes('..'));
      return route.fulfill({path:join(three,path),contentType:'text/javascript',headers:cors});
    }
    return route.fulfill({body:'{}',contentType:'application/json',headers:cors});
  });
  await context.routeWebSocket('**/*',ws=>{
    if(ws.url()===room.href)ws.connectToServer();
    else {errors.push('unexpected socket');ws.close();}
  });
  let page;
  const tap=selector=>page.locator(selector)[mobile?'tap':'click']();
  const relay=id=>tap('[data-relay="'+id+'"]');
  const lock=id=>tap('[data-lock="'+id+'"]');
  const wait=selector=>page.waitForSelector(selector);
  const state=s=>wait('.relayView[data-page="'+s+'"]');
  const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),lanternKey);
  const shot=async name=>{
    await page.waitForTimeout(420);
    await page.screenshot({type:'jpeg',quality:94,path:join(dir,name+'.jpg')});
    const fits=await page.evaluate(()=>{
      const shell=document.querySelector('.relayView');
      const panel=shell.querySelector('.locksPanel,.relayPaper');
      return shell.scrollWidth<=innerWidth+2&&(!panel||panel.scrollWidth<=panel.clientWidth+1);
    });
    assert(fits,'Horizontal overflow in '+name);
  };
  async function enter(){
    page=await context.newPage();
    page.setDefaultTimeout(26000);
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300));});
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',r=>{
      if(r.status()>=400&&r.url().startsWith(site.href))errors.push(new URL(r.url()).pathname+' '+r.status());
    });
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelector('#loading')?.dataset.ready==='true',null,{timeout:50000});
    if(await page.isVisible('#startBtn'))await tap('#startBtn');
    await page.waitForTimeout(850);
    if(await page.isVisible('#growthSkip'))await tap('#growthSkip');
    await page.waitForTimeout(650);
    if(await page.isVisible('#intentCardSkip'))await tap('#intentCardSkip');
    await tap('#townTools > summary');await tap('#lagoonStart');
    await tap('[data-lagoon="relay"]');await state('home');
    await page.waitForFunction(()=>window.__lagoon?.()?.game?.online===true);
  }
  const actor={enter,tap,relay,lock,read,shot,wait,state,get page(){return page;}};
  peers.push(actor);
  return actor;
}

try{
  const a=await guest(true),b=await guest(false);
  await a.enter();
  await a.relay('choose');await a.relay('house-0');
  const sequence=[1,2,0];
  for(const n of sequence)await a.relay('mark-'+n);
  await a.shot('01-signal');
  await a.relay('send');await a.state('inbox');
  await a.shot('02-sent');
  await a.page.close(); // No simultaneous tabs while the next player answers.
  await b.enter();
  await b.relay('inbox');await b.relay('receive-0');
  assert.equal(await b.page.locator('.relayTicket b').textContent(),'Star · Sun · Moon');
  await b.shot('03-arrival');
  await b.relay('try');await b.relay('mark-2');
  assert.match(await b.page.locator('.relayHint').textContent(),/first/i);
  for(const n of sequence)await b.relay('mark-'+n);
  await b.state('lit');
  assert.deepEqual((await b.read()).local[0],sequence);
  await b.shot('04-delivery');
  await b.relay('market');
  await a.enter();
  await a.relay('inbox');await a.state('inbox');
  assert.match(await a.page.locator('.relayQuote').textContent(),/도착/);
  assert.deepEqual((await a.read()).local[0],sequence);
  await a.shot('05-receipt');
  await a.relay('back');
  console.log('Sender closed, other player delivered, returning sender recovered the receipt.');

  async function pair(){
    for(const p of [a,b]){
      await p.relay('locks');await p.relay('pair');
    }
    await a.lock('host');
    const code=await a.page.locator('[data-lock="room"]').textContent();
    assert.match(code,/^\d{6}$/);
    await b.page.locator('[data-lock="code"]').fill(code);
    await b.lock('join');
    await a.wait('[data-lock="hint-0"]:enabled');
    await b.wait('[data-lock="steer-0"]:disabled');
  }
  await pair();
  const route=[];
  for(let i=0;i<5;i++){
    await a.wait('[data-lock="hint-0"]:enabled');
    const symbol=await a.page.locator('[data-lock="chart"] [aria-current="step"]').getAttribute('data-symbol');
    route.push(Number(symbol));
    if(i===0){
      await a.shot('06-navigator');
      await a.lock('hint-'+((Number(symbol)+1)%3));await a.wait('.locksFault');
    }
    await a.lock('hint-'+symbol);
    await b.wait('[data-lock="signal"]');
    assert.equal(await b.page.locator('[data-lock="signal"]').getAttribute('data-symbol'),symbol);
    const gate=await b.page.locator('.locksChoices button[data-symbol="'+symbol+'"]').getAttribute('data-lock');
    if(i===0){
      await b.shot('07-pilot');
      await b.lock(gate==='steer-0'?'steer-1':'steer-0');
      await a.wait('.locksFault');await a.lock('hint-'+symbol);
      await b.wait('[data-lock="signal"]');
    }
    await b.page.keyboard.press(gate==='steer-0'?'ArrowLeft':'ArrowRight');
  }
  const logs=[];
  for(const p of [a,b]){
    await p.state('lit');
    const journal=await p.read();
    assert.equal(journal.last,1,'use a fresh room so the first unlit house is Double Hop');
    assert.deepEqual(journal.local[1],route.slice(0,3));
    assert.deepEqual(journal.shared,[0,1]);
    logs.push({signal:journal.local[1],lit:journal.shared});
    await p.shot(p===a?'08-first-window':'09-second-window');
    await p.relay('market');
  }
  await pair();
  await a.page.keyboard.press('Escape');
  await a.state('locks');await b.wait('[data-lock="retry"]');
  await b.lock('back');
  for(const p of [a,b]){
    await p.relay('back');await p.state('home');
  }
  // Complete the week through real deliveries, alternating the sender.
  for(let i=2;i<7;i++){
    const [sender,receiver]=i%2?[a,b]:[b,a];
    const signs=[i%3,(i+1)%3,(i+2)%3];
    await sender.relay('choose');await sender.relay('house-'+i);
    for(const n of signs)await sender.relay('mark-'+n);
    await sender.relay('send');await sender.state('inbox');
    await receiver.relay('inbox');await receiver.relay('receive-'+i);
    await receiver.relay('try');
    for(const n of signs)await receiver.relay('mark-'+n);
    await receiver.state('lit');
    await sender.relay('refresh');await sender.state('inbox');
    for(const p of [sender,receiver]){
      assert.deepEqual((await p.read()).local[i],signs);
      assert.equal((await p.read()).shared.length,i+1);
      await p.relay('back');await p.state('home');
    }
  }
  // A newcomer sees the community's work without inheriting anyone's story.
  const observer=await guest(false);
  await observer.enter();await observer.relay('inbox');await observer.state('inbox');
  const shared=await observer.read();
  assert.deepEqual(shared.shared,[0,1,2,3,4,5,6]);assert(shared.local.every(n=>n===null));
  assert.equal(await observer.page.evaluate(()=>__trioWalk().diary.memories.some(e=>e.kind==='relay')),false);
  await observer.relay('parade');await observer.state('parade');
  await observer.page.waitForTimeout(3200);await observer.shot('10-shared-parade');
  const entry=await observer.page.evaluate(async()=>{
    const {weeklyJournal}=await import('./assets/lantern-journal.js?v=2');
    const {days,today}=weeklyJournal(localStorage).read(Date.now());
    return days[today];
  });
  assert(entry.events.includes('parade'));
  assert.equal(entry.house,null,'seeing a shared parade does not invent a delivery');
  assert.equal(entry.signal,null);
  await observer.relay('back');
  for(const p of [a,b,observer]){
    await p.relay('back');await p.wait('#lagoonDialog[data-phase="hub"]');
    await p.tap('[data-lagoon="back"]');
    await p.page.waitForFunction(()=>!document.querySelector('#lagoonDialog[open],.lanternLocks'));
  }
  assert.deepEqual(errors,[]);
  await writeFile(join(dir,'proof.json'),JSON.stringify({sequence,route,logs,shared:shared.shared,errors},null,2));
  console.log('Lantern pair: two profiles, five gates, both retries, rematch, shared parade for a newcomer and exit passed.');
}catch(error){
  for(const [i,p] of peers.entries()){
    if(!p.page||p.page.isClosed())continue;
    await p.page.screenshot({path:join(dir,'failure-'+i+'.jpg')});
  }
  console.error(errors);
  throw error;
}finally{await browser.close();}
