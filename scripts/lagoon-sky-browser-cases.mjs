import assert from 'node:assert/strict';

async function keypress(page,key){
  const digit=/^[1-4]$/.test(key);
  for(const type of ['rawKeyDown','keyUp'])await page.send('Input.dispatchKeyEvent',{
    type,key,code:digit?'Digit'+key:key,windowsVirtualKeyCode:digit?key.charCodeAt(0):key==='ArrowLeft'?37:39
  });
}

// Entered through the normal hub. Use the real four controls and let the
// surrounding suite own the results panel, retry and return to the village.
export async function playSky({page,tap,id,mobile,lang}){
  const hit=name=>tap('.lagoonSky button[data-sky="'+name+'"]');
  const choose=n=>mobile?hit(n):keypress(page,String(n));
  const state=()=>page.evaluate('__lagoon().game');
  const subjects=new Set();
  for(let round=1;round<=3;round++){
    const q=await page.until("__lagoon().game?.phase==='question'&&__lagoon().game");
    assert.equal(q.id,id);assert.equal(q.round,round);
    assert.equal(q.total,3);assert.equal(q.score,round-1);
    assert.equal(q.prediction,id==='moon'&&round===3);
    if(q.prediction)assert.equal((q.view+1)%8,q.subject);
    assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);
    assert.equal(/[가-힣]/.test(q.prompt),lang==='ko');
    assert.deepEqual(await page.evaluate(`Array.from(document.querySelectorAll('.lagoonSky .skyOption:enabled'),b=>{
      const r=b.getBoundingClientRect();
      return r.height>=44&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&b.lastElementChild.textContent;
    })`),q.choices);
    subjects.add(q.subject);
    if(mobile&&round===1){
      const miss=q.answer%4+1;
      await choose(miss);
      const hint=await state();
      assert.equal(hint.phase,'question');assert.deepEqual(hint.misses,[miss]);
      assert.equal(await page.evaluate("document.querySelector('.lagoonSky .skyNote').textContent"),q.hint);
      assert.equal(await page.evaluate("document.querySelector('.lagoonSky .skyOption:disabled').dataset.sky"),String(miss));
    }
    await choose(q.answer);
    const result=await state();
    assert.equal(result.phase,'reveal');assert.equal(result.score,round);
    assert.equal(result.name,q.choices[q.answer-1]);
    if(id==='moon'){
      assert.equal(result.view,q.subject);
      if(result.view===2||result.view===6){
        // Check the actual illuminated side of the drawing, not just its name.
        await page.until(`(()=>{
          const canvas=document.querySelector('.lagoonSky canvas'),ctx=canvas.getContext('2d'),s=canvas.width/800;
          const [left,right]=[338,462].map(x=>ctx.getImageData(x*s,217*s,1,1).data[0]);
          return ${result.view===2?'right-left':'left-right'}>75;
        })()`);
      }
      if(round===1){
        if(mobile)await hit('next');else await keypress(page,'ArrowRight');
        assert.equal((await state()).view,(q.view+1)%8);
        if(mobile)await hit('prev');else await keypress(page,'ArrowLeft');
        assert.deepEqual(await state(),result);
      }
    }
    await hit('continue');
  }
  assert.equal(subjects.size,3);
  if(id==='moon')assert(subjects.has(2)&&subjects.has(6));
  const done=await page.until("__lagoon().phase==='results'&&__lagoon()");
  assert.equal(done.game.phase,'done');assert.equal(done.game.score,3);
  assert(done.stamps.includes(id));
}
