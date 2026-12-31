import {briefing,readPull} from './remi-briefing.js?v=1';
import {createDaybook,localConversation} from './town-daybook.js?v=2';
import {createFriendBook} from './friend-book.js?v=1';
import {editionViews} from './living-edition.js?v=1';
import {residents,bondKey} from './resident-plans.js';
import {inspectResult,reviewEvents,meetingResult} from './town-events.js';

const names={rin:['린','Rin'],nari:['나리','Nari'],vega:['베가','Vega'],remi:['레미','Rémi']};
const words={...names,record:['마을 기록','Sketch the town'],garden:['꽃밭 가꾸기','Tend flowers'],sky:['별자리 그리기','Chart stars'],
  repair:['등불 손보기','Mend lanterns'],inspect:['살펴보기','Investigate'],visit:['친구 만나기','Visit friends'],home:['휴식','Rest'],
  library:['도서관','Library'],observatory:['전망대','Observatory'],workshop:['강변 정비소','Workshop'],plaza:['광장','Plaza'],house:['집 앞','House'],
  proposed:['답을 기다려요','Invited'],accepted:['함께하기로 했어요','Agreed'],postponed:['날씨 때문에 미뤘어요','Rain check'],done:['약속을 지켰어요','Kept their promise'],
  ci:['통과하지 못한 CI 발견','Unsuccessful check'],bot:['Dependabot 업데이트 확인','Dependabot update'],pr:['열린 PR 확인','Open PR'],
  merge:['PR이 합쳐졌어요','PR merged'],first:['첫 별이 떴어요','First star'],thanks:['감사꽃이 피었어요','Thank-you blossom'],
  release:['새 버전이 나왔어요','New release'],commit:['새 잎이 돋았어요','New leaves'],
  pass:['통과','Passed'],fail:['실패','Failed'],pending:['진행 중','Pending'],none:['기록 없음','No checks'],unknown:['확인 불가','Unknown']};
