import assert from 'node:assert/strict';
import { createTownSound } from '../assets/town-sound.js';

// Run the actual signal generators against an in-memory Web Audio graph.
// The clock moves only when the test advances it.
function fixture() {
  const host = new EventTarget(), tasks = new Set(), contexts = [];
  const param = () => ({ value:0, setTargetAtTime(value) { this.value = value; } });
  const node = () => ({ connect() {}, disconnect() {} });
  class AudioContext {
    destination = node();
    state = 'suspended';
    currentTime = 0;
    gains = [];
    sources = [];
    constructor() { contexts.push(this); }
    createBuffer(_, length) {
      const data = new Float32Array(length);
      return { length, getChannelData:() => data };
    }
    createBufferSource() {
      const source = { ...node(), start() {}, stop() { this.stopped = true; } };
      this.sources.push(source);
      return source;
    }
    createGain() {
      const gain = param();
      this.gains.push(gain);
      return { ...node(), gain };
    }
    createStereoPanner() { return { ...node(), pan:param() }; }
    createBiquadFilter() {
      this.cutoff = param();
      return { ...node(), frequency:this.cutoff, Q:param() };
    }
    async resume() { this.state = 'running'; }
    async suspend() { this.state = 'suspended'; }
    async close() { this.state = 'closed'; }
  }
  return Object.assign(host, {
    document:new EventTarget(), AudioContext, contexts, tasks,
    setTimeout(fn) { tasks.add(fn); return fn; },
    clearTimeout(fn) { tasks.delete(fn); },
    flush() { for (const fn of tasks) fn(); tasks.clear(); },
    visible(value) {
      this.document.hidden = !value;
      this.document.dispatchEvent(new Event('visibilitychange'));
    },
  });
}

const unsupported = createTownSound({});
assert.equal(await unsupported.setEnabled(false), true);
assert.equal(await unsupported.setEnabled(true), false);
assert.equal(unsupported.enabled, false);
unsupported.dispose();
const blocked = fixture();
blocked.AudioContext.prototype.resume = async () => { throw Error('Denied'); };
const silent = createTownSound(blocked);
assert.equal(await silent.setEnabled(true), false);
assert.equal(blocked.contexts[0].state, 'closed');
assert.equal(silent.snapshot().bytes, 0);
silent.dispose();

const host = fixture(), sound = createTownSound(host);
sound.update({ fountainDistance:3, fountainPan:-1 });
host.visible(false);
host.visible(true);
assert.equal(host.contexts.length, 0);
assert.equal(await sound.setEnabled(true), true);
const ctx = host.contexts[0];
const [master, wind, water, birds, crickets, hearth, left, right] = ctx.gains;
assert.ok(master.value > 0 && wind.value > 0 && water.value === 1 && birds.value > 0);
assert.equal(sound.snapshot().pan, -.75);
assert.equal(sound.snapshot().voices, 7);
assert.ok(sound.snapshot().bytes > 0 && sound.snapshot().bytes <= 4 * 1024 * 1024);
for (const source of ctx.sources) {
  const samples = source.buffer.getChannelData(0);
  assert.ok(source.loop && samples.some(x => x > .01));
  assert.ok(samples.every(x => Math.abs(x) < .5));
  assert.ok(samples[0] === 0 && samples.at(-1) === 0);
}
sound.update({ night:true, fountainDistance:40 });
assert.ok(!water.value && !birds.value && crickets.value > 0);
sound.update({ weather:'rain' });
const outdoors = { rain:left.value, cutoff:ctx.cutoff.value };
assert.ok(left.value && right.value && !hearth.value);
sound.update({ room:'atelier', weather:'rain' });
assert.ok(hearth.value && !water.value && !birds.value && !crickets.value);
assert.ok(left.value && left.value < outdoors.rain && ctx.cutoff.value < outdoors.cutoff);
sound.update({ weather:'snow', night:true });
assert.ok(wind.value && !left.value && !right.value && !crickets.value && !hearth.value);
sound.update({ room:'quiet' });
assert.ok(ctx.gains.slice(1).every(gain => !gain.value));

for (let i = 0; i < 600; i++) {
  ctx.currentTime += .1;
  sound.update({ room:i % 2 ? 'town' : 'atelier', weather:i % 3 ? 'rain' : 'snow' });
  await sound.setEnabled(false);
  assert.equal(host.tasks.size, 1);
  await sound.setEnabled(true);
  assert.equal(host.tasks.size, 0);
}
assert.equal(host.contexts.length, 1);
assert.equal(ctx.sources.length, 7);
host.visible(false);
assert.equal(ctx.state, 'suspended');
assert.ok(sound.enabled);
host.visible(true);
await Promise.resolve();
assert.equal(ctx.state, 'running');
host.dispatchEvent(Object.assign(new Event('pagehide'), { persisted:true }));
assert.equal(ctx.state, 'suspended');
host.dispatchEvent(new Event('pageshow'));
await Promise.resolve();
assert.equal(ctx.state, 'running');
assert.deepEqual(await Promise.all([sound.setEnabled(true), sound.setEnabled(false)]), [true, true]);
host.flush();
assert.ok(!sound.enabled && !master.value && ctx.state === 'suspended');
host.dispatchEvent(new Event('pagehide'));
assert.equal(host.tasks.size, 0);
assert.equal(ctx.state, 'closed');
assert.ok(ctx.sources.every(source => source.stopped));
assert.equal(await sound.setEnabled(true), false);
assert.equal(sound.snapshot().bytes, 0);
console.log('Town sound passed (opt-in, weather, indoor filtering, fountain, lifecycle and reuse)');
