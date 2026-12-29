import assert from 'node:assert/strict';
import {publicHouse} from '../assets/town-events.js';

const modal="document.querySelector('#livingBook:modal')";
const door="document.querySelector('#remiDoor:not([hidden])')";
const tab=id=>'#livingBook nav [data-book="'+id+'"]';
const active=id=>modal+"?.querySelector('nav [aria-pressed=true]')?.dataset.book==='"+id+"'";
const bounds=`(()=>{
  const d=${modal},r=d.getBoundingClientRect(),s=d.querySelector('section');
  return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&s.scrollWidth<=s.clientWidth+1;
})()`;

export async function runWorkshopBrowserCases({run,ready,activate,screenshot,ownerCatalog}){
  const choices=ownerCatalog.filter(publicHouse).map(r=>r.repo).sort();
  for(const mobile of [true,false]){
    const lang=mobile?'ko':'en',name=mobile?'workshop-ko-mobile':'workshop-en-desktop';
    const shop=mobile?'레미의 정비소':'Rémi’s workshop';
    const names=mobile?['린','나리','베가','레미']:['Rin','Nari','Vega','Rémi'];
    await run({name,group:'workshop',lang,mobile,lowEnd:mobile,reduced:mobile,query:'?dbg=1&citySeason=winter'},async({page,requestInfo})=>{
      const tap=selector=>activate(page,selector,mobile);
      const label=selector=>page.evaluate('document.querySelector('+JSON.stringify(selector)+').textContent.trim()');
      const switchTab=async id=>{
        await tap(tab(id));await page.until(active(id));
        assert(await page.evaluate(bounds),'the '+id+' panel fits the viewport');
      };
      await ready(page);await tap('#startBtn');
      await page.until("__homecoming().cardOpen||document.getElementById('growthSkip').getClientRects().length");
      if(await page.evaluate("document.getElementById('growthSkip').getClientRects().length"))await tap('#growthSkip');
      await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
      await page.until('window.__livingTown&&__livingTown()&&__browserGate.draws>0&&!__homecoming().cardOpen');
      assert.deepEqual(await page.evaluate('[innerWidth,innerHeight]'),mobile?[390,844]:[1440,900]);
      assert.equal(await page.evaluate(mobile?"__det('레미의 정비소로 데려다줘')?.repo":"__det('Take me to Rémi’s workshop')?.repo"),shop);
      assert.equal(await page.evaluate('!!'+door),false,'the workshop door stays hidden at the plaza');
      await tap('#townTools > summary');await tap('#livingStart');await page.until(active('book'));
      assert.equal(await label('#livingStart [data-i18n]'),mobile?'주민 수첩 · 정비소':'Journal & Workshop');
      assert.equal(await label('#bookTitle'),mobile?'물가의 하루':'Life by the canal');
      assert.deepEqual(await page.evaluate("[...document.querySelectorAll('#livingBook nav button')].map(n=>n.textContent)"),
        mobile?['주민 수첩','마을 신문',shop]:['Journal','Gazette','Workshop']);
      assert.deepEqual(await page.evaluate("[...document.querySelectorAll('#livingBook details summary b')].map(n=>n.textContent)"),names);
      for(const id of ['rin','nari','vega','remi']){
        const card='#livingBook details.'+id;
        await tap(card+' summary');await page.until("document.querySelector('"+card+"').open");
        assert.match(await label(card+' p'),mobile?/^목표/:/^Goal/);
      }
      assert(await page.evaluate(bounds),'expanded memories scroll vertically without clipping the controls');
      await screenshot(page,name+'-journal');
      await tap('#livingBook [data-book=talk]');
      await page.until("document.querySelectorAll('#livingBook .line').length===3");
      assert.match(await label('#livingBook .byline'),mobile?/마을 대본/:/Local script/);
      assert.deepEqual(await page.evaluate("[...document.querySelectorAll('#livingBook .line b')].map(n=>n.textContent)"),names.slice(0,3));
      await switchTab('news');
      assert.match(await label('#livingBook section h3'),mobile?/강변 화단 [0-3] \/ 3.*정비소 장식 [0-3] \/ 3/:/Garden [0-3] \/ 3.*Garlands [0-3] \/ 3/);
      await screenshot(page,name+'-gazette');await switchTab('shop');
      assert.deepEqual(await page.evaluate("[...document.querySelectorAll('#livingBook option')].map(n=>n.value).sort()"),choices);
      assert(await page.evaluate("document.querySelector('#livingBook [data-book=inspect]').disabled"),'disconnected workshop cannot spend quota');
      assert.match(await label('#livingBook .notice'),/Foundry/);
      const repo=await page.evaluate("document.querySelector('#livingBook select').value");
      assert.equal(await page.evaluate("document.querySelector('#livingBook section a').href"),'https://github.com/hyeonsangjeon/'+repo+'/pulls');
      assert.equal(await label('#livingBook [data-travel]'),mobile?'정비소로 가기':'Ride to the workshop');
      await screenshot(page,name+'-shop');
      // Follow the actual drive, including the landing camera and outdoor prompt.
      await tap('#livingBook [data-travel]');await page.until('!'+modal+'&&__livingTown().ride');
      await page.until('!__livingTown().ride&&!!'+door,90000);
      assert.equal(await label('#remiDoor [data-i18n]'),shop);
      await page.evaluate(`new Promise(resolve=>{
        const camera=__browserGate.camera.position,previous=camera.clone();
        let frames=0;
        function settle(){
          if(++frames>90||camera.distanceTo(previous)<.002)return resolve();
          previous.copy(camera);requestAnimationFrame(settle);
        }
        requestAnimationFrame(settle);
      })`);
      const landing=await page.evaluate(`(()=>{
        const {drop,player,site}=__livingTown();
        return {drop,player,site,visible:__browserGate.scene.getObjectByName('Rémi · atelier')?.visible};
      })()`);
      assert(landing.visible,'the shop is visible at the end of the ride');
      assert(Math.hypot(landing.player.x-landing.drop.x,landing.player.z-landing.drop.z)<.5,'passenger reached the workshop');
      await screenshot(page,name+'-arrival');
      for(let i=0;i<3;i++){
        await tap('#remiDoor');await page.until(active('shop'));
        assert.equal(await page.evaluate("document.querySelector('#livingBook select').value"),repo);
        await switchTab('book');
        assert.equal(await page.evaluate("document.querySelectorAll('#livingBook .line').length"),3,'reopening the journal preserves one discussion');
        await switchTab('news');
        await tap('#livingBook [data-dismiss]');await page.until('!'+modal+'&&!!'+door);
      }
      assert.equal(await page.evaluate("document.querySelectorAll('#livingBook nav button').length"),3);
      await screenshot(page,name+'-street');
      assert.equal(requestInfo.filter(r=>r.method==='POST'||new URL(r.url).hostname==='api.github.com').length,0);
      return {landing,repo,choices:choices.length,visits:3};
    });
  }
}
