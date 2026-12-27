import assert from 'node:assert/strict';
import {flockFlight} from '../assets/lagoon-bird-flight.js';

const orders=new Set(),starts=[new Set(),new Set(),new Set()],ends=[new Set(),new Set(),new Set()];
for(let seed=0;seed<144;seed++){
  const flock=flockFlight(seed),quiet=flockFlight(seed,true),order=[];
  for(let i=1;i<=3;i++){
    const s=flock.status();
    assert.equal(s.phase,'meet');
    assert.equal(s.round,i);
    assert.equal(s.stops,2+i);
    assert.equal(s.target,quiet.status().target);
    assert.equal(s.answer,quiet.status().answer);
    order.push(s.target);
    starts[s.target].add(flock.position(s.target).x);
    ends[s.target].add(s.answer);
    assert.ok(!flock.next()&&!flock.advance()&&!flock.choose(0));
    let firstFlight;
    for(let replay=0;replay<2;replay++){
      assert.ok(flock.watch()&&quiet.watch());
      assert.equal(flock.status().replays,i-1+replay);
      assert.equal(quiet.status().replays,i-1+replay);
      assert.ok(!flock.watch()&&!quiet.choose(0));
      quiet.tick(99);
      assert.equal(quiet.phase,'fly');
      assert.equal(quiet.status().step,0);
      for(let j=0;j<=s.stops;j++){
        assert.deepEqual([0,1,2].map(k=>quiet.position(k).x).sort(),[-1,0,1]);
        assert.ok(quiet.advance());
      }
      assert.equal(quiet.phase,'choose');
      const flight=[];
      while(flock.phase==='fly'&&flight.length<80){
        flight.push([0,1,2].map(k=>flock.position(k)));
        flock.tick(1/30);
      }
      assert.ok(flight.length>=75&&flight.length<=78,'each flight takes about 2.5 seconds');
      if(replay)assert.deepEqual(flight,firstFlight);
      else firstFlight=flight;
      assert.equal(flock.phase,'choose');
      assert.equal(flock.status().target,s.target);
      assert.equal(flock.status().answer,s.answer);
      assert.equal(flock.position(s.target).x,s.answer-2);
      assert.equal(flock.position(s.target).fall,1);
    }
    for(const g of [flock,quiet]){
      assert.ok(!g.choose(2)&&!g.choose(null));
      const lane=i===2?s.answer%3-1:s.answer-2;
      assert.ok(g.choose(lane));
      assert.equal(g.status().choice,lane+2);
      assert.equal(g.phase,'reveal');
      for(let bird=0;bird<3;bird++)assert.equal(g.position(bird).fall,bird===s.target?0:1);
      assert.ok(!g.choose(0)&&!g.watch());
      assert.ok(g.next());
    }
  }
  orders.add(order.join(''));
  assert.deepEqual(order.sort(),[0,1,2]);
  assert.deepEqual(flock.status().marks,[true,false,true]);
  assert.equal(quiet.status().score,2);
  assert.equal(flock.phase,'done');assert.ok(!flock.next());
}
assert.equal(orders.size,6);
for(const lanes of [...starts,...ends])assert.equal(lanes.size,3);
console.log('Lagoon · all six target orders, quick flights, exact replays, quiet steps and reveals passed');
