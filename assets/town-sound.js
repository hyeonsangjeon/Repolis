// Each ambient sound is drawn once into a short mono loop at first opt-in. Unequal
// lengths let them drift past each other without timers or new source nodes.
const RATE = 16000;
const TAU = Math.PI * 2;

function createVoices(ctx, master) {
  // A private stream keeps the town's seeded layout and weather untouched.
  let seed = 712389;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function loop(seconds, draw) {
    const buffer = ctx.createBuffer(1, Math.round(RATE * seconds), RATE);
    const data = buffer.getChannelData(0);
    draw(data);
    for (let i = 0; i < 80; i++) {
      data[i] *= i / 80;
      data[data.length - 1 - i] *= i / 80;
    }
    return buffer;
  }

  // Two low-pass stages split the noise into rumble, rustle and fine spray.
  function wash(data, bass, body, air) {
    let low = 0, mid = 0, swell = 0;
    for (let i = 0; i < data.length; i++) {
      const noise = random() - .5;
      mid += .38 * (noise - mid);
      low += .024 * (mid - low);
      if ((i & 127) === 0) swell = .84 + .12 * Math.sin(i * .00024) + .09 * Math.sin(i * .00008);
      data[i] = swell * (bass * low + body * (mid - low) + air * (noise - mid));
    }
  }

  function flecks(data, count, pitch, tone, length) {
    for (let k = 0; k < count; k++) {
      const start = Math.floor(random() * data.length);
      const size = Math.floor(length * RATE * (.4 + .6 * random()));
      const rate = TAU * pitch * (.55 + random()) / RATE;
      const strength = .025 + .085 * random() ** 2;
      for (let i = 0; i < size && start + i < data.length; i++) {
        const u = i / size;
        const wave = Math.sin(rate * i * (1 + .25 * u));
        const fall = (1 - u) * (1 - u);
        const pulse = Math.min(1, i / 6) * fall * fall;
        data[start + i] += strength * pulse * (tone * wave + (1 - tone) * (random() * 2 - 1));
      }
    }
  }

  function trill(data, start, seconds, from, to, strength) {
    const at = Math.round(start * RATE), n = Math.round(seconds * RATE);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      phase += TAU / RATE * (from + u * (to - from) + 44 * Math.sin(13 * u));
      const envelope = Math.sin(Math.PI * u) ** 2;
      data[at + i] += strength * envelope * (Math.sin(phase) + .08 * Math.sin(2 * phase));
    }
  }

  const birds = loop(17.7, data => {
    for (const [t, hz, strength] of [[.9,1750,.072],[5.6,2120,.042],[11.8,1630,.068],[13.4,2000,.035]]) {
      trill(data, t, .19, hz, hz * 1.48, strength);
      trill(data, t + .18, .14, hz * 1.38, hz * .9, strength * .85);
      if (hz < 2000) trill(data, t + .48, .11, hz * 1.29, hz * 1.48, strength * .7);
    }
  });
  const crickets = loop(7.3, data => {
    for (let t = .24; t < 6.9; t += .35 + random() ** 2 * 1.6) {
      const hz = 2980 + 280 * random(), strength = .014 + random() * .014;
      for (let i = 0; i < 5; i++) trill(data, t + .036 * i, .028, hz, hz + 64, strength);
    }
  });
  const breeze = loop(8.9, data => wash(data, .71, .042, .004));
  const spray = loop(5.7, data => { wash(data, .34, .21, .043); flecks(data, 152, 944, .64, .065); });
  const rain = loop(6.1, data => { wash(data, .57, .17, .088); flecks(data, 538, 1630, .16, .034); });
  const logs = loop(8.3, data => { wash(data, .82, .049, .009); flecks(data, 85, 260, .18, .047); });
  const shelter = ctx.createBiquadFilter();
  shelter.type = 'lowpass';
  shelter.Q.value = -.5;
  shelter.connect(master);
  const sources = [];

  function voice(buffer, pan, destination = master, offset = 0) {
    const source = ctx.createBufferSource(), level = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    level.gain.value = 0;
    source.connect(level);
    const panner = ctx.createStereoPanner?.();
    if (panner) {
      panner.pan.value = pan;
      level.connect(panner);
    }
    (panner || level).connect(destination);
    source.start(0, offset);
    sources.push(source);
    let previous = 0;
    return (volume, right = pan) => {
      if (previous !== volume) level.gain.setTargetAtTime(volume, ctx.currentTime, .25);
      if (panner && pan !== right) panner.pan.setTargetAtTime(right, ctx.currentTime, .09);
      previous = volume;
      pan = right;
    };
  }
  const wind = voice(breeze, -.24), water = voice(spray, 0);
  const day = voice(birds, .43), night = voice(crickets, -.36);
  const fire = voice(logs, -.21);
  // Separate phases give droplets width without another buffer.
  const left = voice(rain, -.62, shelter), right = voice(rain, .62, shelter, 2.12);
  let bytes = [birds, crickets, breeze, spray, rain, logs].reduce((n, buf) => n + 4 * buf.length, 0);

  // Draw short foley buffers only on the first corresponding gesture. They
  // share the ambient noise stream after all seven loops have been built.
  const effects = {
    spark: () => loop(.18, data => {
      wash(data, .33, .19, .06);
      // The air trapped by a droplet contracts as the ripple dies away.
      for (let i = 0; i < data.length; i++) {
        const t = i / RATE;
        const bubble = Math.sin(TAU * t * (610 + 4300 * t)) * Math.exp(-42 * t);
        data[i] = data[i] * Math.exp(-23 * t) + .124 * bubble;
      }
    }),
    fold: () => loop(.27, data => {
      wash(data, .18, .21, .086);
      flecks(data, 37, 960, 0, .017);
      for (let i = 0; i < data.length; i++) {
        const t = i / RATE;
        const crease = Math.exp(-Math.abs(t - .047) * 41) + .74 * Math.exp(-Math.abs(t - .146) * 23);
        data[i] *= crease;
      }
    }),
    harbor: () => loop(.83, data => {
      wash(data, .91, .23, .028);
      flecks(data, 32, 640, .3, .032);
      for (let i = 0; i < data.length; i++) {
        const u = i / data.length;
        data[i] *= Math.sin(Math.PI * u) ** 2 * (1 + .18 * Math.sin(17 * u));
      }
    }),
    stamp: () => loop(.16, data => {
      wash(data, .58, .39, .12);
      for (let i = 0; i < data.length; i++) {
        const t = i / RATE;
        const thud = Math.sin(TAU * t * (167 - 411 * t)) * Math.exp(-49 * t);
        const lift = .36 * Math.exp(-95 * Math.abs(t - .089));
        data[i] = .162 * thud + data[i] * (Math.exp(-85 * t) + lift);
      }
    }),
  };
  const buffers = new Map(), live = new Set();
  let foley;
  function detach(clip) {
    clip.onended = null;
    clip.disconnect();
    live.delete(clip);
  }
  function hush() {
    for (const clip of live) {
      detach(clip);
      clip.stop();
    }
  }
  function postEffect(kind, volume) {
    if (typeof kind !== 'string' || !Object.hasOwn(effects, kind) || live.size >= 4) return false;
    let clip;
    try {
      if (!buffers.has(kind)) {
        const buffer = effects[kind]();
        buffers.set(kind, buffer);
        bytes += buffer.length * 4;
      }
      if (!foley) {
        foley = ctx.createGain();
        foley.connect(master);
      }
      foley.gain.value = volume;
      clip = ctx.createBufferSource();
      clip.buffer = buffers.get(kind);
      clip.connect(foley);
      clip.onended = () => detach(clip);
      clip.start();
      live.add(clip);
      return true;
    } catch {
      if (clip) detach(clip);
      return false;
    }
  }
  let indoors;
  return {
    count:sources.length, postEffect, hush,
    get bytes() { return bytes; },
    get effects() { return live.size; },
    mix(room, weather, dark, fountain, pan) {
      const town = room === 'town', inside = room === 'atelier';
      const wet = weather === 'rain', snow = weather === 'snow';
      if (indoors !== inside) shelter.frequency.setTargetAtTime(inside ? 1150 : 6300, ctx.currentTime, .18);
      indoors = inside;
      wind(town ? (snow ? .88 : .61) : 0);
      water(town ? fountain * (snow ? .60 : 1) : 0, pan);
      day(town && !dark && !wet ? (snow ? .35 : 1) : 0);
      night(town && dark && !snow ? (wet ? .24 : 1) : 0);
      fire(inside ? .96 : 0);
      const patter = wet ? (inside ? .31 : town ? .72 : 0) : 0;
      left(patter);
      right(patter);
    },
    stop() {
      hush();
      buffers.clear();
      foley?.disconnect();
      for (const source of sources) { source.stop(); source.disconnect(); }
    },
  };
}

