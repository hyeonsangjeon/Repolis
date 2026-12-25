import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { TrioBudgetGovernor, withTrioBudget } from "../src/trio-budget.js";

// Exercise actual SQL including rollback. The fake namespace never uses fetch
// outside this process. No Azure credentials or external service are involved.
function fixture(t, cap = "200") {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  let now = Date.UTC(2027, 0, 3, 23, 59, 30); // Sunday
  t.mock.method(Date, "now", () => now);
  const rows = sql => db.prepare(sql).all();
  const state = { storage: {
    sql: { exec(sql, ...args) {
      const result = db.prepare(sql).all(...args);
      return {
        toArray: () => result,
        one() { assert.equal(result.length, 1); return result[0]; },
      };
    } },
    transactionSync(run) {
      db.exec("BEGIN");
      try { const result = run(); db.exec("COMMIT"); return result; }
      catch (error) { db.exec("ROLLBACK"); throw error; }
    },
  } };
  const env = {
    TRIO_WEEK_CAP_USD: cap,
    TRIO_BUDGET: { getByName(name) {
      assert.equal(name, "repolis-trio-v1");
      return { fetch(url, options) { return governor.fetch(new Request(url, options)); } };
    } },
  };
  let governor = new TrioBudgetGovernor(state, env);
  return {
    db, env,
    tick(ms) { now += ms; },
    restart() { governor = new TrioBudgetGovernor(state, env); },
    ledger: () => rows("SELECT * FROM trio_ledger ORDER BY week DESC"),
    holds: () => rows("SELECT * FROM trio_holds"),
    send: (op, body) => governor.fetch(new Request("https://trio-budget.internal/" + op, {
      method: "POST", body: JSON.stringify(body),
    })),
    pay: (max, perform = async () => ({ value: "ok" })) => withTrioBudget(env, max, perform),
  };
}

test("pre-deployment charges reduce only their UTC Monday week, exactly once", async t => {
  const f = fixture(t, "0.000020");
  f.tick(-7 * 86_400_000); // Sunday, 2026-12-27
  f.env.TRIO_PILOT_MONDAY = "2026-12-21";
  f.env.TRIO_PILOT_MICRO_USD = "13";
  await assert.rejects(f.pay(8), /reserve_denied/);
  assert.equal(f.ledger()[0].charged, 13);
  assert.equal(f.ledger()[0].attempts, 0);
  await f.pay(7, () => ({ value: true, usedMicroUsd: 2 }));
  f.restart();
  await f.pay(5);
  assert.equal(f.ledger()[0].charged, 20);
  await assert.rejects(f.pay(1), /reserve_denied/);
  f.tick(30_000);
  await f.pay(20);
  assert.deepEqual(f.ledger().map(row => row.charged), [20, 20]);
});

test("operator verification reduces an open week's available budget once, and rolls off Monday", async t => {
  const f = fixture(t, "0.000030");
  f.env.TRIO_PILOT_MONDAY = "2026-12-28";
  f.env.TRIO_PILOT_MICRO_USD = "5";
  await f.pay(10);
  f.env.TRIO_VERIFICATION_MONDAY = "2026-12-28";
  await assert.rejects(f.pay(1), /reserve_denied/);
  f.env.TRIO_VERIFICATION_MICRO_USD = "7";
  const available = async maximum => (await (await f.send("available", { maximum })).json()).available;
  assert.equal(await available(9), false);
  await assert.rejects(f.pay(9), /reserve_denied/);
  await f.pay(3);
  f.restart();
  await f.pay(5);
  assert.equal(f.ledger()[0].charged, 23);
  assert.equal(await available(1), false);
  f.tick(30_000);
  assert.equal(await available(30), true);
  await f.pay(30);
});

test("partial or malformed pilot charges block reservations even outside the pilot week", async t => {
  const f = fixture(t);
  const monday = "2026-12-21";
  for (const [day, micro] of [[undefined, "1"], [monday, undefined], ["2026-12-22", "1"],
    ["2026-02-30", "1"], ["2026-13-01", "1"], [null, null], ["", ""], [monday, "0"],
    [monday, 1], [monday, "-1"], [monday, "1e3"], [monday, "1.1"], [monday, "200000001"]]) {
    f.env.TRIO_PILOT_MONDAY = day;
    f.env.TRIO_PILOT_MICRO_USD = micro;
    await assert.rejects(f.pay(1), /invalid/);
    assert.equal((await f.send("reserve", { maximum: 1, nonce: crypto.randomUUID() })).status, 409);
  }
  assert.equal(f.ledger().length, 0);
});

