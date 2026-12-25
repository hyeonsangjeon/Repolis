// No visitor content enters a street prompt. A scene uses either three reviewed
// roles in order or one complete local conversation in the current language.
const actions={rin:['inspect','visit','record'],nari:['garden','visit','inspect'],vega:['record','visit','home']};
const scenes={
  snow:[
    ['나리야, 별빛 길에 누가 눈으로 별을 그렸을까?', 'Nari, who drew those stars in the snow on our lane?'],
    ['린아, 치즈 발자국이야. 꽃밭까지만 딱 다섯 걸음!', 'Rin, those are Cheese’s paw prints. Five hops to my flower bed!'],
    ['나리야, 여행자랑 다음 발자국을 찾아볼까?', 'Nari, shall we take our traveler along to find the next print?']],
  rain:[
    ['나리야, 처마 밑에 저 작은 연못도 그릴까?', 'Nari, shall I draw that little pond under the eaves?'],
    ['린아, 그건 내 물뿌리개야. 오늘은 하늘이 채워 주네!', 'Rin, that’s my watering can. The sky is filling it for me!'],
    ['나리야, 여행자랑 빗소리 들으러 갈까?', 'Nari, shall we listen to the rain with our traveler?']],
  night:[
    ['나리야, 별빛 골목에 벌써 별이 떴어?', 'Nari, are those stars already out over our lane?'],
    ['린아, 내 정원등이야. 오늘은 땅에서 먼저 떴지!', 'Rin, those are my garden lamps. The ground beat the sky tonight!'],
    ['나리야, 여행자랑 저 불빛을 따라 걸어 볼까?', 'Nari, shall we follow the lights with our traveler?']],
  day:[
    ['나리야, 별빛 길 꽃수레를 수첩에 그려도 돼?', 'Nari, may I sketch the flower cart by the starry path?'],
    ['린아, 한 칸은 비워 둬. 내일 꽃봉오리가 열리거든!', 'Rin, leave one space. There’s a bud opening tomorrow!'],
    ['나리야, 여행자한테도 그 자리 보여 줄까?', 'Nari, shall we show the traveler that spot too?']]
};
export function streetSetting(weather,night){
  return weather==='snow'||weather==='rain'?weather:night?'night':'day';
}
export function localConversation(setting,lang){
  return Object.keys(actions).map((speaker,i)=>({speaker,action:['record','garden','visit'][i],
    line:scenes[setting][i][lang==='ko'?0:1]}));
}
export function readConversation(data,lang){
  const turns=data?.turns;
  if(data?.live!==true||!Array.isArray(turns)||turns.length!==3) return null;
  const result=[];
  for(const speaker of Object.keys(actions)){
    const turn=turns[result.length],line=turn?.line;
    if(turn?.speaker!==speaker||!actions[speaker].includes(turn.action)||typeof line!=='string'||
      !line.trim()||line.length>(lang==='ko'?55:75)||/[<>@\u0000-\u001f\u202a-\u202e\u2066-\u2069]|https?:/i.test(line))return null;
    result.push({speaker,action:turn.action,line});
  }
  return result;
}
export function ownThought(value){
  return Array.from(String(value).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim().replace(/\s+/g,' ')).slice(0,60).join('');
}
const invitations={
  sol:['실험 하나만 더 해 볼까요?','Up for one more experiment?'],
  jun:['항구에 새로 지은 집, 보셨어요?','Seen the new builds by the harbor?'],
  nari:['저랑 꽃길을 걸어 보실래요?','Walk the garden path with me?'],
  tae:['같이 숨은 오류 하나 찾아볼래요?','Want to hunt for a tricky bug?'],
  rin:['어느 집의 첫 이야기가 궁금하세요?','Which house’s first story shall we read?'],
  mira:['오래된 집 창문에 빛이 드는 거 보셨어요?','See the light in those old windows?'],
  kai:['길을 찾으세요? 같이 가요!','Need directions? Walk with me!'],
  noa:['빈터에 무엇을 지으면 좋을까요?','What would you build on an empty lot?']
};
export function invitation(id,lang){return invitations[id]?.[lang==='ko'?0:1]||'';}
export function introduction(res,lang,visit=0,portable=false){
  const text=res[lang]||res.ko;
  const hello=res.greet?.[lang]||res.greet?.ko||'';
  if(portable)return hello;
  const bio=res.blurb?.[lang]||res.blurb?.ko||hello;
  const question=invitation(res.id,lang);
  if(!question)return bio+' '+hello;
  if(visit%2 && res.bound?.repo){
    const house=res.bound.repo;
    return lang==='ko'? `또 만났네요! 저는 ${text.role} ${text.name}, ${house} 집을 돌보고 있어요. 어떤 게 궁금하세요?`
      : `Good to see you again! I’m ${text.name}, the ${text.role}. I look after ${house}. Want to hear about it?`;
  }
  return (lang==='ko'?'안녕하세요! ':'Hello! ')+bio+' '+question;
}
