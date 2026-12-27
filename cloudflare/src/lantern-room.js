import { BOAT_LIMIT, LOCK_COUNT, code, houseId, mark, pattern, seoulDay, seoulWeek, token } from '../../assets/lantern-protocol.js';

const DAY = 86400000;
const DAILY_CAP = 512;
const PAIR_CAP = 64;
const random = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;

function chart(house) {
  // Every route asks both players to change their input. The double-hop
  // house only accepts single/double signals on its three-mark keepsake.
  const symbols = house === 1 ? 2 : 3;
  const a = random(symbols), b = (a + 1 + random(symbols - 1)) % symbols;
  const route = [a, b, house === 1 ? random(2) : 3 - a - b];
  while (route.length < LOCK_COUNT) route.push((route.at(-1) + 1 + random(2)) % 3);
  const first = random(2);
  const gates = route.map((target, i) => {
    const options = [target, (target + 1 + random(2)) % 3];
    const side = i === 0 ? first : i === 1 ? 1 - first : random(2);
    return side ? options.reverse() : options;
  });
  return { route, gates };
}

// The room never imports, stores or transmits a guest ID. The private claim
// is known only to the sender. The public boat ID is generated separately.
const fields = {
  list: ['claim'], send: ['claim', 'house', 'pattern'], answer: ['claim', 'id', 'pattern'],
  host: [], join: ['code'], hint: ['code', 'turn', 'symbol'], steer: ['code', 'turn', 'side'], leave: []
};
function valid(m) {
  if (!Number.isSafeInteger(m.rid) || m.rid < 1 || typeof m.op !== 'string' || !Object.hasOwn(fields, m.op)) return false;
  // Older clients and an invite cancelled before its ACK have no code.
  if (m.op === 'leave' && Object.hasOwn(m, 'code')) return Object.keys(m).length === 4 && code(m.code);
  const keys = fields[m.op];
  if (Object.keys(m).length !== 3 + keys.length || keys.some(k => !Object.hasOwn(m, k))) return false;
  switch (m.op) {
    case 'list': return m.claim === '' || token(m.claim);
    case 'send': return token(m.claim) && houseId(m.house) && pattern(m.pattern, m.house);
    case 'answer': return (m.claim === '' || token(m.claim)) && token(m.id) && pattern(m.pattern);
    case 'join': return code(m.code);
    case 'hint': case 'steer':
      return code(m.code) && Number.isSafeInteger(m.turn) && m.turn >= 0 &&
        (m.op === 'hint' ? mark(m.symbol) : m.side === 0 || m.side === 1);
    default: return true;
  }
}
function spend(bucket, now, limit, cost) {
  if (!bucket.reset || now >= bucket.reset) Object.assign(bucket, { reset: now + 60000, credits: limit });
  if (bucket.credits < cost) return false;
  bucket.credits -= cost;
  return true;
}
function emit(ws, body, rid = 0) {
  try { ws.send(JSON.stringify({ t: 'lantern', rid, ...body })); } catch { /* disconnected */ }
}
function publicBoat({ id, day, house, pattern }) {
  return { id, day, house, pattern: Array.from(pattern, Number) };
}

export class LanternRoom {
  constructor(sql) {
    this.sql = sql;
    this.rooms = new Map();
    this.seats = new Map();
    this.budget = {};
    this.retryAt = 0;
  }

  receive(ws, session, m, now) {
    const rid = Number.isSafeInteger(m.rid) && m.rid > 0 ? m.rid : 0;
    if (!valid(m)) return emit(ws, { error: 'invalid' }, rid);
    // An exit always succeeds, even when this minute's tickets are spent.
    if (m.op === 'leave') {
      if (!m.code || m.code === this.seats.get(ws)?.code) this.depart(ws);
      return emit(ws, { left: true }, rid);
    }
    const cost = ['send', 'answer', 'host', 'join'].includes(m.op) ? 6 : 1;
    if (!spend(session, now, 96, cost) || !spend(this.budget, now, 1800, cost))
      return emit(ws, { error: 'busy' }, rid);
    if (Object.hasOwn(m, 'claim')) {
      if (now < this.retryAt) return emit(ws, { error: 'offline' }, rid);
      try { return emit(ws, this.relay(session, m, now), rid); }
      catch {
        this.unavailable(now);
        return emit(ws, { error: 'offline' }, rid);
      }
    }
    this.pair(ws, m, now);
  }

