import assert from 'node:assert/strict';

export async function runDiscoveryBrowserCases({run,ready,click,screenshot,delay,inside,outside,ownerRepo}){
  const baseline=process.env.DISCOVERY_BASELINE==='1',prefix=baseline?'before':'after';
  const poseExpression=`({position:__browserGate.camera.position.toArray(),quaternion:__browserGate.camera.quaternion.toArray(),
    near:__browserGate.camera.near,far:__browserGate.camera.far,zoom:__browserGate.camera.zoom,
    view:__browserGate.camera.view?{...__browserGate.camera.view}:null,player:__pos()})`;
  const pose=page=>page.evaluate(poseExpression);
  const worldExpression=`({pose:${poseExpression},sky:__sky(),fog:{near:__browserGate.scene.fog.near,far:__browserGate.scene.fog.far},
    lod:__buildingLodPrototype().entries?.map(e=>({repo:e.repo,tier:e.tier,forced:e.forced})),controls:__cam()})`;
  async function sampleNode(page,point){
    const shot=await page.send('Page.captureScreenshot',{format:'png'});
    return page.evaluate(`(async()=>{const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(${JSON.stringify(shot.data)}),c=>c.charCodeAt(0))],{type:'image/png'}));
      const canvas=document.createElement('canvas');canvas.width=canvas.height=7;const ctx=canvas.getContext('2d');
      ctx.drawImage(bitmap,${Math.round(point.x)-3},${Math.round(point.y)-3},7,7,0,0,7,7);bitmap.close();return [...ctx.getImageData(0,0,7,7).data];})()`);
  }
  async function exploreFiles(page,mobile){
    const list=await page.evaluate(`(async()=>{
      const files=document.getElementById('atelierBlueprintFiles'),outline=document.getElementById('atelierBlueprintOutline');
      const model=document.getElementById('atelierBlueprintModel');
      const rect=files.getBoundingClientRect(),row=outline.querySelector('[data-blueprint-index]')?.getBoundingClientRect();
      const firstVisible=row&&row.top>=rect.top&&row.bottom<=rect.bottom;
      // The discovery fixture has a single src root with twelve subfolders.
      for(let i=0;i<4;i++){
        const folder=[...outline.querySelectorAll('[aria-expanded="false"]')].find(el=>el.getClientRects().length);
        if(!folder)break;
        folder.click();await new Promise(requestAnimationFrame);
      }
      files.scrollTop=0;await new Promise(requestAnimationFrame);
      const r=files.getBoundingClientRect();
      return {firstVisible,modelVisible:!!model?.getClientRects().length,x:r.left+r.width/2,y:r.top,height:r.height,
        overflow:files.scrollHeight-files.clientHeight};
    })()`);
    assert(list.firstVisible&&list.modelVisible,'a scan opens the file tree with an optional model control');
    assert(list.height>=176&&list.overflow>=180,'the explorer has a usable viewport and a long scrollable list');
    const x=list.x,y=list.y+list.height-24,travel=Math.min(210,list.height-48);
    if(mobile){
      await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let step=1;step<=6;step++){
        await page.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-travel*step/6}]});
        await delay(25);
      }
      await delay(160); // Release without flinging past the target.
      await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else await page.send('Input.dispatchMouseEvent',{type:'mouseWheel',x,y,deltaX:0,deltaY:travel});
    await page.until("document.getElementById('atelierBlueprintFiles').scrollTop>=88",3000);
    const selected=await page.evaluate(`(()=>{
      const files=document.getElementById('atelierBlueprintFiles'),r=files.getBoundingClientRect();
      const item=[...files.querySelectorAll('[data-blueprint-index]')].find(button=>{
        const b=button.getBoundingClientRect();
        return button.title.endsWith('.js')&&b.top>=r.top&&b.bottom<=r.bottom&&button.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
      });
      if(!item)return null;
      const path=item.title,scrollTop=files.scrollTop;
      item.click();
      return {path,scrollTop,selected:__atelierBlueprint().selectedPath,label:document.getElementById('atelierBlueprintSelected').textContent,
        href:document.getElementById('atelierBlueprintPath').href};
    })()`);
    assert(selected,'a file can be reached after scrolling the tree');
    assert.equal(selected.selected,selected.path,'selection keeps the original source path after expanding folders');
    assert(selected.label.includes(selected.path)&&selected.href.endsWith('/'+selected.path),'the path and GitHub link match the visible file');
    return {height:list.height,overflow:list.overflow,scrollTop:selected.scrollTop,path:selected.path};
  }
  async function searchShortViewport(page){
    // Simulate the remaining space above a keyboard, without claiming native keyboard coverage.
    await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:340,deviceScaleFactor:1,mobile:true});
    await page.until("document.documentElement.hasAttribute('data-compact-files')");
    await page.evaluate("document.getElementById('atelierBlueprintSearch').focus()");
    await page.send('Input.insertText',{text:'.JS'});
    const target=await page.evaluate(`(()=>{
      const files=document.getElementById('atelierBlueprintFiles'),bounds=files.getBoundingClientRect();
      const results=[...document.querySelectorAll('#atelierBlueprintOutline button')];
      const item=results.slice(0,3).reverse().find(b=>b.title!==__atelierBlueprint().selectedPath);
      if(!item)return null;
      const r=item.getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2,path:item.title,visible:r.top>=bounds.top&&r.bottom<=bounds.bottom};
    })()`);
    assert(target?.visible&&target.path.endsWith('.js'),'a nested search result fits above the keyboard');
    await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:target.x,y:target.y}]});
    await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.until(`__atelierBlueprint().selectedPath===${JSON.stringify(target.path)}&&!document.getElementById('atelierBlueprintSearch').value`,3000);
    await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await page.until("!document.documentElement.hasAttribute('data-compact-files')");
  }
  const layout=page=>page.evaluate(`(()=>{
    const rect=id=>{const e=document.getElementById(id);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();
      return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right,visible:r.y>=0&&r.bottom<=innerHeight&&r.x>=0&&r.right<=innerWidth};};
    return {viewport:{width:innerWidth,height:innerHeight},overflow:document.documentElement.scrollWidth>innerWidth,
      card:rect('cardScroll'),title:rect('cardName'),description:rect('cardDesc'),primary:rect('atelierBtn'),close:rect('closeBtn'),search:rect('repoSearch'),
      blueprint:rect('atelierBlueprintPanel'),resources:{...__browserGate.renderer.info.memory,calls:__browserGate.renderer.info.render.calls},
      nodes:Array.from({length:__atelierBlueprint?.()?.nodes||0},(_,i)=>__atelierBlueprintPoint(i))};
  })()`);
  if(process.env.DISCOVERY_DEPTH_PROBE==='1'){
    for(const mobile of [false,true])await run({name:`discovery-depth-${mobile?'mobile':'desktop'}`,group:'discovery',query:'?dbg=1',lang:'en',mobile,lowEnd:mobile,reduced:true},async s=>{
      const {page}=s;await ready(page);await click(page,'startBtn');await delay(600);await page.evaluate('__growthOpen(null,false);__growthFinish()');await delay(2500);
      await page.evaluate('__freezeWorldForExposure(true)');
      const poseBefore=await pose(page);await screenshot(page,`depth-${mobile?'mobile':'desktop'}-near-original`);
      await page.evaluate('__browserGate.camera.near=5;__browserGate.camera.updateProjectionMatrix()');await delay(300);
      await screenshot(page,`depth-${mobile?'mobile':'desktop'}-near-5`);
      return {poseBefore,poseAfter:await pose(page)};
    });
    return;
  }
  for(const mobile of [false,true])for(const lang of ['ko','en']){
    const name=`discovery-${lang}-${mobile?'mobile':'desktop'}`;
    await run({name,group:'discovery',query:'?dbg=1',lang,mobile,lowEnd:mobile,reduced:mobile},async s=>{
      const {page}=s;await ready(page);await delay(350);
      if(!baseline)assert.equal(await page.evaluate('__townDecor().christmas'),false,'ordinary visits have no Christmas decorations');
      await screenshot(page,`${prefix}-${name}-entry`);
      const entry=await page.evaluate("({ready:document.getElementById('loading').dataset.ready,intro:getComputedStyle(document.getElementById('intro')).backgroundColor,draws:__browserGate.draws})");
      await click(page,'startBtn');await delay(700);
      await click(page,'menuBtn');await delay(250);
      const menu=await layout(page);await screenshot(page,`${prefix}-${name}-menu`);
      if(!baseline){
        assert(menu.search.visible,'current-town search is visible without expanding feature lists');
        await page.evaluate("document.querySelector('#wayfindingTools > summary').focus()");
        await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
        await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
        assert.equal(await page.evaluate("document.getElementById('wayfindingTools').open"),true,'feature disclosure works from the keyboard');
        const locked=await page.evaluate("({look:['tourReplayBtn','creatorMenuBtn','growthMenuBtn'].map(id=>document.getElementById(id).getClientRects().length>0),people:document.getElementById('nearbyPeople').getClientRects().length>0,hint:document.getElementById('wayLookHint').getClientRects().length>0,visited:__homecoming().unlocks.visited})");
        if(locked.visited===0) assert(locked.look.every(shown=>!shown)&&locked.hint,'Look tools wait for the first opened house behind a visible hint');
        assert(locked.people,'nearby people stay reachable before any house is opened');
        await page.evaluate("__homecomingVisit(2);document.getElementById('wayShare').open=true");
        assert.equal(await page.evaluate("['tourReplayBtn','creatorMenuBtn','repoRouteMenuBtn','growthMenuBtn','twinMenuBtn','postcardMenuBtn'].every(id=>document.getElementById(id).getClientRects().length>0)"),true,'every Look and Share tool is reachable after two opened houses');
      }
      await click(page,'menuBtn');
      const search=await page.evaluate("__taxiLocal('동영상 다운로드')");
      if(!baseline)assert.equal(search.repo,'youtube-dl-nas');
      if(!baseline&&process.env.DISCOVERY_RIDE==='1'&&lang==='ko'&&!mobile){
        await click(page,'taxiBtn');await page.evaluate("document.getElementById('chatText').focus()");
        await page.send('Input.insertText',{text:'동영상 다운로드'});await click(page,'chatSend');
        await page.until("document.querySelector('#chatLog .ride')");
        await page.evaluate("document.querySelector('#chatLog .ride').click()");
        await page.until("!__ride()&&__modal()",60000);
        assert((await page.evaluate("document.getElementById('cardStars').textContent")).includes('youtube-dl-nas'),'the actual chat ride reaches the matching repository');
      }else await page.evaluate("__card('youtube-dl-nas')");
      await delay(300);
      const card=await layout(page);await screenshot(page,`${prefix}-${name}-card`);
      if(!baseline){assert(card.primary.visible&&card.close.visible&&card.title.visible);assert(card.primary.height>=44);assert(!card.overflow);}
      await click(page,'atelierBtn');await page.until(inside);await delay(500);
      const before=await page.evaluate(`(()=>{const before=${poseExpression};document.getElementById('atelierBlueprintToggle').click();return before;})()`);
      await click(page,'atelierBlueprintScan');
      await page.until("['ready','partial','truncated'].includes(__atelierBlueprint().status)");await delay(800);
      let explorer;
      if(!baseline){
        assert.deepEqual(await pose(page),before,'loading the file explorer leaves the room camera in place');
        await screenshot(page,`${prefix}-${name}-blueprint-files`);
        explorer=await exploreFiles(page,mobile);
        assert.deepEqual(await pose(page),before,'scrolling and selecting a file do not open the model');
        await screenshot(page,`${prefix}-${name}-blueprint-scrolled`);
        if(mobile)await searchShortViewport(page);
        await page.evaluate('__atelierBlueprintFocus(0)');
        await click(page,'atelierBlueprintModel');await delay(250);
      }
      const blueprint=await layout(page),state=await page.evaluate('__repositoryAtelier()');
      await screenshot(page,`${prefix}-${name}-blueprint`);
      if(!baseline){
        const free=blueprint.nodes.filter(p=>p&&p.x>10&&p.x<blueprint.viewport.width-10&&p.y>60&&p.y<blueprint.viewport.height-10
          &&!(p.x>=blueprint.blueprint.x&&p.x<=blueprint.blueprint.right&&p.y>=blueprint.blueprint.y&&p.y<=blueprint.blueprint.bottom));
        assert.equal(free.length,blueprint.nodes.length,'every fixture source node is visible outside the file panel');
        assert.equal(state.blueprint.requestsStarted,1);assert.equal(state.chat.calls,0);assert.equal(state.resources.canvasTextures,3);
        const shown=await sampleNode(page,blueprint.nodes[0]);
        await page.evaluate("__browserGate.scene.getObjectByName('RepositoryBlueprintTable').visible=false");await delay(120);
        const hidden=await sampleNode(page,blueprint.nodes[0]);
        await page.evaluate("__browserGate.scene.getObjectByName('RepositoryBlueprintTable').visible=true");
        blueprint.rootPixelDifference=shown.reduce((sum,value,i)=>sum+Math.abs(value-hidden[i]),0)/shown.length;
        assert(blueprint.rootPixelDifference>20,'the selected source node is actually painted, not only projected into view');
        const framed=await pose(page),{x,y,path}=blueprint.nodes[1];
        if(mobile){
          await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
          await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        }else for(const type of ['mousePressed','mouseReleased']){
          await page.send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
        }
        await page.until(`__atelierBlueprint().selectedPath===${JSON.stringify(path)}`,3000);
        assert.equal(await page.evaluate("document.getElementById('atelierBlueprintPin').innerText"),path.split('/').at(-1));
        assert.deepEqual(await pose(page),framed,'selection does not move the camera');
        if(mobile){
          await page.send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});await delay(250);
          const landscape=await layout(page);await screenshot(page,`${prefix}-${name}-blueprint-landscape`);
          assert(landscape.nodes.every(p=>p.x>0&&p.x<landscape.blueprint.x&&p.y>60&&p.y<390),'rotation keeps the model outside the file panel');
          await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await delay(250);
        }
      }
      const closedPose=await page.evaluate(`document.getElementById('atelierBlueprintClose').click();${poseExpression}`);
      if(!baseline)assert.deepEqual(closedPose,before,'source-map close restores the exact room pose synchronously');
      if(!baseline)assert(await page.evaluate("document.getElementById('atelierBlueprintPin').hidden"),'the name pin closes with the model');
      await click(page,'atelierExit');await page.until(outside);await delay(400);
      if(await page.evaluate("document.getElementById('modal').classList.contains('show')"))await click(page,'closeBtn');
      await page.evaluate('__sky(.38);__freezeWorldForExposure(false)');
      const growthBefore=await page.evaluate(`(()=>{const before=${worldExpression};__growthOpen(null,false);return before;})()`);await delay(400);
      const growth=[];
      for(const step of [0,3,999]){
        await page.evaluate(`__growthStep(Math.min(${step},__townGrowth().steps-1))`);await delay(2200);
        growth.push(await page.evaluate(`(()=>{const frames=__perfHistory(60),median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)]??null;
          const materials=new Set(),geometries=new Set();let objects=0;__browserGate.scene.traverse(o=>{objects++;if(o.geometry)geometries.add(o.geometry);for(const m of [].concat(o.material||[]))materials.add(m);});
          return {...__townGrowth(),measured:{...__browserGate.renderer.info.memory,calls:__browserGate.renderer.info.render.calls,materials:materials.size,geometries:geometries.size,objects,
            samples:frames.length,renderMedian:median(frames.map(f=>f.renderMs)),cadenceMedian:median(frames.map(f=>f.cadenceMs))}};})()`));
        await screenshot(page,`${prefix}-${name}-growth-${step}`);
      }
      if(mobile){
        await page.send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});await delay(400);
        await screenshot(page,`${prefix}-${name}-growth-landscape`);
        if(!baseline)assert(await page.evaluate(`(()=>{const r=document.querySelector('#growthReplay .growthPanel').getBoundingClientRect(),v=__browserGate.camera.view;
          return r.left>innerWidth*.5&&r.top<100&&r.bottom<=innerHeight&&innerWidth/2-v.offsetX<r.left;})()`),'landscape keeps replay controls beside the visible town, not over it');
        await page.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await delay(250);
      }
      const restored=await page.evaluate(`__growthClose();${worldExpression}`);
      if(!baseline)assert.deepEqual(restored,growthBefore,'growth restores camera planes, pose and player');
      const url=await page.evaluate('location.href');
      await page.send('Page.navigate',{url});await ready(page);
      assert.equal(await page.evaluate("document.getElementById('intro').classList.contains('hidden')"),false,'returning ordinary visits still offer entry');
      await click(page,'startBtn');
      assert.equal(await page.evaluate("__events().filter(e=>e.ev==='town_enter').length"),1,'a returning document records one explicit entry');
      return {entry,menu,search,card,explorer,blueprint,room:state,growth,baseline,returnVisit:true,rideVerified:process.env.DISCOVERY_RIDE==='1'&&lang==='ko'&&!mobile};
    });
  }
  if(!baseline)for(const mobile of [false,true]){
    const name='town-life-'+(mobile?'mobile':'desktop');
    await run({name,group:'discovery',query:'?dbg=1',instant:'2026-12-25T12:00:00',lang:mobile?'ko':'en',mobile,lowEnd:mobile,reduced:mobile},async({page})=>{
      await ready(page);await click(page,'startBtn');await delay(600);
      await page.evaluate("if(document.getElementById('growthSkip').getClientRects().length)document.getElementById('growthSkip').click()");
      await page.until("!__townGrowth().active");
      const originalSeason=await page.evaluate('__cityTime().season');
      await page.until("__townWeather().active==='snow'");
      assert.equal(await page.evaluate('__townDecor().season'),'winter');
      const holiday=await page.evaluate(`(()=>{
        const group=__browserGate.scene.getObjectByName('ChristmasPlaza');
        const light=group.getObjectByName('ChristmasStarlight');
        return {visible:group.visible,id:group.uuid,draws:group.children.length,sparks:light.material.uniforms.count.value,
          triangles:group.getObjectByName('ChristmasCrafts').geometry.index.count/3};
      })()`);
      assert(holiday.visible&&holiday.draws===2&&holiday.triangles<5000,'Christmas crafts and lights stay in two batches');
      assert.equal(holiday.sparks>0,!mobile,'reduced motion keeps the bulbs and skips the floating sparks');
      const clock="__browserGate.scene.getObjectByName('ChristmasStarlight').material.uniforms.seconds.value";
      if(mobile)assert.equal(await page.evaluate(clock),0);
      else await page.until(clock+'>0');
      assert.equal(await page.evaluate("__townWeather().particles>0"),!mobile,'reduced motion keeps the snow still');
      assert.deepEqual(await page.evaluate(`[...document.querySelectorAll('#decorPicker [aria-pressed=true],#weatherPicker [aria-pressed=true]')].map(b=>b.dataset.weather||b.dataset.decor)`),['snow','winter']);
      await screenshot(page,name+'-winter');
      assert.equal(await page.evaluate('__townSound().state'),'idle','audio waits for explicit opt-in');
      for(const season of ['summer','autumn','winter','spring']){
        await page.evaluate(`document.querySelector('[data-decor="${season}"]').click()`);
        assert.equal(await page.evaluate('__townDecor().season'),season);
        assert.equal(await page.evaluate('__townDecor().christmas'),season==='winter');
        assert.equal(await page.evaluate("__browserGate.scene.getObjectByName('ChristmasPlaza').uuid"),holiday.id,'reuse the same holiday meshes');
      }
      assert.equal(await page.evaluate('__townDecor().variants'),4);
      assert.equal(await page.evaluate('__cityTime().season'),originalSeason,'decor never changes World Tree facts');
      assert.equal(await page.evaluate('__townWeather().selected'),'snow','decoration changes leave the weather alone');
      await page.evaluate("document.querySelector('[data-weather=clear]').click();__sky(0)");
      await page.until("__browserGate.scene.getObjectByName('ValleyMoon')?.visible");
      assert.equal(await page.evaluate("__browserGate.scene.getObjectByName('LanternGardenFireflies').visible"),!mobile);
      await page.evaluate("document.querySelector('[data-weather=rain]').click()");
      await page.until("__townWeather().active==='rain'&&!__browserGate.scene.getObjectByName('ValleyMoon').visible");
      // Face away from the default heading in both directions. The first walking
      // poses after an exit used to rotate the still-visible traveler underground.
      const yaw=mobile?.35:2*Math.PI-.35;
      await page.evaluate(`__tp(2.6,-3.2,${yaw},.37,11)`);
      const checkTraveler=async()=>{
        const draws=await page.evaluate('__browserGate.draws');
        await page.until(`__browserGate.draws>=${draws+4}`);
        const pose=await page.evaluate(`(()=>{
          const {scene,camera}=__browserGate,model=scene.getObjectByName('Satchel').parent;
          const face=model.getObjectByName('Face').getWorldPosition(model.position.clone()),height=face.y;
          face.project(camera);
          return {height,yaw:model.rotation.y,visible:model.visible&&model.parent.visible,inFrame:face.toArray().every(n=>Math.abs(n)<1)};
        })()`);
        assert(pose.visible&&pose.inFrame&&pose.height>1.5,'the traveler is upright and in view after outdoor animation resumes');
        assert.equal(pose.yaw,Math.PI-yaw,'the original facing direction survives an interior visit');
      };
      await checkTraveler();
      const enter=async()=>{
        assert((await page.evaluate(`__atelierEnter(${JSON.stringify(ownerRepo.repo)},{autoChat:false})`)).ok);
        await page.until(inside);
      };
      await enter();
      const resources=await page.evaluate('__repositoryAtelier().resources');
      await click(page,'atelierRest');await page.until("__repositoryAtelier().rest==='read'");
      await delay(1150);
      assert.equal(await page.evaluate("__browserGate.scene.getObjectByName('AtelierStorybook').visible"),true);
      await screenshot(page,name+'-reading');
      if(!mobile)await page.until('__repositoryAtelier().turningPage',9000);
      else assert.equal(await page.evaluate('__repositoryAtelier().turningPage'),false);
      await page.evaluate("document.querySelector('[data-nook=window]').click()");
      await page.until("__repositoryAtelier().rest==='window'&&__townWeather().window");
      await delay(1000);await screenshot(page,name+'-window');
      await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      assert.equal(await page.evaluate("__repositoryAtelier().rest"),'','Escape returns to walking inside');
      await click(page,'atelierRest');await page.until("__repositoryAtelier().rest==='read'");
      await page.evaluate('__peerSim(2.6,-3.2)');
      await delay(1100);
      if(mobile){
        const point=await page.evaluate("(()=>{const r=document.getElementById('atelierExit').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
        await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
        await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }else await click(page,'atelierExit');
      await page.until(outside);await checkTraveler();
      const guestVisible="__peers().find(p=>p.id==='gSIM')?.visible";
      assert.equal(await page.evaluate(guestVisible),false,'a guest joining at the same spot cannot cover the traveler');
      await screenshot(page,name+'-return');
      await enter();
      const after=await page.evaluate('__repositoryAtelier()');
      assert.equal(after.rest,'');assert.deepEqual(after.resources,resources,'the same reading corner survives room reentry');
      assert.equal(after.resources.canvasTextures,3);assert.equal(after.render.exteriorCalls,0);
      assert.equal(await page.evaluate('__townSound().state'),'idle');
      await click(page,'atelierExit');await page.until(outside);await checkTraveler();
      assert(await page.evaluate('__undercroftEnter().ok'));
      await page.until("__undercroft().state==='inside'");
      await click(page,'undercroftExit');await page.until("__undercroft().state==='outside'");
      await checkTraveler();
      await page.evaluate(`__tp(7,-3.2,${yaw},.37,11)`);
      await page.until(guestVisible);
      await page.evaluate("__kickGhost('gSIM')");
      return {resources,originalSeason};
    });
  }
  if(!baseline)for(const mobile of [false,true]){
    const name='long-repository-name-'.repeat(4),description='SourceDescriptionWithoutSpaces'.repeat(18);
    await run({name:`discovery-long-archived-${mobile?'mobile':'desktop'}`,group:'discovery',query:`?repo=fixture-town/${name}&dbg=1`,
      lang:mobile?'ko':'en',mobile,lowEnd:mobile,reduced:mobile,repoOverrides:{name,full_name:`fixture-town/${name}`,description,archived:true,homepage:null}},async s=>{
      const {page}=s;await ready(page);await click(page,'startBtn');await page.until(inside);
      await click(page,'atelierExit');await page.until(outside);await page.evaluate(`__card(${JSON.stringify(name)})`);await delay(250);
      const card=await layout(page);await screenshot(page,`after-discovery-long-archived-${mobile?'mobile':'desktop'}`);
      assert(card.primary.visible&&card.close.visible&&card.title.visible&&!card.overflow,'long identity and primary action fit');
      assert.equal(await page.evaluate("document.getElementById('cardDesc').textContent"),description.slice(0,500),'the complete public projection remains scrollable within the existing 500-character input bound');
      assert.equal(await page.evaluate("document.querySelector('#cardActions .live')===null"),true,'missing homepage does not invent a demo');
      assert.equal(await page.evaluate("document.querySelector('#cardExtraActions .gh').href"),`https://github.com/fixture-town/${name}`);
      return {card,archived:true,foreign:true};
    });
  }
}
