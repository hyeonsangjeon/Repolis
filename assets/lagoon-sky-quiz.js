import {emblems,extraStars} from './lagoon-sky-charts.js?v=1';
// One short observing session, independent of the sky's rendering and clock.
// Each entry has a name, an audio-reader description, a second-try clue and
// a stargazing tip. The illustrations show the brightest *parts* of the figures.
const constellations=[
  ['orion',
    ['오리온자리','Orion'],
    ['모래시계 한가운데에 나란한 별 세 개','An hourglass with three stars in a row across the middle'],
    ['가운데 별 세 개가 사냥꾼의 허리띠예요.','The three stars in a row form a hunter’s belt.'],
    ['삼태성 위로 붉은 베텔게우스, 아래로 푸른 리겔이 보여요.','Look for red Betelgeuse above the belt and blue Rigel below.']],
  ['cassiopeia',
    ['카시오페이아자리','Cassiopeia'],
    ['별 다섯 개가 그리는 W','Five stars making a W'],
    ['이 왕비는 별 다섯 개로 W를 그려요.','Five stars draw a W for a queen.'],
    ['북쪽 하늘에서 찾아봐요. 거꾸로 돌아 M처럼 보이기도 해요.','Look north for the queen’s W. As the sky turns, it can look like an M.']],
  ['cygnus',
    ['백조자리','Cygnus'],
    ['긴 십자가 양옆으로 펼쳐진 별','A long cross with stars spreading to either side'],
    ['긴 목을 쭉 뻗고 은하수를 나는 새예요.','A long-necked bird flies along the Milky Way.'],
    ['꼬리의 데네브부터 부리의 알비레오까지 길게 이어져요.','Trace the swan from Deneb at the tail to Albireo at the beak.']],
  ['lyra',
    ['거문고자리','Lyra'],
    ['밝은 별 아래에 매달린 기울어진 네모','A slanted four-sided shape hanging below a bright star'],
    ['반짝이는 네모에 줄을 매면 악기가 돼요.','Stretch strings across the little frame to make an instrument.'],
    ['베가라고도 부르는 직녀성 아래에 작은 평행사변형이 있어요.','Vega is the bright jewel above the little parallelogram.']],
  ['leo',
    ['사자자리','Leo'],
    ['왼쪽의 삼각형과 오른쪽의 뒤집힌 물음표','A triangle on the left and a backward question mark on the right'],
    ['뒤집힌 물음표가 갈기를 두른 동물의 머리예요.','The backward question mark traces a head with a great mane.'],
    ['물음표 아래의 밝은 별은 레굴루스, 꼬리 끝은 데네볼라예요.','Bright Regulus sits at the foot of the sickle. Denebola marks the tip of the tail.']],
  ['scorpius',
    ['전갈자리','Scorpius'],
    ['붉은 별에서 아래로 말려 내려가는 갈고리','A long hook curling down from a red star'],
    ['끝이 뾰족한 꼬리와 커다란 집게를 찾아봐요.','Look for a curled stinger and a pair of pincers.'],
    ['심장처럼 붉은 안타레스에서 꼬리 끝까지 따라가 봐요.','Start at red Antares, the heart, and follow the curve down to the sting.']]
];

