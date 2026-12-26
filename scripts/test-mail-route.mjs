import assert from 'node:assert/strict';
import {couriers,lanes,mailRoute,mailJourney,replyBook} from '../assets/mail-route.js';
import {defaultCaption,cardCaption,captionLimit} from '../assets/mail-card.js';

for(const [pattern,ko,en] of [
  ['bird','세 통의 편지에 날개가 돋았어요.','Three letters grew wings.'],
  ['flower','마지막 편지가 별꽃으로 피었어요.','The last letter bloomed into stars.'],
  ['cat','고양이와 나란히 별을 셌어요.','The cat and I counted stars.']
]){
  assert.equal(defaultCaption({pattern,lang:'ko'}),ko);
  assert.equal(defaultCaption({pattern,lang:'en'}),en);
  assert.equal(defaultCaption({pattern,lang:'ko',festival:true}),'세 집의 답장이 강을 밝혔어요.');
  assert.equal(defaultCaption({pattern,lang:'en',festival:true}),'Three replies lit up the river.');
}
assert.deepEqual(cardCaption(' \n\t\u3000'),{text:'',count:0,valid:true});
assert.equal(cardCaption('<별빛>').text,'<별빛>');
assert.equal(captionLimit,32);
const dedication='별'.repeat(31)+'👩‍🚀';
assert.deepEqual(cardCaption(dedication),{text:dedication,count:32,valid:true});
assert.deepEqual(cardCaption(dedication+'빛'),{text:dedication+'빛',count:33,valid:false});

const day='2028-02-29';
const house=(repo,data={})=>Object.freeze({repo,stars:0,...data});
const traffic={tracked:true,trafficKnown:true};
const clone=house('oak',{...traffic,clones:115});
const view=house('rose-garden',{...traffic,views:27});
const tag=house('comet',{release_tag:'v2.0'});
const dated=house('archive.lane',{created:day,stars:7});
const catalog=Object.freeze([dated,tag,view,clone]);
const route=mailRoute(catalog,[],day);
assert.deepEqual(route,[
  {id:'rin',pattern:'bird',repo:'oak',kind:'clones',value:115,lit:false,starless:true},
  {id:'nari',pattern:'flower',repo:'rose-garden',kind:'visits',value:27,lit:false,starless:true},
  {id:'vega',pattern:'cat',repo:'comet',kind:'release',value:'v2.0',lit:false,starless:true},
]);

// A preference cannot supply evidence or take a different friend's address.
// All clues are projected from eligible public rows, even behind a lit gate.
const gates=[{id:'vega',repo:'oak',kind:'release',value:'v9'},
  {id:'vega',repo:'rose-garden'},{id:'nari',repo:'oak'},{id:'rin',repo:dated.repo}];
const lit=mailRoute(catalog,gates,day);
assert.deepEqual(lit.map(({repo,lit,kind,value})=>[repo,lit,kind,value]),[
  [dated.repo,true,'quiet',day],[view.repo,false,'visits',27],[clone.repo,true,'clones',115]
]);
const badNames=['','.', '..','a/b','one two','<tag>','a'.repeat(101),null,23];
const noClue=[
  null,{},house('empty'),{...clone,fork:true},{...tag,private:true},
  {...view,archived:true},{...clone,_ruin:true},house('unknown',{views:7,clones:21}),
  {...clone,trafficKnown:false},{...view,tracked:false},{...view,views:0},{...clone,clones:-1},
  {...clone,clones:1.5},{...view,views:Number.MAX_SAFE_INTEGER+1},
  {...dated,created:'2027-02-29'},{...tag,release_tag:'  '},{...tag,release_tag:'v'.repeat(61)},
  ...badNames.map(repo=>house(repo,{created:day}))
];
for(const row of noClue)assert.deepEqual(mailRoute([row,dated,view]),[],JSON.stringify(row));
assert.deepEqual(mailRoute(null),[]);
assert.deepEqual(mailRoute(catalog,null,null),route);
assert.deepEqual(mailRoute([clone,clone,tag]),[]);
assert.deepEqual(mailRoute([clone,{...clone,repo:'OAK'},tag]),[]);
assert.deepEqual(mailRoute([clone,clone,tag,view], [null,{id:'ghost',repo:'comet'},
  {id:'rin',repo:'missing'}]),route);
const tied=['a','b','c','d'].map(repo=>house(repo,{created:day}));
const birthday=mailRoute(tied,[],day);
assert.deepEqual(mailRoute(tied,[],day),birthday);
assert.notDeepEqual(mailRoute(tied,[],'2028-02-28'),birthday);
assert.ok(birthday.every(l=>l.kind==='quiet'&&l.value===day));
assert.equal(new Set(birthday.map(l=>l.repo)).size,3);
assert.ok(mailRoute([...tied,{...clone,stars:51}]).every(l=>l.starless),
  'a quiet, starless house still gets priority over a popular one');
assert.equal(mailRoute([{...clone,trafficKnown:false,created:day},view,tag])[0].kind,'quiet');

// The journey advances through three playable bends and a final drift to
// the landing. Keep every marker inside the channel and in downstream order.
assert.equal(lanes.length,3);
for(const lane of lanes){
  assert.equal(lane.length,5);
  for(const [i,[x,z]] of lane.entries()){
    assert.ok(Math.abs(x)<6 && z<0 && Number.isFinite(z));
    if(i)assert.ok(z<lane[i-1][1]);
  }
}
assert.ok(lanes[0].at(-1)[0]<-3 && lanes[2].at(-1)[0]>3);
assert.ok(lanes[1].at(-1)[1]<Math.min(lanes[0].at(-1)[1],lanes[2].at(-1)[1]));

