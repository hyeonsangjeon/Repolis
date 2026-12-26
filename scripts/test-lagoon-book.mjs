import assert from 'node:assert/strict';
import {games,lagoonBook} from '../assets/lagoon-book.js';
import {fishBook} from '../assets/lagoon-fish-rules.js';
import {cardCaption,defaultCaption} from '../assets/mail-card.js';

const empty=lagoonBook();
assert.deepEqual(games,['fish','row','stars','moon','bird']);
for(const raw of [null,undefined,'',42,'!','{}','{"best":1}','{"stamps":"fish"}',' '.repeat(301)+'{"stamps":["fish"]}']){
  assert.equal(lagoonBook(raw).export(),empty.export());
}
const loaded=lagoonBook('{"stamps":["row","__proto__","row",3],"caught":["moon","id","moon"],"best":{"row":4,"fish":-1,"bird":"3","stars":2,"moon":2.1}}');
assert.deepEqual(loaded.best,{row:0,fish:0,bird:0,stars:2,moon:0});
assert.deepEqual(loaded.caught,['moon']);
assert.deepEqual(loaded.stamps,['row']);
assert.equal(loaded.festival,false);
assert(!loaded.collect(''));
assert(!loaded.record('unknown',{won:true,score:3}));
for(const {id} of fishBook){
  const prior=loaded.caught.includes(id);
  assert.equal(loaded.collect(id),!prior);
  assert.equal(loaded.collect(id),false);
}
assert.equal(loaded.caught.length,6);
const book=lagoonBook();
for(const id of games){
  assert(!book.festival);
  assert(!book.record(id,{won:false,score:1}));
  assert(!book.record(id,{won:1,score:0}));
  assert(!book.stamps.includes(id));
  assert(book.record(id,{won:true,score:2}));
  assert(!book.record(id,{won:true,score:3}));
  assert(!book.record(id,{won:false,score:0}));
  assert.equal(book.best[id],3);
}
assert(book.festival);
book.stamps.pop();book.best.row=0;
assert.equal(book.best.row,3);assert.equal(book.stamps.length,5);
assert.equal(lagoonBook(book.export()).export(),book.export());
assert(book.export().length<300);
assert.equal(defaultCaption({pattern:'whale',lang:'ko'}),'다섯 개의 별을 모아 하늘을 헤엄쳤어요.');
assert.match(defaultCaption({pattern:'whale',lang:'en'}),/five stars/);
assert(cardCaption('함께한 밤 ✨').valid);
assert(!book.export().includes('함께한'));
console.log('Lagoon · bounded tab album, scores, stamps and festival passed');
