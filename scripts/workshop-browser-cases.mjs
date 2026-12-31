import assert from 'node:assert/strict';
import {publicHouse} from '../assets/town-events.js';
import {friendKey} from '../assets/friend-book.js';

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
      assert.equal(library.parts.length,mobile?174:181);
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
    await run({name:name+'-year-walk',group:'workshop',lang,mobile,lowEnd:mobile,reduced:mobile,
      instant:'2026-12-31T11:00:00Z',query:'?walk=year'},async({page})=>{
      await ready(page);
      const walking="document.body.classList.contains('scenicWalking')";
      await page.until(walking+"&&document.querySelector('#scenicScreen[data-annual]:not([hidden])')");
      assert(await page.evaluate("document.querySelector('#intro').classList.contains('hidden')"));
      assert.equal(await page.evaluate("document.getElementById('loadingText').textContent"),mobile?'한 해를 따라 걷기':'Walk through the year');
      await activate(page,'#scenicScreen',mobile);
      await page.until("document.querySelector('#yearBook:modal [data-shot=dawn]')");
      await activate(page,'#yearBook .yClose',mobile);
      await page.until("!document.querySelector('#yearBook:modal')&&!"+walking);
    });
    await run({name:name+'-midnight',group:'workshop',lang,mobile,lowEnd:mobile,reduced:mobile,
      instant:'2026-12-30T11:00:00Z',query:'?dbg=1&citySeason=winter'},async({page,requestInfo})=>{
      const tap=selector=>activate(page,selector,mobile);
      const scene="document.body.classList.contains('scenicWalking')";
      const position="JSON.stringify(__pos())";
      await ready(page);await tap('#startBtn');
      await page.until("__homecoming().cardOpen||document.getElementById('growthSkip').getClientRects().length");
      if(await page.evaluate("document.getElementById('growthSkip').getClientRects().length"))await tap('#growthSkip');
      await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
      await page.until('!__homecoming().cardOpen&&!document.getElementById("yearStart").hidden');
      const before=await page.evaluate(position);
      await tap('#townTools > summary');await tap('#yearStart');
      await page.until(scene+"&&__yearTurn().year===2026&&__yearTurn().used>36");
      assert.equal(await page.evaluate("document.getElementById('scenicCaption').textContent.includes('Goodbye 2026')"),true);
      await tap('#scenicScreen');await page.until('!'+scene);
      assert.equal(await page.evaluate(position),before);
      // A user-driven replay must not move the outdoor clock or open a sealed note.
      const book="document.querySelector('#yearBook:modal')";
      await tap('#townTools > summary');await tap('#yearBookStart');
      await page.until(book);
      assert(await page.evaluate("document.querySelectorAll('#yearBook .yGraph i').length===12"));
      await tap('#yearBook nav button:nth-child(3)');
      await page.evaluate("document.querySelector('#yearBook textarea').focus()");
      await page.send('Input.insertText',{text:'<b>private letter</b>'});
      await tap('#yearBook .yPrimary');
      await page.until("document.querySelector('#yearBook blockquote')?.textContent.includes('2027-12-31')");
      assert.equal(await page.evaluate(book+".textContent.includes('private letter')"),false);
      await tap('#yearBook nav button:first-child');
      await tap('#yearBook .yPrimary');
      await page.until(scene+'&&__yearAlbum().annual');
      const houses=await page.evaluate('__yearAlbum().summary.stops.length');
      for(const after of [8,34,54]){
        const seek=houses*5+after;
        await page.evaluate("__yearAlbum('seek',"+seek+")");
        await page.until('__yearAlbum().time>'+seek);
      }
      await page.evaluate("__yearAlbum('seek',90)");
      await page.until(book+"&&document.querySelectorAll('#yearBook canvas').length===3");
      assert.equal(await page.evaluate('__yearTurn().calendar.year'),2026);
      assert.equal(await page.evaluate("JSON.parse(localStorage.repolisPassport||'{}').newYear===2027"),false);
      assert(await page.evaluate("[...document.querySelectorAll('#yearBook canvas')].every(c=>Math.max(c.width,c.height)<=960&&c.width>0)"));
      await screenshot(page,name+'-prints');
      await tap('#yearBook .yClose');
      await page.until('!'+book);
      assert.equal(await page.evaluate(position),before);
      await page.evaluate("__yearTurn(Date.parse('2026-12-31T14:59:57Z'))");
      await page.until('__yearTurn().calendar.remaining>0&&__yearTurn().calendar.remaining<=3');
      await page.until("__yearTurn().calendar.finale&&JSON.parse(localStorage.repolisPassport).newYear===2027");
      await tap('#townTools > summary');await tap('#yearStart');
      await page.until(scene+"&&__yearTurn().year===2027&&__yearTurn().used>70");
      assert.equal(await page.evaluate("document.getElementById('scenicCaption').textContent.includes('Happy New Year 2027')"),true);
      await screenshot(page,name+'-year');await tap('#scenicScreen');await page.until('!'+scene);
      await tap('#townTools > summary');await tap('#yearCard');
      await page.until('__postcard().ready');
      const postcard=await page.evaluate('__postcard()');
      assert.equal(postcard.activeTargets,0);
      assert.equal(postcard.last.nonblank,true);
      assert(Object.values(postcard.stateRestored).every(Boolean));
      const note=mobile?'새해에도 함께 별을 세자 🌟':'Another year under the stars 🌟';
      assert.equal(await page.evaluate("document.querySelector('#postcardHeading').placeholder"),'Happy New Year 2027');
      await tap('#postcardHeading');
      await page.send('Input.insertText',{text:mobile?'반가워, 2027':'Hello, 2027'});
      await tap('#postcardMessage');
      await page.send('Input.insertText',{text:'🌟'.repeat(33)});
      assert(await page.evaluate("document.querySelector('#postcardMessage[aria-invalid=true]')&&document.querySelector('#postcardDownload').disabled&&!__postcard().ready"));
      await page.evaluate("document.querySelector('#postcardMessage').select()");
      await page.send('Input.insertText',{text:note});
      await page.until('__postcard().ready');
      const edited=await page.evaluate('__postcard()');
      assert.equal(edited.renders,postcard.renders,'editing must reuse the captured scene');
      assert.equal(edited.url,postcard.url);
      assert.equal(JSON.stringify(edited).includes(note),false);
      await screenshot(page,name+'-postcard');
      // Trigger the real save handler, keeping the PNG inside the fixture.
      assert(await page.evaluate(`(async()=>{
        let saved;
        function intercept(event){
          if(!event.target.matches('a[download]'))return;
          event.preventDefault();saved=fetch(event.target.href).then(r=>r.blob());
        }
        document.addEventListener('click',intercept,true);
        try{document.querySelector('#postcardDownload').click();}
        finally{document.removeEventListener('click',intercept,true);}
        const file=await saved;if(file?.type!=='image/png')return false;
        const photo=await createImageBitmap(file),preview=document.querySelector('#postcardCanvas');
        const check=document.createElement('canvas');
        check.width=photo.width;check.height=photo.height;
        check.getContext('2d',{alpha:false}).drawImage(photo,0,0);photo.close();
        return check.toDataURL()===preview.toDataURL();
      })()`),'the downloaded PNG reproduces the edited preview');
      await tap('#postcardClose');await page.until('!__postcard().open');
      assert(await page.evaluate("!__postcard().ready&&!document.querySelector('#postcardMessage').value&&!document.querySelector('#postcardHeading').value"));
      await page.evaluate("__yearTurn(Date.parse('2027-01-04T01:00:00Z'))");
      await page.until("document.getElementById('yearStart').hidden&&document.getElementById('yearCard').hidden");
      assert.equal(await page.evaluate(position),before);
      const rooms=[];
      for(const repo of ['Repolis',choices.find(x=>x!=='Repolis'),'Repolis']){
        assert(await page.evaluate('__atelierEnter('+JSON.stringify(repo)+')?.ok'));
        await page.until("__repositoryAtelier().state==='inside'&&__repositoryAtelier().parlor?.status==='ready'");
        const {resources,parlor,render}=await page.evaluate('__repositoryAtelier()');
        assert.equal(parlor.file,mobile?'parlor-small.glb':'parlor.glb');
        assert.equal(resources.canvasTextures,3);
        assert.equal(render.exteriorCalls,0);
        if(!rooms.length)await screenshot(page,name+'-parlor');
        rooms.push(resources);
        assert(await page.evaluate('__atelierExit().ok'));
        await page.until("__repositoryAtelier().state==='outside'");
        assert.equal(await page.evaluate(position),before);
      }
      assert.deepEqual(rooms,[rooms[0],rooms[0],rooms[0]]);
      assert.equal(requestInfo.filter(r=>/\/parlor(-small)?\.glb$/.test(new URL(r.url).pathname)).length,1);
      assert.equal(requestInfo.filter(r=>r.method==='POST'||new URL(r.url).hostname==='api.github.com').length,0);
      return {rooms,postcard:postcard.last};
    });
    await run({name:name+'-rounds',group:'workshop',lang,mobile,lowEnd:mobile,reduced:true,rounds:true,
      instant:'2026-12-30T11:00:00Z',query:'?dbg=1&citySeason=winter'},async({page,requestInfo})=>{
      const tap=selector=>activate(page,selector,mobile);
      const calls=()=>requestInfo.filter(r=>new URL(r.url).hostname==='api.github.com');
      await ready(page);await tap('#startBtn');await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
      await tap('#townTools > summary');await tap('#livingStart');await page.until(active('book'));
      await tap(tab('shop'));await page.until(active('shop'));
      assert(await page.evaluate(bounds));
      assert.equal(calls().length,0);
      assert.match(await page.evaluate("document.querySelector('#livingBook .logboard h3').textContent"),/Repolis #42/);
      assert.equal(await page.evaluate("document.querySelectorAll('#livingBook .logboard > .finding').length"),2);
      await tap('#livingBook .finding button');
      await page.until("document.querySelector('#livingBook .facts')?.dataset.ready==='yes'");
      assert.equal(await page.evaluate("document.querySelector('#livingBook .facts b').textContent"),'Fixture <em>Winter wheels</em>');
      assert.equal(await page.evaluate("document.querySelector('#livingBook .facts em')"),null);
      await tap('#livingBook .finding button');await tap('#livingBook .finding button');
      await tap('#livingBook .previous summary');
      assert(await page.evaluate(bounds));
      assert.equal(calls().length,1,'retoggling uses the current element without another request');
      assert.equal(requestInfo.filter(r=>r.method==='POST').length,0);
      await screenshot(page,name+'-rounds');await tap('#livingBook [data-dismiss]');
      return {lookups:calls().length};
    });
    await run({name:name+'-paper',group:'workshop',lang,mobile,lowEnd:mobile,rounds:true,
      instant:'2026-12-30T11:00:00Z',query:'?dbg=1&citySeason=winter'},async({page,requestInfo})=>{
      const tap=selector=>activate(page,selector,mobile);
      const key=JSON.stringify(friendKey);
      const read=()=>page.evaluate('JSON.parse(localStorage.getItem('+key+'))');
      const open=async()=>{
        await tap('#townTools > summary');await tap('#livingStart');await page.until(active('book'));
      };
      await ready(page);await tap('#startBtn');
      await page.until("__homecoming().cardOpen||document.getElementById('growthSkip').getClientRects().length");
      if(await page.evaluate("document.getElementById('growthSkip').getClientRects().length"))await tap('#growthSkip');
      await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
      await open();
      assert.equal(await read(),null);
      await tap(tab('news'));await page.until(active('news'));
      assert(await page.evaluate(bounds));
      const links=await page.evaluate("[...document.querySelectorAll('#livingBook .newsLinks a')].map(a=>a.href)");
      assert.equal(links.filter(url=>url==='https://github.com/hyeonsangjeon/Repolis/pull/42').length,1);
      assert.equal(await page.evaluate("document.querySelectorAll('#livingBook .dispatch p b').length"),3);
      const stage=await page.evaluate("new Map(__livingTown().flowers.levels).get('Repolis')");
      assert.ok(stage>=2&&stage<=3,'the same PR cannot be counted twice');
      await screenshot(page,name+'-reports');
      await tap('#livingBook [data-book=visit-0]');await page.until('!'+modal);
      assert.equal(await read(),null,'reading without opt-in leaves no visitor data');
      await open();
      await tap('#livingBook [data-book=memory]');await tap('#livingBook details.rin summary');
      await page.evaluate(`(()=>{const select=document.querySelector('#livingBook [data-book=topic-rin]');
        select.value="sky";select.dispatchEvent(new Event('change'));})()`);
      await tap('#livingBook [data-book=plan-rin]');
      assert.deepEqual((await read())[0],{kind:'promise',day:'2026-12-30',id:'rin',topic:'sky'});
      assert(await page.evaluate(bounds));
      await tap('#livingBook [data-dismiss]');await page.until('!'+modal);
      await page.evaluate(`localStorage.setItem(${key},JSON.stringify(JSON.parse(localStorage.getItem(${key})).map(e=>({...e,day:'2026-12-29'}))))`);
      await open();await tap('#livingBook details.rin summary');
      await tap('#livingBook [data-book=walk-rin]');
      await page.until('!'+modal+"&&__trioWalk().plan?.where==='observatory'");
      assert.equal(await page.evaluate('__trioWalk().plan.memory.date'),'2026-12-29');
      assert.equal((await read())[0].kind,'promise','walking without the visitor is not completion');
      await open();await tap('#livingBook [data-book=memory]');
      assert.equal(await read(),null);
      assert.equal(await page.evaluate("document.querySelectorAll('#livingBook .pocket').length"),0);
      await tap('#livingBook [data-dismiss]');await page.until('!'+modal);
      // Three r160 can retain every previous context through the same live
      // geometry. Renderer counters alone reset on restore and miss the leak.
      const listeners=`(()=>{
        const objects=new Set(),add=r=>{if(r)objects.add(r);};
        __browserGate.scene.traverse(o=>{
          if(o.isInstancedMesh)add(o);
          add(o.geometry);add(o.material?.map);
        });
        const counts=[...objects].map(o=>o._listeners?.dispose?.length||0);
        return {active:counts.filter(Boolean).length,duplicates:counts.filter(n=>n>1).length};
      })()`;
      const initial=await page.evaluate(listeners);
      assert.ok(initial.active>100);
      for(let i=0;i<2;i++){
        for(const night of [true,false]){
          const frame=await page.evaluate('__night('+night+');__browserGate.draws');
          await page.until('__browserGate.draws>'+frame);
        }
        await page.evaluate("__browserGate.contextControl=__browserGate.renderer.getContext().getExtension('WEBGL_lose_context');__browserGate.contextControl.loseContext()");
        await page.until("document.getElementById('cityError').dataset.reason==='context_lost'&&REPOLIS_ARRIVAL.blocked");
        assert.deepEqual(await page.evaluate('__browserGate.renderer.info.memory'),{geometries:0,textures:0},
          'release dormant window maps and building tiers before the context resets');
        await new Promise(r=>setTimeout(r,200));
        await page.evaluate('__browserGate.contextControl.restoreContext()');
        await page.until("!!document.getElementById('arrivalResume')");
        await tap('#arrivalResume');await page.until('!REPOLIS_ARRIVAL.blocked');
        const drawn=await page.evaluate('__browserGate.draws');
        await page.until('__browserGate.draws>'+drawn);
        const now=await page.evaluate(listeners);
        assert.ok(now.active>100);
        assert.equal(now.duplicates,initial.duplicates,'no additional WebGL dispose listeners');
        assert.equal(await page.evaluate("new Map(__livingTown().flowers.levels).get('Repolis')"),stage);
      }
      assert.equal(requestInfo.filter(r=>r.method==='POST'||new URL(r.url).hostname==='api.github.com').length,0);
      return {links:links.length,stage};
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
      await page.until("__repositoryAtelier().parlor?.status==='ready'");
      const size=mobile?'-small':'';
      assert.deepEqual(requestInfo.map(r=>new URL(r.url).pathname).filter(f=>f.endsWith('.glb')),
        ['village','parlor'].map(kit=>'/assets/town/'+kit+size+'.glb'),
        'the optional room loads independently once, no second quality download');
      await screenshot(page,name+'-fallback');
      return {library};
    });
  }
}
