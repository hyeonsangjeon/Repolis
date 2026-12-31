// Hermetic graphics fixtures. Pixel checks follow Three r160's drawing-buffer floor.
import assert from 'node:assert/strict';
import { graphicsPlan, isGraphicsMode, readGraphicsMode, saveGraphicsMode } from '../assets/graphics-quality.js';

const budgets = { eco: 1600000, balanced: 3200000, high: 5500000, ultra: 3840 * 2160 };
const modes = ['auto', ...Object.keys(budgets)];
const desktop = { mode: 'auto', tier: 0, compact: false, fine: true, width: 3840, height: 2160,
  dpr: 1, maxSide: 16384, fallback: false };
const plan = overrides => graphicsPlan({ ...desktop, ...overrides });

// Only the explicit selection may be written, even when the device caps it.
const key = 'repolisGraphicsMode', stored = new Map();
const host = { localStorage: {
  getItem: name => stored.get(name) ?? null,
  setItem: (name, value) => stored.set(name, value)
} };
assert.deepEqual(readGraphicsMode(host), { mode: 'auto', saved: true });
assert.equal(stored.size, 0);
for (const mode of modes) {
  assert.equal(isGraphicsMode(mode), true);
  assert.equal(saveGraphicsMode(host, mode), true);
  assert.deepEqual(readGraphicsMode(host), { mode, saved: true });
  assert.deepEqual([...stored], [[key, mode]]);
}
for (const mode of [null, undefined, 0, {}, ['ultra'], '', 'Ultra', 'high ', 'constructor', 'toString', '__proto__']) {
  assert.equal(isGraphicsMode(mode), false);
  assert.equal(saveGraphicsMode(host, mode), false);
  assert.deepEqual(plan({ mode, tier: 1 }), plan({ mode: 'auto', tier: 1 }));
  assert.deepEqual(readGraphicsMode({ localStorage: { getItem: () => mode } }), { mode: 'auto', saved: true });
}
assert.deepEqual([...stored], [[key, 'ultra']], 'invalid choices leave the saved selection intact');
const denied = () => { throw new Error('storage disabled'); };
for (const blocked of [{}, { get localStorage() { return denied(); } }, { localStorage: { getItem: denied, setItem: denied } }]) {
  assert.deepEqual(readGraphicsMode(blocked), { mode: 'auto', saved: false });
  assert.equal(saveGraphicsMode(blocked, 'ultra'), false);
}

for (const tier of [0, 1, 2, 1, 0]) {
  assert.equal(plan({ tier }).effective, ['high', 'balanced', 'eco'][tier]);
  assert.equal(plan({ tier, compact: true }).effective, ['balanced', 'balanced', 'eco'][tier]);
  for (const mode of Object.keys(budgets)) {
    assert.equal(plan({ mode, tier }).effective, mode, 'manual choice survives automatic tier changes');
  }
}
for (const mode of modes) {
  const recovered = plan({ mode, fallback: true });
  assert.equal(recovered.effective, 'eco');
  assert.equal(recovered.limited, true);
  assert.equal(recovered.shadow, 1024);
}
assert.equal(plan({ mode: readGraphicsMode(host).mode }).effective, 'ultra', 'retry uses the explicit preference');

const phone = { width: 390, height: 844, compact: true, fine: false, dpr: 3 };
for (const mode of ['high', 'ultra']) {
  const result = plan({ ...phone, mode });
  assert.equal(result.effective, 'balanced');
  assert.equal(result.limited, true);
  assert.equal(result.ratio, 1.25);
  assert.equal(result.detail, false);
}
assert.equal(plan({ ...phone, mode: 'eco' }).ratio, 1);
const small = { width: 1280, height: 720, dpr: 2 };
assert.equal(plan({ ...small, mode: 'eco' }).ratio, .85);
assert.equal(plan({ ...small, mode: 'balanced' }).ratio, 1);
assert.equal(plan({ ...small, mode: 'balanced', fine: false }).ratio, 1.25);
for (const dpr of [undefined, 0, -1, NaN]) assert.equal(plan({ ...small, mode: 'ultra', dpr }).ratio, 1);

for (const [mode, limit] of Object.entries(budgets)) {
  const result = plan({ mode });
  assert.equal(result.shadow, { eco: 1024, balanced: 2048, high: 2048, ultra: 3072 }[mode]);
  assert.equal(result.glowScale, { eco: .75, balanced: 1, high: 1.12, ultra: 1.3 }[mode]);
  assert.equal(result.eco, mode === 'eco');
  assert.equal(result.ultra, mode === 'ultra');
  assert.equal(result.detail, mode === 'high' || mode === 'ultra');
  assert.equal(result.limited, false);
  assert.ok(Math.abs(result.ratio ** 2 * desktop.width * desktop.height - limit) < 1e-6, mode + ' uses its 4K budget');
  for (const [width, height, dpr] of [[1280, 720, .75], [1440, 900, 2], [5120, 1440, 1], [2304, 4096, 2], [4000, 4000, 1]]) {
    const { ratio } = plan({ mode, width, height, dpr });
    assert.ok(ratio > 0 && ratio <= dpr, mode + ' never supersamples');
    assert.ok(Math.floor(width * ratio) * Math.floor(height * ratio) <= limit);
    assert.ok(Math.max(width, height) * ratio <= 3840);
  }
}

for (const [width, height, dpr] of [[3840, 2160, 1], [3072, 1728, 1.25], [2560, 1440, 1.5], [1920, 1080, 2], [7680, 4320, 1]]) {
  for (const portrait of [false, true]) {
    const [w, h] = portrait ? [height, width] : [width, height];
    const { ratio } = plan({ mode: 'ultra', width: w, height: h, dpr });
    assert.deepEqual([Math.floor(w * ratio), Math.floor(h * ratio)], portrait ? [2160, 3840] : [3840, 2160]);
  }
}
const gpu = plan({ mode: 'ultra', maxSide: 2048 });
assert.equal(gpu.limited, true);
assert.equal(gpu.shadow, 2048);
assert.equal(gpu.ratio, 2048 / 3840);
// Multiplying 2048 / 2004 back by 2004 yields 2047.9999999999998.
const fractional = plan({ mode: 'ultra', maxSide: 2048, width: 2004, height: 1000, dpr: 2 });
assert.equal(fractional.ratio, 2048 / 2004);
assert.equal(fractional.limited, true, 'a fractional buffer width still reports the hardware cap');
assert.equal(plan({ ...small, mode: 'high', maxSide: 2048, dpr: 1 }).limited, false);

console.log('Graphics quality passed — preferences, automatic tiers, native 4K, compact and GPU limits, recovery.');
