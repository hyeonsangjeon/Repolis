import assert from 'node:assert/strict';

function installProbe(){
  const prompt=document.getElementById('prompt'),button=document.getElementById('actBtn');
  const records=[];
  const collect=items=>{ for(const item of items){
    const el=item.target.nodeType===Node.ELEMENT_NODE?item.target:item.target.parentElement;
    records.push({node:button.contains(el)?'button':'prompt',field:item.attributeName||'content'});
  } };
  const observer=new MutationObserver(collect);
  for(const element of [prompt,button]) observer.observe(element,{attributes:true,childList:true,subtree:true,characterData:true});
  window.__hudBrowserProbe={
    state:()=>({html:prompt.innerHTML,text:prompt.textContent,shown:prompt.classList.contains('show'),
      available:button.classList.contains('avail'),icon:button.textContent,label:button.getAttribute('aria-label')}),
    reset:()=>{ observer.takeRecords(); records.length=0; return __perfDiagnostics().historyWrites; },
    read:()=>{ collect(observer.takeRecords()); return records.slice(); },
  };
}

const hud='__hudBrowserProbe.state()';
const snapshots='__hudBrowserProbe.read()';
const match=(expression,value)=>`${expression}===${JSON.stringify(value)}`;

async function steadyOutdoor(page,count,name){
  const before=await page.evaluate('__hudBrowserProbe.reset()');
  await page.until(`__perfDiagnostics().historyWrites >= ${before+count}`,120000);
  const records=await page.evaluate(snapshots);
  assert.equal(records.length,0,`${name}: expected no DOM mutations in ${count} outdoor frames; got ${JSON.stringify(records.slice(0,5))}`);
  const frames=await page.evaluate(`__perfHistory(${count}).map(({hudMs,hudWrites,renderMs})=>({hudMs,hudWrites,renderMs}))`);
  assert.equal(frames.length,count);
  assert(frames.every(frame=>frame.hudWrites===0&&Number.isFinite(frame.hudMs)&&Number.isFinite(frame.renderMs)),
    'outdoor diagnostics distinguish zero actual writes, HUD CPU time and renderer CPU time');
  const ms=frames.map(frame=>frame.hudMs).sort((a,b)=>a-b);
  return {frames:count,mutations:records.length,hudMs:{median:ms[Math.floor(count*.5)],p95:ms[Math.floor(count*.95)]}};
}

