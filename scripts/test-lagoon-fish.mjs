import assert from 'node:assert/strict';
import {fishBook,moonFishing} from '../assets/lagoon-fish-rules.js';
import {drawFish,scales} from '../assets/lagoon-fish-art.js';

assert.deepEqual(fishBook.map(f=>f.id),['petal','pearl','comet','aurora','lantern','moon']);
for(const {id,ko,en} of fishBook)assert(scales[id]&&ko&&en&&ko!==en);
drawFish(null,'__proto__'); // unknown ids never enter the paint path

function advance(game,seconds,hz=60){
  for(let i=0;i<Math.round(hz*seconds);i++)game.tick(1/hz);
}
function until(game,phase){
  for(let i=0;i<300&&game.phase!==phase;i++)game.tick(1/60);
  assert.equal(game.phase,phase);
}
function bite(spot,seed=0,bag=[],reduced=false){
  const g=moonFishing(seed,bag,reduced);
  assert.equal(g.phase,'aim');
  assert.equal(g.progress,0);
  assert(g.select(spot));
  assert(g.press());
  assert.equal(g.phase,'cast');
  assert(!g.press()&&!g.select((spot+1)%3));
  until(g,'wait');
  assert(!g.press()&&!g.holding,'a premature tap cannot pre-hook a fish');
  until(g,'bite');
  assert.equal(g.biteLeft,1);
  return g;
}

// The location constrains the species. Return once, even with the same
// seed, and the empty half of the album page should always fill.
const album=[];
for(const spot of [0,1,2]){
  for(let n=0;n<2;n++){
    const seed=1737;
    const g=bite(spot,seed,album),same=bite(spot,seed,album,true);
    assert.equal(g.fish.id,same.fish.id);assert.equal(g.cm,same.cm);
    assert(fishBook.slice(spot*2,spot*2+2).includes(g.fish));
    assert(!album.includes(g.fish.id));
    assert(g.press()&&!g.press());
    advance(g,1.5);g.lift();
    assert(g.progress>.47&&g.progress<.61&&g.tension>.64);
    const distance=g.progress;
    advance(g,1);assert.equal(g.progress,distance);assert.equal(g.tension,0);
    assert(g.press());until(g,'caught');
    assert.equal(g.holding,false);
    assert.equal(g.score,3);assert.equal(g.progress,1);
    assert(g.won&&g.cm>0);
    album.push(g.fish.id);
    assert(g.press()&&!g.press());
    until(g,'done');advance(g,2);
    assert(g.won&&g.score===3&&!g.press());
  }
}
assert.equal(new Set(album).size,6);
assert.notEqual(bite(0,0,album).fish.id,bite(0,1000,album).fish.id);

const idle=moonFishing(7);
for(const invalid of [null,NaN,1.5,3,-1,'0'])assert(!idle.select(invalid));
for(const dt of [-1,NaN,Infinity,null])idle.tick(dt);
assert.equal(idle.age,0);idle.tick(5000);assert.equal(idle.age,.1);

const late=bite(0),calm=bite(0,0,[],true);
advance(late,3);advance(calm,3);
assert.equal(late.phase,'lost');assert.equal(late.lost,'bite');
assert.equal(calm.phase,'bite','reduced motion grants a longer hook window');
assert(!late.press());until(late,'done');assert(!late.won&&late.score===0);
calm.press();until(calm,'lost');assert.equal(calm.lost,'line');
assert(!calm.won&&!calm.holding&&calm.score===0);

const taps=bite(2);
for(let i=0;i<13&&!taps.won;i++){
  taps.press();taps.lift();advance(taps,.55);
}
assert.equal(taps.phase,'caught','short taps can wind without a sustained hold');

const paused=bite(1);
paused.press();paused.stop();
assert(!paused.holding&&!paused.winding);
advance(paused,2);assert.equal(paused.progress,0);
for(let i=0;i<100;i++){paused.press();paused.lift();}
advance(paused,.35);
assert(paused.progress<.11,'repeated presses never stack turns between frames');

for(const hz of [10,30,60,120]){
  const difficult=bite(1);
  advance(difficult,2,hz);difficult.press();
  advance(difficult,2.1,hz);difficult.lift();
  advance(difficult,1,hz);difficult.press();advance(difficult,1,hz);
  assert.equal(difficult.phase,'caught');
  assert.equal(difficult.score,1,'a late hook and high line tension cost only bonus stars');
}
console.log('Moonfloat Fishing: six species, cast, bite, gentle winding, misses, release and input timing passed.');
for(let level=1;level<=5;level++)for(const challenge of [false,true])for(const reduced of [true,false]){
  for(const hz of [10,30,60,120]){
    const g=moonFishing(hz,[],reduced,challenge,level);
    g.press();until(g,'bite');g.press();
    let sawDive=false;
    for(let i=0;i<hz*36&&g.phase==='reel';i++){
      if(g.tension>.61||g.warning||g.surge)g.lift();
      else if(g.tension<.21&&!g.holding)g.press();
      if(g.surge)sawDive=true;
      g.tick(1/hz);
    }
    assert.equal(g.phase,'caught');
    assert.equal(sawDive,level>1);
    const loose=moonFishing(hz,[],reduced,challenge,level);
    loose.press();until(loose,'bite');loose.press();loose.lift();
    for(let i=0;i<hz*20&&loose.phase==='reel';i++)loose.tick(1/hz);
    assert.equal(loose.lost,'slack');
  }
}
