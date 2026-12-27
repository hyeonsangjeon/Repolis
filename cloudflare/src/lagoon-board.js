import { boards, rankDay, validMark } from '../../assets/lagoon-ranking.js';

// The world DO is the only writer. Keep a bounded, sorted view per game so
// opening the board (including your own rank) never scans SQL on every read.
const CAPACITY = 2000;
const FIELDS = new Set(['t', 'rid', 'game', 'day', 'player', 'mark']);
const order = (a, b) => b.a - a.a || b.b - a.b || a.alias - b.alias;

function spend(budget, now, credits, cost) {
  if (!budget.until || now >= budget.until) {
    budget.until = now + 60000;
    budget.left = credits;
  }
  if (budget.left < cost) return false;
  budget.left -= cost;
  return true;
}

export class LagoonBoard {
  constructor(sql) {
    this.sql = sql;
    this.games = new Map();
    this.budget = {};
    this.retryAt = 0;
  }

  request(session, m, now) {
    const day = rankDay(now);
    const rid = Number.isSafeInteger(m.rid) && m.rid > 0 ? m.rid : 0;
    const game = boards.includes(m.game) ? m.game : '';
    const reply = { t: 'lagoon', rid, game, day };
    const { player, mark } = m;
    const write = Object.hasOwn(m, 'mark');
    if (!rid || !game || Object.keys(m).some(k => !FIELDS.has(k)) ||
        typeof m.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.day) ||
        typeof player !== 'string' || ((write || player !== '') && !/^[a-f0-9]{32}$/.test(player)) ||
        (write && !validMark(game, mark))) return { ...reply, error: 'invalid' };
    if (m.day !== day) return { ...reply, error: 'day' };
    if (now < this.retryAt) return { ...reply, error: 'offline' };

    // Only one publishing identity per connection per day. Never attach the
    // token to a peer (the presence protocol broadcasts peers to the room).
    const cost = write ? 5 : 1;
    if ((write && session.day === day && session.player !== player) ||
        !spend(session, now, 90, cost) || !spend(this.budget, now, 300, cost))
      return { ...reply, error: 'busy' };
    try {
      const records = this.load(game, day);
      let mine = player ? records.find(row => row.player === player) : null;
      if (write) {
        const [a, b] = mark;
        if (!mine && records.length >= CAPACITY) return { ...reply, error: 'busy' };
        if (!mine || a > mine.a || (a === mine.a && b > mine.b)) {
          const alias = mine?.alias ?? records.length + 1;
          this.sql.exec('INSERT OR REPLACE INTO lagoon_best (day, game, player, alias, a, b) VALUES (?, ?, ?, ?, ?, ?)',
            day, game, player, alias, a, b);
          if (!mine) {
            mine = { player, alias };
            records.push(mine);
          }
          mine.a = a;
          mine.b = b;
          records.sort(order);
        }
        // A full board or a failed SQL write never consumes this socket's
        // publishing identity for the day.
        session.day = day;
        session.player = player;
      }
      // The first matching score is the shared rank. Alias only orders
      // equal scores for the ten visible places and never breaks a tie.
      const project = ({ a, b, alias }) => ({
        rank: records.findIndex(row => row.a === a && row.b === b) + 1,
        alias, mark: [a, b],
      });
      return { ...reply, total: records.length, rows: records.slice(0, 10).map(project),
        mine: mine ? project(mine) : null };
    } catch {
      this.games.clear();
      this.retryAt = now + 5000;
      return { ...reply, error: 'offline' };
    }
  }

  load(game, day) {
    // No alarm and no counter migration. The first valid request after
    // midnight KST removes all older results, including their daily tokens.
    if (day !== this.day) {
      this.games.clear();
      this.sql.exec(`CREATE TABLE IF NOT EXISTS lagoon_best (
        day TEXT NOT NULL, game TEXT NOT NULL, player TEXT NOT NULL,
        alias INTEGER NOT NULL, a INTEGER NOT NULL, b INTEGER NOT NULL,
        PRIMARY KEY(game, player))`);
      this.sql.exec('DELETE FROM lagoon_best WHERE day <> ?', day);
      this.day = day;
    }
    if (!this.games.has(game)) {
      const rows = this.sql.exec('SELECT player, alias, a, b FROM lagoon_best WHERE game = ? AND day = ? LIMIT ?',
        game, day, CAPACITY).toArray();
      this.games.set(game, rows.sort(order));
    }
    return this.games.get(game);
  }
}
