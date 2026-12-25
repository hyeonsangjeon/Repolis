// The Foundry catalog and local practice count the same walkable houses.
export function openHouses(repos){
  return repos.filter(r=>r&&!r.archived&&typeof r.repo==='string');
}

// A local, non-generative alternative for forks and days without a live seat.
// Only compare visible catalog metadata. Never infer the answer to a free-form
// question from popularity, invent a town record or send a topic off-device.
export function studyCircle(repos,topic,lang,first){
  const ko=lang==='ko';
  const tokens=new Set(topic.toLowerCase().match(/[a-z0-9][a-z0-9+#._-]*/g)||[]);
  const all=openHouses(repos);
  const matches=all.filter(r=>[r.repo,r.lang,...(r.topics||[])].some(t=>t&&tokens.has(String(t).toLowerCase())));
  const starless=all.filter(r=>r.stars===0);
  const choices=matches.length?matches:starless.length?starless:all;
  if(!choices.length)return null;
  const picked=choices.find(r=>tokens.has(r.repo.toLowerCase()))||choices.find(r=>r.stars===0)||choices[0];
  const name=picked.repo,others=all.filter(r=>r!==picked&&r.lang&&r.lang===picked.lang);
  const second=others.find(r=>r.stars>picked.stars)||others[0];
  const count=starless.length;
  const lines=ko?{
    olddoc:matches.length?'기록에서 질문에 나온 단어와 일치하는 집을 '+matches.length+'채 찾았어. '+name+'부터 살펴볼까?':
      '마을 기록에서 주제와 일치하는 이름이나 태그를 찾지 못했어. 오늘의 예시로 '+name+'을 골랐어.',
    livewire:second?name+'와 '+second.repo+'의 첫 화면을 나란히 보자. 어느 쪽에서 더 빨리 첫걸음을 뗄 수 있을까?':
      name+'의 안내문을 처음 읽는다고 생각해 보자. 첫 단계가 바로 눈에 띌까?',
    hearsay:'지금 열려 있는 집 중 별이 없는 집은 '+count+'채야. 별이 많은 순서로만 걷다 보면 누구의 창문을 지나칠까?'
  }:{
    olddoc:matches.length?'I found '+matches.length+' matching entries. Shall we start with '+name+'?':
      'No name or tag matched the question. I picked '+name+' as a local example.',
    livewire:second?'Put '+name+' and '+second.repo+' side by side. Where could a newcomer take a first step faster?':
      'Try reading the welcome page for '+name+' as a newcomer. Is the first step easy to find?',
    hearsay:count+' open houses have no stars. Whose window would we walk past if we only followed the stars?'
  };
  const order=Object.keys(lines);
  const i=Math.max(0,order.indexOf(first));
  const turns=order.map((_,j)=>{
    const sage=order[(i+j)%3];
    return {phase:'turn',round:1,sage,text:lines[sage]};
  });
  const fact=[name,picked.lang,picked.license,Number.isFinite(picked.stars)?'★ '+picked.stars:''].filter(Boolean).join(' · ');
  return {turns,verdict:{phase:'verdict',verdict:ko?'직접 확인할 집은 '+name+'이야. 처음 온 사람에게 도움이 되는 문장을 하나 찾아봐.':
    'Visit '+name+' and look for one sentence that would help a first-time visitor.',basis:fact}};
}

export function seatLabel(status,lang){
  const ko=lang==='ko';
  if(!status)return ko?'라이브 좌석 확인 중…':'Checking live seats…';
  const until=status.reason==='cooldown'?status.retryAt:status.resetAt;
  const time=Number.isFinite(Date.parse(until))?new Date(until).toLocaleTimeString(ko?'ko-KR':'en-US',{hour:'2-digit',minute:'2-digit'}):'';
  const reason={
    cooldown:ko?time+'부터 재입장':'Next seat at '+time,
    daily_count:ko?time+'에 초기화':'Resets at '+time,
    disabled:ko?'라이브 미연결':'Live offline',
    budget:ko?'예산 한도 도달':'Budget reached',
    busy:ko?'토론석 만석':'Chamber busy',
    unavailable:ko?'연결 확인 필요':'Live unavailable',
    invalid:ko?'주제를 다시 확인해 주세요':'Check your topic'
  }[status.reason];
  const n=status.remaining;
  const count=Number.isInteger(n)&&n>=0&&n<=3?(ko?'오늘 '+n+'/3회 남음':n+'/3 live seats left today'):(ko?'하루 3회':'3 sessions a day');
  return [count,reason].filter(Boolean).join(' · ');
}
