// Only a visitor's explicit choice persists. The governor and all GPU limits are session-local.
const preferenceKey = 'repolisGraphicsMode';
const budgets = Object.freeze({ eco: 1600000, balanced: 3200000, high: 5500000, ultra: 3840 * 2160 });
export const isGraphicsMode = value => typeof value === 'string' && (value === 'auto' || Object.hasOwn(budgets, value));

export function readGraphicsMode(host) {
  try {
    const value = host.localStorage.getItem(preferenceKey);
    return { mode: isGraphicsMode(value) ? value : 'auto', saved: true };
  } catch {
    return { mode: 'auto', saved: false };
  }
}

export function saveGraphicsMode(host, mode) {
  if (!isGraphicsMode(mode)) return false;
  try {
    host.localStorage.setItem(preferenceKey, mode);
    return true;
  } catch {
    return false;
  }
}

// Reuse the town's sustained frame-time decisions, including warm-up, idle
// exclusion and recovery dwell. Native 4K is always an explicit choice.
export function graphicsPlan({ mode, tier, compact, fine, width, height, dpr, maxSide, fallback }) {
  const auto = tier >= 2 ? 'eco' : tier === 1 || compact ? 'balanced' : 'high';
  const requested = isGraphicsMode(mode) && mode !== 'auto' ? mode : auto;
  const capped = compact && (requested === 'high' || requested === 'ultra');
  const effective = fallback ? 'eco' : capped ? 'balanced' : requested;
  const eco = effective === 'eco', ultra = effective === 'ultra';
  const detail = effective === 'high' || ultra;
  // Never upsample. Preserve aspect ratio on high-DPI, portrait and ultra-wide displays.
  const density = eco ? (compact ? 1 : .85) : detail ? Infinity : fine ? 1 : 1.25;
  const sideLimit = Math.min(maxSide, 3840) / Math.max(width, height);
  const ratio = Math.min(dpr > 0 ? dpr : 1, density, Math.sqrt(budgets[effective] / (width * height)), sideLimit);
  return {
    effective, ratio, limited: capped || !!fallback || (maxSide < 3840 && ratio === sideLimit),
    shadow: Math.min(maxSide, eco ? 1024 : ultra ? 3072 : 2048),
    glowScale: eco ? .75 : ultra ? 1.3 : detail ? 1.12 : 1,
    detail, eco, ultra
  };
}
