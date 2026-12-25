// All three Foundry agents and their billable tools share ONE object, independent
// of existing daily NPC ledgers. Never derive an object name from a request.
const OBJECT = "repolis-trio-v1";
const ORIGIN = "https://trio-budget.internal";
const CEILING = 200_000_000; // integer micro-USD
const WEEK_ATTEMPTS = 35_000;
const MINUTE_ATTEMPTS = 30;
const LEASE_MS = 300_000;
const DAY = 86_400_000;
const weekOf = ms => Math.floor((ms + 3 * DAY) / (7 * DAY)); // Monday 00:00 UTC
const validId = id => typeof id === "string"
  && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
const validMax = n => Number.isSafeInteger(n) && n > 0 && n <= CEILING;
const validCharge = (n, maximum) => Number.isSafeInteger(n) && n >= 0 && n <= maximum;

function capFor(env) {
  const usd = env?.TRIO_WEEK_CAP_USD;
  if (typeof usd !== "string" && typeof usd !== "number") return 0;
  const match = /^(0|[1-9]\d{0,2})(?:\.(\d{1,6}))?$/.exec(String(usd));
  if (!match) return 0;
  const n = Number(match[1]) * 1_000_000 + Number((match[2] || "").padEnd(6, "0"));
  return validMax(n) ? n : 0;
}

// Pre-deployment verification was charged outside the DO. Seed that week's
// ledger once at creation. A restart or next Monday cannot charge it again.
function pilotDebit(env, week) {
  const monday = env.TRIO_PILOT_MONDAY;
  const micro = env.TRIO_PILOT_MICRO_USD;
  if (monday === undefined && micro === undefined) return 0;
  if (typeof monday !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(monday)
    || typeof micro !== "string" || !/^[1-9]\d{0,8}$/.test(micro) || !validMax(Number(micro))) return null;
  const date = new Date(monday + "T00:00:00Z");
  if (date.getUTCDay() !== 1 || date.toISOString().slice(0, 10) !== monday) return null;
  return weekOf(date.getTime()) === week ? Number(micro) : 0;
}