async function useAction(page,mobile){
  if(mobile){
    const point=await page.evaluate(`(()=>{ const button=document.getElementById('actBtn'),r=button.getBoundingClientRect();
      const x=r.x+r.width/2,y=r.y+r.height/2;
      return r.width&&button.contains(document.elementFromPoint(x,y))?{x,y}:null; })()`);
    assert(point,'mobile action button is a visible hit target');
    await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
    await page.evaluate('document.activeElement.blur()');
    for(const type of ['rawKeyDown','keyUp']){
      await page.send('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    }
  }
}

async function assertRoomMetrics(page,room){
  assert.deepEqual(await page.evaluate('[__perf().frame.hudMs,__perf().frame.hudWrites]'),[null,null],
    `${room} must not show stale outdoor measurements`);
}

export async function runOutdoorHudBrowserCases({run,ready,click,screenshot,inside,outside}){
  for(const [lang,mobile] of [['en',false],['ko',true]]){
    const name=`outdoor-hud-${lang}-${mobile?'mobile':'desktop'}`;
    await run({name,group:'outdoor-hud',query:'?dbg=1',lang,mobile,lowEnd:true,reduced:true},async ({page,requestInfo})=>{
      await ready(page);
      await click(page,'startBtn');
      await page.until("document.getElementById('intro').classList.contains('hidden')");
      await page.evaluate(`(${installProbe.toString()})(); __tp(500,500);`);
      await page.until(`__perf().frame&&!${hud}.shown&&!${hud}.available`);
      const idle=await steadyOutdoor(page,300,'idle outside');
      if(await page.evaluate("!document.getElementById('intentCard').classList.contains('hidden')")) await click(page,'intentCardClose');

      assert(await page.evaluate("__walkInto('Repolis')"));
      await page.until(`${hud}.shown&&${hud}.available&&${hud}.html.startsWith('<b>Repolis</b>')`);
      const repoHud=await page.evaluate(hud);
      assert.equal(repoHud.icon,'🚪');
      assert.equal(repoHud.label,lang==='ko'?'레포 열기':'Open repo');
      assert.match(repoHud.html,/<span class="key">Enter<\/span>/);
      const nearRepo=await steadyOutdoor(page,30,'visible repo prompt');

      const beforeLanguage=await page.evaluate('__hudBrowserProbe.reset()');
      await click(page,'langBtn');
      await page.until(match(`${hud}.label`,lang==='ko'?'Open repo':'레포 열기'));
      const languageWrites=await page.evaluate(snapshots);
      assert.deepEqual(languageWrites,[{node:'prompt',field:'content'},{node:'button',field:'aria-label'}],
        'a language switch changes copy and aria only');
      const counted=await page.evaluate(`__perfHistory(__perfDiagnostics().historyWrites-${beforeLanguage})
        .reduce((sum,frame)=>sum+(frame.hudWrites||0),0)`);
      assert.equal(counted,languageWrites.length,'debug write count matches the observed fields');
      await click(page,'langBtn');
      await page.until(match(`${hud}.html`,repoHud.html));
      await screenshot(page,name+'-repo');

      await useAction(page,mobile);
      await page.until("document.getElementById('modal').classList.contains('show')");
      await page.until(`!${hud}.shown&&!${hud}.available`);
      assert.equal(await page.evaluate("document.getElementById('modal')._repoKey"),'Repolis');
      await click(page,'atelierBtn');
      await page.until(inside);
      await page.evaluate("__atelierSelect('ask')");
      await page.until(`${hud}.shown&&${hud}.available&&${hud}.icon==='?'`);
      await assertRoomMetrics(page,'Atelier');
      await click(page,'atelierExit');
      await page.until(outside);
      await page.until("document.getElementById('modal').classList.contains('show')");
      assert.equal(await page.evaluate("document.getElementById('modal')._repoKey"),'Repolis');
      await page.until(`!${hud}.shown&&!${hud}.available`);
      await click(page,'closeBtn');
      await page.until(`${hud}.shown&&${hud}.available`);
      assert.deepEqual(await page.evaluate(hud),repoHud,'leaving Atelier restores the outdoor prompt, not a room prompt');

      assert((await page.evaluate('__undercroftFixture()')).ok);
      await page.evaluate('(()=>{ const {x,z,r}=__memorialTree().collider; __tp(x,z-r-2); })()');
      await page.until(`${hud}.shown&&${hud}.available&&${hud}.icon==='⌄'`);
      const treeHud=await page.evaluate(hud);
      assert.equal(treeHud.label,lang==='ko'?'뿌리 아래 서고 걷기':'Walk the archive beneath the roots');
      await useAction(page,mobile);
      await page.until("__undercroft().state==='inside'");
      await page.evaluate('__undercroftSelect(0)');
      await page.until(`${hud}.shown&&${hud}.available&&${hud}.icon==='↗'&&${hud}.label!==${JSON.stringify(treeHud.label)}`);
      await assertRoomMetrics(page,'Undercroft');
      await click(page,'undercroftExit');
      await page.until("__undercroft().state==='outside'");
      await page.until(match(`${hud}.html`,treeHud.html));
      assert.deepEqual(await page.evaluate(hud),treeHud,'leaving Undercroft restores outdoor markup, icon and aria');

      await page.evaluate('__tp(...__canalFerry().dock)');
      await page.until(`${hud}.shown&&${hud}.available&&${hud}.icon==='🛶'`);
      await useAction(page,mobile);
      await page.until(`__canalFerry().rider.aboard&&${hud}.shown&&!${hud}.available`);
      assert.match((await page.evaluate(hud)).text,lang==='ko'?/물길을 따라/:/Cruising the waterway/);
      const ferry=await steadyOutdoor(page,15,'ferry ride message');
      await page.evaluate('__finishFerry()');
      await page.until(`!__canalFerry().rider.aboard&&${hud}.shown&&${hud}.available&&${hud}.icon==='🛶'`);
      await page.evaluate('__tp(500,500)');
      await page.until(`!${hud}.shown&&!${hud}.available&&${hud}.icon==='🚪'`);
      assert(!requestInfo.some(({method})=>method==='POST'),'HUD tests make no POST requests');
      return {idle,nearRepo,languageWrites,counted,restoredAtelier:true,restoredUndercroft:true,ferry};
    });
  }
}
