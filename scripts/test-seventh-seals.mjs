import assert from 'node:assert/strict';
import {ballotActions,seventhDecision} from '../assets/seventh-ballot.js';
import {clueVotes,createLetters,friends,availableSouvenirs} from '../assets/seventh-house.js';

const day='2028-01-01',key='repolis.seventh.v1';
const stored=new Map();
const storage={setItem:(k,v)=>stored.set(k,v),getItem:k=>stored.get(k),removeItem:k=>stored.delete(k)};
const open=(today=day)=>createLetters({storage,day:()=>today,publicHouse:name=>name==='gate'});
const post=open();
const choices=['clones','visits','release'].map(kind=>({repo:'gate',kind}));
const lines=['Nari, which clue?', 'Rin, I like this one.', 'Nari, shall we take the traveler?'];
const supporters=new Set();
for(const items of [choices,choices.slice(0,2)]){
  const options=items.map(item=>item.kind);
  // Exhaust all action combinations including a third action with only
  // two clues, a split majority, and a three-way tie broken by Vega.
  for(const a of [0,1,2])for(const b of [0,1,2])for(const c of [0,1,2]){
    const turns=friends.map((speaker,i)=>({speaker,line:lines[i],action:ballotActions[speaker][[a,b,c][i]]}));
    const answer=seventhDecision(turns,{lang:'en',options});
    const first=options[a]||options[0],second=options[b]||first,third=options[c]||second;
    const votes=clueVotes(items,answer);
    assert.deepEqual(votes,[first,second,third]);
    const target=items[answer.pick];
    assert.equal(target.kind,first===second?first:third);
    const ids=friends.filter((id,i)=>votes[i]===target.kind);
    supporters.add(ids.join());
    assert.equal(ids[0],answer.leader);
    assert.ok(post.choose(target,answer.leader,votes));
    const address={repo:'gate',kind:target.kind,id:ids[0],day,votes:[first,second,third]};
    votes[0]='changed'; // no references shared with the response
    assert.deepEqual(open().read().route,address);
    assert.ok(open().light(target.repo));
    assert.deepEqual(open().read().lights,[address]);
    assert.doesNotMatch(stored.get(key),/traveler|"(speaker|action|line|turns)"/);
    assert.ok(stored.get(key).length<8192);
  }
}
assert.equal(supporters.size,5); // three pairs, full agreement, Vega breaks a tie
assert.equal(clueVotes(choices,{live:false,pick:0,leader:'rin'}),undefined);
assert.equal(clueVotes(choices,{live:true,turns:[]}),undefined);
assert.equal(clueVotes(choices,{live:true,turns:friends.map(speaker=>({speaker,action:'other'}))}),undefined);
const light={id:'rin',repo:'gate',day};
const route={...light,kind:'clones'};
for(const votes of [undefined,null,{},['clones'],['clones','visits','release'],
  ['visits','clones','clones'],['clones','clones','unknown'],['clones','clones','clones',0]]){
  const bad={...route,votes};
  stored.set(key,JSON.stringify({route:bad,lights:[bad]}));
  assert.deepEqual(post.read().route,route);
  assert.deepEqual(post.read().lights,[light]);
}
assert.ok(post.choose(choices[0],'rin'));
assert.ok(post.light('gate'));
assert.deepEqual(post.read().lights,[light],'legacy/local guide has no manufactured votes');
assert.equal(open('2028-01-15').read().lights.length,0);
post.clear();
post.walk({repo:null,leader:'rin',kind:'poppy'});
assert.deepEqual(post.read().stamps,[]);
for(const leader of friends)for(const kind of availableSouvenirs(leader)){
  post.walk({repo:null,leader,kind});
  post.mark(kind);
}
post.mark('hello');post.mark('out');post.mark('unknown');
assert.equal(post.read().read.length,8);
assert.deepEqual(post.read().stamps.map(s=>s.id).sort(),friends.slice().sort());
assert.ok(post.read().stamps.every(s=>s.kind==='walk'));
post.clear();
assert.equal(stored.size,0);
console.log('Seventh seals: 54 ballots, legacy/local guides, storage, expiry and keepsake walks passed');