const badge=['✎','✿','✦','⚙'];
const places={garden:['물가 화단','Flower bed'],home:['집','Home']};
const shift=[['새벽','Midnight'],['아침','Morning'],['오후','Afternoon'],['저녁','Evening']];
function el(tag,cls,text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
}
function button(id,text,fn,cls=''){
  const b=el('button',cls,text);b.type='button';b.dataset.book=id;b.onclick=fn;return b;
}
function link(title,url){
  const a=el('a','',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}

export function livingTown({dialog,catalog,language,weather,night,endpoint,changed,travel,patrol,follow,join,clear,canWatch,watchRepair,part,rhythmCard,visit,homeward,trail}){
  const ko=()=>language()==='ko',pick=(k,e)=>ko()?k:e,word=id=>pick(...words[id]);
  const place=p=>p.place==='house'?p.repo:places[p.place]?pick(...places[p.place]):word(p.place);
  const who=p=>word(p.by)+' & '+word(p.with);
  const when=(day,slot)=>day.slice(5).replace('-','.')+' · '+pick(...shift[slot]);
  const localTime=s=>new Date(s).toLocaleString(ko()?'ko-KR':'en-GB',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  let storage=null;
  try{storage=window.localStorage;}catch{}
  const book=createDaybook({catalog,storage,weather,changed});
  const friends=createFriendBook({houses:book.houses,storage});
  const choices=[...book.houses].sort((a,b)=>a.localeCompare(b,'en'));
  let repo=book.houses.has('polaris-agent')?'polaris-agent':choices[0],page='book',report=null;
  let turns=null,live=false,topic=null,selected=null,planKey='',queued=null,meetingLang='',checkedLang='';
  let loading='',request=null,edition=null,failed=false,checksLeft=3,discussions=1,nextPoll=0,warning='';
  const body=dialog.querySelector('section'),status=dialog.querySelector('small'),tabs=dialog.querySelector('nav');
  const key=()=>book.state.day+'/'+book.state.slot;
  const cue=()=>reviewEvents(report,book.state.day)[0]?.kind||book.state.signals[0]?.kind||book.state.promise.kind;
  const views=editionViews({body,el,button,word,pick,ko,link,render,friends,book,trail,
    visit:name=>{if(!visit(name))return false;dialog.close();return true;},
    homeward:()=>{dialog.close();homeward();},
    join:plan=>{if(!join(plan))return false;dialog.close();return true;}});
  const briefingNow=()=>briefing(book,report,ko());
  let detail=null;
  const stopRead=()=>{detail?.abort();detail=null;};
  function drawBoard(){
    const b=briefingNow();
    const board=el('article','logboard');
    board.append(el('small','','✦  '+pick('레미의 오늘 순찰 기록','Rémi’s rounds today')+'  ·  '+book.state.day.slice(5).replace('-','.')+' KST'));
    board.append(el('h3','',b.line||pick('오늘 점검한 PR 기록은 아직 없어요. 어느 집부터 들러 볼까요?',
      'No PRs in today’s log yet. Which house shall we visit?')));
    const count=b.rows.length;
    if(count)board.append(el('p','',pick('오늘 기록한 PR '+count+'건','PRs logged today · '+count)+
      (b.checked?'  ·  '+pick('점검 ','Checked ')+new Date(Date.parse(b.checked)+32400000).toISOString().slice(11,16)+' KST':'')));
    function finding(e){
      const node=el('div','finding'),info=el('div');
      const caption=e.kind==='merge'?word('merge'):(e.dependabot||e.kind==='bot'?'Dependabot':word(e.kind))+
        (e.ci?'  ·  CI '+word(e.ci):'');
      info.append(link(e.repo+' #'+e.number,e.url),el('p','',caption));
      node.append(info);
      const facts=el('p','facts'); facts.setAttribute('role','status');
      const more=button('facts-'+e.day+'-'+e.id,pick('변경 요약','Changes'),async()=>{
        if(more.disabled)return;
        if(facts.dataset.ready){facts.hidden=!facts.hidden;return;}
        stopRead();
        const ctrl=detail=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000);
        facts.textContent=pick('GitHub 공개 기록 확인 중…','Reading this public PR…');
        more.disabled=true;
        let result;
        try{ result=await readPull(e,ctrl.signal); }catch{}finally{
          clearTimeout(timer);more.disabled=false;
          if(detail===ctrl)detail=null;
        }
        if(!facts.isConnected||!dialog.open||page!=='shop')return;
        if(!result||ctrl.signal.aborted){
          facts.textContent=pick('기록을 불러오지 못했어요. PR 링크에서 확인해 주세요.','Could not load details. Open the PR link.');
          return;
        }
        facts.dataset.ready='yes';
        const state={merged:pick('병합','Merged'),open:pick('열림','Open'),closed:pick('닫힘','Closed')}[result.state];
        facts.replaceChildren(el('b','',result.title),el('br'),state+' · '+result.files+pick('개 파일',' files')+
          ' · +'+result.added+'  −'+result.removed+' · '+localTime(result.updated));
      });
      node.append(more,facts);
      return node;
    }
    for(const e of b.rows.slice(0,2))board.append(finding(e));
    if(count>2||b.yesterday.length){
      const others=el('details','previous');
      others.append(el('summary','',pick('나머지 기록과 어제의 PR','More entries and yesterday’s PRs')));
      for(const e of b.rows.slice(2))others.append(finding(e));
      if(b.yesterday.length)others.append(el('small','',pick('어제의 기록','Yesterday')));
      for(const e of b.yesterday)others.append(finding(e));
      board.append(others);
    }
    body.append(board);
  }
  function resetSlot(){
    turns=null;queued=null;report=null;failed=false;nextPoll=0;discussions=1;warning='';
  }
  async function readEdition(){
    const url=endpoint();
    if(!url||book.personal||book.shared||loading||edition||failed||Date.now()<nextPoll||document.hidden)return;
    nextPoll=Date.now()+300000;
    const ctrl=edition=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6000);
    try{
      const res=await fetch(new URL('/village/day',url),{credentials:'omit',redirect:'error',signal:ctrl.signal});
      if(!res.ok)return;
      const data=await res.json();
      if(!ctrl.signal.aborted&&book.readEdition(data)){
        if(!selected&&book.patrol)repo=book.patrol.repo;
        if(dialog.open)render();
      }
    }catch{}finally{clearTimeout(timer);if(ctrl===edition)edition=null;}
  }
  function cancel(){
    stopRead();
    request?.abort();request=null;loading='';
    edition?.abort();edition=null;
  }
  async function ask(payload,timeout){
    const url=endpoint();
    if(!url||document.hidden)return null;
    const ctrl=request=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
    try{
      const res=await fetch(url,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',
        headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:ctrl.signal});
      return res.ok?await res.json():null;
    }catch{return null;}finally{clearTimeout(timer);}
  }
  let nonce=0,online=false;
  function stop(){if(loading==='villageMeeting')discussions=1;nonce++;cancel();}
  function forget(){
    stop();resetSlot();book.forget();friends.forget();
    nextPoll=Infinity;planKey='';topic=null;selected=null;live=false;
    repo=book.houses.has('polaris-agent')?'polaris-agent':choices[0];
    body.replaceChildren();
  }
  async function run(action){
    if(loading||!dialog.open)return;
    const inspect=action==='remi',lang=language(),slot=key();
    if(inspect&&(!checksLeft||!repo||!endpoint())||!inspect&&!discussions)return;
    stop();
    const id=nonce;
    loading=action;failed=false;warning='';
    if(inspect){checksLeft--;report=null;}
    else{discussions--;topic=cue();}
    render();
    const setting=weather()==='clear'?(night()?'night':'day'):weather();
    const data=await ask(inspect?{action,lang,repo}:{action,lang,topic,setting},inspect?40500:55000);
    if(id!==nonce||!dialog.open)return;
    request=null;loading='';
    if(book.advance()){resetSlot();render();return;}
    if(lang!==language()||slot!==key()){render();return;}
    if(inspect){
      report=inspectResult(data,repo);
      checkedLang=lang;failed=!report;
      if(report){
        book.inspect(report);
        friends.remember('remi','chat','repair',report.repo);
        const first=reviewEvents(report,book.state.day)[0];
        if(first)patrol(first);
      }
    }else{
      turns=meetingResult(data,ko());live=!!turns;meetingLang=lang;
      if(!turns)turns=localConversation(topic,ko());
      book.agree(turns);
      queued=outing(true);
    }
    render();
  }

  function outing(explicit=false){
    const s=book.state,p=s.promise;
    if(!explicit&&queued&&meetingLang===language())return queued;
    if(!explicit&&(planKey===key()||s.slot===0||s.people.vega.activity==='home'))return null;
    const liveLines=turns&&meetingLang===language();
    if(!explicit&&!liveLines&&!report&&p.status!=='postponed'){
      const desk=book.edition(ko()).meeting;
      if(desk)return {...desk,kind:'walk',theme:'walk',living:true};
    }
    // Only the three walkers join the trip. Rémi walks his own inspection
    // route and greets them if their paths meet at the shop.
    const house=report?.items.length?report.repo:s.people.remi.repo||p.repo;
    const intent=liveLines?topic:cue();
    const where=house?'house':p.status==='postponed'||['repair','pr','bot','ci'].includes(intent)?'workshop':
      p.place==='garden'?'workshop':p.place;
    return {kind:'walk',theme:'walk',living:true,leader:p.by==='remi'?'rin':p.by,repo:house||null,
      where,label:pick('주민 산책','Neighbors’ walk')+' · '+(house||place({place:where})),
      lines:liveLines?turns:localConversation(intent,ko()),ai:!!liveLines&&live,slot:key()};
  }
  function greeting(id){
    const s=book.state,person=s.people[id];
    const memory=person?.memories.find(m=>m.kind==='done'&&m.day<s.day);
    if(!memory)return '';
    const friend=word(memory.by===id?memory.with:memory.by);
    // "Yesterday" is reserved for an actual KST day, never the last visit.
    const ago=Date.parse(s.day)-Date.parse(memory.day)===86400000?pick('어제','Yesterday'):pick('지난번','Last time');
    const deed={
      garden:pick('화단을 가꿨어요. 꽃 보셨어요?','tended the flower bed. Seen it bloom?'),
      repair:pick('강변 등불을 손봤어요.','worked on the lanterns.'),
      record:pick('마을 수첩을 썼어요.','filled a journal page.'),
      sky:pick('별자리를 그렸어요.','drew the stars.')
    }[memory.task];
    return pick(ago+' '+friend+'하고 '+deed,ago+', '+friend+' and I '+deed);
  }
  function summary(p){
    const source=p.number?' #'+p.number:'';
    return words[p.kind]&&!['proposed','accepted','done','postponed'].includes(p.kind)?
      word(p.kind)+' · '+p.repo+source:who(p)+' · '+word(p.task)+' · '+word(p.kind)+(p.repo?' · '+p.repo+source:'');
  }
  function updateTitle(){
    const s=book.state;
    status.textContent=when(s.day,s.slot)+' KST  /  '+(book.shared?pick('마을 공용판','Town edition'):
      book.stored?pick('이 기기의 기록','On this device'):pick('이번 방문','This visit'));
    dialog.querySelector('h2').textContent=pick('물가의 하루','Life by the canal');
    dialog.querySelector('[data-dismiss]').setAttribute('aria-label',pick('닫기','Close'));
    const labels=[pick('주민 수첩','Journal'),pick('마을 신문','Gazette'),pick('레미의 정비소','Workshop')];
    for(const [i,b] of Array.from(tabs.children).entries()){
      b.textContent=labels[i];b.setAttribute('aria-pressed',String(b.dataset.book===page));
    }
  }
  function render(top=false){
    stopRead();
    const expanded=top?[]:[...body.querySelectorAll('details[open]')].map(n=>n.className);
    const scroll=top?0:body.scrollTop,focus=body.contains(document.activeElement)?document.activeElement.dataset.book:null;
    online=!!endpoint();updateTitle();body.replaceChildren();
    const s=book.state,p=s.promise;
    const note=(v,cls='muted')=>body.append(el('p',cls,v));
    if(page==='book'){
      views.invitation();
      const invitation=el('article','promise');
      invitation.append(el('small','',when(p.dueDay,p.dueSlot)+'  ·  '+(p.reason==='rest'?pick('아침에 답할게요','Answer after breakfast'):word(p.status))),
        el('h3','',who(p)+'  ·  '+word(p.kind)),el('p','',place(p)+'  ·  '+pick('친밀도 ','Bond ')+s.bonds[bondKey(p.by,p.with)]+' / 10'));
      if(s.next)invitation.append(el('p','',pick('다음 약속  ','Next  ')+who(s.next)+' · '+word(s.next.kind)));
      body.append(invitation);
      if(turns&&meetingLang===language()){
        note((live?'Foundry':pick('마을 대본','Local script'))+' · '+word(topic),'byline');
        for(const t of turns){
          const line=el('div','line');line.append(el('b','',word(t.speaker)),el('span','',t.line));body.append(line);
        }
      }
      const meet=turns?button('join',pick('산책길 따라가기','Follow their walk'),()=>{
        const plan=queued||outing(true);
        if(join(plan)){dialog.close();}
        else{warning=pick('친구들이 돌아오면 산책을 시작해요.','They’ll take a walk when they return.');queued=plan;render();}
      },'primary'):button('talk',loading?pick('친구들의 답을 기다려요…','Waiting for friends…'):
        (endpoint()?pick('세 친구의 회의 듣기','Hear their discussion'):pick('마을 대본으로 이야기 듣기','Hear the local scene')),()=>run('villageMeeting'),'primary');
      meet.disabled=!!loading;body.append(meet);
      if(warning)note(warning);
      views.privacy();
      const people=el('div','people');
      for(const [i,id] of residents.entries()){
        const person=s.people[id],card=el('details',id),row=el('summary');
        const habit=rhythmCard?.(s,id,language(),part(),weather());
        const name=el('div');name.append(el('b','',word(id)),el('span','',habit?.label||word(person.activity)+' · '+place(person)));
        card.open=expanded.includes(id);
        row.append(el('i','',badge[i]),name);
        card.append(row,el('p','',pick('목표  ','Goal  ')+word(person.goal)+' · '+person.progress+pick('회',' kept')));
        if(habit){
          const feel=el('p','habit',habit.line);
          if(habit.friend)feel.append(el('span','',word(habit.friend)+'   ♡ '+habit.bond+'/10'));
          card.append(feel);
        }
        views.memories(card,id);
        card.append(el('p','activity',pick('마을 일정  ','On the clock  ')+word(person.activity)+' · '+place(person)));
        for(const e of person.memories)card.append(el('p','',e.day.slice(5)+'  '+summary(e)));
        if(!person.memories.length)card.append(el('p','',pick('아직 빈 페이지예요.','A fresh page.')));
        people.append(card);
      }
      body.append(people);
      note(pick('마을 시간에 따른 습관과 기분이에요. 이름을 누르면 약속과 순찰 일정을 볼 수 있어요.','Daily habits follow the light in the village. Open a name for plans and memories.'));
    }else if(page==='news'){
      if(book.missed>1&&!book.shared)note(pick('지난 '+book.missed+'개 시간대를 이어 썼어요.','Caught up on '+book.missed+' shifts.'),'byline');
      views.press();
      body.append(el('h3','harvest',pick('강변 화단 ','Garden ')+s.garden+' / 3   ·   '+pick('정비소 장식 ','Garlands ')+s.ornament+' / 3'));
      note(pick('지난 일주일간 소식이 쌓인 집에는 꽃봉오리, 꽃송이, 별꽃 등불이 차례로 피어요. 주민들이 약속을 지키면 화단과 정비소도 자라요.',
        'News from the last seven days grows buds, blossoms and starflower lanterns by the gates. Kept promises help the garden and workshop grow.'));
      if(book.patrol){
        const x=book.patrol;
        note((x.live?'Foundry + GitHub':'GitHub')+' · '+localTime(x.checkedAt),'byline');
        note(x.repo+(x.number?' #'+x.number+(x.dependabot?' · Dependabot':'')+' · CI '+word(x.ci):pick(' · 열린 PR 없음',' · No open PRs')),'headline');
      }
      const plans=s.news.filter(e=>['proposed','accepted','done','postponed'].includes(e.kind));
      if(plans.length)body.append(el('h4','subhead',pick('주민들의 약속','Neighbors’ plans')));
      for(const e of plans){
        const item=el('div','story');
        item.append(el('time','',e.day.slice(5).replace('-','.')),el('span','',summary(e)));body.append(item);
      }
      note(pick('마을 시계는 한국 시간으로 0시, 6시, 12시, 18시에 넘어가요.','The town clock turns at 00, 06, 12 and 18 KST.'));
    }else{
      drawBoard();
      const select=el('select');select.dataset.book='repo';select.setAttribute('aria-label',pick('공개 저장소','Public repository'));
      for(const name of choices)select.add(new Option(name,name,false,name===repo));
      select.onchange=()=>{stop();repo=select.value;selected=repo;failed=false;report=null;render();};
      const inspect=button('inspect',loading?pick('GitHub를 확인하는 중…','Checking GitHub…'):
        pick('레미에게 점검 부탁하기','Ask Rémi to inspect')+'  ·  '+checksLeft,()=>run('remi'),'primary');
      inspect.disabled=!endpoint()||!!loading||!checksLeft||!repo;
      body.append(select,inspect);
      if(!loading&&canWatch?.()){
        body.append(button('watch',pick('자전거 수리 구경하기','Watch Rémi fix the bike'),()=>{
          dialog.close();watchRepair();
        },'track'));
      }
      if(!endpoint())note(pick('지금은 기기 모드예요. 실시간 점검에는 마을의 Foundry Live 연결이 필요해요.','Live inspections need a connection to the town’s Foundry service.'),'notice');
      if(failed)note(pick('지금은 GitHub 결과를 확인할 수 없어요. 잠시 뒤 다시 시도해 주세요.','GitHub results unavailable. Please retry later.'),'notice');
      if(report){
        note((report.live?'Foundry + GitHub':'GitHub')+'  ·  '+localTime(report.checkedAt)+(report.more?pick(' · 일부만 표시',' · Sample'):''),
          'byline');
        if(report.line&&checkedLang===language())note((report.focus?'#'+report.focus+'  ':'')+report.line,'quote');
        if(report.items.length)body.append(button('follow',pick('레미의 순찰길 찾기','Find Rémi on his rounds'),()=>{dialog.close();follow();},'track'));
        if(!report.items.length)note(pick('지금 열린 PR이 없어요.','No open PRs.'),'headline');
        for(const item of report.items){
          const r=el('article','pr'+(item.number===report.focus?' chosen':''));
          const meta=el('div');
          meta.append(el('b','','#'+item.number+(item.dependabot?'  ·  Dependabot':'')+(item.draft?'  ·  Draft':'')),
            el('span',item.ci,'CI '+word(item.ci)));
          r.append(meta,link(item.title||'GitHub',item.url));body.append(r);
        }
      }
      note(pick('최근 갱신된 공개 PR을 최대 5개까지 읽어요. 점검은 한 번 방문할 때 3회까지예요.','Read-only. Up to five recently updated open PRs, three inspections per visit.'));
      if(repo)body.append(link(pick('GitHub에서 전체 PR 보기','All PRs on GitHub'),'https://github.com/hyeonsangjeon/'+repo+'/pulls'));
    }
    body.scrollTop=scroll;
    if(focus)body.querySelector('[data-book="'+focus+'"]')?.focus({preventScroll:true});
  }
  for(const id of ['book','news','shop'])tabs.append(button(id,'',()=>{if(id!==page){stop();page=id;warning='';render(true);}}));
  dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();
  dialog.querySelector('[data-travel]').onclick=()=>{dialog.close();travel();};
  // 'close' is queued. Never dismiss a newly opened menu or stop a fresh
  // read just because the previous journal visit ended on this frame.
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    stop();body.replaceChildren();
  });
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
  window.addEventListener('pagehide',()=>{stop();if(dialog.open)dialog.close();});
  function tick(){
    if(document.hidden)return;
    const rev=book.state.rev;
    if(book.advance()){stop();resetSlot();}
    if(dialog.open&&(rev!==book.state.rev||online!==!!endpoint()))render();
    readEdition();
  }
  return {outing,tick,forget,greeting,friends,brief:()=>briefingNow().line,get state(){return book.state;},started(plan){planKey=plan.slot;queued=null;},
    workshopReady(){if(dialog.open&&page==='shop'&&!loading&&canWatch?.())render();},
    open(tab='book'){
      clear();page=tab;warning='';
      if(turns&&meetingLang!==language()){
        turns=localConversation(topic,ko());live=false;meetingLang=language();queued=null;
      }
      if(book.advance())resetSlot();
      dialog.querySelector('[data-travel]').textContent=pick('정비소로 가기','Ride to the workshop');
      render(true);dialog.showModal();readEdition();
    }
  };
}
