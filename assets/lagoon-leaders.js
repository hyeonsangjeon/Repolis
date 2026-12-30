import {boards,rankDay,compareMarks} from './lagoon-ranking.js?v=2';
import {requestBoard} from './lagoon-records.js?v=2';
import {enamelPin} from './lagoon-pins.js?v=1';

function el(tag,cls,text){
  const item=document.createElement(tag);
  if(cls)item.className=cls;
  if(text)item.textContent=text;
  return item;
}

// Only the numeric seat is sent by the room. No user-supplied display text.
function nickname(seat,day,ko){
  const first=ko?['달빛','노을','반짝','새벽','바다','햇살','별빛','구름']:['Moon','Coral','Pearl','Dawn','Sea','Sunny','Star','Cloud'];
  const last=ko?['수달','고래','오리','해마','펭귄','토끼','여우']:['Otter','Whale','Duck','Seahorse','Penguin','Bunny','Fox'];
  const i=seat+Number(day.slice(-2));
  return first[i%first.length]+' '+last[i%last.length]+' #'+pad(seat);
}
const pad=n=>String(n).padStart(2,'0');

export function mountLeaders({box,records,initial,socket,ko,button,close}){
  const L=(kr,en)=>ko?kr:en;
  const tabs=L(['낚시','노 젓기 1P','노 젓기 2P','별자리','달 모양','새 찾기'],
    ['Fishing','Rowing 1P','Rowing 2P','Stars','Moon','Birds']);
  const rules={
    fish:L('큰 물고기가 먼저예요. 길이가 같으면 별 개수를 봐요.','Longest catch wins. Stars break ties.'),
    row:L('완벽한 박자가 많을수록, 연속 성공이 길수록 좋아요.','Most perfect strokes, then longest streak.'),
    stars:L('정답 수가 같으면 한 번에 더 많이 맞힌 사람이 앞서요.','Most correct answers, then most on the first try.'),
    bird:L('정답 수가 같으면 다시 보기를 적게 쓴 사람이 앞서요.','Most correct answers, then fewest replays.')
  };
  let game=initial,request,timer,day;
  const events=new AbortController();
  box.className='lagoonLeaders';
  box.setAttribute('role','group');
  box.setAttribute('aria-labelledby','lagoonRankTitle');
  const head=el('header'),title=el('h2','',L('오늘의 랭킹','Daily rankings'));
  title.id='lagoonRankTitle';
  const date=el('span'),done=button('rank-close',L('닫기','Close'),close,'rankExit');
  done.setAttribute('aria-label',done.textContent);done.textContent='×';
  head.append(title,date,done);
  const nav=el('div','rankTabs');
  const hint=el('p','rankRule'),card=el('div','rankBest'),body=el('div','rankBody');
  const caption=el('strong'),refresh=button('rank-refresh',L('새로고침','Refresh'),()=>load(),'rankRefresh');
  const line=el('div','rankLine'),list=el('ol','rankRows');
  const notice=el('p','rankNote');
  notice.setAttribute('role','status');
  line.append(caption,refresh);
  body.append(card,notice,line,list);
  for(const [i,id] of boards.entries()){
    const tab=button('rank-'+id,tabs[i],()=>{
      if(game===id)return;
      game=id;load();
    },'rankTab');
    tab.prepend(enamelPin(id==='pair'?'row':id));
    nav.append(tab);
  }
  box.append(head,nav,hint,body);

  function markText([a,b]){
    if(game==='fish')return a+' cm · '+'★'.repeat(b);
    if(game==='row'||game==='pair')return L('완벽 '+a+' · '+b+'연속',a+' perfect · '+b+' streak');
    if(game==='bird'){
      const count=String(-b)+(b===-99?'+':'');
      return a+'/3 · '+L('다시 보기 '+count+'회',count+(b===-1?' replay':' replays'));
    }
    return a+'/3 · '+L('한 번에 '+b,b+' first try');
  }
  function show(local,remote,pending=false){
    const best=local.rows[0]?.mark;
    const online=!!remote?.rows,mine=remote?.mine;
    const canPost=online&&best&&(!mine||compareMarks(best,mine.mark)<0);
    const label=el('div','rankPersonal');
    label.append(el('span','',L('내 최고 기록','My best')),el('strong','',best?markText(best):L('아직 기록이 없어요','No record yet')));
    const extras=el('div','rankExtras');
    if(mine)extras.append(el('b','',L('마을 '+mine.rank+'위','#'+mine.rank+' in town')+' · '+nickname(mine.alias,day,ko)));
    if(canPost)extras.append(button('rank-post',L('기록 올리기','Post best'),()=>load(best),'rankPost'));
    card.replaceChildren(label,extras);
    refresh.disabled=pending;
    caption.textContent=online?L('마을 TOP 10 · '+remote.total+(game==='pair'?'팀':'명'),'Town top 10 · '+remote.total):L('이 기기 TOP 10','Device top 10');
    notice.textContent=pending?L('마을 기록을 불러오는 중…','Checking the town board…'):
      remote?.error==='day'?L('날짜를 확인하고 다시 시도해 주세요.','Check your device date and refresh.'):
      remote?.error==='busy'?L('순위표가 붐벼요. 잠시 후 다시 시도해 주세요.','Busy right now. Please retry shortly.'):
      !online?L('마을 순위에 연결할 수 없어 내 기록만 표시해요.','The town board is offline. Only device scores are shown.'):
      canPost?L('기록을 올리면 오늘만 쓰는 별명과 함께 공개돼요.','Post your best under a nickname just for today.'):
      mine?L('내 기록이 올라갔어요. 동점이면 같은 순위예요.','Your best is on the board. Equal scores share a place.'):
      L('보통 1단계에서 이기면 오늘의 기록을 올릴 수 있어요.','Win Standard stage 1 to post your best.');
    const rows=online?remote.rows:local.rows;
    list.replaceChildren();
    if(!rows.length){
      list.append(el('li','rankEmpty',online?L('첫 번째 자리가 비어 있어요.','Claim the first spot!'):L('오늘의 첫 도전을 기다려요.','Ready for your first round?')));
    }
    for(const row of rows){
      const me=online&&row.alias===mine?.alias;
      const item=el('li',me?'rankMe':'');
      const number=el('b','rankMedal',String(row.rank));
      const name=online?nickname(row.alias,day,ko):pad(Math.floor(row.minute/60))+':'+pad(row.minute%60)+' KST';
      if(row.rank<=3)number.dataset.place=row.rank;
      item.append(number,el('span','',name+(me?L(' (나)',' (me)'):'')),el('strong','',markText(row.mark)));
      list.append(item);
    }
  }

  function load(post){
    if(events.signal.aborted)return;
    request?.abort();clearTimeout(timer);
    const now=Date.now(),local=records.view(game,now);
    // Another tab may have cleared or replaced the displayed result.
    // Require a fresh click before sending a different personal best.
    if(day!==local.day||(post&&(!local.rows.length||compareMarks(post,local.rows[0].mark)!==0)))post=undefined;
    day=local.day;
    date.textContent=day.replaceAll('-','.')+L('  ·  한국 시간 자정에 초기화','  ·  Resets at midnight KST');
    timer=setTimeout(()=>{if(!document.hidden)load();},86400000-(now+32400000)%86400000+50);
    for(const [i,tab] of Array.from(nav.children).entries())tab.setAttribute('aria-pressed',String(game===boards[i]));
    hint.textContent=L('보통 1단계 · ','Standard stage 1 · ')+rules[game==='pair'?'row':game==='moon'?'stars':game];
    const ws=socket?.();
    show(local,null,!!ws);
    if(!ws)return;
    request=new AbortController();
    const player=post?records.player(day,now):local.player;
    requestBoard(ws,{game,day,player,mark:post},request.signal,reply=>{
      if(rankDay(Date.now())!==day)return load();
      show(local,socket?.()===ws?reply:null);
    });
  }
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&rankDay(Date.now())!==day)load();
  },{signal:events.signal});
  load();done.focus({preventScroll:true});
  return ()=>{events.abort();clearTimeout(timer);request?.abort();};
}
