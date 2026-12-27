// Small, local decisions for the three neighbours. The plaza can supply a
// Foundry intent. Neither the diary nor a repository slug enters that request.
import {gifts,newsKinds} from './trio-memory.js?v=4';
export const friends=Object.freeze(['rin','nari','vega']);
const titles={
  relay:['별빛 이어달리기','Lantern Relay'],
  lamp:['일곱 번째 집의 등불','A lantern at the seventh house'],return:['등불 아래 다시 모인 날','Back by the lantern'],
  walk:['별빛 길 산책','Starlight walk'],rain:['비를 담은 화분','Rain in a flowerpot'],
  snow:['눈 위의 발자국','Tracks in the snow'],night:['창가의 별자리','Window lights'],
  day:['꽃잎 한 장의 초상','Petal portrait'],sky:['별을 세는 저녁','Counting stars'],
  library:['책갈피 속의 꽃','A pressed flower'],home:['현관의 작은 불빛','Porch lights'],
  first:['첫 별 축하','A first star'],star:['별꽃 구경','Starflowers'],leaves:['새 커밋과 새잎','New commit, new leaves'],
  thanks:['새 기여자에게 감사 인사','Thanking new contributors'],release:['새 릴리스 축하','A new release'],
  build:['새집 구경','A new house'],garden:['나리와 켠 정원등','The lamp we lit with Nari'],
  record:['린과 쓴 책','The book we wrote with Rin'],sign:['베가와 세운 팻말','The sign we put up with Vega']
};
export function outingTitle(kind,lang){
  return (titles[kind]||titles.walk)[lang==='ko'?0:1];
}

export function welcomeBack(id,diary,lang){
  const day=diary?.met[id];
  if(!day||!friends.includes(id))return '';
  const shared=diary.memories.filter(m=>m.day===day&&m.actors.includes(id));
  const event=shared.find(m=>gifts.includes(m.kind))||shared[0];
  const yesterday=day===diary.lastVisit&&diary.yesterday;
  const when=lang==='ko'?(yesterday?'어제':'지난번'):(yesterday?'yesterday':'last time');
  const topic=event?.kind;
  if(lang==='ko'){
    const thing=({garden:'같이 켠 정원등',record:'함께 쓴 책',sign:'세워 둔 팻말',snow:'눈 위에 난 발자국',
      night:'창가에서 찾은 별자리',rain:'화분에 떨어지던 빗소리',first:'처음 피어난 별꽃',
      release:'현관에 걸린 리본',leaves:'우편함 옆 새잎',star:'정원의 별꽃',thanks:'꽃 옆의 감사패'})[topic];
    if(thing)return ({
      rin:`${when} ${thing} 기억나요? 제 수첩에 그려 뒀어요.`,
      nari:`${when} ${thing} 기억나요? 치즈도 기억할까요?`,
      vega:`${when} ${thing}, 별자리 옆에 적어 뒀어요. 또 만났네요!`
    })[id];
    return ({
      rin:`${when} 만났던 여행자님! 오늘도 한 쪽 남겨 뒀어요.`,
      nari:`${when} 뵙고 또 만나네요! 저랑 꽃 보러 가실래요?`,
      vega:`${when} 만났던 분이네요. 오늘은 어디서 하늘을 볼까요?`
    })[id];
  }
  const thing=({garden:'the lamp we lit',record:'the book we wrote',sign:'the sign we put up',
    snow:'the snowy tracks',night:'the lights',rain:'the rain',first:'the first star',
    release:'the ribbon',leaves:'the new leaves',star:'the starflowers',thanks:'the plaque'})[topic];
  if(thing)return ({
    rin:`Remember ${thing} ${when}? I made a sketch.`,
    nari:`Remember ${thing} ${when}? I wonder if Cheese does too.`,
    vega:`I made a note about ${thing} ${when}. Welcome back!`
  })[id];
  return ({
    rin:`We met ${when}! I saved a page for you.`,
    nari:`We met ${when}! Come see my flowers?`,
    vega:`We met ${when}. Where shall we watch the sky today?`
  })[id];
}

