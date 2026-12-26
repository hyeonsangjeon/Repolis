import assert from 'node:assert/strict';
import {flockFlight} from '../assets/lagoon-bird-flight.js';

const lanes=new Set();
for(let seed=0;seed<144;seed++){
  const flock=flockFlight(seed),quiet=flockFlight(seed,true);
  for(let i=1;i<=3;i++){
    const s=flock.status();
    assert.equal(s.phase,'meet');
    assert.equal(s.round,i);
    assert.equal(s.stops,2+i);
    assert.equal(s.answer,quiet.status().answer);
    lanes.add(s.answer);
    assert.ok(!flock.next()&&!flock.advance()&&!flock.choose(0));
    for(let replay=0;replay<2;replay++){
      assert.ok(flock.watch()&&quiet.watch());
      assert.ok(!flock.watch()&&!quiet.choose(0));
      quiet.tick(99);
      assert.equal(quiet.phase,'fly');
      assert.equal(quiet.status().step,0);
      for(let j=0;j<=s.stops;j++){
        assert.deepEqual([0,1,2].map(k=>quiet.position(k).x).sort(),[-1,0,1]);
        assert.ok(quiet.advance());
      }
      assert.equal(quiet.phase,'choose');
      for(let n=0;n<80;n++)flock.tick(.1);
      assert.equal(flock.phase,'choose');
      assert.equal(flock.status().answer,s.answer);
      assert.equal(flock.position(0).x,s.answer-2);
      assert.equal(flock.position(0).fall,1);
    }
    for(const g of [flock,quiet]){
      assert.ok(!g.choose(2)&&!g.choose(null));
      const lane=i===2?s.answer%3-1:s.answer-2;
      assert.ok(g.choose(lane));
      assert.equal(g.status().choice,lane+2);
      assert.equal(g.phase,'reveal');
      assert.equal(g.position(0).fall,0);
      assert.ok(!g.choose(0)&&!g.watch());
      assert.ok(g.next());
    }
  }
  assert.deepEqual(flock.status().marks,[true,false,true]);
  assert.equal(quiet.status().score,2);
  assert.equal(flock.phase,'done');assert.ok(!flock.next());
}
assert.equal(lanes.size,3);
console.log('Lagoon · three flower islands, distinct paths, replay, quiet steps and reveals passed');
