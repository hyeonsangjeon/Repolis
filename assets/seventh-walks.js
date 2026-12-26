// A keepsake is a destination, never a new model input. All distances and
// positions are supplied by the live town, not persisted with the invitation.
const paths={
  ticket:['rin','station','기차표 한 장과 역 앞 산책','A ticket to the station',
    ['책갈피로 쓰던 기차표, 오늘은 어디까지 갈까?','How far can a bookmark take us on the train?'],
    ['마지막 칸까지! 거기 창가에 앉을래.','All the way to the last car! I want a window seat.'],
    ['그럼 돌아올 땐 창밖의 별을 세자.','On the way home, let’s count the stars outside.']],
  petal:['rin','library','꽃잎 책갈피와 도서관','A petal for the library',
    ['우리 꽃잎, 어느 책에 꽂아 둘까?','Which book should we tuck our petal into?'],
    ['겨울 이야기 어때? 펼치면 봄 냄새가 날 거야.','A winter story. It’ll smell of spring when you open it.'],
    ['그럼 첫눈 오는 장을 찾아볼게.','I’ll find the page where the first snow falls.']],
  poppy:['nari','park','양귀비와 도토리 공원','Poppies in Acorn Park',
    ['저기 다람쥐도 빨간 양귀비를 좋아할까?','Think the squirrel likes our red poppy?'],
    ['쉿, 꼬리가 꽃잎처럼 흔들려.','Shh. Its tail is waving like a petal.'],
    ['살금살금 그려서 온실에 걸어 두자.','Let me sketch it for the greenhouse wall.']],
  daisy:['nari','rain','데이지와 비정원','Daisies in the Rain Garden',
    ['데이지 꽃잎에 빗방울이 앉으면 어떨까?','What would a raindrop look like on our daisy?'],
    ['아주 작은 망원경! 하늘이 통째로 들어가.','A tiny telescope with the whole sky inside!'],
    ['그럼 이 종을 그 옆에 그릴게.','I’ll draw the bell right next to it.']],
  cat:['vega','observatory','천문대에서 찾는 고양이자리','The cat above the observatory',
    ['우리 고양이자리, 어느 쪽이 꼬리였지?','Which end of our cat was the tail?'],
    ['내 수첩에는 동그랗게 말려 있어.','It curls up in my sketchbook.'],
    ['아하, 치즈가 낮잠 자는 모양이구나!','Ah! It’s Cheese taking a nap!']],
  bird:['vega','row','파랑새자리와 별빛 산책로','A bluebird over Starlight Row',
    ['우리 파랑새자리 날개가 이 길이랑 닮았어.','Our bluebird’s wing bends just like this path.'],
    ['길 위에 별이 있으니 선만 이으면 되겠네.','The stars are underfoot. Just connect them.'],
    ['이 끝엔 새 둥지 대신 우리 집이 있어!','At the end is our house instead of a nest!']]
};
const names={rin:['린','Rin'],nari:['나리','Nari'],vega:['베가','Vega']};
const pick=(pair,lang)=>pair[lang==='ko'?0:1];
export const keepsakeKinds=Object.freeze(Object.keys(paths));
export const trailTitle=(item,lang)=>Object.hasOwn(paths,item)?paths[item][lang==='ko'?2:3]:'';
export function trailLines(item,lang){
  const [guide,,,,...lines]=paths[item];
  const order=Object.keys(names);
  return lines.map((pair,i)=>{
    const speaker=order[(order.indexOf(guide)+i)%3];
    return {speaker,action:{rin:'record',nari:'garden',vega:'stars'}[speaker],line:pick(pair,lang)};
  });
}
function hasMark(book,code,day){return book.read.some(e=>e.code===code&&e.day===day);}
function trail(item){
  return {kind:item,theme:item,leader:paths[item][0],stop:paths[item][1],repo:null,seventh:true};
}
// Only the latest keepsake from each room is still in the room. A completed
// walk uses its own mark, so choosing a different flower still works today.
export function keepsakeTrails(book,day){
  const seen=new Set(),out=[];
  for(const {id,item,kind} of book.stamps){
    if(kind!=='room'||seen.has(id)||!Object.hasOwn(paths,item)||paths[item][0]!==id)continue;
    seen.add(id);
    if(!hasMark(book,item,day))out.push(trail(item));
  }
  return out;
}

