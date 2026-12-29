// Local player fork, identical KST shifts to the Worker. No browser or network.
import assert from 'node:assert/strict';
import {bookKey,createDaybook,localConversation} from '../assets/town-daybook.js';
import {gardenEvents,inspectResult,isTime,meetingResult,publicSlug,reviewEvents,topics} from '../assets/town-events.js';
import {advancePlans,planDay,plansValid} from '../assets/resident-plans.js';

const midnight=Date.parse('2026-12-31T15:00:00Z'),shift=21600000,day=planDay(midnight);
assert.equal(day,'2027-01-01');
const repo='Canal_garden-1.js';
assert.equal(publicSlug(repo),true);
for(const bad of [null,'','../secret','owner/name','...', 'a'.repeat(101),'a b','<tag>'])assert.equal(publicSlug(bad),false);
const dated={first:day,thanks:'2026-12-26',leaves:'2026-12-31'};
const catalog=[{repo},{repo:'old',archived:true},{repo:'bad/slug'},null,
  {repo:'private',private:true,garden:dated},{repo:'internal',visibility:'internal',garden:dated}];
assert.deepEqual(gardenEvents(catalog,day),[]);
assert.deepEqual(gardenEvents([
  {repo,garden:dated,release_tag:'v1',release_date:day,owner:'ignored'},
  {repo:'ignored',garden:{first:'2026-12-25',thanks:'2027-01-02',leaves:'2026-12-32'},release_date:day},
  {repo:'untagged',stars:1,release_tag:'v1',release_date:'2026-12-25'},
  {repo:'archived',archived:true,garden:dated},{repo:'owner/name',garden:dated}
],day),[
  {kind:'first',repo,day},{kind:'release',repo,day},
  {kind:'commit',repo,day:'2026-12-31'},{kind:'thanks',repo,day:'2026-12-26'}
]);
assert.deepEqual(gardenEvents([{repo,garden:{first:'2026-02-29'}}],'2026-03-01'),[]);
assert.equal(gardenEvents(Array.from({length:20},(_,i)=>({repo:'p'+i,garden:dated})),day).length,5);

const checkedAt=new Date(midnight).toISOString(),updatedAt='2026-12-31T14:59:59Z';
assert.ok(isTime(checkedAt)&&isTime(updatedAt));
for(const bad of [day,day+'T24:00:00Z',day+'T00:00:00.1Z','2026-02-29T04:00:00Z',null])assert.equal(isTime(bad),false);
const item=(number,ci,dependabot=false)=>({
  number,ci,dependabot,updatedAt,title:'personal-title',draft:false,user:'personal-login',
  url:'https://github.com/hyeonsangjeon/'+repo+'/pull/'+number
});
const items=[item(1,'pass'),item(2,'unknown',true),item(3,'fail'),item(4,'pending',true)];
const response={repo,live:true,line:'personal-agent-line',focus:4,checkedAt,items,more:true,debug:'personal-debug'};
const report=inspectResult(response,repo);
assert.equal(report.line,response.line);
assert.equal(report.focus,4);
assert.equal(report.items[0].user,undefined);
assert.equal(report.debug,undefined);
assert.deepEqual(reviewEvents(report,day),[
  {repo,day,kind:'bot',number:4},{repo,day,kind:'ci',number:3},
  {repo,day,kind:'bot',number:2},{repo,day,kind:'pr',number:1}
]);
assert.equal(report.items[0].number,1,'focus order must not reorder the visible PR list');
assert.deepEqual(reviewEvents(null,day),[]);
const plain=inspectResult({...response,live:false},repo);
assert.equal(plain.line,'');
assert.equal(plain.focus,null);
assert.equal(reviewEvents(plain,day)[0].number,3);
assert.equal(inspectResult({...response,focus:9},repo).focus,null);
assert.equal(inspectResult({...response,line:'x'.repeat(201)},repo).line,'');
for(const bad of [
  {repo:'other'},{live:'yes'},{more:1},{checkedAt:day},{items:null},{items:[null]},
  {items:[items[0],items[0]]},{items:Array.from({length:6},(_,i)=>item(i+1,'pass'))}
])assert.equal(inspectResult({...response,...bad},repo),null);
for(const bad of [
  {number:0},{number:1.5},{number:2147483648},{ci:'success'},{updatedAt:day},{title:'x'.repeat(281)},
  {draft:0},{dependabot:'false'},{url:items[1].url},{url:items[0].url+'?redirect'},{url:'https://example.org'}
])assert.equal(inspectResult({...response,items:[{...items[0],...bad}]},repo),null);

// Offline conversations must satisfy exactly the same speaker/verb contract.
for(const ko of [true,false])for(const topic of topics){
  const turns=localConversation(topic,ko);
  assert.deepEqual(meetingResult({live:true,turns},ko),turns);
}
const turns=localConversation('ci',true);
const meeting=(rows,live=true,ko=true)=>meetingResult({live,turns:rows},ko);
const swap=patch=>[{...turns[0],...patch},turns[1],turns[2]];
assert.equal(meeting(turns,false),null);
assert.equal(meeting(turns,'false'),null);
assert.equal(meeting(turns.slice(0,2)),null);
assert.equal(meeting([...turns].reverse()),null);
assert.equal(meeting(swap({action:'garden'})),null);
for(const line of ['  ','@visitor','<tag>','https://example.org','a\nb','x'.repeat(56)])assert.equal(meeting(swap({line})),null);
assert.equal(meeting(swap({line:'x'.repeat(75)}),true,false)[0].line.length,75);
assert.equal(meeting(swap({line:'x'.repeat(76)}),true,false),null);
assert.deepEqual(meeting(swap({debug:'personal-debug'})),turns);

