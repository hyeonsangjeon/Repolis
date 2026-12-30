import assert from 'node:assert/strict';
import {playSky} from './lagoon-sky-browser-cases.mjs';
import {playRow,beatTarget,stroke} from './lagoon-row-browser-cases.mjs';
import {playFish,wind} from './lagoon-fish-browser-cases.mjs';

const menu='#townTools > summary',phase=p=>"__lagoon()?.phase==='"+p+"'";
const resources='[__perf().textures,__perf().geometries,__perf().programs]';
const pose='(()=>{const {player,camera,camPitch,camDist,camYaw}=__cam();return {player,camera,camPitch,camDist,camYaw};})()';
const isGame=({url})=>/\/assets\/lagoon[\w-]*\.js$/.test(new URL(url).pathname);
const outside="!__lagoon()&&!document.querySelector('#lagoonDialog[open],body.mailAboard')&&__browserGate.scene.uuid===__browserGate.townId";
async function key(page,key){
  const digit=/^[1-7]$/.test(key);
  for(const type of ['rawKeyDown','keyUp']){
    await page.send('Input.dispatchKeyEvent',{type,key,code:digit?'Digit'+key:key,windowsVirtualKeyCode:digit?key.charCodeAt(0):27});
  }
}
async function playBird({page,tap,mobile,lang}){
  const click=what=>tap('.lagoonBird [data-bird="'+what+'"]');
  const names=lang==='ko'?['파랑새','주황새','민트새','홍관조','카나리아','부엉이','참새']:['Blue','Tangerine','Mint','Cardinal','Canary','Owl','Sparrow'];
  const targets=new Set();
  for(let round=1;round<=3;round++){
    const state=await page.until("__lagoon().game.phase==='meet'&&__lagoon().game");
    assert.equal(state.round,round);
    targets.add(state.target);
    assert((await page.evaluate("document.querySelector('.birdPrompt strong').textContent")).includes(names[state.target]));
    await click('next');
    for(let i=0;i<(round===1?2:1);i++){
      if(i){
        await click('again');
        if(state.reduced)assert.equal(await page.evaluate('document.activeElement?.dataset.bird'),'next');
      }
      if(state.reduced)for(let step=0;step<=state.stops;step++)await click('next');
      const bird=await page.until("__lagoon().game.phase==='choose'&&__lagoon().game",20000);
      assert.equal(bird.answer,state.answer);
      assert.equal(bird.target,state.target);
      assert.equal(bird.replays,round===1?i:1);
    }
    if(mobile)await click(state.answer);
    else await key(page,String(state.answer));
    assert.deepEqual(await page.evaluate('[__lagoon().game.phase,__lagoon().game.score]'),['reveal',round]);
    await click('next');
  }
  assert.equal(targets.size,3);
}
export async function runLagoonBrowserCases({run,ready,activate,screenshot}){
  for(const [lang,mobile,reduced] of [['ko',true,true],['en',false,false],['en',true,false],['ko',false,true]]){
    const name='lagoon-'+lang+(mobile?'-mobile':'-desktop')+(reduced?'-reduced':'');
    await run({name,group:'lagoon',lang,mobile,lowEnd:mobile,reduced,query:'?dbg=1&citySeason=winter'},async({page,requestInfo})=>{
      const tap=selector=>activate(page,selector,mobile);
      const act=action=>tap('#lagoonDialog [data-lagoon="'+action+'"]');
      const aboard=async()=>{
        await page.until(phase('hub')+'&&__browserGate.scene.uuid!==__browserGate.townId');
        assert(await page.evaluate("document.querySelector('#lagoonDialog:modal').contains(document.activeElement)"));
      };
      await ready(page);await tap('#startBtn');
      await page.until("__homecoming().cardOpen||document.getElementById('growthSkip').getClientRects().length");
      if(await page.evaluate("document.getElementById('growthSkip').getClientRects().length"))await tap('#growthSkip');
      await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
      await page.until("window.__lagoon&&__browserGate.draws>0&&!__homecoming().cardOpen");
      const frame=await page.evaluate('__clearSightCamera().resolver.frames');
      await page.until('__clearSightCamera().resolver.frames>'+frame);
      await page.evaluate('__browserGate.townId=__browserGate.scene.uuid');
      const start=await page.evaluate(pose),before=requestInfo.length;
      assert(!requestInfo.some(isGame),'no lagoon code on the street');
      const storageDenied=reduced&&!mobile;
      if(storageDenied)await page.evaluate(`(()=>{
        for(const method of ['getItem','setItem']){
          const original=Storage.prototype[method];
          Storage.prototype[method]=function(key,...rest){
            if(key.startsWith('repolis:lagoon:'))throw new DOMException('Storage disabled','SecurityError');
            return original.call(this,key,...rest);
          };
        }
      })()`);
      await tap(menu);await tap('#lagoonStart');await aboard();
      await screenshot(page,name+'-pier');
      assert.deepEqual(await page.evaluate('__lagoon().stamps'),[]);
      assert.equal(await page.evaluate('__lagoon().difficulty'),'standard');
      await act('pace');await page.until(phase('pace'));
      await key(page,'Escape');await page.until(phase('hub'));
      assert.equal(await page.evaluate('document.activeElement.dataset.lagoon'),'pace');
      assert.equal(await page.evaluate("document.querySelectorAll('[data-lagoon=festival]').length"),0);
      await act('pet');
      await act('ranks');await page.until(phase('ranks'));
      assert.equal(await page.evaluate("document.querySelectorAll('.rankTab').length"),6);
      assert(await page.evaluate("!!document.querySelector('.rankRows .rankEmpty')"));
      await key(page,'Escape');await page.until(phase('hub'));
      await act('book');await page.until(phase('album'));await act('close');
      await act('book');await act('spot-2');await page.until(phase('playing'));
      assert.deepEqual(await page.evaluate('[__lagoon().id,__lagoon().game.spot,__lagoon().game.phase]'),['fish',2,'aim']);
      await act('back');await page.until(phase('hub'));
      await act('book');await act('play-bird');await page.until(phase('playing'));
      assert.equal(await page.evaluate('__lagoon().id'),'bird');
      await act('back');await page.until(phase('hub'));
      const sizes={};
      for(const [id,play] of Object.entries({fish:playFish,row:playRow,stars:playSky,moon:playSky,bird:playBird})){
        await act(id);await page.until(phase('playing'));
        if(mobile)await act('pause');else await key(page,'Escape');
        await page.until(phase('paused'));
        const stopped=await page.evaluate('__lagoon().game');
        await key(page,'1');
        assert.deepEqual(await page.evaluate('__lagoon().game'),stopped);
        await act('resume');await page.until(phase('playing'));
        await screenshot(page,name+'-'+id);
        await play({page,tap,act,id,mobile,lang});
        await page.until(phase('results'));
        const result=await page.evaluate('__lagoon()');
        assert(result.stamps.includes(id));
        await act('ranks');await page.until(phase('ranks'));
        assert.equal(await page.evaluate("document.querySelector('.rankTab[aria-pressed=true]').dataset.lagoon"),
          'rank-'+(id==='row'?'pair':id));
        assert(await page.evaluate("!!document.querySelector('.rankRows .rankMedal')"));
        assert(await page.evaluate("!document.querySelector('[data-lagoon=rank-post]')"),'solo play stays local');
        if(id==='bird')await screenshot(page,name+'-daily');
        await act('rank-close');await page.until(phase('results'));
        assert.equal(await page.evaluate('document.activeElement.dataset.lagoon'),'ranks');
        await act('advance');await page.until(phase('playing'));
        assert.deepEqual(await page.evaluate('[__lagoon().id,__lagoon().level]'),[id,2]);
        if(id==='fish')assert.equal(await page.evaluate('__lagoon().game.spot'),result.game.spot);
        await act('back');await page.until(phase('hub'));
        await page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
        sizes[id]=await page.evaluate(resources);
        assert.deepEqual(sizes[id],sizes.fish,'return to one pier and the first collected fish, without retaining game resources');
      }
      const ledger=await page.evaluate('__lagoon()');
      assert.equal(ledger.stamps.length,5);assert.equal(ledger.caught.length,1);
      assert.equal(ledger.streak,5);assert.equal(ledger.hat,'standard');
      await screenshot(page,name+'-crown');
      await act('pace');
      assert.equal(await page.evaluate("document.querySelectorAll('.lagoonCourse button:enabled').length"),10);
      await screenshot(page,name+'-courses');
      await act('practice');await act('stars');await page.until(phase('playing'));
      for(let i=0;i<3;i++){
        const answer=await page.evaluate('__lagoon().game.answer');
        await tap('.skyOption[data-sky="'+answer+'"]');
        await tap('.skyContinue');
      }
      await page.until(phase('results'));
      assert.equal(await page.evaluate('__lagoon().streak'),5);
      assert.equal(await page.evaluate("document.querySelectorAll('[data-lagoon=ranks],[data-lagoon=light],[data-lagoon=advance]').length"),0);
      await act('pace');await page.until(phase('pace'));
      await key(page,'Escape');await page.until(phase('hub'));
      assert.equal(await page.evaluate('__lagoon().id'),'hub');
      await act('pace');await act('challenge');await page.until(phase('hub'));
      assert.equal(await page.evaluate('__lagoon().streak'),0);
      await act('stars');await page.until(phase('playing'));
      for(let round=0;round<3;round++){
        const answer=await page.evaluate('__lagoon().game.answer');
        await tap('.skyOption[data-sky="'+(round?answer:answer%4+1)+'"]');
        assert.equal(await page.evaluate('__lagoon().game.phase'),'reveal','one guess per question');
        await tap('.skyContinue');
      }
      await page.until(phase('results'));
      assert.equal(await page.evaluate('__lagoon().streak'),1);
      assert.equal(await page.evaluate('document.querySelectorAll("[data-lagoon=ranks]").length'),0);
      await act('light');await page.until("__lagoon()?.game?.step==='compose'");
      assert.equal(await page.evaluate("document.querySelectorAll('.relaySlots svg').length"),3);
      await tap('[data-relay=undo]');assert(await page.evaluate("document.querySelector('[data-relay=solo]').disabled"));
      await tap('[data-relay=stamp]');assert(!await page.evaluate("document.querySelector('[data-relay=solo]').disabled"));
      await screenshot(page,name+'-stamp');
      for(let step=0;step<3;step++)await tap('[data-relay=back]');
      await page.until(phase('hub'));await act('pace');await act('standard');await page.until(phase('hub'));
      assert.equal(await page.evaluate('__lagoon().hat'),'standard');
      assert.equal(await page.evaluate('__lagoon().streak'),5);
      await act('book');await page.until(phase('album'));
      assert.equal(await page.evaluate("document.querySelectorAll('.lagoonFishbook .unknown').length"),5);
      await screenshot(page,name+'-album');await act('close');
      await act('festival');await page.until(phase('festival')+'&&__lagoon().ready');
      await tap('.lagoonPrize input');
      await page.send('Input.insertText',{text:'🌙'.repeat(33)});
      assert(await page.evaluate("document.querySelector('[data-lagoon=save]').disabled"));
      await page.send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Backspace',windowsVirtualKeyCode:8});
      await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',windowsVirtualKeyCode:8});
      await page.until("!document.querySelector('[data-lagoon=save]').disabled");
      if(!storageDenied){
        const raw=await page.evaluate("sessionStorage.getItem('repolis:lagoon:v1')");
        assert(raw.length<=300&&!raw.includes('🌙'));
        assert.deepEqual(JSON.parse(raw),{stamps:ledger.stamps,caught:ledger.caught,best:ledger.best});
      }
      const enter={key:'Enter',code:'Enter',windowsVirtualKeyCode:13};
      await page.send('Input.dispatchKeyEvent',{...enter,type:'rawKeyDown'});
      assert.equal(await page.evaluate("document.activeElement.dataset.lagoon"),'save');
      await page.send('Input.dispatchKeyEvent',{...enter,type:'rawKeyDown',autoRepeat:true});
      await page.send('Input.dispatchKeyEvent',{...enter,type:'keyUp'});
      assert.equal(await page.evaluate("document.activeElement.dataset.lagoon"),'save','held Enter never starts a download');
      await act('view');await page.until('__lagoon().quiet');
      await screenshot(page,name+'-flight');
      await act('back');await page.until(phase('hub'));
      await act('ranks');await page.until(phase('ranks'));await act('rank-close');
      assert.deepEqual(await page.evaluate('__lagoon().best'),ledger.best);
      await act('back');await page.until(outside);
      assert.deepEqual(await page.evaluate(pose),start,'the traveller and town camera never move during games');
      assert(requestInfo.slice(before).every(({method,url})=>method==='GET'&&
        /^\/assets\/[\w-]+\.(?:js|css)$/.test(new URL(url).pathname)),'only local modules and styles');
      // Boarding the ordinary ferry moves the player to Rémi's bank.
      // Only his separate, streamed workshop may load during this trip.
      const street=requestInfo.length;
      assert(await page.evaluate('__boardFerry().riding'));
      await tap(menu);await page.until("document.querySelector('#townTools[open] #lagoonStart:disabled')");
      await tap(menu);await page.evaluate('__finishFerry()');
      await page.until("!__canalFerry().riding&&!document.getElementById('lagoonDock').hidden");
      await page.until("__livingTown()?.model==='blender'");
      const atDock=requestInfo.length;
      const exportName=mobile?'canal-small.glb':'canal.glb';
      const loads=requestInfo.slice(street);
      assert.equal(loads.filter(r=>new URL(r.url).pathname==='/assets/remi/'+exportName).length,1);
      assert(loads.every(({url,method})=>method==='GET'&&
        ['/assets/remi/'+exportName,'/assets/remi-model.js'].includes(new URL(url).pathname)));
      await screenshot(page,name+'-dock');await tap('#lagoonDock');await aboard();
      assert.deepEqual(await page.evaluate('__lagoon().stamps'),ledger.stamps);
      await key(page,'Escape');await page.until(outside);
      assert.equal(requestInfo.length,atDock,'returning to lagoon from dock is offline');
      return {sizes,best:ledger.best,collected:ledger.caught,stamps:ledger.stamps,ordinaryFerry:true};
    });
  }
  // Restore a completed course locally and exercise the hardest stage with
  // real controls. No game methods, scores or ranking requests are mocked.
  await run({name:'lagoon-course-master',group:'lagoon',lang:'ko',mobile:true,lowEnd:true,reduced:true,query:'?dbg=1&citySeason=winter'},async({page})=>{
    const tap=selector=>activate(page,selector,true);
    const act=action=>tap('#lagoonDialog [data-lagoon="'+action+'"]');
    await ready(page);
    await page.evaluate(`localStorage.setItem('repolis:lagoon:courses:v1',JSON.stringify({
      standard:Array.from({length:5},()=>[2,2,3,3,0]),catch:[21,0,0,0,0,0]
    }))`);
    await tap('#startBtn');
    await page.until("__homecoming().cardOpen||document.getElementById('growthSkip').getClientRects().length");
    if(await page.evaluate("document.getElementById('growthSkip').getClientRects().length"))await tap('#growthSkip');
    await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
    await tap(menu);await tap('#lagoonStart');
    await page.until(phase('hub'));
    assert.deepEqual(await page.evaluate('__lagoon().caught'),['petal']);
    await act('pace');await screenshot(page,'lagoon-master-courses');await act('fish-5');
    await page.until(phase('playing'));
    assert.equal(await page.evaluate('__lagoon().level'),5);
    await screenshot(page,'lagoon-master-fishing');
    await tap('[data-fish=cast]');await page.until("__lagoon().game.phase==='bite'");
    let warning=false;
    for(let i=0;i<20;i++){
      await wind(page,true,"(()=>{const g=__lagoon().game;return g.warning||g.surge||g.tension>.48||g.phase==='caught'})()");
      const state=await page.evaluate('__lagoon().game');
      if(state.phase==='caught')break;
      if(!warning&&(state.warning||state.surge)){
        warning=true;
        await screenshot(page,'lagoon-master-pull');
      }
      await page.until("(()=>{const g=__lagoon().game;return !g.warning&&!g.surge&&g.tension<.1})()");
    }
    assert(warning);
    await page.until("__lagoon().game.phase==='caught'");
    await screenshot(page,'lagoon-master-catch');
    await tap('[data-fish=release]');
    for(const id of ['fish','row','stars','moon','bird']){
      if(id!=='fish'){
        await act(id);await page.until(phase('playing'));
        assert.equal(await page.evaluate('__lagoon().level'),5);
      }
      if(id==='row'){
        await tap('[data-row-mode="2"]');
        for(let i=0;i<7;i++){
          if(i===3)await screenshot(page,'lagoon-master-duet');
          await stroke(page,true,Array(2).fill(await beatTarget(page,i)));
        }
      }else if(id==='bird'){
        assert.equal(await page.evaluate('__lagoon().game.count'),7);
        await screenshot(page,'lagoon-master-flock');
        await playBird({page,tap,mobile:true,lang:'ko'});
      }else if(id==='stars'||id==='moon'){
        for(let i=0;i<7;i++){
          const q=await page.evaluate('__lagoon().game');
          assert.equal(q.total,7);
          await tap('.skyOption[data-sky="'+q.answer+'"]');
          assert.equal(await page.evaluate('__lagoon().game.phase'),'reveal');
          if(!i)await screenshot(page,'lagoon-master-'+id);
          await tap('.skyContinue');
        }
      }
      await page.until(phase('results'));
      assert.equal(await page.evaluate("document.querySelectorAll('[data-lagoon=ranks],[data-lagoon=advance]').length"),0);
      assert(await page.evaluate("__lagoon().stamps.includes('"+id+"')"));
      await act('home');await page.until(phase('hub'));
    }
    assert.equal(await page.evaluate("localStorage.getItem('repolis:lagoon:daily:v1')"),null);
    const grades=await page.evaluate("JSON.parse(localStorage.getItem('repolis:lagoon:courses:v1')).standard.map(g=>g[4])");
    assert(grades.every(n=>n>0&&n<=3));
    await screenshot(page,'lagoon-master-harbor');
    await act('back');await page.until('!__lagoon()');
    return {grades,warning};
  });
}