// An old greeting, a simulated offscreen conversation, or a star count of one
// is not evidence that this player shared yesterday's walk or earned a first.
export function nextMorning(book,diary,news){
  if(book.route||hasMark(book,'out',diary.today))return null;
  const yesterday=new Date(Date.parse(diary.today)-86400000).toISOString().slice(0,10);
  const shared=book.stamps.filter(s=>s.day===yesterday);
  const lit=book.lights.filter(l=>l.day===yesterday);
  for(const kind of ['first','thanks','release']){
    const event=news.find(e=>e.kind===kind&&e.sourceDay>=yesterday&&lit.some(l=>l.repo===e.repo));
    if(event)return {...event,leader:lit.find(l=>l.repo===event.repo).id,theme:kind,seventh:true,morning:true};
  }
  const friend=shared.find(s=>s.kind==='walk'||s.kind==='lamp')?.id||lit[0]?.id||shared[0]?.id;
  if(!friend)return null;
  const souvenir=keepsakeTrails(book,diary.today).find(t=>t.leader===friend);
  if(souvenir)return {...souvenir,morning:true};
  const lamp=lit.find(l=>l.id===friend);
  if(lamp&&!book.returns.some(r=>r.repo===lamp.repo&&r.day===diary.today))
    return {kind:'walk',theme:'return',leader:friend,repo:lamp.repo,seventh:true,morning:true};
  // A walk companion without a room souvenir offers a favourite stop.
  // Keep these separate so the dialogue never invents a shared object.
  const theme={rin:'library',nari:'day',vega:'sky'}[friend];
  return {kind:theme,theme,leader:friend,stop:{library:'library',day:'park',sky:'observatory'}[theme],
    repo:null,seventh:true,morning:true};
}
export function inviteLine(plan,lang){
  if(plan.stop&&paths[plan.kind]){
    if(plan.morning)return pick({
      ticket:['책갈피로 둔 기차표 기억나요? 역까지 같이 걸어요!','Remember our ticket bookmark? Walk to the station with me?'],
      petal:['우리 꽃잎을 끼울 책을 찾으러 도서관에 갈까요?','Find a library book for our pressed petal?'],
      poppy:['양귀비를 닮은 꽃을 공원에서 같이 찾아요!','Let’s look for a flower like our poppy in the park!'],
      daisy:['우리 데이지에 줄 물을 비정원에서 받아 올까요?','Shall we get water for our daisy at the Rain Garden?'],
      cat:['우리 고양이자리, 천문대에서 찾아볼까요?','Can we spot our cat from the observatory?'],
      bird:['파랑새 날개를 닮은 길이 있어요. 같이 걸어요!','I found a path shaped like our bluebird’s wing! Come along?']
    }[plan.kind],lang);
    const destination={station:['역','the station'],library:['도서관','the library'],park:['도토리 공원','Acorn Park'],
      rain:['비정원','the Rain Garden'],observatory:['천문대','the observatory'],row:['별빛 산책로','Starlight Row']}[plan.stop];
    return lang==='ko'?destination[0]+'까지 같이 걸을래요?':'Walk with me to '+destination[1]+'?';
  }
  return pick({
    first:['어제 불을 켠 집에 첫 별이 떴어요! 같이 보러 가요.','The house we lit yesterday got its first star! Come see!'],
    thanks:['어제 그 집에 새 일손이 왔대요. 함께 인사할까요?','More hands at the house we lit! Come say thanks?'],
    release:['어제 불을 켠 집에 새 버전이 나왔대요. 같이 갈까요?','A release at the house we lit yesterday! Shall we go?'],
    return:['어제 켠 등불, 아직 환할까요? 같이 가요!','Is yesterday’s lantern still bright? Let’s go see!'],
    library:['오늘은 도서관까지 걸어 볼까요?','How about the library today?'],
    day:['오늘은 공원에서 꽃을 찾아봐요!','Let’s find flowers in the park today!'],
    sky:['오늘은 천문대 계단에서 만날까요?','Meet me at the observatory steps today?']
  }[plan.theme],lang);
}
export function invitationName(id,lang){
  return lang==='ko'?pick(names[id],lang)+'의 산책 초대':'A walk with '+pick(names[id],lang);
}
