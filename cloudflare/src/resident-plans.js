import {advancePlans,plansValid} from '../../assets/resident-plans.js';

// One private town Durable Object owns this row. Its scheduler supplies trusted
// public facts. Reading the paper never advances time, calls a model or writes.
export class ResidentPlans {
  constructor(sql) {
    this.sql=sql;
    sql.exec(`CREATE TABLE IF NOT EXISTS resident_plans (
      id INTEGER PRIMARY KEY CHECK(id=1), book TEXT NOT NULL CHECK(length(book)<=12288))`);
  }

  read() {
    const row=this.sql.exec('SELECT book FROM resident_plans WHERE id=1').toArray()[0];
    if (!row) return null;
    const state=JSON.parse(row.book);
    // Preserve an incompatible save rather than silently overwriting it.
    if (!plansValid(state)) throw new Error('invalid resident book');
    return state;
  }

  advance(ms,options) {
    // No await between observing and replacing the complete snapshot. A
    // duplicate alarm or a failed write cannot award friendship twice.
    const previous=this.read();
    const state=advancePlans(previous,ms,options);
    if (state.rev!==previous?.rev) {
      if (!plansValid(state)) throw new Error('invalid resident transition');
      this.sql.exec('INSERT INTO resident_plans (id,book) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET book=excluded.book',
        JSON.stringify(state));
    }
    return state;
  }
}
