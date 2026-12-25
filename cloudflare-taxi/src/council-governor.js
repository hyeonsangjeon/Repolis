// One settlement per session. Only the trusted Worker can access this binding.
// No IP, browser fingerprint, question, model output or tool arguments are stored.
import config from '../../council/council.config.json' with { type: 'json' };
import { maximum } from './starless.js';

const DAY = 86_400_000;
const HOST = 'https://council.internal';
const LIMIT = 3;
const COOLDOWN_MS = config.dials.PERSONAL_COOLDOWN_SEC * 1000;
export const DEADLINE_MS = Math.min(110, config.live_free.DEBATE_TIMEOUT_SEC) * 1000;
// Three openings + one optional tool continuation per sage + three rebuttals + chair.
export const MAX_CALLS = 10;
const HOLD = MAX_CALLS * maximum(false);

export function unavailable(reason = 'unavailable', now = Date.now()) {
  return {
    enabled:false, limit:LIMIT, remaining:null, reason,
    resetAt:new Date((Math.floor(now / DAY) + 1) * DAY).toISOString(),
  };
}

function ceiling(amount) {
  if (amount === undefined) return Infinity; // Additional gates beyond the mandatory weekly cap
  const parts = /^(0|[1-9]\d{0,6})(?:\.(\d{1,6}))?$/.exec(String(amount));
  if (!parts) return 0;
  const micros = Number(parts[1]) * 1e6 + Number((parts[2] || '').padEnd(6, '0'));
  return Math.floor(micros * config.budget.gate_ratio);
}

export class CouncilGovernor {
  constructor(state, env) {
    this.storage = state.storage;
    this.env = env;
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS council_claims (
      id TEXT PRIMARY KEY, who TEXT, started INTEGER, expires INTEGER, charged INTEGER
    )`);
    this.sql.exec('CREATE INDEX IF NOT EXISTS council_time ON council_claims(started)');
  }

  async fetch(request) {
    const {origin, pathname} = new URL(request.url);
    if (request.method !== 'POST' || origin !== HOST ||
        !['/status','/reserve','/finish'].includes(pathname)) return new Response(null, {status:400});
    const body = await request.json();
    if (typeof body?.who !== 'string' || !/^[a-f0-9]{64}$/.test(body.who)) return new Response(null, {status:400});
    const result = this.storage.transactionSync(() => this.run(pathname, body, Date.now()));
    return Response.json(result);
  }

  run(op, {who,id,used}, now) {
    const sql = this.sql;
    const day = Math.floor(now / DAY) * DAY;
    const date = new Date(now);
    const month = Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),1);
    const cooled = now - COOLDOWN_MS;
    if (op === '/finish') {
      if (typeof id !== 'string' || !Number.isSafeInteger(used) || used < 0 || used > HOLD) throw Error('invalid receipt');
      // Only a failure before any model dispatch can restore a turn. A lost
      // receipt retains the full hold. Settled/expired holds cannot be replayed.
      if (!used) sql.exec('DELETE FROM council_claims WHERE id=? AND who=? AND expires>?',id,who,now);
      else sql.exec('UPDATE council_claims SET expires=0, charged=? WHERE id=? AND who=? AND expires>?',used,id,who,now);
    }
    if (op === '/reserve') {
      // Keep yesterday's digest only while its rolling cooldown is active.
      sql.exec('DELETE FROM council_claims WHERE started<? AND started<=? AND expires<=?', month, cooled, now);
      sql.exec('UPDATE council_claims SET who=NULL WHERE who IS NOT NULL AND started<? AND started<=? AND expires<=?', day, cooled, now);
    }

    const {count,last} = sql.exec(`SELECT COUNT(*) FILTER (WHERE started>=?) AS count, MAX(started) AS last
      FROM council_claims WHERE who=? AND started>=?`,day,who,Math.min(day,cooled)).one();
    const totals = sql.exec(`SELECT
      COUNT(*) FILTER (WHERE started>=?) AS today,
      COUNT(*) FILTER (WHERE expires>?) AS active,
      COUNT(*) FILTER (WHERE started>?) AS burst,
      COALESCE(SUM(charged) FILTER (WHERE started>=?),0) AS daily,
      COALESCE(SUM(charged) FILTER (WHERE started>=?),0) AS monthly
      FROM council_claims`,day,now,now-60_000,day,month).one();
    const status = {...unavailable(null, now),enabled:true,remaining:Math.max(0,LIMIT-count)};
    const max = Number(this.env.COUNCIL_DAY_LIVE_MAX ?? config.budget.day_live_max);
    if (!status.remaining) status.reason = 'daily_count';
    else if (last !== null && last > cooled) {
      status.reason = 'cooldown';
      status.retryAt = new Date(last+COOLDOWN_MS).toISOString();
    } else if (!Number.isSafeInteger(max) || totals.today >= max ||
        totals.daily + HOLD > ceiling(this.env.COUNCIL_DAY_CAP_USD) ||
        totals.monthly + HOLD > ceiling(this.env.COUNCIL_MONTH_CAP_USD)) status.reason = 'budget';
    else if (totals.active >= config.dials.LIVE_CONCURRENCY_MAX ||
             totals.burst >= config.dials.BURST_THRESHOLD_PER_MIN) status.reason = 'busy';

    if (op !== '/reserve' || status.reason) return {status};
    const lease = crypto.randomUUID();
    sql.exec('INSERT INTO council_claims VALUES (?,?,?,?,?)',lease,who,now,now+DEADLINE_MS+30_000,HOLD);
    return {status:{...status,remaining:status.remaining-1},lease};
  }
}

export async function councilGate(env, ip) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw',encoder.encode(env.COUNCIL_SALT),
    {name:'HMAC',hash:'SHA-256'},false,['sign']);
  const digest = await crypto.subtle.sign('HMAC',key,encoder.encode('council/'+ip));
  const who = Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  const stub = env.COUNCIL_GOVERNOR.getByName('repolis-council-v1');
  return async (op,id,used) => {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),3000);
    try {
      const r = await stub.fetch(HOST+'/'+op,{method:'POST',signal:controller.signal,
        headers:{'Content-Type':'application/json'},body:JSON.stringify({who,id,used})});
      if (!r.ok) throw Error('council gate');
      const {status,lease} = await r.json();
      if (status?.enabled !== true || status.limit !== LIMIT || !Number.isInteger(status.remaining) ||
          status.remaining < 0 || status.remaining > LIMIT ||
          (op === 'reserve' && !status.reason && !/^[0-9a-f-]{36}$/.test(lease))) throw Error('council receipt');
      return {status,lease};
    } finally { clearTimeout(timer); }
  };
}