let now=midnight,sky='clear';
function open(raw,deny=false){
  const writes=[],changes=[],removals=[];
  const storage={
    getItem(key){if(deny)throw new Error('denied');return key===bookKey?raw:null;},
    removeItem(key){if(deny)throw new Error('denied');removals.push(key);},
    setItem(key,value){if(deny)throw new Error('quota');writes.push({key,value});}
  };
  const book=createDaybook({catalog,storage,now:()=>now,weather:()=>sky,changed:s=>changes.push(s)});
  assert.ok(plansValid(book.state,now));
  assert.ok(writes.every(w=>w.key===bookKey&&w.value.length<=12500));
  return {book,writes,changes,removals};
}
const raw=(state,personal=false)=>JSON.stringify({state,personal});
const current=advancePlans(null,now,{weather:sky});
const hidden=advancePlans(null,now,{events:[{kind:'pr',repo:'old',day,number:8}],weather:sky});
const later=advancePlans(null,now+shift,{weather:sky});
for(const broken of [
  'null','{','[]',raw(null),raw({...current,untrusted:true}),raw(current,true).padEnd(12501),
  raw(hidden,true),raw(later,true),raw(advancePlans(null,midnight+4*shift),true)
]){
  const {book}=open(broken);
  assert.deepEqual(book.state,current);
  assert.equal(book.personal,false);
}
const denied=open(null,true);
assert.equal(denied.book.stored,false);
assert.equal(denied.book.agree(turns),true);
assert.equal(denied.book.state.directed,true);
assert.equal(denied.changes.length,2);
assert.equal(denied.writes.length,0);
denied.book.forget();
assert.equal(denied.book.personal,false);
const saved=open(raw(current,true));
assert.equal(saved.changes.length,1,'the workshop restores saved garden decorations immediately');
saved.book.forget();
assert.deepEqual(saved.removals,[bookKey]);
assert.equal(saved.book.stored,false);
assert.equal(saved.book.personal,false);
assert.equal(saved.book.patrol,null);

// Three shifted clocks straddle midnight in Korea, plus a very long absence.
for(const [before,missed] of [[midnight-1,1],[midnight-6*shift,6],[midnight-400*shift,28]]){
  const prior=advancePlans(null,before);
  const {book}=open(raw(prior,true));
  assert.equal(book.missed,missed);
  assert.equal(book.personal,false);
  assert.deepEqual(book.state,advancePlans(prior,now,{weather:sky}));
  assert.equal(book.advance(),false);
}

const {book,writes,changes}=open();
assert.deepEqual([...book.houses],[repo]);
assert.equal(book.stored,true);
assert.equal(book.advance(),false);
assert.equal(changes.length,1);
const inspection={repo,live:true,checkedAt,items:4,more:true,number:4,ci:'pending',dependabot:true};
for(const state of [null,hidden,later,advancePlans(null,midnight-1),{...current,v:2}])assert.equal(book.readEdition({state}),false);
const shared=advancePlans(null,now,{weather:'snow'});
for(const bad of [{repo:'old'},{checkedAt:day},{items:6},{items:-1},{ci:'invalid'},{number:0},{number:2147483648},{live:'true'}]){
  const copy=open().book;
  assert.equal(copy.readEdition({state:shared,inspection:{...inspection,...bad}}),true);
  assert.equal(copy.patrol,null);
}
assert.ok(book.readEdition({state:shared,inspection:{...inspection,title:'personal-title'}}));
assert.deepEqual(book.patrol,inspection);
assert.equal(book.shared,true);
assert.equal(book.readEdition({state:{...shared,rev:shared.rev-1}}),false);
assert.equal(book.advance(),false);
assert.deepEqual(book.state,shared,'local weather should not rewrite a shared edition');
book.inspect({...report,repo:'old'});
book.inspect({...report,items:[]});
assert.equal(book.personal,false);
book.inspect(report);
assert.equal(book.shared,false);
assert.equal(book.personal,true);
assert.equal(book.state.people.remi.repo,repo);
assert.equal(book.state.signals.length,4);
assert.equal(book.state.signals[0].number,report.focus);
assert.equal(book.state.people.remi.memories[0].number,report.focus);
const rev=book.state.rev;
book.inspect(report);
assert.equal(book.state.rev,rev,'same PR poll should not duplicate history');
const beforeFocus=book.state.news;
book.inspect({...report,focus:1});
assert.equal(book.state.signals[0].number,1);
assert.deepEqual(book.state.news,beforeFocus,'switching focus does not create a new GitHub event');
assert.equal(book.agree(turns),true);
assert.equal(book.agree(turns),false);
assert.equal(book.readEdition({state:shared}),false);
assert.doesNotMatch(JSON.stringify(writes),/personal-|돋보기|점검표|https:/);
const restored=open(writes.at(-1).value).book;
assert.deepEqual(restored.state,book.state);
assert.equal(restored.stored,true);
assert.equal(restored.personal,true);
assert.equal(restored.readEdition({state:shared}),false);
now+=shift;
assert.ok(book.advance());
assert.equal(book.patrol,null);
assert.equal(book.personal,false);
assert.equal(book.readEdition({state:shared}),false);
assert.ok(book.readEdition({state:later}));
console.log('Town daybook passed · strict reports, local agreement, public-only shared editions, KST replay and denied storage');
