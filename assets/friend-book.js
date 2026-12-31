// A visitor's little book stays on this browser. Shared editions, LLM prompts
// and telemetry never see it. The only chat-derived value is a topic enum.
import {planDay,residents} from './resident-plans.js';

export const friendKey='repolis:canal:friends:v1';
export const interests=['record','garden','sky','repair'];
const DAY=86400000, kinds=['chat','choice','promise','kept','departure','homecoming','reply','read','walk'];
const themes={
  record:['책과 이야기','Stories','library','도서관','Library'],
  garden:['꽃과 나무','Plants','park','도토리 공원','Acorn Park'],
  sky:['밤하늘','Night sky','observatory','별빛 전망대','Observatory'],
  repair:['코드와 수리','Repairs','workshop','정비소','Workshop']
};
export function topicName(id,ko){return themes[id][ko?0:1];}
export function placeName(id,ko){return themes[id][ko?3:4];}
export function subject(text){
  const s=typeof text==='string'?text.slice(0,320):'';
  if(/별자리|별빛|천체|밤하늘|보름달|초승달|전망대|\b(?:stars?|constellations?|moon|sky|telescope|astronomy)\b/i.test(s))return 'sky';
  if(/꽃|나무|화단|정원|씨앗|식물|도토리|\b(?:flowers?|gardens?|plants?|trees?|seeds?)\b/i.test(s))return 'garden';
  if(/점검|수리|정비|코드|자전거|커밋|의존성|\b(?:PRs?|CI|fix|bike|code|repairs?|dependabot|bugs?|pull request)\b/i.test(s))return 'repair';
  if(/책을|책이|독서|도서관|수첩|이야기|편지|글쓰기|\b(?:books?|read|library|letters?|stories|story|writing)\b/i.test(s))return 'record';
  return null;
}

function age(today,day){return (Date.parse(today)-Date.parse(day))/DAY;}
function validDay(day,today){
  return typeof day==='string'&&/^\d{4}-\d\d-\d\d$/.test(day)&&age(today,day)>=0&&age(today,day)<42&&new Date(day).toISOString().slice(0,10)===day;
}
export function createFriendBook({houses,storage,now=Date.now}){
  const today=()=>planDay(now());
  let enabled=false,persistent=!!storage,events=[],serialized;
  function valid(x,d){
    return x&&residents.includes(x.id)&&kinds.includes(x.kind)&&interests.includes(x.topic)&&validDay(x.day,d)&&
      (x.repo===undefined||houses.has(x.repo))&&Object.keys(x).every(k=>['id','kind','topic','day','repo'].includes(k));
  }
  function save(){
    if(!persistent)return;
    try{
      if(enabled){
        serialized=JSON.stringify(events);
        storage.setItem(friendKey,serialized);
      }else{serialized=null;storage.removeItem(friendKey);}
    }catch{persistent=false;}
  }
  function sync(){
    const d=today();
    if(persistent){
      try{
        const raw=storage.getItem(friendKey);
        if(raw!==serialized){
          serialized=raw;
          let list=null;
          if(raw&&raw.length<=6000)try{list=JSON.parse(raw);}catch{}
          enabled=Array.isArray(list)&&list.length<=24;
          events=enabled?list:[];
        }
      }catch{persistent=false;}
    }
    const before=events.length;
    events=events.filter(x=>valid(x,d)&&(x.kind!=='promise'||age(d,x.day)<=7));
    if(events.length!==before)save();
  }
  function remember(id,kind,topic,repo){
    sync();
    if(!enabled||!residents.includes(id))return false;
    const e={id,kind,topic,day:today()};
    if(repo!=null)e.repo=repo;
    if(!valid(e,e.day))return false;
    // One entry per verb and resident. Keep promises independent of new topics.
    events=events.filter(x=>x.id!==id||x.kind!==kind&&!(kind==='kept'&&x.kind==='promise'));
    events.unshift(e);
    if(events.length>24){
      const i=events.findLastIndex(x=>x.kind!=='promise'&&x.kind!=='choice');
      events.splice(i,1);
    }
    save();return true;
  }
  function page(id){
    sync();
    const items=events.filter(e=>e.id===id),d=today();
    const promise=items.find(e=>e.kind==='promise');
    const choice=items.find(e=>e.kind==='choice');
    const topic=promise?.topic||choice?.topic||items[0]?.topic||interests[residents.indexOf(id)];
    return {topic,choice,items,promise,due:!!promise&&age(d,promise.day)>0};
  }
  function recall(id,ko){
    const {items,promise,due}=page(id);
    if(!enabled)return '';
    if(due)return ko?placeName(promise.topic,true)+'에서 만나기로 했죠? 수첩을 펼쳐 같이 걸어요.':
      'Ready for our walk to the '+placeName(promise.topic,false)+'? Open your journal.';
    const note=items.find(e=>e.day<today()&&e.kind!=='promise');
    if(!note)return '';
    const n=age(today(),note.day);
    const ago=ko?(n===1?'어제':n<=6?n+'일 전':n<=13?'지난주':'지난번'):(n===1?'Yesterday':n<=6?n+' days ago':n<=13?'Last week':'Last time');
    if(note.kind==='kept'||note.kind==='walk')return ko?ago+' 함께 걸었던 길, 기억나요?':ago+' we walked together. Remember that path?';
    if(note.kind==='homecoming'||note.kind==='reply')return ko?ago+' 그 집에 걸어 둔 등불이 생각나요.':ago+' we shared a lantern at the gate.';
    const topic=topicName(note.topic,ko);
    if(note.kind==='choice')return ko?ago+' 골라 둔 주제는 “'+topic+'”였죠. 그 길로 갈까요?':ago+' you picked “'+topic+'”. Shall we go?';
    if(note.kind==='chat')return ko?ago+' 나눈 '+topic+' 이야기, 더 들려줄래요?':ago+' we talked about '+topic.toLowerCase()+'. Tell me more?';
    return ko?ago+' 수첩에 남긴 '+topic+' 이야기, 이어 볼까요?':ago+' we marked a page about '+topic.toLowerCase()+'. Shall we go on?';
  }
  sync();
  return {
    get enabled(){sync();return enabled;},get saved(){return persistent;},
    enable(){sync();if(!enabled){enabled=true;save();}},
    forget(){enabled=false;events=[];persistent=!!storage;save();},
    chat(id,text){if(!residents.includes(id)||!this.enabled)return false;return remember(id,'chat',subject(text));},
    remember,page,recall,
    promise(id){const p=page(id);return !p.promise&&remember(id,'promise',p.topic);},
    cancel(id){sync();events=events.filter(e=>e.id!==id||e.kind!=='promise');save();},
    finish(plan){
      const m=plan?.memory;
      if(!m||!residents.includes(m.id))return false;
      const p=page(m.id);
      if(m.date&&(!p.due||p.promise.day!==m.date||p.promise.topic!==m.topic))return false;
      return remember(m.id,m.date?'kept':'walk',m.topic);
    }
  };
}

