import assert from 'node:assert/strict';
import {addresses,lanternKey,lanternSeason,nextStops,replyFor} from '../assets/lantern-season.js';
import {createTrioMemory} from '../assets/trio-memory.js';
import {outingLines,outingTitle} from '../assets/trio-life.js';

const house={repo:'polaris-agent',stars:0,tracked:true,clones:966,views:41};
const jump={repo:'nextpb-jump',stars:0,tracked:true,clones:35,views:3};
const homes=addresses([house,jump]);
assert.equal(homes.length,7);assert.equal(homes[0].name,'별 없는 북극성');
assert.equal(homes[0].windows,3);assert.equal(homes[0].blooms,6);
assert.equal(homes[1].windows,2);assert.equal(homes[1].blooms,3);
assert.equal(homes[2].repo,null);
assert.equal(addresses([{...house,stars:1}],false)[0].name,'The North Star');
assert.equal(addresses([{...house,_gardenNews:{release:true}}])[0].cue,'release');
for(const partial of [{tracked:false},{trafficKnown:false},{clones:Infinity,views:-1},{archived:true},{fork:true},{_ruin:true}]){
  const h=addresses([{...house,...partial}])[0];
  assert.equal(h.count,0);assert.equal(h.views,0);assert.equal(h.cue,'quiet');
  assert.equal(h.blooms,1);assert.equal(h.windows,1);
}
const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
let now=Date.parse('2026-12-25T14:59:59Z');
const book=lanternSeason(storage,()=>now),tab=lanternSeason(storage,()=>now);
assert.equal(book.read().week,'2026-12-21');
assert.equal(nextStops(homes,book.read())[0].index,0);
assert.equal(book.visit(0),null);
assert.equal(book.follow(true).companion,false);
for(const [i,p] of [[-1,[1,1,1]],[7,[1,1,1]],[1,[0,1,2]],[0,[]],[2,[9,0,1]],[0,[1,0,'x']]])
  assert.equal(book.complete(i,p),null);
assert.deepEqual(book.read().lit,[]);
book.complete(1,[0,1,1]);book.play('moon');book.play('moon');book.play('evil');
now+=1000;
assert.equal(tab.read().day,'2026-12-26');
assert.deepEqual(tab.read().lit,[1]);
assert.deepEqual(tab.read().games,['moon']);
assert.equal(nextStops(homes,tab.read())[0].index,2);
tab.join({week:'2026-12-14',lit:[2,3]});tab.join({week:book.read().week,lit:['1']});
assert.deepEqual(book.read().lit,[1]);
tab.join({week:book.read().week,lit:[0,2,3,4,5,6]});
assert.equal(book.read().parade,true);
assert.equal(book.read().local[0],null,'shared light is not a personal visit');
assert.deepEqual(book.read().local[1],[0,1,1]);
assert.equal(book.visit(0).companion,true);
assert.deepEqual(tab.visit(0).visits,[0]);
assert.equal(book.read().local[0],null);
assert.equal(tab.follow(false).companion,false);
assert.equal(book.visit(1).companion,false);
assert.deepEqual(tab.read().visits,[0,1]);
assert.equal(tab.follow(true).companion,true);
assert(data.get(lanternKey).length<2048);
now=Date.parse('2026-12-27T15:00:00Z');
assert.equal(book.read().week,'2026-12-28');
assert.deepEqual(tab.read().visits,[]);
assert.equal(tab.read().companion,false);
data.set(lanternKey,JSON.stringify({week:tab.read().week,visits:[2,'1',3,3,8],shared:[1,3]}));
assert.deepEqual(tab.read().visits,[3]);
tab.clear();
assert.deepEqual(book.read().lit,[]);
for(const corrupt of ['not json','[]','null','x'.repeat(2049),'{"week":"2026-12-28","shared":[-1,3.4,"7"],"local":[[0,4,1]]}']){
  data.set(lanternKey,corrupt);assert.deepEqual(book.read().lit,[]);
}
const denied=lanternSeason({getItem(){throw Error('blocked');}},()=>now);
assert(denied.read().ephemeral);
denied.complete(2,[2,2,0]);assert.deepEqual(denied.read().lit,[2]);
denied.clear();assert.deepEqual(denied.read().lit,[]);
const diary=createTrioMemory({storage,isPublicRepo:r=>r===house.repo,now:()=>new Date(now)});
const actors=['rin','nari','vega'];
actors.forEach(diary.meet);
assert(diary.remember('relay',house.repo,actors));
assert(!diary.remember('relay','private',actors));
assert.equal(replyFor('rin',diary.snapshot(),true),'');
now+=86400000;
for(const leader of actors){
  assert.match(replyFor(leader,diary.snapshot(),false),/North Star/);
  assert.match(replyFor(leader,diary.snapshot(),true),/북극성/);
  const talk=outingLines({leader,theme:'relay'},'en');
  assert.deepEqual(talk.map(t=>t.speaker).sort(),[...actors].sort());
}
assert.equal(outingTitle('relay','en'),'Lantern Relay');
console.log('Lantern season passed: real activity, retained signals, Seoul rollover, local fallback and trio memories');
