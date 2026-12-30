import assert from 'node:assert/strict';
import {fishBook} from '../assets/lagoon-fish-rules.js';

// Use a real key hold on desktop and a continuous finger on mobile. Wait
// for the visible meter, not a wall-clock delay on a slow renderer.
export async function wind(page,mobile,until){
  const point=await page.until("(()=>{const b=document.querySelector('.lagoonFish .fishAct'),"+
    "r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;"+
    "return b.contains(document.elementFromPoint(x,y))&&{x,y};})()");
  const press=held=>mobile?
    page.send('Input.dispatchTouchEvent',{type:held?'touchStart':'touchEnd',touchPoints:held?[point]:[]}):
    page.send('Input.dispatchKeyEvent',{type:held?'rawKeyDown':'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
  await press(true);
  try{
    await page.until("__lagoon().game.holding");
    await page.until(until);
  }finally{await press(false);}
}

export async function playFish({page,tap,mobile,lang}){
  const spot=mobile?2:0;
  await page.until("__lagoon().game?.phase==='aim'");
  await tap('.lagoonFish [data-spot="'+spot+'"]');
  assert.equal(await page.evaluate('__lagoon().game.spot'),spot);
  await tap('.lagoonFish [data-fish=cast]');
  await page.until("__lagoon().game.phase==='bite'&&document.querySelector('.fishCue:not([hidden])')");
  await wind(page,mobile,'__lagoon().game.tension>=.64');
  await page.until('!__lagoon().game.holding&&__lagoon().game.tension<.04');
  await wind(page,mobile,"__lagoon().game.phase==='caught'");
  const state=await page.evaluate('__lagoon()');
  const fish=fishBook.slice(spot*2,spot*2+2).find(f=>f.id===state.game.caught);
  assert(fish&&state.caught.includes(fish.id),'the catch belongs to this spot and entered the album');
  assert((await page.evaluate("document.querySelector('.fishHint').textContent")).includes(fish[lang]));
  await tap('.lagoonFish [data-fish=release]');
  await page.until("__lagoon().phase==='results'");
  assert(await page.evaluate("document.querySelector('.lagoonFish').hidden&&__lagoon().stamps.includes('fish')"));
}