// Make the walk that was promised in the square. Later, let yesterday's gift
// or real garden news change where the friends go. Never infer a first star
// from a count of one. A first star needs a confirmed transition in the feed.
function newsDay(house,kind){
  if(kind==='release')return house?.release_date;
  if(kind==='build')return house?.created;
  return house?.garden?.[kind];
}
export function planOuting({diary,news,setting,opening=false,intents={},round=0,last=null,keepsake=null,night=setting==='night'}){
  const prior=diary.memories.filter(m=>m.day===diary.lastVisit);
  const gift=prior.find(m=>m.kind===keepsake?.choice&&m.day===keepsake.day&&
    gifts.includes(m.kind)&&m.repo===keepsake.repo);
  const revisit=gift&&!diary.memories.some(m=>m.day===diary.today&&m.kind==='walk'&&m.repo===gift.repo);
  const recall=prior.find(m=>!gifts.includes(m.kind));
  if(!opening){
    if(revisit)return {kind:'walk',repo:gift.repo,theme:gift.kind,leader:{garden:'nari',record:'rin',sign:'vega'}[gift.kind]};
    for(const kind of newsKinds){
      for(const {repo,house,news:facts} of news){
        if(!facts[kind])continue;
        // Compare the public event's UTC day to itself, not the player's
        // local visit day. A second release can arrive within two weeks.
        const sourceDay=newsDay(house,kind);
        if(kind==='star'&&facts.first&&sourceDay===newsDay(house,'first'))continue;
        if(diary.memories.some(m=>m.repo===repo&&m.kind===kind&&m.sourceDay===sourceDay))continue;
        // Release days often bring several ribbons at once. On a second
        // discovery Nari remembers the previous stop and takes the lead.
        if((kind==='release'||kind==='build')&&
            diary.memories.filter(m=>m.day===diary.today&&m.kind===kind&&m.repo!==repo).length%2)
          return {kind,repo,sourceDay,theme:kind,leader:'nari',another:true};
        return {kind,repo,sourceDay,theme:kind,leader:kind==='leaves'?'nari':kind==='star'?'vega':'rin'};
      }
    }
  }
  const extra=opening?['walk']:night?['sky','home','walk']:['walk','day','library'];
  const options=[setting,...extra].filter((k,i,a)=>k!==last&&i===a.indexOf(k));
  const kind=options.find(k=>!diary.memories.some(m=>m.day===diary.today&&m.kind===k))||options[round%options.length];
  const leader=opening?(intents.vega==='home'?'vega':intents.nari==='garden'?'nari':'rin'):
    kind==='sky'||kind==='home'?'vega':kind==='library'?'rin':friends[round%3];
  return {kind,theme:kind,leader,repo:null,recall:opening?(revisit?gift.kind:recall?.kind||null):null,revisit:opening&&!!revisit};
}

