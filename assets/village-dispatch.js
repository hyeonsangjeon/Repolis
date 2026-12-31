// Town paper. Only a slip of paper with one signal and three verbs crosses
// the Worker boundary. The articles and reenactments are composed locally.
import {planWords} from './resident-plans.js';
import {publicSlug,publicHouse} from './town-events.js';

const dayMs=86400000;
const cast=['rin','nari','vega'];
const prKinds=['merge','ci','bot','pr'];
const sections={ci:'tools',bot:'tools',pr:'tools',thanks:'garden',first:'garden',merge:'book',release:'book',commit:'book'};
const desks={
  rin: {inspect:'tools',record:'book',visit:'garden'},
  nari:{inspect:'tools',garden:'garden',visit:'book'},
  vega:{record:'book',visit:'garden',home:'tools'}
};

export function yesterdayTask(state,today){
  // A conversation or a plan is not a kept promise.
  const y=new Date(Date.parse(today)-dayMs).toISOString().slice(0,10);
  const found=state?.news.find(n=>n.kind==='done'&&n.day===y);
  return planWords.goals.includes(found?.task)?found.task:null;
}

function storyKey(e){return [e.day,e.repo,e.kind,e.number].join('/');}
function signal(e,today){
  if(!e||!planWords.events.includes(e.kind)||!publicSlug(e.repo)||typeof e.day!=='string'||
    !/^\d{4}-\d\d-\d\d$/.test(e.day)||e.day>today||
    !(Date.parse(today)-Date.parse(e.day)<7*dayMs)||new Date(e.day).toISOString().slice(0,10)!==e.day)return null;
  const numbered=prKinds.includes(e.kind);
  if(numbered?!Number.isSafeInteger(e.number)||e.number<=0||e.number>2147483647:e.number!==undefined)return null;
  return {kind:e.kind,repo:e.repo,day:e.day,...(numbered?{number:e.number}:{})};
}

// A merge supersedes a prior sighting. Otherwise leave equal-day ties to
// Rémi's focus order. Don't let a cluster of update bots take every column.
export function newswire(feed,today){
  const all=new Map();
  for(const item of feed.slice(0,16)){
    const e=signal(item,today);
    if(!e)continue;
    const key=e.repo.toLowerCase()+'/'+(e.number||e.kind), old=all.get(key);
    if(!old||old.kind!=='merge'&&(e.kind==='merge'||e.day>old.day))all.set(key,e);
  }
  return [...all.values()].sort((a,b)=>b.day.localeCompare(a.day));
}

export function shortlist(feed,day){
  const all=newswire(feed,day),byDesk=new Map();
  for(const e of all){
    const desk=sections[e.kind];
    if(!byDesk.has(desk))byDesk.set(desk,e);
  }
  const slate=[...byDesk.values()];
  // A release and a new commit are different leads even on a quiet day
  // with no workshop reports. Never send two indistinguishable hints.
  for(const item of all){
    if(slate.length===3)break;
    if(!slate.some(e=>e.kind===item.kind))slate.push(item);
  }
  return slate;
}

// Each resident has three actions. If a section is empty, the corresponding
// verb supports their preferred remaining story. Every vote is reproducible.
export function ballot(speaker,kinds){
  const assigned={},verbs=Object.keys(desks[speaker]);
  for(const kind of kinds){
    const key=verbs.find(v=>desks[speaker][v]===sections[kind]);
    if(key&&!assigned[key])assigned[key]=kind;
  }
  const spare=kinds.filter(k=>!Object.values(assigned).includes(k));
  for(const v of verbs)if(!assigned[v])assigned[v]=spare.shift()||kinds[0];
  return assigned;
}
function validActions(actions){
  return Array.isArray(actions)&&actions.length===3&&cast.every((id,i)=>planWords.hints[id].includes(actions[i]));
}
export function pickStory(candidates,actions){
  if(!candidates.length||!validActions(actions))return null;
  const kinds=candidates.map(c=>c.kind);
  const [a,b,c]=cast.map((speaker,i)=>ballot(speaker,kinds)[actions[i]]);
  // Two matching votes win, otherwise the observer breaks the tie.
  return candidates.find(e=>e.kind===(a===b?a:c));
}

export function readSelection(value,state){
  if(!state||!state.slot||value?.day!==state.day||!validActions(value.actions)||
    !(value.yesterday===null||planWords.goals.includes(value.yesterday)))return null;
  const event=signal(value.event,state.day);
  if(!event||!newswire(state.signals,state.day).some(e=>storyKey(e)===storyKey(event)))return null;
  return {day:state.day,event,actions:value.actions.slice(),yesterday:value.yesterday};
}

