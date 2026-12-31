// A projection of the existing town clock, never a second journal. Sky phases
// describe what neighbours like to do. A meeting, visitor or job can interrupt.
const names={rin:['린','Rin'],nari:['나리','Nari'],vega:['베가','Vega'],remi:['레미','Rémi']};
const neighbours=Object.keys(names);
const work={rin:'pages',nari:'garden',remi:'repair',vega:'chart'};
const habits={
  breakfast:['아침 차','Breakfast tea','빵이 식기 전에 꿀을 살짝 발라요.','A little honey while the bread is warm.'],
  pages:['도서관 독서','Reading','이 페이지 끝에 누가 꽃잎을 끼워 뒀어요.','Someone left a petal between these pages.'],
  garden:['물가 화단 돌보기','Canal garden','물을 줄 때마다 새잎을 세어 봐요.','I count the new leaves as I water the garden.'],
  repair:['자전거 손보기','Bicycle repairs','이제 바퀴가 소리 없이 잘 돌아가요.','I like the quiet spin of a well-oiled wheel.'],
  chart:['별지도 읽기','Star charts','오늘은 별 하나만 골라 오래 바라볼래요.','I want to spend today getting to know one star.'],
  market:['저녁 장보기','Market basket','저녁 빵은 가장자리가 바삭한 걸로 골라요.','I look for the loaf with the crispiest crust.'],
  shelter:['잠깐 독서','A reading break','책장 넘기는 소리에 귀를 기울여 보세요.','Listen for the rustle of a page.'],
  supper:['친구와 간식','Sharing a snack','제 몫을 반으로 나눠 챙겼어요.','I packed two halves of my favourite roll.'],
  sleep:['현관에서 쪽잠','Porch nap','눈 좀 붙일게요. 등불은 켜 두고요.','I’ll leave a lamp on while I nap.'],
  check:['점검표 살피기','Reviewing checks','점검표에 빨간 표시가 있어요. 하나씩 살펴볼게요.','A check came back red. I’ll look through the list.'],
  work:['일터에서','At work','오늘 할 일을 하나씩 해 볼게요.','One little task at a time.']
};
const feelings={
  bright:['들뜬 마음','Happy'],calm:['차분함','Calm'],curious:['호기심','Curious'],dozy:['졸음','Sleepy'],
  wistful:['아쉬움','Wistful'],worried:['걱정','Worried']
};

export function rhythmCard(state,id,lang,part,weather){
  const i=lang==='ko'?0:1,person=state?.people?.[id],p=state?.promise;
  const involved=p&&(p.by===id||p.with===id);
  const waiting=involved&&p.status==='postponed',met=involved&&p.status==='done';
  const wet=weather==='rain'||weather==='snow';
  const ci=person?.activity==='inspect'&&person.repo&&state.signals?.some(e=>e.kind==='ci'&&e.day===state.day&&e.repo===person.repo);
  let friend=null,bond=0;
  for(const peer of neighbours){
    if(peer===id)continue;
    const score=state?.bonds?.[id+':'+peer]??state?.bonds?.[peer+':'+id]??0;
    if(score>bond||score>0&&score===bond&&peer===person?.partner){friend=peer;bond=score;}
  }
  let activity=Object.hasOwn(work,id)?work[id]:'work';
  if(part==='morn')activity='breakfast';
  else if(part==='night')activity=id==='vega'?(wet?'shelter':'chart'):id==='remi'&&person?.activity!=='home'?'repair':'sleep';
  else if(part==='eve')activity=wet?'shelter':friend?'supper':'market';
  else if(wet&&['garden','chart'].includes(activity))activity='shelter';
  if(ci&&activity!=='sleep')activity='check';
  const mood=activity==='sleep'?'dozy':ci?'worried':waiting?'wistful':met||person?.mood==='glad'?'bright':
    person?.mood==='curious'||activity==='chart'?'curious':activity==='breakfast'?'bright':'calm';
  const habit=habits[activity];
  let line=habit[2+i];
  if(waiting&&mood==='wistful')line=i?'Our walk can wait. I’ll keep a seat free.':'산책은 잠시 미뤘어요. 옆자리는 비워 둘게요.';
  if(activity==='supper'&&!waiting)line=i?'I’ll save half for '+names[friend][i]+'.':names[friend][i]+' 몫으로 빵 반쪽을 남겼어요.';
  return {activity,mood,friend,bond,label:habit[i]+' · '+feelings[mood][i],line};
}

// Called only when the phase, daybook object, weather or language changes.
// Keep the local chatter in sync with the visitor-facing routine cards.
export function rhythmForecast(state,part,weather,lang){
  const cards={};
  for(const id of neighbours)cards[id]=rhythmCard(state,id,lang,part,weather);
  return cards;
}

const neighbourLines={
  breakfast:['빵 한 조각 드실래요? 차도 아직 따뜻해요.','A slice of toast? The tea’s still warm.'],
  rest:['살짝 졸았나 봐요. 좋은 꿈을 꿨어요.','I must have dozed off. What a lovely dream.'],
  market:['오늘은 사과가 유난히 빨갛네요.','The apples are especially red today.'],
  shelter:['여기서 잠깐 책 읽다가 갈까요?','Shall we read here until it clears?'],
  library:['책갈피 사이에 꽃잎이 숨어 있네요.','I found a petal here by my bookmark.'],
  lunch:['도시락을 열 때가 제일 설레요.','I love the moment I open my lunch box.'],
  supper:['반씩 나눠 먹으면 더 맛있어요.','Bread tastes better when we share.']
};
export function habitGreeting(live,lang){
  const key=live._rest?.nap&&live._rest.phase==='sit'?'rest':live._dayStop;
  return neighbourLines[key]?.[lang==='ko'?0:1]||null;
}

// Walk to an idle friend in the same neighbourhood. If they're busy or
// across town, pack their share in the basket without changing their route.
export function sunsetStop(live,cast){
  const id=live.res.id,card=live._rhythm;
  if((id!=='rin'&&id!=='nari')||live._atHome||live._meeting||live._rest||live._joy||
     live._joinWalk||live._stroll||live._rt||live._commute||live._pNear)return null;
  if(card?.activity==='shelter')return {kind:'shelter',stay:11};
  if(card?.activity!=='supper')return null;
  const pack={kind:'supper',stay:8};
  const peer=cast.find(l=>l.res.id===card.friend);
  if(!peer||peer._meeting||peer._joy||peer._commute||peer._atHome||peer._pNear||peer._joinWalk||peer._rest||peer._stroll)return pack;
  const a=live.group.position,b=peer.group.position,dx=a.x-b.x,dz=a.z-b.z;
  const d=Math.hypot(dx,dz);
  if(d<2.2||d>23||peer._rt)return pack;
  return {...pack,host:peer,x:b.x+2.2*dx/d,z:b.z+2.2*dz/d};
}
