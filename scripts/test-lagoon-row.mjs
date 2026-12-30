import assert from 'node:assert/strict';
import {ROW_GOAL,ROW_BEATS,rowCourse,rowRace} from '../assets/lagoon-row-race.js';

for(let seed=0;seed<100;seed++){
  const route=rowCourse(seed);
  assert.deepEqual(route,rowCourse(seed));
  assert.equal(route.length,ROW_GOAL+1);
  for(let i=1;i<route.length;i++){
    assert.ok(Math.abs(route[i])<=2);
    assert.equal(Math.abs(route[i]-route[i-1]),1);
  }
}
assert.notDeepEqual(rowCourse(1),rowCourse(2));

const next=(r,offset=0)=>r.tick((r.result?r.period:0)-r.offset+offset);
for(const reduced of [false,true]){
  const r=rowRace(91,reduced);
  assert.equal(r.start(3),false);
  assert.equal(r.press(1,-1),false);
  r.tick(30);
  assert.equal(r.phase,'choose');
  assert.equal(r.start(2),true);
  assert.equal(r.limit,reduced?28:20);
  assert.equal(r.start(1),false);
  assert.equal(r.press(1,r.target),false);
  next(r);
  assert.equal(r.press(0,r.target),false);
  assert.equal(r.press(3,r.target),false);
  assert.equal(r.press(1,0),false);
  assert.equal(r.press(1,r.target),true);
  assert.equal(r.press(1,-r.target),false);
  assert.equal(r.progress,0);
  r.tick(r.sync+.01);
  assert.equal(r.press(2,r.target),false);
  assert.equal(r.last,'apart');
  next(r);
  r.press(2,r.target);r.press(1,-r.target);
  assert.equal(r.last,'crossed');
  assert.equal(r.press(1,r.target),false);
  next(r);
  r.press(1,-r.target);r.press(2,-r.target);
  assert.equal(r.last,'wrong');
  next(r);
  r.press(1,r.target,50);r.press(2,r.target,51);
  assert.equal(r.last,'apart');
  assert.equal(r.progress,0);
  next(r);
  r.press(2,r.target);r.cancelPending();
  r.press(1,r.target);
  assert.equal(r.progress,0);
  r.tick(.08);r.press(2,r.target);
  assert.equal(r.last,'perfect');
  assert.equal(r.progress,1);
  for(let i=1;i<ROW_GOAL;i++){
    next(r);r.press(2,r.target);r.press(1,r.target);
  }
  assert.equal(r.beat,ROW_BEATS-1);
  assert.equal(r.won,true);
  assert.equal(r.score,3);
  assert.equal(r.phase,'finish');
  const t=r.time;r.tick(20);
  assert.equal(r.time,t);
  assert.equal(r.press(1,1),false);

  const solo=rowRace(34,reduced);
  solo.start(1);next(solo);
  assert.equal(solo.press(2,solo.target),false);
  solo.press(1,-solo.target);
  assert.equal(solo.last,'wrong');
  assert.equal(solo.progress,0);
  for(let i=0;i<ROW_GOAL;i++){
    next(solo,solo.window*.76);solo.press(1,solo.target);
    assert.equal(solo.last,'good');
    assert.equal(solo.progress,i+1);
  }
  assert.equal(solo.won,true);assert.equal(solo.score,2);

  const lose=rowRace(999,reduced);
  lose.start(2);
  lose.tick(lose.limit);
  assert.equal(lose.beat,ROW_BEATS-1);
  assert.equal(lose.phase,'finish');
  assert.equal(lose.won,false);
  assert.equal(lose.score,0);
  assert.equal(lose.last,'miss');
  const tail=rowRace(999,reduced);tail.start(1);
  tail.tick(tail.limit-1e-10);
  assert.equal(tail.phase,'finish');assert.equal(tail.limit-tail.time,0);

  const edge=rowRace(15,reduced);
  edge.start(2);
  const first=edge.target;
  next(edge,-edge.window-.001);
  assert.equal(edge.press(1,first),false);
  edge.tick(.001);
  assert.equal(edge.press(2,first,0),true);
  edge.tick(edge.sync);
  assert.equal(edge.press(1,first,edge.sync),true);
  assert.equal(edge.last,'good');
  assert.equal(edge.progress,1);
  assert.equal(edge.press(2,edge.target),false);
  const second=edge.target;
  next(edge);
  edge.press(2,second);edge.press(1,-second);
  assert.equal(edge.target,second,'a split vote leaves the same turn ahead');
  assert.equal(edge.streak,0);
  assert.equal(edge.best,1);
}
console.log('Lagoon rowing · seeded turns, two distinct inputs, synchronization, solo partner, final beat, accessibility and timeout passed.');
for(let level=1;level<=5;level++)for(const reduced of [false,true])for(const challenge of [true,false]){
  const r=rowRace(71,reduced,challenge,level);
  const start=r.period,window=r.window;
  r.start(2);
  for(let i=0;i<7;i++){
    next(r);
    assert.equal(r.obstacle,level>=4&&(i===2||i===4||i===5&&level===5));
    assert(r.press(1,r.target));
    assert(r.press(2,r.target));
  }
  assert(r.won&&r.window<window&&r.period<start);
}

// After six accelerated strokes, a missed final turn must still have a
// monotonic countdown and a clean timeout at different frame rates.
for(const dt of [1/10,1/30,1/60,1/120,.087])for(const reduced of [false,true]){
  for(const challenge of [true,false])for(let level=1;level<=5;level++){
    const race=rowRace(1,reduced,challenge,level);
    race.start(2);
    let left=race.limit;
    for(let i=0;i<3600&&race.phase==='row';i++){
      race.tick(dt);
      if(race.open&&race.offset>=0&&race.progress<6){
        race.press(1,race.target);race.press(2,race.target);
      }
      const remaining=race.limit-race.time;
      assert(remaining<=left+1e-7);
      left=remaining;
    }
    assert.equal(race.phase,'finish');
    assert.equal(race.progress,6);
    assert.equal(left,0);
  }
}