// A remembered subject changes the destination, leader and three speaking turns.
// Rémi hosts at the workshop while the existing walking trio carry his invitation.
export function friendWalk(id,page,ko,slot){
  const t=page.topic,leader=id==='remi'?'rin':id;
  const dialogue={
    record:[['수첩 맨 끝에 빈 장이 하나 있어.','There’s one blank page at the back.'],['그럼 여기 눌러 둔 꽃잎을 붙이자.','Let’s glue in my pressed petal.'],['꽃잎 위에 오늘 날짜를 별로 찍어 줄게요.','I’ll stamp today’s date in stars above it.']],
    garden:[['여기 흙이 동그랗게 솟았네?','What made that little hill of soil?'],['도토리야. 뿌리가 벌써 나왔어!','An acorn. Look, it has a root!'],['매일 이 자리에서 키를 재 볼까요?','Should we measure it here each day?']],
    sky:[['저기 밝은 점 둘을 그려 봤어.','I sketched those two bright dots.'],['사이에 잎을 그리면 반딧불 같아.','Add a leaf between them. Fireflies!'],['그럼 오늘은 반딧불자리라고 부를까요?','Shall we call it the Firefly tonight?']],
    repair:[['레미가 자전거 벨을 두고 갔어.','Rémi left us a bicycle bell.'],['안에 꽃씨가 들어 있었네!','There was a seed inside!'],['이제 울리네요. 씨앗은 강가에 심어요.','It rings now. Let’s plant the seed by the water.']]
  };
  const verbs={record:['record','garden','record'],garden:['inspect','garden','visit'],sky:['record','visit','record'],repair:['inspect','inspect','visit']};
  const label=(page.due?(ko?'우리의 약속 · ':'Our plan · '):(ko?'산책 · ':'Walk · '))+placeName(t,ko);
  const lines=dialogue[t].map((line,i)=>({speaker:residents[i],action:verbs[t][i],line:line[ko?0:1]}));
  return {kind:'walk',theme:'walk',living:true,leader,where:themes[t][2],label,lines,ai:false,slot,
    memory:{id,topic:t,date:page.due?page.promise.day:null}};
}
