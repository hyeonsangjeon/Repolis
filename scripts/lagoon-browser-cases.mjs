import assert from 'node:assert/strict';
import {playSky} from './lagoon-sky-browser-cases.mjs';
import {playRow} from './lagoon-row-browser-cases.mjs';
import {playFish} from './lagoon-fish-browser-cases.mjs';

const menu='#townTools > summary',phase=p=>"__lagoon()?.phase==='"+p+"'";
const resources='[__perf().textures,__perf().geometries,__perf().programs]';
const pose='(()=>{const {player,camera,camPitch,camDist,camYaw}=__cam();return {player,camera,camPitch,camDist,camYaw};})()';
const isGame=({url})=>/\/assets\/lagoon[\w-]*\.js$/.test(new URL(url).pathname);
const outside="!__lagoon()&&!document.querySelector('#lagoonDialog[open],body.mailAboard')&&__browserGate.scene.uuid===__browserGate.townId";
async function key(page,key){
  const digit=/^[1-3]$/.test(key);
  for(const type of ['rawKeyDown','keyUp']){
    await page.send('Input.dispatchKeyEvent',{type,key,code:digit?'Digit'+key:key,windowsVirtualKeyCode:digit?key.charCodeAt(0):27});
  }
}
async function playBird({page,tap,mobile}){
  const click=what=>tap('.lagoonBird [data-bird="'+what+'"]');
  for(let round=1;round<=3;round++){
    const state=await page.until("__lagoon().game.phase==='meet'&&__lagoon().game");
    assert.equal(state.round,round);
    await click('next');
    for(let i=0;i<(round===1?2:1);i++){
      if(i){
        await click('again');
        if(state.reduced)assert.equal(await page.evaluate('document.activeElement?.dataset.bird'),'next');
      }
      if(state.reduced)for(let step=0;step<=state.stops;step++)await click('next');
      const bird=await page.until("__lagoon().game.phase==='choose'&&__lagoon().game",20000);
      assert.equal(bird.answer,state.answer);
    }
    if(mobile)await click(state.answer);
    else await key(page,String(state.answer));
    assert.deepEqual(await page.evaluate('[__lagoon().game.phase,__lagoon().game.score]'),['reveal',round]);
    await click('next');
  }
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
            if(key==='repolis:lagoon:v1')throw new DOMException('Storage disabled','SecurityError');
            return original.call(this,key,...rest);
          };
        }
      })()`);
      await tap(menu);await tap('#lagoonStart');await aboard();
      await screenshot(page,name+'-pier');
      assert.deepEqual(await page.evaluate('__lagoon().stamps'),[]);
      assert.equal(await page.evaluate("document.querySelectorAll('[data-lagoon=festival]').length"),0);
      await act('pet');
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
        await act('retry');await page.until(phase('playing'));
        assert.equal(await page.evaluate('__lagoon().id'),id);
        if(id==='fish')assert.equal(await page.evaluate('__lagoon().game.spot'),result.game.spot);
        await act('back');await page.until(phase('hub'));
        await page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
        sizes[id]=await page.evaluate(resources);
        assert.deepEqual(sizes[id],sizes.fish,'return to one pier and the first collected fish, without retaining game resources');
      }
      const ledger=await page.evaluate('__lagoon()');
      assert.equal(ledger.stamps.length,5);assert.equal(ledger.caught.length,1);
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
      assert.deepEqual(await page.evaluate('__lagoon().best'),ledger.best);
      await act('back');await page.until(outside);
      assert.deepEqual(await page.evaluate(pose),start,'the traveller and town camera never move during games');
      assert(await page.evaluate('__boardFerry().riding'));
      await tap(menu);await page.until("document.querySelector('#townTools[open] #lagoonStart:disabled')");
      await tap(menu);await page.evaluate('__finishFerry()');
      await page.until("!__canalFerry().riding&&!document.getElementById('lagoonDock').hidden");
      await screenshot(page,name+'-dock');await tap('#lagoonDock');await aboard();
      assert.deepEqual(await page.evaluate('__lagoon().stamps'),ledger.stamps);
      await key(page,'Escape');await page.until(outside);
      assert(requestInfo.slice(before).every(({method,url})=>method==='GET'&&
        /^\/assets\/[\w-]+\.(?:js|css)$/.test(new URL(url).pathname)),'only local modules and styles');
      return {sizes,best:ledger.best,collected:ledger.caught,stamps:ledger.stamps,ordinaryFerry:true};
    });
  }
}