  unavailable(now) {
    // Drop obsolete receipts immediately. Avoid a reload of every row on
    // every retry while storage is over quota. Pair play remains available.
    this.retryAt = now + 5000;
    this.day = this.boats = this.lit = null;
  }

  // The first relay request of each KST day compacts last week's aggregate.
  // Keep pending boats through the following day, and receipts through the
  // day after delivery. At most three daily batches + seven aggregate rows.
  load(now) {
    const day = seoulDay(now);
    if (day === this.day) return;
    const week = seoulWeek(now), yesterday = seoulDay(now - DAY);
    const sql = this.sql;
    sql.exec(`CREATE TABLE IF NOT EXISTS lantern_boats (
      id TEXT PRIMARY KEY, day TEXT NOT NULL, claim TEXT UNIQUE NOT NULL,
      house INTEGER NOT NULL, pattern TEXT NOT NULL, done TEXT)`);
    sql.exec('CREATE TABLE IF NOT EXISTS lantern_lights (house INTEGER PRIMARY KEY, week TEXT NOT NULL)');
    sql.exec('DELETE FROM lantern_lights WHERE week <> ?', week);
    sql.exec(`INSERT OR IGNORE INTO lantern_lights (house, week)
              SELECT DISTINCT house, ? FROM lantern_boats WHERE done >= ?`, week, week);
    sql.exec('DELETE FROM lantern_boats WHERE day < ? AND (done IS NULL OR done < ?)', yesterday, yesterday);
    this.lit = new Set(sql.exec('SELECT house FROM lantern_lights WHERE week = ?', week).toArray().map(r => r.house));
    this.boats = sql.exec('SELECT * FROM lantern_boats ORDER BY rowid LIMIT ?', DAILY_CAP * 3).toArray();
    this.count = this.boats.filter(b => b.day === day).length;
    this.day = day;
    this.week = week;
  }

  relay(session, m, now) {
    this.load(now);
    const day = this.day;
    let mine = m.claim ? this.boats.find(b => b.claim === m.claim) : null;
    const own = b => b === mine || b.id === session.last;
    if (m.op === 'send') {
      if (mine || this.boats.some(b => own(b) && !b.done)) return { error: 'pending' };
      if (this.count >= DAILY_CAP) return { error: 'busy' };
      const id = crypto.randomUUID().replaceAll('-', ''), seq = m.pattern.join('');
      this.sql.exec('INSERT INTO lantern_boats(id, day, claim, house, pattern) VALUES(?, ?, ?, ?, ?)',
        id, day, m.claim, m.house, seq);
      session.last = id;
      mine = { id, day, claim: m.claim, house: m.house, pattern: seq, done: null };
      this.boats.push(mine);
      this.count++;
    }
    if (m.op === 'answer') {
      const boat = this.boats.find(b => b.id === m.id);
      if (!boat || own(boat) || boat.done) return { error: 'gone' };
      if (m.pattern.join('') !== boat.pattern) return { error: 'wrong' };
      // One synchronous update in the single-writer DO. A second player
      // trying the same gate gets 'gone' rather than a duplicate reward.
      const changed = this.sql.exec('UPDATE lantern_boats SET done = ? WHERE id = ? AND done IS NULL RETURNING id', day, boat.id);
      if (!changed.toArray().length) {
        this.day = null;
        return { error: 'gone' };
      }
      boat.done = day;
      this.lit.add(boat.house);
    }
    const boats = [];
    for (const b of this.boats) {
      if (!own(b) && !b.done) boats.push(publicBoat(b));
      if (boats.length >= BOAT_LIMIT) break;
    }
    return { day, week: this.week, lit: [...this.lit].sort(), boats,
      mine: mine ? { ...publicBoat(mine), done: !!mine.done, doneDay: mine.done } : null };
  }

  // Lock rooms live only while their sockets do. The navigator alone sees
  // the star chart. The pilot sees two gates and only the sent signal.
  destination(now) {
    if (now < this.retryAt) return 0;
    try {
      this.load(now);
      const open = [0, 1, 2, 3, 4, 5, 6].filter(i => !this.lit.has(i));
      const underway = new Set([...this.rooms.values()].map(r => r.house));
      return open.find(i => !underway.has(i)) ?? open[0] ?? 0;
    } catch {
      this.unavailable(now);
      return 0;
    }
  }

