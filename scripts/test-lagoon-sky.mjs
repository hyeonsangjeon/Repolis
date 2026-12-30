import assert from 'node:assert/strict';
import {moonLight,skyQuiz,skyBankSize} from '../assets/lagoon-sky-quiz.js';
import {createGame} from '../assets/lagoon-sky.js';
import {phaseAt,atlas} from '../assets/lagoon-sky-atlas.js';

assert.equal(typeof createGame,'function');
const near=(v,n)=>assert.ok(Math.abs(v-n)<1e-12,v+' expected '+n);
const light=step=>{
  const [a,b]=moonLight(step);
  assert(a>=-1&&a<=b&&b<=1);
  return (b-a)/2;
};
near(light(0),0);near(light(4),1);near(light(8),0);
near(moonLight(2)[0],0);near(moonLight(2)[1],1);
near(moonLight(6)[0],-1);near(moonLight(6)[1],0);
for(let i=1;i<=160;i++){
  const step=i/20,delta=light(step)-light(step-.05);
  assert(step<=4?delta>0:delta<0);
  near(light(step),light(8-step));
  near(light(step),light(step-8));
}
for(const [width,height] of [[470,620],[1210,448],[396,222]]){
  const rect={width,height,left:-10,top:60},scale=Math.min(width/800,height/520);
  const x=rect.left+width/2,y=rect.top+height/2;
  assert.equal(phaseAt(rect,x,y),-1);
  assert.equal(phaseAt(rect,x-400*scale,y+213*scale),-1);
  for(let i=0;i<8;i++){
    const dx=i-3.5;
    assert.equal(phaseAt(rect,x+76*dx*scale,y+(213-3.5*dx*dx)*scale),i);
  }
}

const phaseNames=[
  ['삭 (신월)','초승달','상현달','차오르는 볼록달','보름달','기우는 볼록달','하현달','그믐달'],
  ['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent']
];
const illustrations=['orion','cassiopeia','cygnus','lyra','leo','scorpius','dipper','cub','bull','twins','dog','pup','princess','horse','eagle','ram','kite','cross','coach','crown'];
for(const id of ['stars','moon']){
  const seen=new Set(),slots=new Set();
  for(let seed=0;seed<128;seed++){
    const value=Math.imul(seed,2654435761)>>>0;
    const pair=['ko','en'].map(lang=>skyQuiz(id,lang,value));
    assert.deepEqual(pair[0].status(),skyQuiz(id,'ko',value).status());
    const subjects=new Set();
    const score=seed%4;
    for(let round=1;round<=3;round++){
      const first=pair[0].status();
      assert(!subjects.has(first.subject));subjects.add(first.subject);
      slots.add(first.answer);seen.add(first.subject);
      for(const [i,g] of pair.entries()){
        const s=g.status();
        assert.equal(s.subject,first.subject);assert.equal(s.answer,first.answer);
        assert.equal(s.round,round);assert.equal(s.total,3);
        assert.equal(s.phase,'question');assert.equal(s.prediction,id==='moon'&&round===3);
        assert.equal(s.view,s.prediction?(s.subject+7)%8:s.subject);
        assert.equal(s.choices.length,4);assert.equal(new Set(s.choices).size,4);
        if(!s.prediction)assert.equal(s.choices[s.answer-1],s.name);
        for(const k of ['prompt','description','hint','name','note']){
          assert(s[k]);assert.equal(/[가-힣]/.test(s[k]),i===0,s[k]);
        }
        if(id==='moon'){
          assert.equal(s.name,phaseNames[i][s.view]);
          assert.equal(s.choices[s.answer-1],phaseNames[i][s.subject]);
          if(s.subject===2||s.subject===6)assert.ok(s.choices.includes(phaseNames[i][8-s.subject]));
        }else assert.equal(s.art,illustrations[s.view]);

        // No replay or phase scrolling may skip a question. A held key
        // cannot use both tries or carry the answer to the next round.
        const miss=s.answer%4+1;
        assert.equal(g.advance(),undefined);assert.equal(g.browse(1),undefined);
        for(const bad of [0,5,NaN,2.5,null,undefined,'2'])assert.equal(g.pick(bad),undefined);
        assert.deepEqual(g.status(),s);
        if(seed%2||round>score){
          assert.equal(g.pick(miss),'hint');assert.equal(g.pick(miss),undefined);
          assert.deepEqual(g.status().misses,[miss]);assert.equal(g.status().phase,'question');
        }
        const right=round<=score;
        assert.equal(g.pick(right?s.answer:miss%4+1),right?'good':'answer');
        assert.equal(g.status().phase,'reveal');assert.equal(g.status().marks.at(-1),right);
        assert.equal(g.status().score,Math.min(round,score));
        assert.equal(g.pick(s.answer),undefined);
        const reveal=g.status();
        assert.equal(reveal.name,s.choices[s.answer-1]);assert.equal(reveal.view,s.subject);
        if(id==='moon'){
          for(const bad of [0,8,-8,null,'1',NaN])assert.equal(g.browse(bad),undefined);
          g.browse(4);assert.equal(g.status().view,(reveal.view+4)%8);g.browse(-4);
          for(const delta of [-1,1]){
            for(let k=1;k<=8;k++){
              assert.equal(g.browse(delta),true);
              const name=phaseNames[i][(reveal.view+delta*k+8)%8];
              assert.equal(g.status().name,name);
              assert.equal(g.status().score,reveal.score);
            }
          }
        }else assert.equal(g.browse(1),undefined);
        assert.deepEqual(g.status(),reveal);
        const result=g.advance();
        if(round<3)assert.equal(result,'next');
        else{
          assert.equal(result.won,score>=2);assert.equal(result.score,score);
          assert.equal(result.firstTry,seed%2?0:score);
          assert(result.summary.length<=60);assert.equal(g.status().phase,'done');
          assert.equal(g.advance(),undefined);assert.equal(g.pick(s.answer),undefined);
          assert.equal(g.browse(1),undefined);
        }
      }
    }
    if(id==='moon')assert(subjects.has(2)&&subjects.has(6));
  }
  assert.equal(seen.size,id==='moon'?8:20);assert.equal(slots.size,4);
}
console.log('Lagoon sky: 20 constellations, 8 lunar phases, 2 languages, keyboard slots, hints, scoring and replay passed.');

// Count genuinely distinct tasks, independent of shuffling the answer keys.
for(const id of ['stars','moon']){
  const unique=new Set();
  for(let seed=0;seed<180;seed++){
    for(let level=2;level<=5;level++){
      const g=skyQuiz(id,seed%2?'ko':'en',seed,false,level);
      const round=new Set();
      for(let i=0;i<level+2;i++){
        const s=g.status();
        assert.equal(s.total,level+2);
        if(id==='stars'){
          const plate=atlas[s.art];
          assert(plate?.outline&&plate.etch);
          for(const chain of plate.chains)for(const index of chain)assert(plate.points[index]);
        }else assert.equal((s.view+s.step+8)%8,s.subject);
        const key=s.task+'-'+s.subject;
        assert(!round.has(key));
        unique.add(key);round.add(key);
        assert.equal(new Set(s.choices).size,4);
        assert.equal(g.pick(s.answer),'good');
        assert.equal(g.status().name,s.choices[s.answer-1]);
        const next=g.advance();
        if(i===level+1)assert(next.won&&next.score===3);
        else assert.equal(next,'next');
      }
    }
  }
  assert.equal(unique.size,skyBankSize[id]);
  assert(unique.size>=(id==='stars'?100:60));
  console.log(id,unique.size,'unique tasks and 5 levels');
}
