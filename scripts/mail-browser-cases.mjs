import assert from 'node:assert/strict';

const menu='#townTools > summary';
const dialog="document.querySelector('#mailView:modal')";
const festival="__browserGate.scene.getObjectByName('Starlight Post · lantern regatta')";
const outside="!__mailBoat()&&!document.querySelector('#mailView[open]')&&!document.body.classList.contains('mailAboard')&&__browserGate.scene.uuid===__browserGate.townId";
// The mooring sign belongs to the outdoor town. The voyage loads on demand.
const isBoatModule=({url})=>/\/assets\/mail-(?!mooring\.js$)[\w-]+\.js$/.test(new URL(url).pathname);
const getPose=page=>page.evaluate('(()=>{const {camYaw,camPitch,camDist,camera,player}=__cam();return {camYaw,camPitch,camDist,camera,player};})()');
const select=action=>'#mailView[open] [data-mail="'+action+'"]';
const caption='#mailView .mailCaption input';
async function keypress(page,key){
  for(const type of ['rawKeyDown','keyUp']){
    await page.send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:key==='Escape'?27:13});
  }
}

// Move one finger across the stars projected onto the water. The current
// star must be directly hittable before advancing the captured pointer.
async function swipe(page){
  for(let i=0;i<3;i++){
    const point=await page.until("(()=>{const b=document.querySelector('.mailSpark[data-state=next]');"+
      "if(b?.dataset.mail!=='spark-"+i+"')return;const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;"+
      "return b.contains(document.elementFromPoint(x,y))&&{x,y};})()");
    await page.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[point]});
  }
  await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}