// A hold is paid in full up front. Only the DO-issued, single-use receipt
// permits a refund. Losing either response, a Worker crash, or an abandoned
// hold can reduce availability, never increase the remaining budget.
export class TrioBudgetGovernor {
  constructor(state, env) {
    this.env = env;
    this.storage = state.storage;
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS trio_ledger (
      week INTEGER PRIMARY KEY, cap INTEGER NOT NULL, charged INTEGER NOT NULL,
      attempts INTEGER NOT NULL, minute INTEGER NOT NULL, burst INTEGER NOT NULL
    )`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS trio_holds (
      id TEXT PRIMARY KEY, week INTEGER NOT NULL, maximum INTEGER NOT NULL, expires INTEGER NOT NULL
    )`);
  }

  #reserve(maximum, nonce, now) {
    const week = weekOf(now);
    const opening = pilotDebit(this.env, week);
    if (opening === null) return null;
    const minute = Math.floor(now / 60_000);
    const last = this.sql.exec("SELECT * FROM trio_ledger ORDER BY week DESC LIMIT 1").toArray()[0];
    if (last && (last.week > week || last.minute > minute)) return null;
    const cap = capFor(this.env);
    if (!last || last.week < week) {
      this.sql.exec("DELETE FROM trio_ledger WHERE week < ?", week - 1);
      this.sql.exec("INSERT INTO trio_ledger VALUES (?, ?, ?, 0, ?, 0)", week, cap, opening, minute);
    } else if (cap < last.cap) {
      // A stale isolate must not undo an operator's mid-week reduction.
      this.sql.exec("UPDATE trio_ledger SET cap = ? WHERE week = ?", cap, week);
    }
    const charged = this.sql.exec(`UPDATE trio_ledger SET charged = charged + ?,
        attempts = attempts + 1, burst = CASE WHEN minute = ? THEN burst + 1 ELSE 1 END,
        minute = ?
      WHERE week = ? AND charged >= 0 AND charged + ? <= cap AND cap <= ?
        AND attempts < ? AND (minute < ? OR burst < ?) RETURNING week`,
      maximum, minute, minute, week, maximum, cap, WEEK_ATTEMPTS, minute, MINUTE_ATTEMPTS).toArray();
    if (!charged.length) return null;
    const id = crypto.randomUUID();
    this.sql.exec("INSERT INTO trio_holds VALUES (?, ?, ?, ?)", id, week, maximum, now + LEASE_MS);
    return { id, week, maximum, nonce };
  }

  #settle(id, used) {
    const hold = this.sql.exec("SELECT * FROM trio_holds WHERE id = ?", id).toArray()[0];
    if (!hold || !validMax(hold.maximum) || !validCharge(used, hold.maximum)) return null;
    // Settle against the original week even if a new week has started.
    this.sql.exec(`UPDATE trio_ledger SET charged = charged - ? WHERE week = ?
      AND charged >= ? RETURNING week`, hold.maximum - used, hold.week, hold.maximum).one();
    this.sql.exec("DELETE FROM trio_holds WHERE id = ?", id);
    return { id, used };
  }

  async fetch(request) {
    const reserve = request.url === ORIGIN + "/reserve";
    if (request.method !== "POST" || (!reserve && request.url !== ORIGIN + "/settle")) {
      return new Response(null, { status: 404 });
    }
    const data = await request.json().catch(() => null);
    if (!data || Object.keys(data).length !== 2 || (reserve
      ? !validMax(data.maximum) || !validId(data.nonce)
      : !validId(data.id) || !validCharge(data.used, CEILING))) {
      return new Response(null, { status: 400 });
    }
    const result = this.storage.transactionSync(() => {
      const now = Date.now();
      // Expiration only removes refund capabilities. At most six minute
      // windows of holds can coexist, even if every settlement is lost.
      this.sql.exec("DELETE FROM trio_holds WHERE expires <= ?", now);
      return reserve ? this.#reserve(data.maximum, data.nonce, now) : this.#settle(data.id, data.used);
    });
    return result ? Response.json(result) : new Response(null, { status: 409 });
  }
}

async function command(binding, op, data) {
  const stub = binding.getByName ? binding.getByName(OBJECT) : binding.get(binding.idFromName(OBJECT));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3_000);
  try {
    const response = await stub.fetch(ORIGIN + "/" + op, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data), signal: controller.signal,
    });
    if (!response.ok) throw new Error("trio_budget_" + op + "_denied");
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// Call once per dispatch. The trusted Worker computes a conservative maximum
// covering all provider/tool charges, never a value from a browser or agent.
export async function withTrioBudget(env, maxMicroUsd, perform) {
  const binding = env?.TRIO_BUDGET;
  if (!binding || !validMax(maxMicroUsd) || maxMicroUsd > capFor(env)
    || pilotDebit(env, weekOf(Date.now())) === null || typeof perform !== "function") {
    throw new Error("trio_budget_invalid");
  }
  const nonce = crypto.randomUUID();
  const receipt = await command(binding, "reserve", { maximum: maxMicroUsd, nonce });
  if (!validId(receipt?.id) || receipt.nonce !== nonce || receipt.maximum !== maxMicroUsd
    || receipt.week !== weekOf(Date.now())) throw new Error("trio_budget_invalid_receipt");
  const result = await perform();
  if (!result || !Object.hasOwn(result, "value")) throw new Error("trio_budget_missing_result");
  const used = result.usedMicroUsd ?? maxMicroUsd;
  if (!validCharge(used, maxMicroUsd)) throw new Error("trio_budget_invalid_usage");
  const settled = await command(binding, "settle", { id: receipt.id, used });
  if (settled?.id !== receipt.id || settled.used !== used) throw new Error("trio_budget_unconfirmed");
  return result.value;
}