test("the three roles compete for the same dollars before dispatch under concurrency", async t => {
  const f = fixture(t);
  const calls = [];
  const gate = Promise.withResolvers();
  const first = f.pay(100_000_000, async () => {
    calls.push("rin");
    await gate.promise;
    return { value: "not stored", usedMicroUsd: 7 };
  });
  const rest = await Promise.allSettled(["nari", "vega", "tool"].map(role =>
    f.pay(100_000_000, async () => { calls.push(role); return { value: role, usedMicroUsd: null }; })));
  assert.equal(rest.filter(x => x.status === "fulfilled").length, 1);
  assert.equal(calls.length, 2);
  assert.equal(f.ledger()[0].charged, 200_000_000);
  assert.equal(f.holds().length, 1);
  f.restart();
  await assert.rejects(f.pay(1), /reserve_denied/);
  gate.resolve();
  assert.equal(await first, "not stored");
  assert.equal(f.ledger()[0].charged, 100_000_007);
  assert.equal(await f.pay(99_999_993), "ok");
  await assert.rejects(f.pay(1), /reserve_denied/);
  assert.equal(f.holds().length, 0);
  assert.doesNotMatch(JSON.stringify(f.ledger()), /not stored|rin|nari|vega|tool/);
});

test("missing binding, invalid limits, unknown estimates and forged receipts never dispatch", async t => {
  const f = fixture(t);
  let attempts = 0;
  const perform = () => { attempts++; return { value: 1 }; };
  const pay = (env, maximum = 1) => withTrioBudget(env, maximum, perform);
  for (const cap of [undefined, null, {}, " 1", 201, "200.000001", "0", "-2", true, 1e-7, "0x32", "2e2"]) {
    await assert.rejects(pay({ ...f.env, TRIO_WEEK_CAP_USD: cap }), /invalid/);
  }
  for (const maximum of [null, undefined, 0, -1, 1.01, "1", NaN, Infinity, 200_000_001]) {
    await assert.rejects(withTrioBudget(f.env, maximum, perform), /invalid/);
  }
  await assert.rejects(pay({ TRIO_WEEK_CAP_USD: "1" }), /invalid/);
  const get = f.env.TRIO_BUDGET.getByName;
  for (const field of ["week", "id", "nonce", "maximum"]) {
    f.env.TRIO_BUDGET.getByName = name => ({
      async fetch(...args) {
        const result = await (await get(name).fetch(...args)).json();
        return Response.json({ ...result, [field]: null });
      },
    });
    await assert.rejects(pay(f.env), /invalid_receipt/);
  }
  assert.equal(attempts, 0);
  assert.equal(f.ledger()[0].charged, 4);
});

test("the governor controls time, cap and one-use refunds independently of caller data", async t => {
  const f = fixture(t, "0.000017");
  const reserve = { maximum: 17, nonce: crypto.randomUUID() };
  for (const key of ["now", "week", "cap", "prompt", "id"]) {
    assert.equal((await f.send("reserve", { ...reserve, [key]: 0 })).status, 400);
  }
  assert.equal((await f.send("reserve", { ...reserve, maximum: 18 })).status, 409);
  const { id } = await (await f.send("reserve", reserve)).json();
  assert.equal((await f.send("release", { id, used: 0 })).status, 404);
  assert.equal((await f.send("settle", { id: crypto.randomUUID(), used: 0 })).status, 409);
  assert.equal((await f.send("settle", { id, used: 18 })).status, 409);
  assert.equal((await f.send("settle", { id, used: -1 })).status, 400);
  assert.equal(f.ledger()[0].charged, 17);
  assert.equal((await f.send("settle", { id, used: 5 })).status, 200);
  assert.equal((await f.send("settle", { id, used: 0 })).status, 409);
  assert.equal(f.ledger()[0].charged, 5);
  f.env.TRIO_WEEK_CAP_USD = "0.000006";
  await assert.rejects(f.pay(2), /reserve_denied/);
  f.env.TRIO_WEEK_CAP_USD = "200";
  await assert.rejects(f.pay(2), /reserve_denied/);
  await f.pay(1);
});

