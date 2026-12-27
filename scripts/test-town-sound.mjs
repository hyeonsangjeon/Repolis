import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { createTownSound, townThemes } from '../assets/town-sound.js';

// Run the actual signal generators against an in-memory Web Audio graph.
// The clock moves only when the test advances it.
function fixture() {
  const host = new EventTarget(), tasks = new Set(), contexts = [];
  const param = () => ({ value:0, setTargetAtTime(value) { this.value = value; } });
  const node = () => ({ connect(target) { this.target=target; }, disconnect() { this.target=null; } });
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
      const source = { ...node(), start() { this.started=true; }, stop() { this.stopped = true; } };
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

// Starlight Post is entirely gesture driven. A burst of clicks must neither
// create a fresh context nor accumulate unplayed work for the next visit.
const pier=fixture(), post=createTownSound(pier);
assert.equal(post.postEffect('harbor'),false);
assert.equal(pier.contexts.length,0);
const starting=post.setEnabled(true);
assert.equal(post.postEffect('fold'),false);
assert.ok(await starting);
const [dock]=pier.contexts, base=post.snapshot().bytes;
dock.state='interrupted';
assert.equal(post.postEffect('stamp'),false);
dock.state='running';
for(const invalid of ['__proto__','toString','bell',null,1,['spark']]){
  assert.equal(post.postEffect(invalid),false);
}
assert.equal(dock.sources.length,7);
assert.equal(post.snapshot().bytes,base);
for(const kind of ['spark','fold','harbor','stamp']){
  assert.ok(post.postEffect(kind));
  const clip=dock.sources.at(-1);
  assert.ok(clip.started && !clip.loop && !clip.stopped);
  const samples=clip.buffer.getChannelData(0);
  assert.ok(samples.length<16000 && samples[0]===0 && samples.at(-1)===0);
  assert.ok(samples.some(v=>v>.02) && samples.every(v=>Math.abs(v)<.38));
}
const cached=post.snapshot().bytes;
assert.ok(cached===base+4*16000*1.44 && cached<4*1024*1024);
const shots=dock.sources.slice(7), bus=shots[0].target;
assert.equal(bus.target.gain,dock.gains[0]);
assert.ok(shots.every(s=>s.target===bus));
assert.equal(post.snapshot().effects,4);
for(let i=0;i<200;i++)assert.equal(post.postEffect('spark'),false);
assert.equal(dock.sources.length,11);
for(const clip of shots){
  clip.onended();
  assert.ok(!clip.target && !clip.onended);
}
assert.equal(post.snapshot().effects,0);
const originalSource=dock.createBufferSource;
dock.createBufferSource=function(){
  const clip=originalSource.call(this);
  clip.start=()=>{throw new Error('Start interrupted');};
  return clip;
};
assert.equal(post.postEffect('spark'),false);
assert.ok(!dock.sources.at(-1).target && !dock.sources.at(-1).onended);
assert.equal(post.snapshot().effects,0);
dock.createBufferSource=originalSource;
post.setSoft(true);
assert.ok(post.postEffect('fold'));
assert.ok(bus.gain.value>0 && bus.gain.value<1);
assert.equal(dock.sources.at(-1).buffer,shots[1].buffer);
assert.equal(post.snapshot().bytes,cached);
post.setMusicVolume(0);
assert.ok(dock.sources.at(-1).stopped && !dock.sources.at(-1).target);
assert.equal(post.postEffect('fold'),false);
post.setMusicVolume(55);
assert.ok(post.postEffect('stamp'));
post.update({room:'quiet'});
assert.equal(post.snapshot().effects,0);
assert.equal(post.postEffect('spark'),false);
post.update({room:'town'});
assert.ok(post.postEffect('harbor'));
pier.visible(false);
assert.equal(post.snapshot().effects,0);
assert.equal(post.postEffect('spark'),false);
pier.visible(true);
await Promise.resolve();
assert.ok(post.postEffect('spark'));
pier.dispatchEvent(Object.assign(new Event('pagehide'),{persisted:true}));
assert.equal(post.postEffect('spark'),false);
assert.equal(post.snapshot().effects,0);
pier.dispatchEvent(new Event('pageshow'));
await Promise.resolve();
assert.ok(post.postEffect('fold'));
await post.setEnabled(false);
assert.equal(post.postEffect('fold'),false);
assert.equal(post.snapshot().effects,0);
await post.setEnabled(true);
assert.equal(post.snapshot().bytes,cached);
assert.ok(post.postEffect('stamp'));
assert.equal(pier.contexts.length,1);
assert.equal(pier.tasks.size,0);
post.dispose();
assert.equal(post.postEffect('stamp'),false);
assert.ok(!bus.target && dock.sources.every(s=>!s.target && !s.onended));
assert.equal(post.snapshot().effects,0);
assert.equal(post.snapshot().bytes,0);
console.log('Starlight Post sound passed (four bounded effects, shared master, mute, pause, release)');

// One streaming element survives switches and bfcache. These operations
// leave the seven ambient sources running even when the score is muted.
const jukebox = fixture(), streams = [], changes = [];
jukebox.Audio = class extends EventTarget {
  constructor() { super(); streams.push(this); }
  currentTime = 0;
  seekable = {length:1, end:() => 169.65};
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  removeAttribute(name) { delete this[name]; }
  load() { this.released = !this.src; }
};
jukebox.AudioContext.prototype.createMediaElementSource = function () {
  assert.equal(this.link?.live || false, false);
  return this.link = { live:true, connect() {}, disconnect() { this.live = false; } };
};
const town = createTownSound(jukebox, music => changes.push(music.title));
town.update({phase:'dawn'});
town.setMusicVolume(40);
assert.equal(streams.length, 0);
const opening = town.setEnabled(true);
const [stream] = streams, [audio] = jukebox.contexts;
assert.ok(!stream.loop && !stream.paused && stream.preload === 'none');
assert.ok(stream.src.endsWith('/assets/music/sparrow-post.mp3'));
assert.equal(new Set(townThemes.map(t=>t.url)).size,7);
for(const item of townThemes){
  const size=statSync(new URL(item.url)).size;
  assert.ok(size>0 && size<900*1024);
}
assert.equal(await opening, true);
const gain = audio.gains[1];
assert.equal(gain.value, .32);
for(let i=1;i<=townThemes.length;i++){
  stream.dispatchEvent(new Event('ended'));
  assert.equal(stream.src,townThemes[i%townThemes.length].url);
}
assert.deepEqual(changes,['The Flower Cart','Apricot Sky','Lanterns','Windowful of Stars','Moonlit Pages','Seven Little Lights','Sparrow Post']);
town.update({phase:'dusk'});
assert.equal(town.snapshot().music.track,0); // let the morning piece finish
stream.dispatchEvent(new Event('ended'));
assert.equal(town.snapshot().music.track,2);
town.setSingle(true);
assert.ok(stream.loop);
stream.dispatchEvent(new Event('ended'));
assert.equal(town.snapshot().music.track,2);
town.setSingle(false);
stream.seekable = {length:1, end:() => 0};
town.nextTrack();
assert.equal(town.snapshot().music.track,3);
town.selectTrack(100);
assert.equal(town.snapshot().music.track,3);
town.setSoft(true);
assert.ok(gain.value < .32);
town.setSoft(false);
town.update({phase:'night',weather:'rain'});
assert.ok(gain.value < .32);
stream.dispatchEvent(new Event('ended'));
assert.equal(town.snapshot().music.track,4);
town.update({room:'atelier'});
assert.equal(gain.value, .2);
town.update({room:'quiet'});
assert.equal(gain.value, 0);
town.setMusicVolume(0);
assert.ok(stream.paused && town.enabled);
town.update({room:'town'});
town.setMusicVolume(48);
assert.ok(!stream.paused && gain.value > 0);
// Muting at dusk and resuming at night discards the superseded dusk cue.
town.update({phase:'dusk'});
await town.setEnabled(false);
jukebox.flush();
town.update({phase:'night'});
await town.setEnabled(true);
assert.equal(stream.src,townThemes[4].url);
stream.dispatchEvent(new Event('ended'));
assert.equal(stream.src,townThemes[5].url);
for (let i=0; i<100; i++) {
  jukebox.visible(false);
  assert.ok(stream.paused);
  jukebox.visible(true);
  assert.ok(!stream.paused);
  await town.setEnabled(false);
  jukebox.flush();
  assert.ok(stream.paused);
  await town.setEnabled(true);
}
assert.equal(streams.length, 1);
assert.equal(audio.sources.length, 7);
// A seat under the canopy cues Lanterns only at the natural track boundary.
const current=stream.src;
town.update({phase:'lanterns'});
assert.equal(stream.src,current);
stream.dispatchEvent(new Event('ended'));
assert.equal(stream.src,townThemes[3].url);
stream.dispatchEvent(new Event('error'));
assert.ok(town.snapshot().music.failed && town.enabled);
await town.setEnabled(false);
await town.setEnabled(true);
assert.ok(stream.released && streams.length === 2 && !town.snapshot().music.failed);
town.dispose();
assert.ok(streams[1].released && !audio.link.live && audio.state === 'closed');
assert.equal(jukebox.tasks.size, 0);
let synced;
const delayed=createTownSound(jukebox,()=>{synced=delayed.enabled;});
const resume=delayed.setEnabled(true);
delayed.update({room:'quiet'});
await resume;
assert.equal(jukebox.contexts.at(-1).gains[1].value,0);
jukebox.visible(false);
jukebox.contexts.at(-1).resume=async()=>{throw new Error('Blocked after tab restore');};
jukebox.visible(true);
await Promise.resolve();
assert.equal(synced,false);
assert.ok(streams.at(-1).released && !delayed.enabled);
delayed.dispose();
console.log('Town score passed (opt-in, transitions, seeking, ambience only, retry, pause and release)');