// Skip only the long walks across town. The nearby prompt, envelopes,
// postmarks, journal and festival must all be usable by touch.
async function collectReplies({page,tap,wait,route,first,screenshot,name}){
  const book=await page.evaluate('__mailReplies()');
  assert.equal(book.mask,0);
  assert.deepEqual(book.spots.map(p=>p.repo),route.map(r=>r.repo));
  const journal=async()=>{
    await tap(menu);
    await page.until("document.querySelector('#townTools[open] #mailJournal:enabled:not([hidden])')");
    await tap('#mailJournal');await page.until(dialog+"?.dataset.phase==='replies'");
  };
  await journal();
  assert(await page.evaluate("!document.querySelector('#mailView [data-mail=lanterns],#mailView [data-mail=stamp]')"));
  await tap('#mailExit');await page.until(outside);
  let mask=0;
  for(let k=0;k<3;k++){
    const i=(first+k)%3;
    await page.evaluate(`(()=>{const {x,z,yaw}=__mailReplies().spots[${i}],s=Math.sin(yaw),c=Math.cos(yaw);
      __setPerfPose({x:x+3.65*s-1.8*c,z:z+3.65*c+1.8*s,yaw,dist:11,pitch:.38,modelVisible:true});})()`);
    await page.until(`__mailReplies().near===${i}&&__mailReplies().markers&&document.querySelector('#mailDock:not([hidden]) [data-i18n=mailJournal]')`);
    if(!k){
      // Let the chase camera settle after moving the player across town.
      await page.evaluate(`new Promise(resolve=>{
        const {camera}=__browserGate,p=camera.position.clone();
        let count=0;
        function step(){
          if(++count>120||camera.position.distanceTo(p)<.002)return resolve();
          p.copy(camera.position);requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      })`);
      await screenshot(page,name+'-gate');
      const point=await page.evaluate(`(()=>{
        const {scene,camera}=__browserGate;
        const p=scene.getObjectByName('Starlight Post · replies').children[${i}].position.clone().project(camera);
        return {x:(1+p.x)*innerWidth/2,y:(1-p.y)*innerHeight/2};
      })()`);
      await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else await tap('#mailDock');
    await page.until(dialog+"?.dataset.phase==='replies'&&document.querySelector('#mailView [data-mail=stamp]')");
    assert.equal(await page.evaluate("document.querySelector('#mailView .mailAddress span').textContent"),route[i].repo);
    await tap('stamp');mask|=1<<i;
    await page.until("document.querySelector('#mailView .mailImprint')");
    const stamped=await page.evaluate('__mailReplies()');
    assert.equal(stamped.mask,mask);assert.equal(stamped.collected,k+1);
    assert.equal(await page.evaluate("document.querySelector('#mailJournal b').textContent"),(k+1)+' / 3');
    assert(await page.evaluate("!document.querySelector('#mailView [data-mail=stamp]')"),'a reply cannot be stamped twice');
    if(!k)await screenshot(page,name+'-reply');
    if(k<2){
      await tap('replies');
      assert(await page.evaluate("!document.querySelector('#mailView [data-mail=lanterns]')"),'all three addresses are required');
      assert.equal(await page.evaluate("document.querySelectorAll('#mailView .mailVisited').length"),k+1);
      await tap('guide-'+((i+1)%3));await page.until(outside);
    }
  }
  const gate=await getPose(page);
  await tap('lanterns');await wait('done');
  const bonus=await page.evaluate('__mailBoat()');
  assert.equal(bonus.lead,first);assert.deepEqual(bonus.route,route);
  assert.equal(bonus.mask,7);assert.equal(bonus.sky,1);
  assert.deepEqual(await page.evaluate(`[document.querySelector('${caption}').placeholder,document.querySelector('${caption}').value]`),
    ['세 집의 답장이 강을 밝혔어요.',''],'the festival starts with its own caption');
  await tap(caption);
  await page.send('Input.insertText',{text:'오늘도 함께 걸어요 🌙'});
  await keypress(page,'Enter');
  assert(await page.evaluate("document.activeElement.dataset.mail==='save'"),'finish editing without auto-saving');
  await screenshot(page,name+'-caption');
  assert(await page.evaluate(festival+'?.visible'),'the prize scene is rendered');
  await tap('view');await page.until('__mailBoat().quiet');
  await screenshot(page,name+'-festival');
  await tap('#mailContent');await page.until('!__mailBoat().quiet');
  await tap('#mailExit');await page.until(outside);
  assert.deepEqual((await getPose(page)).player,gate.player,'the festival returns to the final house');
  await journal();
  assert.equal(await page.evaluate("document.querySelectorAll('#mailView .mailVisited').length"),3);
  assert(await page.evaluate("!!document.querySelector('#mailView [data-mail=lanterns]:enabled')"),'the completed journal retains the festival');
  await tap('#mailExit');await page.until(outside);
  return {postmarks:await page.evaluate('__mailReplies().collected'),festival:true};
}

export async function runMailBrowserCases({run,ready,activate,screenshot,ownerCatalog}){
  for(const [lang,mobile,reduced,first] of [['en',false,true,2],['en',false,false,0],['ko',true,true,1],['ko',true,false,2]]){
    const name='mail-'+lang+(mobile?'-mobile':'-desktop')+(reduced?'-reduced':'');
    await run({name,group:'mail',query:'?dbg=1&citySeason=winter',lang,mobile,lowEnd:mobile,reduced},async({page,requestInfo})=>{
      const tap=key=>activate(page,key.startsWith('#')?key:select(key),mobile);
      const wait=async phase=>{
        await page.until("__mailBoat()?.ready&&__mailBoat().phase==='"+phase+"'&&"+dialog+"?.dataset.phase==='"+phase+"'",24000);
        // The previous shot can still be marked ready until the next frame.
        if(phase==='sail')await page.until("!!document.querySelector('#mailView .mailStream.ready')");
      };
      const board=async()=>{
        await tap(menu);
        await page.until("document.querySelector('#townTools[open] #mailStart:enabled')");
        await tap('#mailStart');await wait('choose');
        await page.until("__browserGate.scene.uuid!==__browserGate.townId");
        assert(await page.evaluate(dialog+'.contains(document.activeElement)'),'the native modal takes focus');
        assert.equal(await page.evaluate('document.querySelector("#mailTitle").textContent'),lang==='ko'?'별빛 우편선':'Starlight Post');
        assert.equal(await page.evaluate('__mailBoat().mask'),0);
      };
      await ready(page);
      await tap('#startBtn');
      await page.until("__homecoming().cardOpen||document.getElementById('growthSkip').getClientRects().length");
      if(await page.evaluate("document.getElementById('growthSkip').getClientRects().length"))await tap('#growthSkip');
      await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
      await page.until("window.__mailBoat&&__browserGate.draws>0&&!__homecoming().cardOpen");
      // On phones the intent sheet tilts the camera. Sample the first walking
      // frame after dismissal, not the last render with the sheet still up.
      const closedAt=await page.evaluate('__clearSightCamera().resolver.frames');
      await page.until(`__clearSightCamera().resolver.frames>${closedAt}`);
      await page.evaluate('__browserGate.townId=__browserGate.scene.uuid');
      // Only this case teleports to all three *outdoor* addresses. The
      // rotating catalog can put a letter beside Rémi's streamed workshop.
      // Load that separate destination first and keep the strict no-request
      // assertion across every boat trip, stamp and return to the village.
      if(mobile&&reduced){
        await page.evaluate("__det('레미의 정비소로 데려다줘')");
        await page.until("__livingTown()?.model==='blender'");
        assert.equal(requestInfo.filter(r=>new URL(r.url).pathname.endsWith('/remi/canal-small.glb')).length,1);
      }
      assert(!requestInfo.some(isBoatModule),'no boat code until boarding');
      const start=await getPose(page),requestsBefore=requestInfo.length;
      await board();
      const modules=requestInfo.slice(requestsBefore);
      assert(modules.length>0&&modules.every(isBoatModule),'boarding loads only the local boat modules');
      const loaded=requestInfo.length;

      // Abort a partial route and verify that neither the trip nor the
      // private camera leaks into the outdoor world or the next boarding.
      await tap('rin');await wait('sail');
      await tap('spark-2');
      assert.equal(await page.evaluate('__mailBoat().taps'),0,'later stars cannot be collected first');
      await tap('spark-0');await page.until('__mailBoat().taps===1');
      if(mobile)await tap('#mailExit');
      else await keypress(page,'Escape');
      await page.until(outside);
      assert.deepEqual(await getPose(page),start,'cancellation preserves the outdoor camera and traveller');
      await board();
      const {route,taps,lead}=await page.evaluate('__mailBoat()');
      assert.equal(taps,0);assert.equal(lead,-1);
      assert.deepEqual(route.map(row=>row.id),['rin','nari','vega']);
      assert.equal(new Set(route.map(row=>row.repo)).size,3,'three different addresses');
      await screenshot(page,name+'-aboard');
      let mask=0;
      for(let k=0;k<3;k++){
        const i=(first+k)%3,row=route[i];
        await wait('choose');
        assert.equal(await page.evaluate("document.querySelectorAll('#mailView [data-mail]:disabled').length"),k);
        await tap(row.id);await wait('sail');
        assert.equal(await page.evaluate('__mailBoat().index'),i);
        if(!k)await screenshot(page,name+'-river');
        if(mobile&&!k)await swipe(page);
        else for(let j=0;j<3;j++){
          await page.until("__mailBoat().taps==="+j);
          if(!mobile&&reduced&&!k)await keypress(page,'Enter');
          else await tap('spark-'+j);
        }
        await wait('letter');mask|=1<<i;
        assert.equal(await page.evaluate('__mailBoat().mask'),mask);
        const source=ownerCatalog.find(r=>r.repo===row.repo);
        assert(source&&!source.archived&&!source.fork,'an eligible public house');
        const field={clones:'clones',visits:'views',release:'release_tag',quiet:'created'}[row.kind];
        assert.equal(row.value,source[field]);
        const [address,fact]=await page.evaluate("[document.querySelector('#mailContent .mailAddress span').textContent,document.querySelector('#mailContent small').textContent]");
        assert.equal(address,row.repo);assert(fact.includes(row.value.toLocaleString('en-US')),'visible evidence matches the source');
        if(row.id==='vega'){
          assert(await page.evaluate(`(()=>{
            const host=__browserGate.scene.getObjectByName('Vega · visitor');
            return !!host?.getObjectByName('Face')?.getObjectByName('Vega · headdress')&&
              !!host.getObjectByName('Vega · screen')&&host.children.filter(o=>o.name==='Sleeve').length===2;
          })()`),'Vega arrives at the landing with her hat, sleeves and tablet');
          await screenshot(page,name+'-vega');
        }
        if(!k)await screenshot(page,name+'-letter');
        await tap('next');
      }
      await wait('done');
      const done=await page.evaluate('__mailBoat()');
      assert.equal(done.sky,1);assert.equal(done.lead,first);
      assert(await page.evaluate('!'+festival),'the first voyage has not unlocked the lanterns');
      const title=await page.evaluate("document.querySelector('.mailFinal').textContent");
      assert(title.includes((lang==='ko'?['우편새','데이지','치즈 고양이']:['Mailbird','Daisy','Ginger Cat'])[first]));
      assert.equal(done.chosen,-1);
      await tap('wish');
      const chosen=await page.evaluate('__mailBoat().chosen');
      assert(chosen>=0,'the closest constellation star turns gold');
      const message=mobile?'오늘의 별을 너에게 ✨':'A star for you ✨';
      await tap(caption);
      await page.send('Input.insertText',{text:'별'.repeat(33)});
      assert(await page.evaluate("document.querySelector('[data-mail=save]').disabled"),'long captions need an edit');
      await tap('reset-caption');
      assert(await page.evaluate(`document.querySelector('${caption}').value===''&&!document.querySelector('[data-mail=save]').disabled`));
      await page.send('Input.insertText',{text:message});
      await keypress(page,'Escape');
      assert(await page.evaluate(dialog+"?.open"),'Escape leaves the editor without leaving the boat');
      await tap('view');await page.until('__mailBoat().quiet');
      await screenshot(page,name+'-sky');
      await tap('#mailContent');await page.until('!__mailBoat().quiet');
      await tap('more');
      await page.until(dialog+"?.dataset.phase==='archive'");
      assert.equal(await page.evaluate("document.getElementById('mailCount').textContent"),'0 / 3','delivery count and postmarks stay distinct');
      await tap('return');await wait('done');
      assert.equal(await page.evaluate('__mailBoat().chosen'),chosen,'sky selection survives the address book');
      assert.equal(await page.evaluate(`document.querySelector('${caption}').value`),message,'the draft survives the address book');
      await tap('more');
      const names=await page.evaluate("[...document.querySelectorAll('#mailView [data-mail^=guide-]')].map(b=>b.textContent)");
      assert.deepEqual(names,route.map(row=>row.repo));
      await tap('guide-'+first);await page.until(outside);
      assert.deepEqual(await getPose(page),start,'guidance does not teleport the traveller or rotate the camera');
      const destination=route[first].repo.replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
      assert.equal(await page.evaluate("document.getElementById('navName').textContent"),destination);
      assert(await page.evaluate("document.getElementById('navBadge').getClientRects().length"));
      const replies=mobile&&reduced?await collectReplies({page,tap,wait,route,first,screenshot,name}):{};
      assert.deepEqual(requestInfo.slice(loaded),[],'delivery, cancellation, re-entry, guidance, postmarks and the festival stay local');

      // The ordinary ferry retains sole control while underway.
      assert(await page.evaluate('__boardFerry().riding'));
      await tap(menu);
      await page.until("document.querySelector('#townTools[open] #mailStart:disabled')");
      assert(await page.evaluate("document.getElementById('mailDock').hidden&&!__mailBoat()&&__canalFerry().riding"));
      await tap(menu);await page.evaluate('__finishFerry()');
      await page.until("!__canalFerry().riding&&!document.getElementById('mailDock').hidden");
      await tap('#mailDock');await wait('choose');
      await tap('#mailExit');await page.until(outside);
      assert(requestInfo.every(({url,method})=>method==='GET'&&new URL(url).hostname!=='api.github.com'),'no model or API calls');
      return {first:route[first].id,delivered:mask,sky:title,destination,restored:true,ordinaryFerry:true,...replies};
    });
  }
  await run({name:'mail-film',group:'mail',query:'?film=1',lang:'en'},async({page,requestInfo})=>{
    await ready(page);
    await page.until("document.documentElement.classList.contains('townFilm')&&document.querySelector('#filmCaption:not([hidden]) span')?.textContent");
    assert(await page.evaluate("['mailStart','mailDock','mailJournal','lagoonStart','lagoonDock','relayStart','relayDock','relayDoor'].every(id=>document.getElementById(id).hidden)&&!document.querySelector('#mailView[open],#lagoonDialog[open]')"));
    assert(!requestInfo.some(({url})=>new URL(url).pathname.includes('/assets/lagoon-')),'anonymous film omits the lagoon games');
    assert(!requestInfo.some(isBoatModule),'anonymous film keeps the mail route out of memory');
    return {anonymous:true};
  });
}