// Every exchange has a proposal, a response, and a tiny piece of business
// for the third friend. Special discoveries take precedence over chit-chat.
const exchanges={
  lamp:[
    ['저 불빛이 골목 끝에서도 보일까?','Can you see that light from the end of the lane?'],
    ['응, 불빛을 따라오면 이 집을 찾을 수 있겠어.','Yes. You could follow it all the way to this gate.'],
    ['그럼 다음 산책도 여기서 만나자!','Let’s meet here for our next walk!']],
  return:[
    ['우리 여기서 만나기로 했잖아. 기억나?','Remember when we picked this spot to meet?'],
    ['벌써 발자국이 셋이나 있네!','I count three sets of footprints already!'],
    ['저기 여행자님도 오시면 네 번째야.','And when our traveler arrives, that makes four.']],
  first:[
    ['여기 별 하나도 없던 집 맞지?','Wasn’t this the house without a single star?'],
    ['첫 별이야! 화단에도 별꽃이 한 송이 폈어.','Its first star! And a starflower in the garden.'],
    ['위를 봐! 우리 종이별도 저렇게 빛이 나네.','Look up! Even our paper star is shining.']],
  star:[
    ['어젯밤 하늘에서 내려온 건가?','Did that come down from the night sky?'],
    ['이 집에 별이 늘었대. 꽃 모양도 그려 줄게.','This house gained stars. I’ll draw the bloom.'],
    ['그럼 내가 꽃잎에 묻은 흙을 털어 줄게!','Then I’ll brush the soil off its petals!']],
  release:[
    ['이 집에서 새 버전이 나왔대. 선물 가져왔어?','This house has a new release! Did we bring the present?'],
    ['응, 리본만 살짝 풀어 봐. 하나, 둘…','Here it is! Give the ribbon a little tug. One, two…'],
    ['셋! 새 버전도 멀리멀리 날아가라!','Three! Off you go, little release!']],
  releaseAgain:[
    ['아까 그 집처럼 여기도 리본이 달렸어!','Another ribbon, just like the one we saw earlier!'],
    ['새 버전이 또 나왔구나. 선물 하나 더 있지?','Another release! Do we have one more present?'],
    ['짜잔! 이번엔 내가 리본을 풀었어.','Ta-da! My turn to pull the ribbon!']],
  leaves:[
    ['린아, 우편함에 연둣빛 잎이 올라왔어!','Rin, a little leaf by the letterbox!'],
    ['새 커밋이야. 뭐가 달라졌을까?','A new commit. What do you think changed?'],
    ['내가 그려 둘게. 다음 잎이랑 비교해 보자.','I’ll sketch it. Let’s compare the next leaf.']],
  thanks:[
    ['이 집을 함께 만든 사람이 더 늘었대.','More people have helped build this house.'],
    ['다 같이 접은 하트에 우리 마음이 다 담길까?','Will all our thanks fit in the little heart we folded?'],
    ['모자라면 인사도 하자. 고맙습니다!','Let’s add a bow, just in case. Thank you!']],
  build:[
    ['내 지도에 없던 집이야. 여기도 그려야지.','A new house for my map. Where shall it go?'],
    ['내가 앞마당 맡을게! 해는 어느 쪽에서 떠?','I’ll take the garden! Where does the sun rise?'],
    ['저쪽이야. 아침에 그림자 길이도 재 보자.','Over there. Let’s measure the shadows at dawn.']],
  buildAgain:[
    ['새집이 또 있네! 아까 그 집에도 꽃을 좀 나눠 줄까?','Another new house! Shall we take flowers to the first one, too?'],
    ['둘 다 찾아가려면 어디서 길을 꺾어야 하지?','Which way do we turn to visit both?'],
    ['내 지도 펴 봐. 이 모퉁이에 꽃을 그려 놨어.','Open my map. I drew a flower at this corner.']],
  garden:[
    ['그때 같이 켠 정원등, 저기 보여?','Can you see the little lamp we lit together?'],
    ['응, 저 불빛 따라 여기까지 왔어.','Yes. I followed its light all the way back.'],
    ['다음엔 내 수첩에 오는 길도 그려 둘게.','I’ll draw the way back in my notebook.']],
  record:[
    ['우리가 쓴 책, 마지막 장을 비워 뒀잖아.','Remember the last page we left blank?'],
    ['그 사이에 꽃잎 한 장 끼우면 어때?','What if we pressed a petal between the pages?'],
    ['그럼 그 옆에 오늘 날짜를 써 줄게.','Then I’ll put today’s date beside it.']],
  sign:[
    ['우리 팻말, 이쪽에서도 읽을 수 있어?','Can you read our sign from over here?'],
    ['응! 다음 모퉁이에서도 보이는지 그려 볼게.','Yes! I’ll sketch it from the next corner.'],
    ['그럼 난 글자 가리는 잎이 있는지 볼게.','I’ll check for leaves covering the letters.']],
  rain:[
    ['빗방울 소리, 여기선 좀 다르지 않아?','Does the rain sound different over here?'],
    ['똑, 또독. 빈 화분이 노래하네.','Plink, plonk. An empty pot is singing.'],
    ['잠깐만, 물이 차면 음이 달라질 거야.','Listen. The note will change as it fills up.']],
  snow:[
    ['이 작은 발자국, 어디까지 이어질까?','Where do these tiny tracks lead?'],
    ['한 걸음, 두 걸음… 여기서 빙글 돌았네!','One, two… a little spin right here!'],
    ['치즈도 발이 시렸나 봐. 우리도 좀 걷자.','Cold paws, Cheese? Let’s warm up with a walk.']],
  night:[
    ['창가 불빛을 이으면 무슨 모양이 될까?','What if we joined the lights in the windows?'],
    ['저 둘은 귀, 저쪽은 꼬리 같아.','Those two are ears. That one’s a tail.'],
    ['그럼 이름은 치즈자리로 하자!','Let’s call it the Cheese constellation!']],
  day:[
    ['꽃 한 송이만 그려 줄래?','Can we draw just one flower?'],
    ['한 송이면… 이 작은 꽃은 어때?','Just one? How about this tiny one?'],
    ['잠깐, 벌 한 마리도 같이 그려 줘.','Wait, put that bee in the picture too.']],
  library:[
    ['책갈피로 쓸 꽃잎을 어디서 찾지?','Where can we find a petal for a bookmark?'],
    ['여기 떨어진 게 있어. 아직 향이 나!','Here’s a fallen one. It still smells sweet!'],
    ['다음에 책을 펼치면 이 길이 생각나겠다.','Next time we open the book, we’ll remember this walk.']],
  sky:[
    ['오늘은 내가 먼저 별을 찾을게. 저기 보여?','My turn to find a star. See that one?'],
    ['잠깐! 내 수첩이랑 방향이 반대잖아.','Wait! That’s upside down in my notebook.'],
    ['책을 돌려 봐. 이제 우리도 보이네!','Turn the book around. Now we can all see it!']],
  home:[
    ['현관 불빛이 보이니까 배가 고파지네.','Those porch lights are making me hungry.'],
    ['집에 가는 길에 빵집 들렀다 갈까?','Stop at the bakery on the way home?'],
    ['좋아. 오늘은 내가 한 조각 더 살게.','Yes! I’ll get an extra slice today.']],
  relay:[
    ['우리 배에 달았던 문양이 보여!','There’s the sign from our little boat!'],
    ['여기서 보니까 물에 비친 불빛이 꼭 꽃 같아.','From here the reflection looks like a flower.'],
    ['다음 집까지 이으면 긴 별자리가 될 거야.','One more house and we’ll have a constellation.']],
  walk:[
    ['잠깐, 저 돌에 작은 별이 박혀 있어.','Wait, there’s a tiny star in that stone.'],
    ['하나 찾았다! 다음 별은 어디 있어?','Found one! Where’s the next?'],
    ['발밑을 봐. 지금 네가 밟고 있잖아!','Look down. You’re standing on it!']]
};
export function outingLines(plan,lang){
  const ko=lang==='ko',i=friends.indexOf(plan.leader);
  const turns=exchanges[plan.another?plan.theme+'Again':plan.theme].map((pair,n)=>{
    const speaker=friends[(i+n)%3];
    const action=plan.theme==='thanks'&&n===2?'thanks':speaker==='vega'?
      (['night','sky','star','first'].includes(plan.theme)?'stars':'inspect'):
      speaker==='rin'?'record':'garden';
    return {speaker,action,line:pair[ko?0:1]};
  });
  if(plan.revisit){
    const invite={
      garden:['그때 우리가 켜 둔 정원등, 아직 빛날까?', 'Think our garden lamp is still glowing?'],
      record:['우리가 쓴 책, 다음 장도 같이 채울까?', 'Shall we fill another page of our book?'],
      sign:['우리가 세운 팻말, 아직 잘 보일까?', 'Can people still see the sign we put up?']
    }[plan.recall];
    turns.push({speaker:turns[0].speaker,action:'visit',line:invite[ko?0:1]});
  }else if(plan.recall){
    const detail=outingTitle(plan.recall,lang);
    const speaker=turns[2].speaker;
    turns.unshift({speaker,action:'visit',line:ko?`그때 ‘${detail}’ 기억나? 오늘은 여길 봐!`:`Remember “${detail}”? Look over here today!`});
  }
  return turns;
}

// Two travellers rounding the same corner can share a waypoint. Yield
// sideways, without ever displacing a friend who has already stopped.
export function makeRoom(cast,resolve){
  for(let i=0;i<cast.length;i++)for(let j=i+1;j<cast.length;j++){
    const a=cast[i],b=cast[j];
    if(a.arrived&&b.arrived)continue;
    const p=a.group.position,q=b.group.position;
    const dx=p.x-q.x,dz=p.z-q.z;
    if(dx*dx+dz*dz>=1.42**2)continue;
    const d=Math.hypot(dx,dz),x=d?dx/d:1,z=d?dz/d:0;
    const gap=(1.42-d)*(a.arrived||b.arrived?1:.5);
    const side=Math.min(.04,gap*.55);
    const sx=x*gap+z*side,sz=z*gap-x*side;
    if(!a.arrived){p.x+=sx;p.z+=sz;resolve(p);}
    if(!b.arrived){q.x-=sx;q.z-=sz;resolve(q);}
  }
}
