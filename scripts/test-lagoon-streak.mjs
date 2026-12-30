import assert from 'node:assert/strict';
import {lagoonStreak} from '../assets/lagoon-streak.js';
import {flockFlight} from '../assets/lagoon-bird-flight.js';
import {rowRace} from '../assets/lagoon-row-race.js';
import {moonFishing} from '../assets/lagoon-fish-rules.js';
import {skyQuiz} from '../assets/lagoon-sky-quiz.js';

for(const bad of ['',null,'[',JSON.stringify({standard:{wins:-1},mode:'toString'}),' '.repeat(193)]){
  assert.equal(lagoonStreak(bad).export(),lagoonStreak().export());
}
const streak=lagoonStreak();
assert.equal(streak.mode,'standard');
assert.equal(streak.finish(true).reward,false);
streak.finish(true);
streak.choose('challenge');
assert.equal(streak.wins,0);
streak.finish(true);
streak.choose('standard');
assert.deepEqual(streak.finish(true),{difficulty:'standard',streak:3,reward:true});
assert.equal(streak.hat,'standard');
assert.equal(streak.finish(false).streak,0);
assert.equal(streak.hat,'standard');
for(let i=0;i<1003;i++)assert.equal(streak.finish(true).reward,false);
assert.equal(streak.wins,999);
const back=lagoonStreak(streak.export());
back.choose('challenge');back.choose('__proto__');
assert.equal(back.wins,1);
assert.equal(back.hat,'');
back.finish(true);
assert.equal(back.finish(true).reward,true);
assert.equal(back.hat,'challenge');
assert.equal(lagoonStreak(back.export()).hat,'challenge');
assert(back.export().length<=192);

for(const reduced of [true,false]){
  const flight=flockFlight(72,reduced,true);
  for(let round=1;round<=3;round++){
    const {answer,stops}=flight.status();
    assert.equal(stops,round+3);
    flight.watch();
    if(reduced)for(let i=0;i<=stops;i++)flight.advance();
    else flight.tick(2.2);
    assert.equal(flight.phase,'choose');
    assert(flight.choose(answer-2));
    assert(flight.next());
  }
  assert.equal(flight.status().score,3);
  const normal=rowRace(22,reduced),race=rowRace(22,reduced,true);
  assert(race.period<normal.period&&race.window<normal.window);
  race.start(2);
  for(let i=0;i<7;i++){
    race.tick((i===0?0:race.period)-race.offset);
    assert(race.press(1,race.target));
    assert(race.press(2,race.target));
  }
  assert.equal(race.won,true);
  assert.equal(race.score,3);
  const fish=moonFishing(42,[],reduced,true);
  fish.press();
  for(let i=0;i<100&&fish.phase!=='bite';i++)fish.tick(.1);
  assert.equal(fish.phase,'bite');
  for(let i=0;i<5&&fish.phase!=='caught';i++){
    fish.press();
    for(let j=0;j<10;j++)fish.tick(.1);
    if(!i)assert(fish.tension>.6);
    fish.lift();
    for(let j=0;j<10;j++)fish.tick(.1);
  }
  assert(fish.won);
}
for(const id of ['stars','moon']){
  const quiz=skyQuiz(id,'en',1,true);
  const wrong=quiz.status().answer%4+1;
  assert.equal(quiz.pick(wrong),'answer','no second guess in challenge');
  assert.equal(quiz.status().phase,'reveal');
  quiz.advance();
  quiz.pick(quiz.status().answer);
  quiz.advance();
  quiz.pick(quiz.status().answer);
  assert.equal(quiz.advance().won,true);
}
console.log('Lagoon challenge rules, streak isolation and captain hats passed.');

import {lagoonLevels} from '../assets/lagoon-levels.js';
const fresh=lagoonLevels(),rewards={won:true,score:3};
for(const id of ['fish','row','bird','moon','stars']){
  for(let i=1;i<=5;i++){
    assert.equal(fresh.course('standard',id).level,i);
    assert(!fresh.select('standard',id,i+1));
    fresh.finish('standard',id,i,{won:false,score:1});
    assert.equal(fresh.course('standard',id).done,i-1);
    fresh.finish('standard',id,i,rewards);
    assert.equal(fresh.course('challenge',id).level,1);
  }
  const copy=lagoonLevels(fresh.export());
  assert.equal(copy.course('standard',id).done,5);
  assert.deepEqual(copy.course('standard',id).grades,[3,3,3,3,3]);
}
assert.equal(lagoonLevels('{"standard":[[1,0,1,1,1]]}').course('standard','fish').done,1);
assert.equal(lagoonLevels('null').course('challenge','fish').done,0);
assert(fresh.export().length<768);
const shared=lagoonLevels();
shared.finish('standard','fish',1,{...rewards,species:1,cm:35});
shared.merge('{"standard":[[1,2],[1,0,3]],"challenge":[[3]],"catch":[17,27,999]}');
assert.equal(shared.course('challenge','fish').done,1);
assert.deepEqual(shared.course('standard','fish').grades,[3,2,0,0,0]);
assert.equal(shared.course('standard','row').done,1);
assert.deepEqual([0,1,2].map(shared.catchAt),[17,35,0]);
const kept=shared.export();
for(const invalid of [null,'wrong',' '.repeat(769),'{"standard":[{"0":3}],"catch":[null,-1]}']){
  shared.merge(invalid);
  assert.equal(shared.export(),kept);
}
for(const mode of ['practice','__proto__'])assert.equal(shared.select(mode,'bird',1),false);
shared.finish('standard','bird',1,{won:true,score:5});
assert.equal(shared.export(),kept);
console.log('Lagoon courses · device grades, tab merges, stage gates and released catches passed.');
