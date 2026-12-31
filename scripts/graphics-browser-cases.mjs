import assert from 'node:assert/strict';

const modes=['auto','eco','balanced','high','ultra'];

// Runs in the isolated CDP target. Three's info.memory does not count framebuffers
// or renderbuffers, and its counters start over when a WebGL context is restored.
function trackBuffers(){
  const gl=__browserGate.renderer.getContext(),counts={},restore=[];
  for(const type of ['Framebuffer','Renderbuffer']){
    const counter=counts[type]={created:0,deleted:0};
    for(const action of ['create','delete']){
      const key=action+type,original=gl[key];
      gl[key]=function(...args){
        const result=original.apply(this,args);
        if(action==='create'?result:args[0])counter[action==='create'?'created':'deleted']++;
        return result;
      };
      restore.push(()=>delete gl[key]);
    }
  }
  __browserGate.buffers=counts;
  // Residents can bring a previously hidden Pastime prop or sprite into
  // view. Only allow its first upload if it already existed before switching.
  __browserGate.dormant=new WeakSet();
  __browserGate.warmed={textures:0,geometries:0};
  __browserGate.scene.traverse(o=>{
    for(const r of [o.geometry,o.material?.map]){
      if(r&&!r._listeners?.dispose?.length)__browserGate.dormant.add(r);
    }
  });
  __browserGate.stopTracking=()=>{for(const undo of restore)undo();};
}

function graphicsSample(){
  const {renderer,scene,buffers}=__browserGate,gl=renderer.getContext();
  const resources=new Set(),shadows=[];
  scene.traverse(o=>{
    if(o.isDirectionalLight&&o.shadow?.map)shadows.push(o.shadow.map.width);
    if(o.isInstancedMesh)resources.add(o);
    if(o.geometry)resources.add(o.geometry);
    if(o.material?.map)resources.add(o.material.map);
  });
  const listeners=[...resources].map(r=>r._listeners?.dispose?.length||0);
  const {dormant,warmed}=__browserGate;
  if(dormant)for(const r of resources){
    if(r._listeners?.dispose?.length&&dormant.delete(r))warmed[r.isTexture?'textures':'geometries']++;
  }
  const {geometries,textures,programs,tier}=__perf();
  const {base,final}=__worldTreeRenderTargets();
  return {quality:__graphics(),selected:document.getElementById('graphicsMode').value,
    viewport:[innerWidth,innerHeight,devicePixelRatio],drawing:[gl.drawingBufferWidth,gl.drawingBufferHeight],
    readout:document.getElementById('graphicsReadout').textContent,base:base.size,final:final.size,shadows,geometries,textures,programs,tier,buffers,
    warmed,active:listeners.filter(Boolean).length,duplicates:listeners.filter(n=>n>1).length};
}

// Drive both routes synchronously, before the next animation tick. Each mode
// selection invalidates the cached glow so both renders actually extract it.
function compareTreeBloom(){
  const {renderer,scene,camera}=__browserGate,render=renderer.render,gl=renderer.getContext();
  const root=scene.getObjectByName('WorldTree_BloomRoot'),tree=root.getObjectByName('RepolisWorldTreeSolarArchive');
  const position=camera.position.clone(),rotation=camera.quaternion.clone();
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,reference=new Uint8Array(w*h*4),actual=new Uint8Array(w*h*4);
  let wholeTown=false,extractions=0;
  const comparisons=[];
  try{
    camera.position.set(tree.position.x,16,tree.position.z-46);
    camera.lookAt(tree.position.x,14,tree.position.z); camera.updateMatrixWorld();
    renderer.render=function(object,view){
      if(view===camera&&view.layers.mask===(1<<2)){
        if(object!==root||root.parent!==scene||tree.parent!==root||
          root.getObjectByName('WorldTree_BloomOccluderProxies')?.parent!==root)throw new Error('Unexpected bloom subtree');
        extractions++;
        if(wholeTown)object=scene;
      }
      return render.call(this,object,view);
    };
    for(const mode of ['emissive-only','bloom-only','final-composite']){
      wholeTown=true; __worldTreeRenderMode(mode); __canvasPixels();
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,reference);
      wholeTown=false; __worldTreeRenderMode(mode); const {nonblankPct}=__canvasPixels();
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,actual);
      let mismatches=0;
      for(let i=0;i<reference.length;i++)if(reference[i]!==actual[i])mismatches++;
      comparisons.push({mode,nonblankPct,mismatches});
    }
    return {extractions,comparisons};
  }finally{
    renderer.render=render;
    camera.position.copy(position); camera.quaternion.copy(rotation); camera.updateMatrixWorld();
    __worldTreeRenderMode('final-composite');
  }
}

async function settle(page){
  const frame=await page.evaluate('__browserGate.draws');
  await page.until('__browserGate.draws>='+(frame+4));
}

