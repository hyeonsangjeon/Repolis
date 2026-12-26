// Fixed story vocabulary. The agents see the same anonymous clues as the
// selector. No names, counts, dates, visitor text or house URLs are needed.
import {ballotActions,voteIndex} from '../../assets/seventh-ballot.js';

const detail={
  clones:['코드가 복제된 기록','a trace of the code being copied'],
  visits:['조회 기록','a page view'],
  quiet:['조용한 집','a quiet house'],
  // An older release can be a clue even after the garden ribbon expires.
  release:['버전을 공개한 기록','a release on record'],
  first:['첫 별을 맞은 별꽃','a starflower for a first star'],
  star:['별이 늘어 핀 별꽃','a starflower for a star gain'],
  thanks:['기여자가 늘어 생긴 감사패','a plaque for new contributors'],
  build:['새로 지은 집','a new house'],
  leaves:['새 커밋으로 돋은 잎','a new leaf for a commit'],
  garden:['함께 켠 정원등','the garden lamp we lit'],
  sign:['함께 세운 안내판','the sign we put up'],
  record:['함께 쓴 책','the book we wrote'],
  light:['함께 남긴 등불','the light we left behind'],
};

// The installed agents speak exactly two lines, one role-specific action
// followed by dialogue. Assign each action a choice before the agent speaks.
export function seventhPrompt({options,recent,setting,lang},speaker,earlier,weather){
  const ko=lang==='ko',word=key=>detail[key][ko?0:1];
  let last=0;
  const prior=earlier.map(turn=>{
    last=voteIndex(turn.speaker,turn.action,options.length,last);
    return {speaker:turn.speaker,clue:word(options[last])};
  });
  const agreed=prior.length===2&&
    voteIndex('rin',earlier[0].action,options.length)===last;
  const suggestions=ballotActions[speaker].map(action=>{
    const slot=voteIndex(speaker,action,options.length,last);
    return {action,clue:word(options[slot]),...(agreed&&slot===last?{agreed:true}:{})};
  });
  const cue=ko?{
    rin:'수첩에 담고 싶은 단서 하나를 골라 나리에게 함께 찾아보자고 물어봐. 물음표로 끝내.',
    nari:'린이 고른 단서에 식물이나 길에 관한 작은 농담으로 답해. 같은 길을 택하거나 다른 길을 제안해.',
    vega:(agreed?'둘이 고른 단서를 따라가자. agreed가 붙은 행동을 골라. ':'네가 최종 단서를 골라. ')+
      '나리의 말을 이어 여행자와 함께 가 보자고 물어봐. 꼭 여행자를 언급하고 물음표로 끝내.',
  }:{
    rin:'Pick a clue to sketch. Ask Nari a vivid question about exploring it. End with ?',
    nari:'Answer Rin with a small joke about plants or paving. Agree or suggest another clue.',
    vega:(agreed?'They agree. Choose an action marked agreed. ':'Your choice settles the route. ')+
      'Answer Nari by inviting the traveler along. Include traveler and end with ?',
  };
  const scene=ko
    ? weather+' 친구들이 다음 산책을 의논해. suggestions 중 끌리는 단서의 행동을 첫 줄에 써. 대사는 한국어 55자 이내로. 행동 이름, 수치, 순서, 고유명사, 인기도, 이용자 추측은 말하지 마. 검색 금지.'
    : weather+' Choose a clue for the next walk. Put its action from suggestions on line one. Speak in English, 75 characters or less. No action labels, numbers, rankings, project names, popularity or user claims. No search.';
  return {setting,scene,cue:cue[speaker],suggestions,prior,
    ...(recent!=='none'?{sharedMemory:word(recent)}:{})};
}