const reporting={
  first:['vega','지붕 위에 첫 별','별이 없던 집에 첫 별이 생긴 걸 확인했어요. 망원경 옆에 그 날짜를 적어 두었답니다.',
    'First light on the roof','The star count climbed from zero. I marked the date by my telescope.'],
  thanks:['nari','꽃 한 송이를 더 놓을 자리','기여자 명단에 사람이 늘었어요. 새로 온 분을 위해 화단에 자리를 내어 둘래요.',
    'Room for another bloom','The human contributor count rose. I’ll leave a little room in the flower bed.'],
  release:['rin','새 판이 나왔어요','릴리즈가 공개됐어요. 수첩에는 날짜를 적고 책등에는 새 리본을 달아 줄래요.',
    'A ribbon for the new edition','The house published a release. I’ll mark the date and tie a ribbon around the spine.'],
  commit:['rin','현관에 새 잎이 돋았어요','기본 브랜치에 새 커밋이 이어졌어요. 다음에 들르면 어느 줄이 달라졌는지 같이 읽어 봐요.',
    'A leaf by the front door','The default branch advanced. Let’s read the new commits together.'],
  merge:['rin','한 권이 된 두 이야기','제안한 변경이 병합됐어요. 따로 그렸던 두 갈래 길을 수첩에서 이어 볼게요.',
    'Two paths meet','The pull request was merged. I can join the two paths I sketched in my notebook.'],
  pr:['remi','작업대에 펼친 도면','순찰할 때 열려 있던 PR이에요. 지금은 어떤 상태인지 도면을 함께 살펴볼까요?',
    'Plans on the workbench','This pull request was open on my rounds. Shall we see where it stands now?'],
  ci:['remi','점검표에 빨간 표시','순찰 중 PR에서 통과하지 못한 CI 검사를 봤어요. 점검표가 바뀌었을 수도 있으니 다시 살펴봐요.',
    'A red mark on the checklist','A CI check had failed when I visited. Look at the pull request to see if that’s changed.'],
  bot:['remi','교체 부품이 도착했어요','순찰 중 Dependabot이 제안한 업데이트를 봤어요. 어떤 부품을 바꾸자는 건지 살펴볼까요?',
    'A parcel of spare parts','I spotted a Dependabot proposal on my rounds. Shall we see what it would replace?']
};
// Several houses can grow leaves on the same day. Rotate reporters without
// inventing commit contents or claiming to have read their changes.
const leaves=[reporting.commit,
  ['nari','새순을 그릴 시간','기본 브랜치가 앞으로 나아갔어요. 어느 가지에 새순이 났는지 화단에 그림을 남길래요.',
    'A new shoot','The default branch grew. I’ll sketch the fresh shoot beside the flower bed.'],
  ['vega','별 지도에 한 점 더','기본 브랜치에서 새 커밋을 봤어요. 날짜마다 점을 찍으면 어떤 모양이 될까요?',
    'One more point on the chart','New commits on the default branch. What shape would we see if we plotted each day?'],
  ['remi','정비 수첩의 갈피','기본 브랜치에 새 기록이 생겼어요. 다음 순찰에서 커밋 목록을 펼쳐 볼게요.',
    'A bookmark for my rounds','The default branch moved forward. I’ll check the commit list on my next round.']
];
const sources={first:'/stargazers',thanks:'/graphs/contributors',commit:'/commits',release:'/releases'};
function report(e,ko,shared,catalog,leaf){
  const [speaker,title,copy,enTitle,enCopy]=e.kind==='commit'?leaves[leaf%leaves.length]:reporting[e.kind];
  const tag=e.kind==='release'&&catalog.find(r=>publicHouse(r)&&r.repo===e.repo&&r.release_date===e.day)?.release_tag;
  const release=typeof tag==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._+-]{0,47}$/.test(tag)?tag:'';
  const url='https://github.com/hyeonsangjeon/'+e.repo+(e.number?'/pull/'+e.number:sources[e.kind])+
    (release?'/tag/'+encodeURIComponent(release):'');
  const source=e.kind==='merge'?(ko?'GitHub 병합일':'GitHub merge'):
    e.number?(shared?(ko?'공용 순찰 기록':'Town patrol'):(ko?'기기 점검 기록':'Device notes')):
    e.kind==='release'?(ko?'GitHub 공개일':'GitHub release'):(ko?'저장소 집계일':'Catalog snapshot');
  return {...e,url,speaker,headline:(ko?title:enTitle)+(release?' · '+release:''),body:ko?copy:enCopy,source};
}