test("Monday rollover, stale worker clock and late settlement never credit the next week", async t => {
  const f = fixture(t, "2");
  const pending = await (await f.send("reserve", { maximum: 2_000_000, nonce: crypto.randomUUID() })).json();
  f.tick(29_999);
  await assert.rejects(f.pay(1), /reserve_denied/);
  f.tick(1);
  await f.pay(2_000_000);
  assert.equal((await f.send("settle", { id: pending.id, used: 1 })).status, 200);
  assert.deepEqual(f.ledger().map(row => row.charged), [2_000_000, 1]);
  await assert.rejects(f.pay(1), /reserve_denied/);
  f.tick(-1);
  await assert.rejects(f.pay(1), /reserve_denied/);
  f.tick(7 * 86_400_000 + 1);
  await f.pay(3);
  assert.deepEqual(f.ledger().map(row => row.charged), [3, 2_000_000]);
});

test("an acknowledgement delayed into a new week cannot trigger a stale or duplicate dispatch", async t => {
  const f = fixture(t, "0.000001");
  const get = f.env.TRIO_BUDGET.getByName;
  f.env.TRIO_BUDGET = {
    idFromName: name => name,
    get: name => ({
      async fetch(...args) {
        const ack = await get(name).fetch(...args);
        f.tick(30_000);
        return ack;
      },
    }),
  };
  let calls = 0;
  const perform = () => { calls++; return { value: 1 }; };
  await assert.rejects(f.pay(1, perform), /invalid_receipt/);
  assert.equal(calls, 0);
  assert.equal(await f.pay(1, perform), 1);
  assert.equal(calls, 1);
  assert.deepEqual(f.ledger().map(row => row.charged), [1, 1]);
});

test("unknown or malformed usage, errors and orphaned requests never refund money", async t => {
  const f = fixture(t);
  f.tick(60_000);
  await f.pay(1);
  await f.pay(2, () => ({ value: true, usedMicroUsd: null }));
  await assert.rejects(f.pay(3, () => { throw new Error("provider error"); }), /provider/);
  await assert.rejects(f.pay(4, () => ({})), /missing_result/);
  for (const usedMicroUsd of [-1, 6, "1", NaN, true, 0.5]) {
    await assert.rejects(f.pay(5, () => ({ value: "x", usedMicroUsd })), /invalid_usage/);
  }
  const [lost] = f.holds();
  assert.equal(f.ledger()[0].charged, 40);
  f.tick(300_000);
  assert.equal((await f.send("settle", { id: lost.id, used: 0 })).status, 409);
  assert.equal(f.holds().length, 0);
  assert.equal(f.ledger()[0].charged, 40);
});

test("SQL failure before dispatch rolls back and failed settlement retains the full hold", async t => {
  const f = fixture(t);
  let dispatched = 0;
  const perform = () => { dispatched++; return { value: 1, usedMicroUsd: 1 }; };
  f.db.exec("CREATE TRIGGER broken BEFORE INSERT ON trio_holds BEGIN SELECT RAISE(ABORT, 'offline'); END");
  await assert.rejects(f.pay(100, perform), /offline/);
  assert.equal(dispatched, 0);
  assert.equal(f.ledger().length, 0);
  f.db.exec("DROP TRIGGER broken");
  f.db.exec("CREATE TRIGGER broken BEFORE DELETE ON trio_holds BEGIN SELECT RAISE(ABORT, 'offline'); END");
  await assert.rejects(f.pay(100, perform), /offline/);
  assert.equal(dispatched, 1);
  assert.equal(f.ledger()[0].charged, 100);
  assert.equal(f.holds().length, 1);
});

test("minute and weekly dispatch limits survive restart and zero-cost settlement", async t => {
  const f = fixture(t);
  f.tick(60_000);
  const free = () => ({ value: null, usedMicroUsd: 0 });
  for (let i = 0; i < 30; i++) await f.pay(1, free);
  f.restart();
  await assert.rejects(f.pay(1, free), /reserve_denied/);
  f.tick(60_000);
  f.db.exec("UPDATE trio_ledger SET attempts = 34999");
  await f.pay(1, free);
  f.tick(60_000);
  await assert.rejects(f.pay(1, free), /reserve_denied/);
  assert.equal(f.ledger()[0].attempts, 35_000);
  assert.equal(f.ledger()[0].charged, 0);
});