  victory(room, now) {
    const house = room.house, sequence = room.route.slice(0, 3);
    let shared = null;
    if (now < this.retryAt) return { house, sequence, shared };
    try {
      this.load(now);
      if (!this.lit.has(house)) {
        this.sql.exec('INSERT OR REPLACE INTO lantern_lights (house, week) VALUES(?, ?)', house, this.week);
        this.lit.add(house);
      }
      shared = { day: this.day, week: this.week, lit: [...this.lit].sort() };
    } catch {
      // A storage outage must not prevent the two players receiving their
      // personal signal and window. Do not claim a shared light until saved.
      this.unavailable(now);
    }
    return { house, sequence, shared };
  }

  pair(ws, m, now) {
    const fail = error => emit(ws, { error }, m.rid);
    const ended = this.expire(now, ws);
    if (ended && m.op !== 'host' && m.op !== 'join') return fail(ended);
    let room = this.seats.get(ws);
    if (m.op === 'host') {
      if (room || this.rooms.size >= PAIR_CAP) return fail('busy');
      const key = String(100000 + random(900000));
      if (this.rooms.has(key)) return fail('busy');
      room = { code: key, nav: ws, expires: now + 120000, turn: 0, step: 0 };
      this.rooms.set(key, room);
      this.seats.set(ws, room);
      return emit(ws, { code: key, role: 'nav', ms: 120000, phase: 'waiting' }, m.rid);
    }
    if (m.op === 'join') {
      if (room) return fail('busy');
      room = this.rooms.get(m.code);
      if (!room || room.pilot) return fail('gone');
      room.pilot = ws;
      this.seats.set(ws, room);
      room.expires = now + 240000;
      room.house = this.destination(now);
      Object.assign(room, chart(room.house), { steering: false });
    } else {
      if (!room || room.code !== m.code || !room.pilot) return fail('gone');
      if (m.turn !== room.turn || (m.op === 'hint') !== (room.nav === ws) ||
          (m.op === 'steer') !== room.steering) return fail('invalid');
      const target = room.route[room.step];
      const correct = (room.steering ? room.gates[room.step][m.side] : m.symbol) === target;
      room.fault = !correct;
      if (correct && room.steering) room.step++;
      room.steering = correct && !room.steering;
      room.turn++;
    }
    const won = room.step === LOCK_COUNT;
    const state = { code: room.code, turn: room.turn, step: room.step, ms: room.expires - now,
      phase: won ? 'won' : room.steering ? 'steer' : 'hint', fault: !!room.fault };
    if (won) Object.assign(state, this.victory(room, now));
    for (const seat of [room.nav, room.pilot]) {
      const detail = seat === room.nav ? { role: 'nav', route: room.route } : {
        role: 'pilot', gates: room.gates[room.step], symbol: room.steering ? room.route[room.step] : null
      };
      emit(seat, { ...state, ...detail }, seat === ws ? m.rid : 0);
    }
    if (won) this.clear(room);
  }

  clear(room) {
    this.rooms.delete(room.code);
    this.seats.delete(room.nav);
    if (room.pilot) this.seats.delete(room.pilot);
  }
  depart(ws) {
    const room = this.seats.get(ws);
    if (!room) return;
    const other = room.nav === ws ? room.pilot : room.nav;
    if (other) emit(other, { error: 'left', code: room.code });
    this.clear(room);
  }
  expire(now, requester) {
    let ended;
    for (const room of this.rooms.values()) {
      // A close/error callback may still be queued when the last stroke
      // arrives. Never credit a game that has already lost one of its seats.
      const error = room.expires <= now ? 'timeout' :
        room.nav.readyState > 1 || room.pilot?.readyState > 1 ? 'left' : null;
      if (!error) continue;
      this.clear(room);
      for (const seat of [room.nav, room.pilot]) {
        if (!seat || seat.readyState > 1) continue;
        // The triggering player gets one correlated response, not a push
        // followed by a second, conflicting 'gone' on the same request.
        if (seat === requester) ended = error;
        else emit(seat, { error, code: room.code });
      }
    }
    return ended;
  }
}
