import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {annualBook,annualCue,albumYear,firstLetter,capsule,capsuleKey} from '../assets/year-book.js';
import {yearReel,yearTrack} from '../assets/year-reel.js';

const midnight=Date.parse('2026-12-31T15:00Z');
const real={repo:'example',created:'2025-12-31T15:00:00Z',stars:0,clones:3,trafficKnown:true,tracked:true};

test('the path-only year link keeps its own preview and opens the original walk',()=>{
  const html=readFileSync(new URL('../year/index.html',import.meta.url),'utf8');
  const link='https://hyeonsangjeon.github.io/Repolis/year/';
  assert(html.includes(`property="og:url" content="${link}"`));
  assert(html.includes(`rel="canonical" href="${link}"`));
  const target=html.match(/location\.replace\('([^']+)'\)/)?.[1];
  assert.equal(new URL(target,link+'?ref=feed#extra').href,'https://hyeonsangjeon.github.io/Repolis/?walk=year');
  assert(html.includes(`<a href="${target}">`));
});

test('the new year keeps the same book until next December, in Korea',()=>{
  assert.equal(albumYear(midnight-1),2026);
  assert.equal(albumYear(midnight),2026);
  assert.equal(albumYear(Date.parse('2027-11-30T15:00Z')),2027);
  assert.equal(annualCue(midnight-10001),null);
  assert.equal(annualCue(midnight-10000).progress,0);
  assert.equal(annualCue(midnight).progress,1/3);
  assert.equal(annualCue(midnight+19999).mode,'lanterns');
  assert.equal(annualCue(midnight+20000),null);
  const sunrise=midnight+27000000;
  assert.equal(annualCue(sunrise-1),null);
  assert.equal(annualCue(sunrise).mode,'dawn');
  assert.equal(annualCue(sunrise+20000),null);
  assert.equal(annualCue(sunrise+86400000),null);
});

test('only standing public houses qualify, and only known clone records count',()=>{
  const rows=[
    real,{...real,repo:'water',created:'2026-08-01',clones:8},
    {...real,repo:'untracked',tracked:false,clones:40},
    {...real,repo:'unknown',trafficKnown:false,clones:90,created:'2026-12-30'},
    {...real,repo:'none',stars:null},{...real,repo:'EXAMPLE'},
    ...[{created:'2025-12-31T14:59:59Z'},{created:'2026-12-31T15:00:00Z'},
      {created:'2026-04-33'},{created:'2026-02-30'},{created:'2026'},
      {created:'2026-11-22T00:00:00'},{archived:true},{private:true},{visibility:'private'},
      {_ruin:true},{_isLibrary:true}].map((extra,i)=>({...real,repo:'skip'+i,...extra})),
    {repo:'<script>',created:real.created}
  ];
  const b=annualBook(rows,midnight);
  assert.equal(b.count,5);assert.equal(b.quiet,2);assert.equal(b.house.repo,'water');
  assert.deepEqual(b.months,[3,0,0,0,0,0,0,1,0,0,0,1]);
  assert.deepEqual(b.stops.map(r=>r.repo),['example','water','unknown']);
  assert.equal(b.stops[0].day,'2026-01-01');
  assert.equal(b.stops[2].clones,null);
  assert.deepEqual(annualBook([],midnight).stops,[]);
  assert.equal(annualBook([real],midnight).stops.length,1);
});

test('a single private letter survives reload and unlocks on the next Dec 31',()=>{
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  let ms=midnight-1;
  const note=capsule(storage,()=>ms);
  assert.equal(note.seal('  '),false);
  assert.equal(note.seal('a'.repeat(241)),false);
  assert.equal(note.seal('<anchor> 미래의 나'),true);
  assert.equal(note.seal('overwrite'),false);
  assert.deepEqual([...data.keys()],[capsuleKey]);
  ms=Date.parse('2027-12-30T14:59:59.999Z');
  assert.deepEqual(capsule(storage,()=>ms).read(),{state:'sealed',day:'2026-12-31',opens:'2027-12-31'});
  ms++;assert.equal(note.read().text,'<anchor> 미래의 나');
  assert(note.erase());assert.equal(note.read().state,'empty');
  storage.setItem(capsuleKey,'not JSON');assert.equal(note.read().state,'invalid');
  assert.equal(note.seal('overwrite'),false);
  assert.equal(capsule(null).read().state,'unavailable');
  assert.equal(capsule({getItem(){throw Error('permission');}}).seal('secret'),false);
  assert.equal(capsule({getItem(){return null;},setItem(){throw Error('quota');}}).seal('secret'),false);
});

test('only enabled friend memory can change first greetings',()=>{
  const f={enabled:false,recall:id=>'memory-'+id};
  assert.deepEqual(firstLetter(f,true,midnight),firstLetter(null,true,midnight));
  f.enabled=true;
  const letter=firstLetter(f,false,midnight);
  assert.equal(letter.year,2027);assert.equal(letter.greetings.length,4);
  for(const {id,line} of letter.greetings)assert(line.startsWith('memory-'+id+' '));
});

test('one capture per chapter, independent fireworks clock, exact teardown',()=>{
  const summary=annualBook([real],midnight);
  const shots=yearTrack(summary,'all');assert.equal(shots.length,4);
  assert.equal(shots.at(-1).end,63);
  const modes=[],photos=[];
  const sky={stop(){},update({mode}){modes.push(mode);},dispose(){modes.push('disposed');}};
  const camera={aspect:.5,position:{fromArray(){}},lookAt(){}},focus={fromArray(){}};
  const reel=yearReel({summary,selection:'all',ko:true,sky,cut(){},label(){},
    photo:id=>photos.push(id),finish:()=>modes.push('done')});
  for(const s of [13,14,17,27,39,53,61]){
    assert(reel.frame(s,camera,focus));reel.photo({});reel.photo({});
    assert.equal(reel.fireworksMs,s>=17&&s<47?midnight+(s-27)*1000:null);
  }
  assert.deepEqual(photos,['tree','lanterns','dawn']);
  assert.equal(reel.frame(63,camera,focus),false);
  reel.dispose();reel.dispose();
  assert.deepEqual(modes.slice(-3),['dawn','disposed','done']);
});
