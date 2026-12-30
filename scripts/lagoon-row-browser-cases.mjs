import assert from 'node:assert/strict';

// Key chords or simultaneous contacts on the real targets, never a call
// to the scoring function. One key alone and a split vote must both fail.
export async function stroke(page,mobile,dirs){
  if(mobile){
    const touchPoints=await page.evaluate(`${JSON.stringify(dirs)}.map((d,i)=>{
      const b=document.querySelector('[data-row-player="'+(i+1)+'"][data-row-dir="'+d+'"]');
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
      return b.contains(document.elementFromPoint(x,y))&&{x,y,id:i+1};
    })`);
    assert(touchPoints.every(Boolean),'the pads must be independently tappable');
    await page.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
    await page.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    return;
  }
  const keys=dirs.map((dir,i)=>i===0?
    (dir<0?['a','KeyA',65]:['d','KeyD',68]):
    (dir<0?['ArrowLeft','ArrowLeft',37]:['ArrowRight','ArrowRight',39]));
  for(const type of ['rawKeyDown','keyUp'])for(const [key,code,windowsVirtualKeyCode] of keys){
    await page.send('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode});
  }
}

export async function beatTarget(page,beat){
  return page.until(`(()=>{const r=__lagoon().game;
    return r.beat===${beat}&&r.open&&r.offset>-.16&&r.target;})()`);
}

export async function playRow({page,tap,act,mobile,lang}){
  assert.equal(await page.evaluate("document.querySelector('.rowChoose h2').textContent"),
    lang==='ko'?'리듬 노 젓기':'Row to the beat');
  // Let the whole clock run once, then win with Nari using one finger.
  // Both attempts go through the same retry UI as the subsequent duet.
  if(mobile&&lang==='en'){
    await tap('[data-row-mode="2"]');
    const loss=await page.until("__lagoon()?.phase==='results'&&__lagoon()",35000);
    assert.equal(loss.game.remaining,0);
    assert(!loss.game.won&&!loss.stamps.includes('row'));
    await act('retry');await page.until("__lagoon().phase==='playing'");
    await tap('[data-row-mode="1"]');
    const solo=await page.evaluate('__lagoon().game');
    assert.equal(solo.players,1);
    for(let i=0;i<solo.goal;i++)await stroke(page,true,[await beatTarget(page,i)]);
    const win=await page.until("__lagoon()?.phase==='results'&&__lagoon()");
    assert(win.game.won&&win.stamps.includes('row'));
    await act('retry');await page.until("__lagoon().phase==='playing'");
  }
  await tap('[data-row-mode="2"]');
  assert(await page.evaluate("document.querySelector('#lagoonDialog:modal').contains(document.activeElement)"));
  const status=()=>page.evaluate('__lagoon().game');
  const {players,goal}=await status();
  assert.equal(players,2);assert.equal(goal,7);
  for(let beat=0;beat<goal+2;beat++){
    const target=await beatTarget(page,beat);
    await stroke(page,mobile,beat===0?[target]:[target,beat===1?-target:target]);
    if(!beat)await page.until("__lagoon().game.last==='apart'");
    const {progress,last}=await status();
    assert.equal(progress,Math.max(0,beat-1));
    if(beat===1)assert.equal(last,'crossed');
  }
  await page.until("__lagoon()?.phase==='results'");
  const r=await status();
  assert.equal(r.won,true);
  assert.equal(r.best,goal);
  assert.equal(await page.evaluate("document.querySelector('.lagoonRow').getClientRects().length"),0);
  return {players,progress:r.progress,best:r.best,score:r.score};
}