// One source, one decoder and no clock timers. Each file can be skipped
// or looped even on a simple static host that does not serve byte ranges.
export const townThemes = Object.freeze([
  ['Sparrow Post','sparrow-post'], ['The Flower Cart','flower-cart'],
  ['Apricot Sky','apricot-sky'], ['Lanterns','lanterns'],
  ['Windowful of Stars','window-stars'], ['Moonlit Pages','moonlit-pages'],
  ['Seven Little Lights','seven-little-lights'],
].map(([title,file])=>Object.freeze({title,url:new URL('./music/'+file+'.mp3',import.meta.url).href})));
const opening = phase => phase==='dawn'?0:phase==='dusk'?2:phase==='lanterns'?3:phase==='night'?4:1;
export function createTownSound(host = globalThis, onMusicChange = () => {}) {
  let ctx = null, master = null, voices = null, enabled = false, disposed = false;
  let room = 'town', weather = 'clear', night = false, fountain = 0, pan = 0;
  let serial = 0, timer = null, paused = false, nextPosition = 0;
  const hidden = () => paused || host.document?.hidden;
  let media, source, level, limiter, volume = 55, failed = false, attempt = 0;
  let track = 1, phase = 'day', pending = null, single = false, soft = false;
  const musicState = () => ({
    title:townThemes[track].title, track, volume, failed, single, soft,
    playing:!!media && !media.paused, time:media?.currentTime || 0,
  });
  function musicError() {
    failed = true;
    onMusicChange(musicState());
  }
  function mixMusic() {
    const scale = room === 'town' ? (weather === 'rain' ? .0066 : .008) : room === 'atelier' ? .005 : 0;
    level?.gain.setTargetAtTime(volume * scale * (soft ? .78 : 1), ctx.currentTime, .15);
    limiter?.threshold.setTargetAtTime(soft ? -21 : 0, ctx.currentTime, .09);
  }
  function pauseMusic() {
    attempt++;
    media?.pause();
  }
  function releaseMusic() {
    pauseMusic();
    source?.disconnect();
    limiter?.disconnect();
    level?.disconnect();
    if (media) {
      media.removeEventListener('ended', advance);
      media.removeEventListener('error', musicError);
      media.removeAttribute('src');
      media.load();
    }
    media = source = limiter = level = null;
  }
  function playMusic() {
    if (!volume || !enabled || hidden()) return;
    try {
      if (!host.Audio || !ctx.createMediaElementSource) return musicError();
      if (failed) { releaseMusic(); failed = false; }
      if (!media) {
        media = new host.Audio();
        media.preload = 'none';
        source = ctx.createMediaElementSource(media);
        level = ctx.createGain();
        level.gain.value = 0;
        if(ctx.createDynamicsCompressor){
          limiter=ctx.createDynamicsCompressor();
          limiter.threshold.value=soft?-21:0;
          limiter.knee.value=4;
          limiter.ratio.value=2.4;
          limiter.attack.value=.016;
          limiter.release.value=.31;
          source.connect(limiter);
          limiter.connect(level);
        } else source.connect(level);
        level.connect(master);
        media.addEventListener('ended', advance);
        media.addEventListener('error', musicError);
      }
      media.loop = single;
      if(media.src !== townThemes[track].url) media.src = townThemes[track].url;
      mixMusic();
      const id = ++attempt;
      media.play()?.catch(() => { if (attempt === id) musicError(); });
    } catch {
      releaseMusic();
      musicError(); // Keep the wind, birds and fountain if a file is unavailable.
    }
  }
  function setMusicVolume(value) {
    if (disposed || !Number.isFinite(value)) return;
    const muted = !volume;
    volume = Math.max(0, Math.min(100, value));
    if (!volume) { voices?.hush(); pauseMusic(); }
    else if (muted) playMusic();
    else mixMusic();
  }
  function selectTrack(index){
    if(disposed || !enabled || hidden() || !Number.isInteger(index) || !townThemes[index])return;
    pending=null;
    track=index;
    playMusic();
    onMusicChange(musicState());
  }
  function nextTrack(){ selectTrack((track+1)%townThemes.length); }
  function advance(){
    if(single || !enabled || failed || !volume || hidden())return;
    // Finish the current piece before a new time of day changes the order.
    if(pending!==null && pending!==track)selectTrack(pending);
    else nextTrack();
  }
  function setSingle(value){
    single=!!value;
    if(media)media.loop=single;
    onMusicChange(musicState());
  }
  function setSoft(value){
    soft=!!value;
    mixMusic();
    onMusicChange(musicState());
  }
  function postEffect(kind) {
    if (!enabled || hidden() || !volume || room !== 'town' || ctx?.state !== 'running' || !voices) return false;
    return voices.postEffect(kind, Math.min(1, volume / 55) * (soft ? .69 : 1));
  }

  function update({room:place='town', weather:sky='clear', night:dark=false, phase:period=dark?'night':'day', fountainDistance=Infinity, fountainPan=0} = {}) {
    if(period!==phase){
      phase=period;
      if(!media || (!enabled && !single)){ track=opening(phase); pending=null; }
      else pending=opening(phase);
    }
    const roomChanged = room !== place;
    if (roomChanged && place !== 'town') voices?.hush();
    const changed = roomChanged || weather !== sky || night !== dark;
    room = place;
    weather = sky;
    night = dark;
    if (!changed && voices && ctx.currentTime < nextPosition) return;
    const u = Math.min(1, Math.max(0, (22 - fountainDistance) / 18)) || 0;
    fountain = room === 'town' ? Math.round(u * u * (3 - 2 * u) * 64) / 64 : 0;
    pan = fountain ? Math.round(Math.max(-1, Math.min(1, fountainPan)) * 24) / 32 || 0 : 0;
    if (!enabled || !voices || hidden()) return;
    if (changed) mixMusic();
    nextPosition = ctx.currentTime + .08;
    voices.mix(room, weather, night, fountain, pan);
  }

  function release() {
    releaseMusic();
    voices?.stop();
    master?.disconnect();
    if (ctx && ctx.state !== 'closed') ctx.close?.()?.catch(() => {});
    voices = master = ctx = null;
    nextPosition = 0;
  }

  function suspend() {
    pauseMusic();
    if (!ctx || ctx.state === 'closed') return;
    if (master) master.gain.value = 0;
    ctx.suspend?.()?.catch(() => {});
  }

  async function setEnabled(on) {
    const request = ++serial;
    if (timer !== null) { host.clearTimeout(timer); timer = null; }
    enabled = !!on && !disposed;
    if (!enabled || hidden()) {
      voices?.hush();
      if (!enabled && master && !hidden() && ctx.state === 'running') {
        master.gain.setTargetAtTime(0, ctx.currentTime, .031);
        timer = host.setTimeout(() => { timer = null; suspend(); }, 190);
      } else suspend();
      return !disposed || !on;
    }
    try {
      if (!ctx) {
        const Audio = host.AudioContext || host.webkitAudioContext;
        if (!Audio) { enabled = false; return false; }
        ctx = new Audio({ latencyHint:'playback' });
      }
      // Both autoplay gates must see the original visitor gesture.
      const resume = ctx.resume();
      if (!master) {
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
      }
      playMusic();
      await resume;
      // A newer toggle or visibility change supersedes this request. It
      // should not make the UI display an unsupported-audio warning.
      if (request !== serial) return true;
      if (!voices) voices = createVoices(ctx, master);
      mixMusic();
      voices.mix(room, weather, night, fountain, pan);
      master.gain.setTargetAtTime(.77, ctx.currentTime, .16);
      return true;
    } catch {
      if (request !== serial) return true;
      enabled = false;
      release();
      onMusicChange(musicState());
      return false;
    }
  }

  function visibility() { if (ctx || enabled) void setEnabled(enabled); }
  function hide(event) {
    if (!event.persisted) return dispose();
    paused = true;
    visibility();
  }
  function show() { paused = false; visibility(); }
  function dispose() {
    if (disposed) return;
    disposed = true;
    paused = true;
    void setEnabled(false);
    release();
    host.document?.removeEventListener('visibilitychange', visibility);
    host.removeEventListener?.('pagehide', hide);
    host.removeEventListener?.('pageshow', show);
  }
  host.document?.addEventListener('visibilitychange', visibility);
  host.addEventListener?.('pagehide', hide);
  host.addEventListener?.('pageshow', show);
  return {
    get enabled() { return enabled; }, update, setEnabled, dispose, postEffect, setMusicVolume, nextTrack, selectTrack, setSingle, setSoft,
    snapshot:() => ({
      enabled, state:ctx?.state || 'idle', room, weather, night, fountain, pan,
      voices:voices?.count || 0, effects:voices?.effects || 0, bytes:voices?.bytes || 0, music:musicState(),
    }),
  };
}