const invalid=[-1,3,.1,NaN,Infinity,null,'0','toString'];
const blank=g=>assert.deepEqual([g.phase,g.index,g.taps,g.progress,g.age,g.mask,g.lead,g.sky],
  ['choose',-1,0,0,0,0,-1,0]);
for(const lead of invalid)blank(mailJourney({mask:7,lead}));
for(const mask of [0,1,3,6,8,'7'])blank(mailJourney({mask,lead:2}));
function finishSky(g,reduced){
  assert.equal(g.phase,'sky');
  assert.equal(g.sky,0);
  assert.ok(!g.replay()&&!g.next()&&!g.start(0));
  if(!reduced){
    for(let i=0;i<25;i++)g.tick(.1,false);
    assert.ok(Math.abs(g.sky-.5)<1e-6);
  }
  for(let i=0;i<(reduced?1:26);i++)g.tick(.1,reduced);
  assert.equal(g.phase,'done');
  assert.equal(g.sky,1);
  assert.ok(g.replay());
  blank(g);
}
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
for(const sequence of orders)for(const reduced of [false,true]){
  const g=mailJourney();
  for(const i of invalid)assert.equal(g.start(i),false);
  for(const dt of [-1,Infinity,NaN])g.tick(dt,false);
  blank(g);
  let mask=0;
  for(const index of sequence){
    assert.ok(!g.light(0)&&!g.next()&&!g.replay());
    assert.ok(g.start(index));
    assert.equal(g.index,index);
    assert.equal(g.phase,'sail');
    assert.ok(!g.start(index)&&!g.light(1)&&!g.light('0'));
    g.tick(9,reduced);
    assert.equal(g.age,.1);
    assert.equal(g.progress,0);
    for(let n=0;n<3;n++){
      assert.ok(g.light(n));
      assert.equal(g.light(n),false);
      assert.equal(g.taps,n+1);
      if(n<2){
        g.tick(.1,reduced);
        assert.ok(g.progress>0&&g.progress<=n+1);
        if(reduced)assert.equal(g.progress,n+1);
      }
    }
    assert.equal(g.phase,'arrive');
    assert.ok(!g.next()&&!g.replay());
    assert.equal(g.mask,mask,'no credit until the boat reaches the landing');
    for(let j=0;g.phase==='arrive'&&j<(reduced?1:30);j++)g.tick(.1,reduced);
    mask|=1<<index;
    assert.deepEqual([g.phase,g.progress,g.mask,g.lead],['letter',4,mask,sequence[0]]);
    assert.equal(couriers[g.lead].pattern,route[sequence[0]].pattern);
    assert.ok(!g.light(0)&&!g.replay()&&g.next());
    assert.equal(g.start(index),false,'duplicate delivery');
  }
  finishSky(g,reduced);
  assert.ok(g.start(sequence[2]),'a new take can start with a different friend');
}

// A journal survives a replay, but the mark belongs to both the address
// and the exact courier. Merely knowing the address never earns a stamp.
const book=replyBook();
assert.equal(book.stamp(0,clone.repo,true),false);
for(const first of invalid)assert.equal(book.finish(route,first),false);
for(const letters of [null,[],route.slice(1),[...route,route[0]],{...route,length:3},
  [route[1],route[0],route[2]],[route[0],null,route[2]],
  ...[...badNames,view.repo,view.repo.toUpperCase()].map(repo=>[{...route[0],repo},route[1],route[2]])]){
  assert.equal(book.finish(letters,0),false);
}
assert.deepEqual([book.letters,book.lead,book.collected,book.mask],[[],-1,0,0]);
const copy=structuredClone(route);
assert.ok(book.finish(copy,2));
copy[0].repo='another';
assert.deepEqual(book.letters,route);
for(const i of invalid)assert.equal(book.stamp(i,clone.repo,true),false);
for(const near of [false,0,'false',{},undefined])assert.equal(book.stamp(0,clone.repo,near),false);
assert.equal(book.stamp(0,view.repo,true),false);
assert.equal(book.mask,0);
for(const [count,i] of [1,0,2].entries()){
  blank(mailJourney(book));
  assert.ok(book.stamp(i,route[i].repo,true));
  assert.equal(book.stamp(i,route[i].repo,true),false);
  assert.equal(book.collected,count+1);
}
const festival=mailJourney(book);
assert.deepEqual([festival.lead,festival.mask],[2,7]);
finishSky(festival,true);
assert.equal(book.mask,7);
assert.equal(book.finish([],1),false);
assert.equal(book.mask,7,'bad mail cannot erase the journal');
assert.ok(book.finish(route,0));
assert.deepEqual([book.lead,book.mask],[0,7]);
assert.ok(book.finish(lit,2));
assert.deepEqual([book.mask,book.collected],[2,1],'only Nari kept the same address');
assert.equal(book.stamp(0,clone.repo,true),false);
assert.equal(book.stamp(2,clone.repo,true),true);
blank(mailJourney(book));
assert.equal(replyBook().collected,0,'new tabs share no replies');
console.log('Starlight Post passed (public evidence, 6 routes × 2 motion settings, replies, lanterns and replay)');
