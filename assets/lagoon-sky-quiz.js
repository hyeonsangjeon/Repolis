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

export function skyQuiz(id,lang,seed,challenge=false){
  const moon=id==='moon',en=lang==='en',i=en?1:0;
  const entries=moon?phases.map(a=>({name:a[i],description:a[2+i],hint:a[4+i],note:a[6+i]})):
    constellations.map(([art,name,description,hint,note])=>({art,name:name[i],description:description[i],hint:hint[i],note:note[i]}));
  let rng=seed>>>0;
  function shuffle(values){
    const result=values.slice();
    for(let k=result.length-1;k>0;k--){
      rng=(Math.imul(rng,1664525)+1013904223)>>>0;
      const j=Math.floor(rng/4294967296*(k+1));
      [result[j],result[k]]=[result[k],result[j]];
    }
    return result;
  }
  // Always practise both halves. Put them among the options together so
  // the distinction has to come from the lit side, not from elimination.
  const subjects=moon?shuffle([2,6,shuffle([0,1,3,4,5,7])[0]]):
    [[0,1],[2,3],[4,5]].map(pair=>shuffle(pair)[0]);
  const cards=subjects.map(subject=>{
    const twin=moon?[4,7,6,5,0,3,2,1][subject]:subject^1;
    const others=shuffle(entries.map((_,j)=>j).filter(j=>j!==subject&&j!==twin));
    const options=shuffle([subject,twin,others[0],others[1]]);
    return {subject,answer:options.indexOf(subject)+1,choices:options.map(j=>entries[j].name)};
  });
  const prompt=moon?(en?'Which Moon phase?':'이 달의 이름은 뭘까요?'):
    (en?'Which constellation is this?':'어떤 별자리일까요?');
  const predict=en?'Which phase comes next?':'다음엔 어떤 달이 될까요?';
  let index=0,phase='question',view=cards[0].subject,misses=[],firstTry=0;
  const marks=[];
  function status(){
    const {subject,answer,choices}=cards[index];
    const prediction=moon&&index===cards.length-1;
    return {id,phase,round:index+1,total:cards.length,prediction,prompt:prediction?predict:prompt,choices:choices.slice(),answer,
      description:entries[view].description,hint:entries[subject].hint,name:entries[view].name,
      note:entries[view].note,art:entries[view].art,view,subject,
      misses:misses.slice(),marks:marks.slice(),score:marks.filter(Boolean).length};
  }
  function pick(n){
    if(phase!=='question'||!Number.isInteger(n)||n<1||n>4||misses.includes(n))return;
    const right=cards[index].answer===n;
    if(!right){
      misses.push(n);
      if(!challenge&&misses.length===1)return 'hint';
    }
    if(right&&!misses.length)firstTry++;
    marks.push(right);
    view=cards[index].subject;
    phase='reveal';
    return right?'good':'answer';
  }
  function browse(direction){
    if(!moon||phase!=='reveal'||!Number.isInteger(direction)||!direction||Math.abs(direction)>=8)return;
    view=(view+direction+8)%8;
    return true;
  }
  function advance(){
    if(phase!=='reveal')return;
    if(index+1<cards.length){
      phase='question';view=cards[++index].subject;misses=[];
      // After two observations and a chance to turn the lunar dial, show
      // the preceding phase and ask the player to predict the next one.
      if(moon&&index===cards.length-1)view=(view+7)%8;
      return 'next';
    }
    phase='done';
    const score=marks.filter(Boolean).length;
    const won=score>=2;
    const summary=en?(moon?'Moon phases':'Constellations')+' · '+score+' of '+cards.length+' correct':
      (moon?'달의 모양':'별자리')+' '+cards.length+'개 중 '+score+'개를 맞혔어요.';
    const tip=en?' Get two right for a stamp.':' 두 문제를 맞히면 도장을 받아요.';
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
