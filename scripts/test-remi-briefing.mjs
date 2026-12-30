import assert from 'node:assert/strict';
import {briefing,readPull,pullFacts} from '../assets/remi-briefing.js';

const day='2027-01-01',prior='2026-12-31',repo='Repolis',number=7;
const book={houses:new Set([repo]),state:{day,signals:[]},patrol:null};
assert.equal(briefing(book,null,true).line,'');
const event={day,repo,number,kind:'pr'},checkedAt='2026-12-31T15:04:00Z';
book.patrol={repo,items:0,checkedAt};
assert(briefing(book,null,true).empty);
book.state.signals=[{...event,day:prior},{...event,day:'2026-12-30'},event,
  {...event,kind:'ci'},{...event,number:-1},{...event,number:4,kind:'first'},
  {...event,repo:'unknown'},{...event,repo:'..'},{...event,number:5,kind:'bot'}];
let result=briefing(book,null,false);
assert.equal(result.rows.length,2);
assert.equal(result.rows[0].kind,'ci');
assert.equal(result.yesterday.length,1);
assert.match(result.line,/failed check on Repolis #7/);
const inspection={repo,checkedAt,focus:7,items:[{number,ci:'pass',dependabot:true}]};
result=briefing(book,inspection,true);
assert.match(result.line,/Dependabot PR/);
assert.equal(result.rows[0].ci,'pass');
assert.equal(result.rows[0].url,'https://github.com/hyeonsangjeon/Repolis/pull/7');
book.state.signals.push({...event,kind:'merge'});
result=briefing(book,inspection,true);
assert.match(result.line,/어제.*#7.*합쳐/);
assert.equal(result.rows[0].kind,'merge');
const target={full_name:'hyeonsangjeon/Repolis',visibility:'public',private:false};
const data={base:{repo:target},number,html_url:result.rows[0].url,state:'open',merged:false,
  title:'Hello\u202E village',additions:1,deletions:4,changed_files:2,body:'hidden',updated_at:checkedAt};
assert.deepEqual(pullFacts(data,repo,number),{title:'Hello  village',state:'open',files:2,added:1,removed:4,updated:checkedAt});
for(const extra of [{number:8},{html_url:'https://example.com'},{base:{repo:{...target,private:true}}},
  {base:{repo:{...target,visibility:'internal'}}},{merged:true},{deletions:-3},{updated_at:'yesterday'}])
  assert.equal(pullFacts({...data,...extra},repo,number),null);

const previous=globalThis.fetch;
try{
  let calls=0;
  globalThis.fetch=async(url,opts)=>{
    calls++;
    assert.equal(url,'https://api.github.com/repos/hyeonsangjeon/Repolis/pulls/7');
    assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');
    assert.equal(opts.referrerPolicy,'no-referrer');
    return calls===1?Response.json(data):new Response('x'.repeat(262145));
  };
  assert.equal(await readPull({...event,repo:'../a'}),null);
  assert.equal((await readPull(event)).state,'open');
  assert.equal(await readPull(event),null);
  assert.equal(calls,2);
}finally{globalThis.fetch=previous;}
console.log('Rémi: bounded daily public PRs, CI, Dependabot, rollover, merge, source and body guards passed.');
