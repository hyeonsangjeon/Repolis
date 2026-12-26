import assert from 'node:assert/strict';
import {createLetters,availableSouvenirs,friends,affinity,gardenChoices} from '../assets/seventh-house.js';
import {houseNews} from '../assets/house-garden.js';
import {createTrioMemory} from '../assets/trio-memory.js';
import {keepsakeTrails,nextMorning,inviteLine,trailLines,trailTitle,invitationName} from '../assets/seventh-walks.js';

const yesterday='2028-02-29',today='2028-03-01';
let day=yesterday;
const log=new Map(),storage={getItem:k=>log.get(k),setItem:(k,v)=>log.set(k,v),removeItem:k=>log.delete(k)};
const publicHouse=k=>k==='cottage';
const diary=createTrioMemory({storage,isPublicRepo:publicHouse,now:()=>new Date(day+'T12:00:00')});
const letters=createLetters({storage,day:()=>day,publicHouse});
const stops={ticket:'station',petal:'library',poppy:'park',daisy:'rain',cat:'observatory',bird:'row'};
const plan=(news=[])=>nextMorning(letters.read(),diary.snapshot(),news);
for(const id of friends){
  for(const item of availableSouvenirs(id)){
    day=yesterday;
    letters.clear();diary.clear();
    assert.equal(plan(),null);
    assert(letters.visit(id,item));
    assert.equal(plan(),null,'a room visit is not yesterday yet');
    const [sameDay]=keepsakeTrails(letters.read(),day);
    assert.equal(sameDay.stop,stops[item]);
    day=today;
    const offer=plan();
    assert.deepEqual(offer,{...sameDay,morning:true});
    for(const lang of ['ko','en']){
      const lines=trailLines(item,lang);
      assert.equal(lines[0].speaker,id);
      assert.deepEqual(new Set(lines.map(t=>t.speaker)),new Set(friends));
      for(const text of [inviteLine(offer,lang),inviteLine(sameDay,lang),trailTitle(item,lang),
          invitationName(id,lang),...lines.map(l=>l.line)]){
        assert.equal(/[가-힣]/.test(text),lang==='ko');
        assert(text.length&&text.length<80);
      }
    }
    assert(!diary.remember(item,'cottage',friends));
    assert(diary.remember(item,null,friends));
    assert.equal(diary.snapshot().memories[0].kind,item);
    letters.walk(offer);letters.mark('out');letters.mark(item);
    assert.equal(affinity(letters.read(),id),2);
    assert.equal(plan(),null);
    assert.equal(keepsakeTrails(letters.read(),today).length,0);
    const other=availableSouvenirs(id).find(s=>s!==item);
    letters.visit(id,other);
    assert.deepEqual(keepsakeTrails(letters.read(),today).map(p=>p.kind),[other]);
    day='2028-03-03';
    assert.equal(plan(),null,'missed days cannot invent a shared yesterday');
  }
  letters.clear();day=yesterday;
  letters.walk({leader:id,repo:'cottage'});
  day=today;
  const offer=plan();
  assert.equal(offer.leader,id);
  assert(offer.stop);
  letters.walk(offer);
  assert.equal(letters.read().stamps[0].day,today);
}
letters.clear();diary.clear();day=yesterday;
letters.visit('rin','ticket');
letters.choose({repo:'cottage',kind:'quiet'},'vega');
day=today;
assert.equal(plan(),null,'respect an unfinished delivery');
day=yesterday;letters.light('cottage');day=today;
const event=(kind,sourceDay)=>{
  const house={repo:'cottage',stars:1,garden:{id:1}};
  if(kind==='release')Object.assign(house,{release_tag:'v1',release_date:sourceDay});
  else house.garden[kind]=sourceDay;
  if(kind==='first')house.garden.star=sourceDay;
  return gardenChoices([{house,news:houseNews(house,Date.parse(today),true)}],diary.snapshot(),letters.read().lights);
};
for(const kind of ['release','first','thanks']){
  const current=plan(event(kind,today));
  assert.equal(current.leader,'vega');
  assert.equal(current.kind,kind);
  assert.equal(current.sourceDay,today);
  assert.equal(plan(event(kind,'2028-02-26')).theme,'return');
  assert.equal(plan(event(kind,'2028-03-02')).theme,'return');
  diary.remember(kind,'cottage',friends,today);
  assert.equal(plan(event(kind,today)).theme,'return','already celebrated');
}
assert.equal(plan(event('star',today)).theme,'return','a positive count is not a first');
for(const key of ['hello','out',...Object.keys(stops),'start','news','reply',...friends])letters.mark(key);
const book=letters.read();
assert.equal(book.read.length,12);
assert(book.read.some(e=>e.code==='hello'));
assert.equal(plan(),null);
assert.equal(keepsakeTrails(book,today).length,0);
letters.clear();diary.clear();
assert.equal(log.size,0);
console.log('Seventh walks: 6 destinations, both languages, meetings, public events, busy days, rollover and reset passed');
