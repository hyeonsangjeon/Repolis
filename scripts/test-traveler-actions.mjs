import assert from 'node:assert/strict';
import { createTravelerActions, stepTravelerActions, gesture } from '../assets/traveler-actions.js';

function advance(state, seconds, { enabled=true, seated=false, cat=false, fountain=false, tap=false, sheltering=false } = {}) {
  for (let i=0; i<Math.round(seconds*40); ++i) {
    stepTravelerActions(state, .025, enabled, seated, cat, fountain, tap && i===0, sheltering);
  }
  return state.action;
}

// A player resting near both landmarks greets the cat first. A direct tap
// can repeat the interaction or interrupt the map, without stacking timers.
const plaza = createTravelerActions();
const spawn = { cat:true, fountain:true };
assert.equal(advance(plaza, 1.5, spawn), 'idle');
assert.equal(advance(plaza, .2, spawn), 'pet');
assert.equal(advance(plaza, 1, { ...spawn, tap:true }), 'pet');
assert.ok(plaza.elapsed >= 1);
assert.equal(advance(plaza, 2.7, spawn), 'idle');
assert.equal(advance(plaza, 4, spawn), 'idle');
assert.equal(advance(plaza, 1.2, spawn), 'hat');
assert.equal(advance(plaza, 7.1, spawn), 'map');
assert.equal(advance(plaza, .025, { ...spawn, tap:true }), 'pet');
assert.equal(advance(plaza, .025), 'idle');
assert.equal(advance(plaza, .025, { tap:true }), 'idle');

const basin = createTravelerActions();
assert.equal(advance(basin, 3.1, { fountain:true }), 'idle');
assert.equal(advance(basin, .3, { fountain:true }), 'coin');
assert.equal(advance(basin, 2.8, { fountain:true }), 'idle');
assert.equal(advance(basin, 3.5, { fountain:true }), 'idle');
assert.equal(advance(basin, 1.5, { fountain:true }), 'hat');

const bench = createTravelerActions();
const seat = { seated:true, ...spawn, tap:true };
assert.equal(advance(bench, 1.3, seat), 'idle');
assert.equal(advance(bench, .2, seat), 'book');
assert.equal(bench.nearCat, false);
assert.equal(advance(bench, .025), 'idle');
assert.equal(advance(bench, 1.5, seat), 'book');

// Changing position without a walk (for example a camera hand-off) must
// cancel the current gesture before computing a heading or a throw arc.
const jump = createTravelerActions();
assert.equal(advance(jump, 3.5, { fountain:true }), 'coin');
assert.equal(advance(jump, .025), 'idle');
for (const [action, seconds, options] of [
  ['pet', 2, spawn], ['coin', 4, { fountain:true }], ['hat', 5.5, {}],
  ['map', 13, {}], ['book', 3, seat],
]) {
  const state = createTravelerActions();
  assert.equal(advance(state, seconds, options), action);
  assert.equal(gesture(action, 0, .5), 0);
  assert.equal(gesture(action, 1, .5), 1);
  assert.equal(gesture(action, 9, .5), 0);
  assert.equal(advance(state, .025, { ...spawn, enabled:false, tap:true }), 'idle');
  assert.deepEqual(state, createTravelerActions());
}

const rainy = createTravelerActions();
const wet = { sheltering:true, fountain:true };
assert.equal(advance(rainy, 15, wet), 'idle');
assert.equal(advance(rainy, 1.8, { ...wet, cat:true }), 'pet');
assert.equal(advance(rainy, 12, { ...wet, cat:true }), 'idle');
assert.equal(advance(rainy, .025, { ...wet, cat:true, tap:true }), 'pet');
assert.equal(advance(rainy, 2, { ...wet, seated:true }), 'book');
assert.equal(advance(rainy, 5.5), 'hat');
assert.equal(advance(rainy, .025, wet), 'idle');

// The same state object is reused even after many interrupted interactions.
const repeated = createTravelerActions();
for (let i=0; i<10000; ++i) {
  stepTravelerActions(repeated, .025, true, false, true, false, true);
  stepTravelerActions(repeated, .025, false, false, false, false);
}
assert.deepEqual(repeated, createTravelerActions());
console.log('Traveler actions passed (idle, tap, seat, fountain, cancellations and reuse)');