// Northern Hemisphere, north up. Step 0 is new moon. The eight views are
// samples of a continuous cycle, not equal numbers of calendar days.
// https://science.nasa.gov/moon/moon-phases/
const phases=[
  ['삭 (신월)','New moon','어두운 동그라미','A dark disk',
    '새로운 달의 주기가 시작돼요.','A new cycle is starting.',
    '햇빛을 받는 쪽이 지구 반대편이라 달이 거의 보이지 않아요.','The sunlit side faces away from Earth. The Moon is usually invisible.'],
  ['초승달','Waxing crescent','오른쪽이 가늘게 밝은 달','A thin crescent of light on the right',
    '보름달을 향해 조금씩 차올라요.','It’s just beginning to grow toward a full moon.',
    '해 질 무렵 서쪽 하늘에서 오른쪽이 가늘게 빛나는 달을 찾아봐요.','Look west after sunset for a thin curve of light on the right.'],
  ['상현달','First quarter','오른쪽 반이 밝은 달','The right half is bright',
    '보름달이 되기 전, 차오르는 반달이에요.','This half moon comes before the full moon.',
    '오른쪽 반이 밝아요. 삭에서 시작해 한 주기의 ¼을 지났어요.','The right half shines. One quarter of the cycle has passed since new moon.'],
  ['차오르는 볼록달','Waxing gibbous','왼쪽 가장자리만 어두운 달','Only the left edge is dark',
    '상현달을 지나 보름달로 가고 있어요.','It’s growing from first quarter toward full moon.',
    '오른쪽에서 번진 빛이 반을 넘었어요. 곧 보름달이에요.','More than half is lit, starting on the right. Full moon comes next.'],
  ['보름달','Full moon','온통 환한 동그라미','A completely bright disk',
    '가장 동그랗고 밝은 달이에요.','The whole face is bright.',
    '햇빛을 받는 쪽이 우리를 향해 있어요. 해 질 무렵 떠올라요.','The sunlit side faces us. Look for the Moon rising around sunset.'],
  ['기우는 볼록달','Waning gibbous','오른쪽 가장자리만 어두운 달','Only the right edge is dark',
    '보름달이 지나고 빛이 줄어들어요.','The light is shrinking after full moon.',
    '오른쪽부터 어두워지기 시작했어요. 다음은 하현달이에요.','The right edge has gone dark. The last quarter comes next.'],
  ['하현달','Last quarter','왼쪽 반이 밝은 달','The left half is bright',
    '보름달이 지난 뒤, 기울어 가는 반달이에요.','This half moon comes after the full moon.',
    '왼쪽 반이 밝아요. 삭에서 시작해 한 주기의 ¾을 지났어요.','The left half shines. Three quarters of the cycle have passed since new moon.'],
  ['그믐달','Waning crescent','왼쪽이 가늘게 밝은 달','A thin crescent of light on the left',
    '달의 주기가 거의 끝나 가요.','The cycle is almost over.',
    '해가 뜨기 전 동쪽 하늘에 가느다란 왼쪽만 빛나요.','Look east before sunrise for a last sliver of light on the left.']
];

