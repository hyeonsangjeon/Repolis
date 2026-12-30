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

// A separate canvas keeps ambient town activity out of the resource counts.
// The first case closes before the import resolves. The others exercise
// replacement of a rendered silhouette, detached actor and idempotent cleanup.
async function checkModelLifetime(compact){
  const T=await import('three');
  const {createRemiWorkshop}=await import('./assets/remi-workshop.js?v=3');
  const townRenderer=__browserGate.renderer;
  const renderer=new T.WebGLRenderer();
  __browserGate.renderer=townRenderer;
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-6,6,8,-1,.1,30);
  camera.position.z=12;
  renderer.setSize(160,120);
  const render=()=>renderer.render(stage,camera);
  const counts=()=>[renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.programs.length];
  const cycles=[];
  try{
    render();
    const initial=counts();
    const early=createRemiWorkshop({compact});
    early.dispose();await early.ready;
    if(early.bike||early.root.children.length||early.remi.children.length)throw Error('Late workshop attachment');
    for(let i=0;i<3;i++){
      const art=createRemiWorkshop({compact,defer:true,winter:true});
      stage.add(art.root);stage.attach(art.remi);
      render();
      await art.ready;
      if(art.model!=='blender')throw Error('Workshop decode failed');
      art.setStage(3);art.setOrnament(3);art.setNight(true);
      for(const mood of ['quiet','curious','glad','focused']){
        art.tick(1,.016,'idle',mood);render();
      }
      art.tick(2,0,'repair');render();
      const active=counts();
      art.dispose();art.dispose();render();
      cycles.push({active,after:counts(),attached:stage.children.length});
    }
    return {initial,cycles};
  }finally{
    renderer.dispose();renderer.forceContextLoss();
  }
}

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
      const kit=mobile?'village-small.glb':'village.glb';
      const modelRequests=()=>requestInfo.map(r=>new URL(r.url).pathname).filter(f=>f.endsWith('.glb'));
      assert.deepEqual(modelRequests(),['/assets/town/'+kit],'one kit at startup');
      const library=await page.evaluate('__townArt()');
      assert.equal(library.state,'ready');
      assert.equal(library.source,kit);
      assert.equal(library.parts.length,mobile?166:173);
      assert.ok(library.buffers>0&&library.buffers<(mobile?1700000:2800000));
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
      await page.until("__livingTown().model==='blender'");
      const exports=()=>requestInfo.map(r=>new URL(r.url).pathname.split('/').at(-1)).filter(f=>/^canal(-small)?\.glb$/.test(f));
      assert.deepEqual(exports(),[mobile?'canal-small.glb':'canal.glb'],'load just the chosen workshop once');
      const shot=await page.evaluate('[__browserGate.camera.zoom,__browserGate.camera.fov,__livingTown().player]');
      await tap('#remiDoor');await page.until(active('shop'));
      const watch='#livingBook [data-book=watch]';
      assert.equal(await label(watch),mobile?'자전거 수리 구경하기':'Watch Rémi fix the bike');
      await tap(watch);
      // Test the decoded clip in world space. A reduced-motion visitor sees
      // a held contact pose with the original follow camera.
      await page.until(`(()=>{
        if(!__livingTown().watching||__livingTown().pose!=='repair')return false;
        const scene=__browserGate.scene;
        const wheel=scene.getObjectByName('Rémi · atelier').getObjectByName('Bicycle');
        const rig=scene.getObjectByName('Rémi · work clothes');
        const tool=rig.getObjectByName('Wrench'),arm=rig.getObjectByName('ArmR');
        const point=(o,x,y,z)=>o.localToWorld(o.position.clone().set(x,y,z));
        return point(wheel,-.76,.47,.216).distanceTo(point(tool,0,0,0))<.012 &&
          point(arm,0,-.643,.029).distanceTo(point(tool,0,.346,0))<.012;
      })()`,18000);
      await screenshot(page,name+'-repair');
      await page.until('!__livingTown().watching&&!!'+door,18000);
      assert.deepEqual(await page.evaluate('[__browserGate.camera.zoom,__browserGate.camera.fov,__livingTown().player]'),
        shot,'the repair restores the camera and never teleports the passenger');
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
      assert.equal(exports().length,1,'opening the shop reuses the rig');
      assert.equal(modelRequests().length,2,'no kit re-fetch on return');
      assert.deepEqual(await page.evaluate('__townArt()'),library,'immutable shared kit');
      assert.equal(requestInfo.filter(r=>r.method==='POST'||new URL(r.url).hostname==='api.github.com').length,0);
      const resources=await page.evaluate('('+checkModelLifetime.toString()+')('+mobile+')');
      for(const cycle of resources.cycles){
        assert(cycle.active[0]>0&&cycle.active[1]===1,'geometry and one sign atlas');
        assert.deepEqual(cycle.active,resources.cycles[0].active);
        assert.deepEqual(cycle.after,resources.initial);
        assert.equal(cycle.attached,0);
      }
      return {landing,repo,choices:choices.length,visits:3,resources};
    });
    await run({name:name+'-incomplete',group:'workshop',lang,mobile,lowEnd:mobile,reduced:true,
      query:'?dbg=1&citySeason=spring',incompleteTown:true},async({page,requestInfo})=>{
      await ready(page);await activate(page,'#startBtn',mobile);
      await page.until('__homecoming().cardOpen');
      await activate(page,'#intentCardSkip',mobile);
      await page.until('__browserGate.draws>0&&!__homecoming().cardOpen');
      const library=await page.evaluate('__townArt()');
      assert.equal(library.state,'fallback');
      assert.deepEqual(library.parts,[],'a missing pivot rejects the entire kit');
      assert.deepEqual([library.bytes,library.buffers,library.triangles],[0,0,0]);
      const start=await page.evaluate('__pos()');
      assert(await page.evaluate("__atelierEnter('Repolis')?.ok"));
      await page.until("__browserGate.scene.children.some(o=>o.name==='RepositoryAtelier_Room')");
      assert(await page.evaluate('__atelierExit()?.ok'));
      await page.until("!__browserGate.scene.children.some(o=>o.name==='RepositoryAtelier_Room')");
      assert.deepEqual(await page.evaluate('__pos()'),start,'original actor returns to the street');
      assert.deepEqual(await page.evaluate('__townArt()'),library,'no late swap');
      assert.equal(requestInfo.filter(r=>new URL(r.url).pathname.endsWith('.glb')).length,1,'no second quality download');
      await screenshot(page,name+'-fallback');
      return {library};
    });
  }
}