async function sample(page,mode){
  await settle(page);
  const v=await page.evaluate('('+graphicsSample+')()');
  assert.equal(v.quality.mode,mode);
  assert.equal(v.selected,mode);
  assert.deepEqual(v.drawing,[v.quality.width,v.quality.height],'readout reflects the WebGL drawing buffer');
  assert.equal(v.readout,v.drawing.join(' × ')+' px');
  assert.deepEqual(v.base,v.drawing);
  assert.deepEqual(v.final,v.drawing);
  assert.ok(v.active>0,'live geometry and texture listeners are observed');
  return v;
}

export async function runGraphicsBrowserCases({run,ready,activate,screenshot}){
  for(const mobile of [false,true]){
    const lang=mobile?'ko':'en',name='graphics-'+(mobile?'mobile':'desktop');
    await run({name,group:'graphics',lang,mobile,lowEnd:mobile,reduced:mobile,query:'?dbg=1&citySeason=winter'},async({page})=>{
      const tap=selector=>activate(page,selector,mobile);
      const resize=async(width,height,deviceScaleFactor)=>{
        await page.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor,mobile});
        await page.until(`innerWidth===${width}&&innerHeight===${height}&&devicePixelRatio===${deviceScaleFactor}`);
      };
      await ready(page);await tap('#startBtn');
      await page.until("__homecoming().cardOpen||document.getElementById('growthSkip').getClientRects().length");
      if(await page.evaluate("document.getElementById('growthSkip').getClientRects().length"))await tap('#growthSkip');
      await page.until('__homecoming().cardOpen');await tap('#intentCardSkip');
      await page.until('!__homecoming().cardOpen');
      assert.deepEqual(await page.evaluate('Array.from(document.getElementById("graphicsMode").options,o=>o.value)'),modes);
      await page.evaluate('__perfActivity(true);__night(true)');
      if(mobile){
        await resize(390,844,3);
        await page.until('__graphics().width===487');
      }
      else await resize(3840,2160,1);
      const auto=await sample(page,'auto');
      await screenshot(page,name+'-auto');
      if(!mobile){
        for(const [tier,effective] of [['lean','eco'],['balanced','balanced'],['full','high']]){
          await page.evaluate(`__visualGovernor('${tier}')`);
          assert.equal((await sample(page,'auto')).quality.effective,effective);
        }
        await page.evaluate("__visualGovernor('auto')");
      }
      await tap('#townTools > summary');
      await page.until("document.getElementById('townTools').open");
      await page.evaluate(`(()=>{const menu=document.getElementById('graphicsMode');
        menu.value='ultra';menu.dispatchEvent(new Event('change',{bubbles:true}));})()`);
      const ultra=await sample(page,'ultra');
      assert.equal(ultra.quality.saved,true);
      assert.ok(ultra.shadows.includes(ultra.quality.shadow),'the active shadow target was resized');
      await page.evaluate("document.getElementById('graphicsMode').scrollIntoView({block:'center'})");
      await page.until(`(()=>{const r=document.getElementById('graphicsMode').getBoundingClientRect();
        return r.width>=44&&r.height>=44&&r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight})()`);
      await screenshot(page,name+'-menu');
      await tap('#townTools > summary');
      await page.until("!document.getElementById('townTools').open");
      await screenshot(page,name+'-ultra');
      const bloom=await page.evaluate('('+compareTreeBloom+')()');
      assert.equal(bloom.extractions,6,'both paths refresh each of the three displayed modes');
      for(const result of bloom.comparisons){
        assert.ok(result.nonblankPct>0,result.mode+' includes visible pixels');
        assert.equal(result.mismatches,0,result.mode+' matches the full scene byte for byte');
      }
      if(mobile){
        assert.ok(ultra.tier.lowEnd&&ultra.tier.reduced);
        assert.ok(ultra.quality.limited&&ultra.drawing[0]<390*3,'Ultra respects phone limits');
      }else{
        assert.ok(auto.drawing[0]<3840,'Ultra is opt-in');
        for(const layer of ['drawing','base','final'])assert.deepEqual(ultra[layer],[3840,2160],layer+' renders native 4K');
        await page.evaluate("__visualGovernor('lean')");
        assert.deepEqual((await sample(page,'ultra')).drawing,ultra.drawing,'manual pixel budget survives ambient changes');
        await page.evaluate("__visualGovernor('full');__visualGovernor('auto')");
        await resize(2560,1440,1.5);
        assert.deepEqual((await sample(page,'ultra')).drawing,ultra.drawing,'desktop scaling retains native detail');
        await resize(1440,900,2);
        await page.until('__graphics().width===2880');
        await resize(1440,900,1);
        await page.until('__graphics().width===1440');
        assert.deepEqual((await sample(page,'ultra')).final,[1440,900],'only the monitor scale changed');
        await resize(1440,900,2);
        await page.until('__graphics().width===2880');
      }
      const start=await page.evaluate('__pos()');
      assert.ok(await page.evaluate("__atelierEnter('Repolis',{autoChat:false})?.ok"));
      await page.until("__browserGate.scene.children.some(o=>o.name==='RepositoryAtelier_Room')");
      await page.evaluate("__graphics('eco')");
      await sample(page,'eco');
      assert.ok(await page.evaluate('__atelierExit()?.ok'));
      await page.until("!__browserGate.scene.children.some(o=>o.name==='RepositoryAtelier_Room')");
      assert.deepEqual(await page.evaluate('__pos()'),start,'return to the same spot after an indoor quality change');

      const sweep=async()=>{
        for(const mode of modes){
          await page.evaluate(`__graphics('${mode}')`);
          await settle(page);
          assert.equal(await page.evaluate('__graphics().mode'),mode);
        }
      };
      const checkpoint=async()=>{
        await page.send('HeapProfiler.collectGarbage');
        const heap=await page.send('Runtime.getHeapUsage');
        return {...await sample(page,'ultra'),usedHeap:heap.usedSize,backingStorage:heap.backingStorageSize};
      };
      // Hold the simulation clock while measuring mode switches. Otherwise a
      // resident can start an activity and compile new shaders mid-comparison.
      // Rendering and the quality changes still run on real animation frames.
      assert.ok(await page.evaluate('__freezeWorldForExposure(true).frozen'));
      await sweep();await sweep();
      await page.evaluate('('+trackBuffers+')()');
      const first=await checkpoint(),retained=[first];
      assert.ok(first.active>100,'the town was drawn before tracking resources');
      for(let i=0;i<10;i++){
        await sweep();
        if(i%2===1)retained.push(await checkpoint());
      }
      const last=retained.at(-1);
      // Desktop depth textures can leave renderbuffer allocation at zero.
      assert.ok(last.buffers.Framebuffer.created>0,'resizing was exercised');
      for(const [type,c] of Object.entries(last.buffers)){
        assert.equal(c.created,c.deleted,type+' releases match allocations');
      }
      for(const key of ['geometries','textures','programs','duplicates']){
        const warmed=(last.warmed[key]||0)-(first.warmed[key]||0);
        assert.ok(last[key]<=first[key]+warmed,key+' after repeated changes: '+retained.map(v=>v[key]).join(', ')+' newly visible: '+warmed);
      }
      await page.evaluate("for(let i=0;i<20;i++)__graphics('ultra');true");
      assert.deepEqual((await sample(page,'ultra')).buffers,last.buffers,'re-selecting Ultra does not reallocate targets');
      await page.evaluate('__browserGate.stopTracking();__freezeWorldForExposure(false)');

      const restored=[];
      for(let i=0;i<2;i++){
        await page.evaluate("__browserGate.loss=__browserGate.renderer.getContext().getExtension('WEBGL_lose_context');__browserGate.loss.loseContext()");
        await page.until("document.getElementById('cityError').dataset.reason==='context_lost'&&REPOLIS_ARRIVAL.blocked");
        assert.deepEqual(await page.evaluate('__browserGate.renderer.info.memory'),{geometries:0,textures:0});
        assert.ok(await page.evaluate('__graphics().recovering'));
        await new Promise(resolve=>setTimeout(resolve,200));
        await page.evaluate('__browserGate.loss.restoreContext()');
        await page.until("!!document.getElementById('arrivalResume')");
        await tap('#arrivalResume');await page.until('!REPOLIS_ARRIVAL.blocked&&!__graphics().recovering');
        const now=await sample(page,'ultra');
        assert.equal(now.quality.effective,'eco','recovery starts at a lower resolution');
        assert.ok(now.quality.limited);
        assert.ok(await page.evaluate("!document.getElementById('graphicsRetry').hidden"));
        await page.evaluate("document.getElementById('graphicsRetry').click()");
        const retry=await sample(page,'ultra');
        assert.ok(await page.evaluate("document.getElementById('graphicsRetry').hidden"));
        assert.deepEqual(retry.drawing,last.drawing,'explicit retry restores resolution');
        assert.equal(retry.duplicates,last.duplicates,'restored contexts do not accumulate dispose callbacks');
        restored.push(now);
      }
      const reload=new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('Reload timed out')),55000);
        page.on('Page.loadEventFired',()=>{clearTimeout(timer);resolve();});
      });
      await Promise.all([page.send('Page.reload'),reload]);
      await ready(page);
      assert.equal(await page.evaluate("document.getElementById('graphicsMode').value"),'ultra');
      assert.equal(await page.evaluate('__graphics().mode'),'ultra','selection survives a fresh document');
      return {auto,ultra,bloom,retained,restored};
    });
  }
}