// 20 figures × 6 distinct tasks. The moon dial has eight starting points,
// each with 8 destination tasks, plus the two eclipse alignments.
export const starCatalog=constellations.concat(extraStars.map(([art,name,description,note])=>[art,name,description,note,note]));
export const skyBankSize={stars:starCatalog.length*6,moon:phases.length*8+2};
export function skyQuiz(id,lang,seed,challenge=false,level=1){
  const moon=id==='moon',en=lang==='en',i=en?1:0,n=level+2;
  const L=(kr,us)=>en?us:kr;
  const entries=moon?phases.map(a=>({name:a[i],description:a[2+i],hint:a[4+i],note:a[6+i]})):
    starCatalog.map(([art,name,description,hint,note],k)=>({
      art,name:name[i],description:description[i],hint:hint[i],note:note[i],
      abbr:emblems[k][0],star:emblems[k][1+i],figure:emblems[k][3+i]
    }));
  let rng=(seed^Math.imul(seed,0x9e3779b1))>>>0;
  function shuffle(values){
    const result=values.slice();
    for(let k=result.length-1;k>0;k--){
      rng=(Math.imul(rng,1664525)+1013904223)>>>0;
      const j=Math.floor(rng/4294967296*(k+1));
      [result[j],result[k]]=[result[k],result[j]];
    }
    return result;
  }
  const all=entries.map((_,index)=>index);
  // Do not repeat a correct subject during a round. The first observation
  // pairs the two quarters, later sessions sample across the entire dial.
  const subjects=moon&&level===1?shuffle([2,6,shuffle([0,1,3,4,5,7])[0]]):shuffle(all).slice(0,n);
  const steps=[0,1,-1,2,-2,4,3,-3],kinds=['shape','figure','byStar','missing','star','abbr'];
  const tasks=shuffle((moon?steps:kinds).slice(0,Math.min(moon?8:6,level+3)));
  const cards=subjects.map((subject,round)=>{
    const e=entries[subject],twin=moon?[4,7,6,5,0,3,2,1][subject]:subject^1;
    const others=shuffle(all.filter(j=>j!==subject&&j!==twin));
    const options=shuffle([subject,twin,others[0],others[1]]);
    let prompt,clue='',key='name',hint=e.hint,step=0;
    let task=level===1?(moon?(round===2?1:0):'shape'):tasks[round%tasks.length];
    if(moon){
      // https://science.nasa.gov/eclipses/types/
      if(level>1&&(subject===4||subject===0)&&shuffle([0,1])[0]){
        task='eclipse';
        prompt=subject===4?L('월식이 일어날 수 있는 달은?','When can a lunar eclipse occur?'):
          L('일식이 일어날 수 있는 달은?','When can a solar eclipse occur?');
        clue=subject===4?L('태양 · 지구 · 달 순서예요.','Sun · Earth · Moon, in order.'):
          L('태양 · 달 · 지구 순서예요.','Sun · Moon · Earth, in order.');
        hint=clue;
      }else{
        step=task;
        prompt=step===0?L('이 달의 이름은 뭘까요?','Which Moon phase?'):step===1?L('다음엔 어떤 달이 될까요?','Which phase comes next?'):
          step===-1?L('바로 앞 단계의 달은?','Which phase came just before?'):step===4?L('반 주기 뒤의 달은?','Half a cycle later?'):
          step>0?L(step+'단계 뒤의 달은?',step+' phases later?'):L((-step)+'단계 전의 달은?',(-step)+' phases earlier?');
        if(step)clue=L('8단계 중 지금은 ','Eight-phase dial · ')+entries[(subject-step+8)%8].name;
      }
    }else if(task==='shape')prompt=L('어떤 별자리일까요?','Which constellation is this?');
    else if(task==='byStar')prompt=L(e.star+' 별이 속한 별자리는?','Which constellation contains '+e.star+'?');
    else if(task==='star'){
      key='star';prompt=L(e.name+'의 별은?','Which star belongs to '+e.name+'?');
      hint=L('이름 첫 글자 · ','First letter · ')+e.star[0];
    }else if(task==='figure'){
      key='figure';prompt=L('어떤 모습을 그린 별자리일까요?','What does this figure represent?');
      hint=e.name;
    }else if(task==='abbr'){
      key='abbr';prompt=L('별지도에서 '+e.name+'의 약자는?','Sky chart abbreviation for '+e.name+'?');
      clue=L('국제천문연맹의 세 글자 약자예요.','Look for the three-letter IAU code.');
      hint=L('첫 두 글자 · ','First letters · ')+e.abbr.slice(0,2);
    }else{
      prompt=L('별 하나가 사라졌어요. 무슨 별자리일까요?','One star is missing. Which constellation?');
      clue=L('빈 고리에 별을 하나 더 그려 보세요.','Picture another star inside the ring.');
    }
    return {subject,task,step,prompt,hint,clue,answer:options.indexOf(subject)+1,choices:options.map(j=>entries[j][key])};
  });
  const startView=card=>moon?(card.subject-card.step+8)%8:card.subject;
  let index=0,phase='question',view=startView(cards[0]),misses=[],firstTry=0;
  const marks=[];
  function status(){
    const {subject,answer,choices,prompt,hint,clue,task,step}=cards[index];
    const item=entries[view],solved=phase!=='question',fact=!moon&&['star','figure','abbr'].includes(task);
    const eclipse=task==='eclipse'&&view===subject;
    return {id,phase,round:index+1,total:n,level,task,step,prediction:!!step,prompt,clue,choices:choices.slice(),answer,
      description:eclipse&&!solved?clue:item.description,hint,name:solved&&fact?choices[answer-1]:item.name,
      note:eclipse?clue+' '+L('궤도가 기울어 매달 일어나진 않아요.','A tilted orbit keeps this from happening every month.'):
        moon?item.note:item.name+' · '+item.star+' · '+item.abbr+' · '+item.note,
      art:item.art,view,subject,misses:misses.slice(),marks:marks.slice(),score:marks.filter(Boolean).length};
  }
  function pick(num){
    if(phase!=='question'||!Number.isInteger(num)||num<1||num>4||misses.includes(num))return;
    const right=cards[index].answer===num;
    if(!right){
      misses.push(num);
      if(!challenge&&misses.length===1)return 'hint';
    }
    if(right&&!misses.length)firstTry++;
    marks.push(right);view=cards[index].subject;phase='reveal';
    return right?'good':'answer';
  }
  function browse(direction){
    if(!moon||phase!=='reveal'||!Number.isInteger(direction)||!direction||Math.abs(direction)>=8)return;
    view=(view+direction+8)%8;
    return true;
  }
  function advance(){
    if(phase!=='reveal')return;
    if(index+1<n){
      phase='question';view=startView(cards[++index]);misses=[];return 'next';
    }
    phase='done';
    const correct=marks.filter(Boolean).length,needed=Math.ceil(n*2/3);
    const won=correct>=needed,score=Math.floor(3*correct/n);
    const summary=en?(moon?'Moon phases':'Constellations')+' · '+correct+' of '+n+' correct':
      (moon?'달의 모양':'별자리')+' '+n+'개 중 '+correct+'개를 맞혔어요.';
    const tip=L(' '+needed+'문제를 맞히면 도장을 받아요.',' Get '+needed+' for a stamp.');
    return {score,won,firstTry,summary:won?summary:summary+tip};
  }
  return {status,pick,browse,advance};
}

// Fractional steps allow a continuous terminator during the optional preview.
// At each height the bright region runs from x0 to x1 in units of
// half-width of that row of the lunar disk, with x increasing to the right.
export function moonLight(step){
  const angle=step*Math.PI/4,c=Math.cos(angle);
  return Math.sin(angle)>=0?[c,1]:[-1,-c];
}