const detail={
  first:['첫 별','first star'],thanks:['감사꽃','thank-you bloom'],commit:['새 잎','new leaf'],
  release:['새 리본','ribbon'],ci:['빨간 표시','red mark'],pr:['도면','drawing'],
  bot:['부품 상자','parcel'],merge:['이어진 길','joined path']
};
const past={garden:['어제 가꾼 화단','yesterday’s garden'],record:['어제 적은 수첩','yesterday’s notes'],
  sky:['어제 그린 별자리','yesterday’s stars'],repair:['어제 손본 등불','yesterday’s lamp']};
const activities={
  tools:['inspect','inspect','visit'],book:['record','visit','record'],garden:['visit','garden','visit']
};

function dramatize(e,actions,prior,ko){
  const [k,en]=detail[e.kind];
  const [rin,nari,vega]=actions;
  const start=prior?(ko?past[prior][0]+' 생각나? ':'Remember '+past[prior][1]+'? '):'';
  // The second speaker takes up Rin's verb. The third answers Nari's offer.
  const opening={
    inspect:['자세히 볼까?','Study the '+en+'?'],
    visit:['보러 갈래?','Visit the '+en+'?'],
    record:['그려 볼까?','Sketch the '+en+'?']
  }[rin];
  const answer={inspect:['그럼 내가 돋보기를 챙길게.','I’ll pack a lens.'],
    visit:['응, 길은 내가 알아.','Yes! I know the way.'],
    record:['응, 내 꽃잎으로 색을 내자.','Use my petals for ink.']}[rin];
  const offer={inspect:['작은 흠도 찾아보자.','Let’s check each mark.'],
    garden:['꽃씨도 가져갈게.','I’ll bring seeds too.'],
    visit:['베가도 같이 가자!','Coming, Vega?']}[nari];
  const reply={inspect:['나리야, 흠이 보이면 알려 줘.','Nari, show me the marks.'],
    garden:['나리야, 씨앗은 내가 들게.','I’ll carry the seeds.'],
    visit:['나리야, 물론이지!','Of course, Nari!']}[nari];
  const ending={record:['여행자와 지도에 표시할까?','Shall we mark it on the map?'],
    visit:['여행자도 같이 갈래요?','Will the traveler join us?'],
    home:['돌아가는 길에 잠깐 들를까?','A quick stop on our way home?']}[vega];
  const lines=ko?
    ['나리야, '+start+'저 집의 '+k+' '+opening[0],'린아, '+answer[0]+' '+offer[0],reply[0]+' '+ending[0]]:
    ['Nari, '+start+opening[1],'Rin, '+answer[1]+' '+offer[1],reply[1]+' '+ending[1]];
  return lines.map((line,i)=>({speaker:cast[i],action:actions[i],line}));
}

export function paper(state,selection,shared,ko,catalog=[]){
  const feed=newswire(state.signals,state.day);
  if(!feed.length)return {stories:[],headline:null,meeting:null};
  const elected=shared&&readSelection(selection,state);
  const leads=shortlist(feed,state.day);
  const recent=leads.filter(e=>e.day===leads[0].day);
  const first=elected?.event||recent[Math.max(0,state.slot-1)%recent.length];
  const order=[first,...leads,...feed];
  let leaf=0;
  const stories=order.filter((e,i)=>i===order.findIndex(f=>storyKey(f)===storyKey(e))).slice(0,5)
    .map(e=>report(e,ko,shared,catalog,e.kind==='commit'?leaf++:0));
  const chosen=!!elected;
  const actions=chosen?elected.actions:activities[sections[first.kind]];
  const prior=chosen?elected.yesterday:yesterdayTask(state,state.day);
  const lines=dramatize(first,actions,prior,ko);
  const headline=stories[0];
  const leader=actions[1]==='garden'?'nari':actions[2]==='record'?'vega':'rin';
  const source=chosen?(ko?'아침 편집회의 · Foundry가 고른 행동을 마을 대사로 재구성':'Morning meeting · Foundry choices, local dialogue'):
    shared?(ko?'마을 공용판 · 마을 대사':'Town edition · Local dialogue'):(ko?'기기 기록 · 마을 대사':'On this device · Local dialogue');
  return {stories,headline,meeting:{slot:state.day+'/'+state.slot,day:state.day,topic:first.kind,repo:first.repo,
    ...(first.number?{number:first.number}:{}),leader,where:'house',label:headline.headline+' · '+first.repo,source,chosen,ai:false,lines}};
}
