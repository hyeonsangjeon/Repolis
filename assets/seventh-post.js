import {friends,affinity,availableSouvenirs,candidates,clueValue,clueVotes,gardenChoices,localDecision,reunion,visitPlan} from './seventh-house.js?v=3';
import {askSeventh} from './seventh-agents.js?v=1';
import {voteIndex} from './seventh-ballot.js?v=1';
import {outingTitle} from './trio-life.js?v=4';
import {duskPrint,homewardTarget,homewardReply} from './seventh-homeward.js?v=1';

// Only the fixed paper illustrations use markup. Every catalog string,
// garden fact and line from a speaker goes into its own text node.
const seal='<svg viewBox="0 0 44 44" aria-hidden="true"><g transform="rotate(-10 22 22)" stroke-linejoin="round"><path d="M4 13 22 2l18 11v25H4Z" fill="#e1a459"/><path d="M8 7h28v23H8Z" fill="#fffbdf"/><path d="M13 12h16m-16 4h12" stroke="#be7951" stroke-width="1.6"/><path d="M4 13 22 27 40 13v25H4Z" fill="#f6c982"/><path d="m4 37 18-14 18 14Z" fill="#ffe8ae"/><circle cx="23" cy="26" r="8" fill="#ab352b"/><path d="m23 20 1.6 4 4.3.2-3.5 2.7 1.2 4.3-3.6-2.4-3.5 2.4 1-4.3-3.3-2.7 4.2-.2Z" fill="#ffda76"/></g></svg>';
const village='<svg aria-hidden="true" viewBox="0 0 430 92" class="s-art"><defs><linearGradient id="sv-sky" x2="0" y2="1"><stop stop-color="#16484b"/><stop offset="1" stop-color="#568081"/></linearGradient><g id="sv-tree"><path d="M0 0v-16" stroke="#452e27" stroke-width="3"/><path fill="#143d40" d="M0-52-11-29h5l-9 14h6L-19-3h38L9-15h6L6-29h5Z"/><path fill="#8ebbb2" d="M0-52-9-33l9-4 8 4Z"/></g><g id="sv-house"><path d="M-24 0v-35L0-55l24 20V0" fill="#ffe7b8"/><path fill="#6f4233" d="M-24-36h48v5h-48Zm0 17h48v3h-48Zm0-15h3V0h-3Zm45 0h3V0h-3Z"/><path fill="#704035" d="M-7 0v-11a7 7 0 0 1 14 0V0Z"/><path fill="#b54e36" d="M-30-33 0-62l30 29-3 4L0-52l-27 23Z"/><path d="M-31-34 0-63l31 29" fill="none" stroke="#ebf3dd" stroke-width="4" stroke-linecap="round"/><circle cy="-41" r="5" stroke="#733d2d" stroke-width="2" fill="#ffbd44"/><path d="M-16-26h9m13 0h9m-31 19h4m22 0h4" stroke="#6d422f" stroke-width="10"/><path d="M-16-26h9m13 0h9m-31 19h4m22 0h4" stroke="#ffd954" stroke-width="6"/></g></defs><path fill="url(#sv-sky)" d="M0 0h430v92H0Z"/><path d="M0 76 65 33l47 23 61-34 47 40 45-24 45 14 60-32 60 42v30H0Z" fill="#609188"/><path d="M319 11a14 14 0 1 0 15 19q-21 1-15-19" fill="#ffdf8b"/><path d="M0 76Q80 38 175 74T430 61v31H0" fill="#aacdc1"/><use href="#sv-tree" transform="translate(43 83) scale(1.35)"/><use href="#sv-tree" transform="translate(79 81) scale(.8)"/><use href="#sv-tree" transform="translate(367 79) scale(.88)"/><use href="#sv-tree" transform="translate(391 90) scale(1.28)"/><use href="#sv-house" transform="translate(151 76) scale(.73)"/><use href="#sv-house" transform="translate(285 76) scale(.87)"/><use href="#sv-house" transform="translate(216 83) scale(1.13)"/><use href="#sv-tree" transform="translate(184 86) scale(.67)"/><path d="M0 83q135-12 216 0t214-5v14H0Z" fill="#edf0d9"/><path fill="#ffde7a" d="m213 6 2 5 6 2-6 1-2 5-1-5-6-1 6-2Z"/><path stroke="#ffe9a9" stroke-linecap="round" stroke-width="3" d="M32 9h.2m45 8h.2m28 13h.2m30-26h.2m26 16h.2m19-11h.2m75 8h.2m30-10h.2m56 24h.2m24-17h.2m45 11h.2"/></svg>';
const names={rin:['린','Rin'],nari:['나리','Nari'],vega:['베가','Vega'],remi:['레미','Rémi']};
const insignia={
  rin:'<path d="M7 27l4-7C10 10 16 6 28 3l-2 8-5 3 4-1c-2 5-6 8-12 8l-4 7Z"/><path fill="none" stroke="currentColor" stroke-width="1.8" d="M11 22 22 10"/>',
  nari:'<path d="M7 22C4 7 21 10 27 4c2 13-4 22-17 20l-4 4-2-2Z"/><path fill="none" stroke="currentColor" stroke-width="1.8" d="M7 25Q12 17 22 12M13 18l5 1"/>',
  vega:'<path d="m16 2 4 9 10 1-7.4 7 1.9 10L16 24l-8.5 5L9.4 19 2 12l10-1Z"/>'
};
const rooms={rin:['린의 서재','Rin’s study'],nari:['나리의 온실','Nari’s greenhouse'],vega:['베가의 별자리 연구실','Vega’s star room']};
const keeps={
  petal:['꽃잎','petal'],ticket:['기차표','ticket'],poppy:['양귀비','poppy'],daisy:['데이지','daisy'],cat:['고양이자리','cat constellation'],bird:['파랑새자리','bluebird constellation']
};
const roomStory={
  rin:[['책을 덮으면 여기가 어딘지 잊어버릴지도 몰라요. 우리만의 책갈피를 만들까요?','I might lose our page when I close the book. Shall we make a bookmark?'],['펼친 책 들여다보기','Look inside the journal'],['오늘의 산책을 기억할 책갈피를 골라 주세요.','What shall we press between the pages?']],
  nari:[['창가에 화분을 하나 비워 뒀어요. 햇볕이 제일 먼저 드는 자리예요.','I saved you a pot by the window. It gets the first rays of sunshine.'],['화분 가까이 보기','Look at the pots'],['내일 아침엔 무슨 꽃을 기다려 볼까요?','Which flower shall we grow together?']],
  vega:[['하늘에 흩어진 별 몇 개가 자꾸 따라와요. 같이 이어 볼까요?','A few stars follow me across the sky. Shall we connect them?'],['망원경 가까이 보기','Look at the telescope'],['저 밝은 별을 눈으로 삼으면 누가 보이나요?','If the brightest star is an eye, who do you see?']]
};
export function souvenirLine(id,book,lang){
  const item=book.stamps.find(s=>s.id===id&&s.kind==='room')?.item;
  const line={
    petal:['책갈피에서 아직도 꽃향기가 나요.','The flower in our book still smells sweet.'],
    ticket:['그 기차표 덕분에 우리 페이지를 금방 찾았어요.','Your train ticket led me right to our page.'],
    poppy:['우리 양귀비에 물 주고 왔어요.','I just watered our poppy.'],
    daisy:['우리 데이지가 해를 따라 고개를 돌렸어요.','Our daisy turned to follow the sun.'],
    cat:['치즈가 우리 고양이자리를 알아볼까요?','Do you think Cheese knows our cat constellation?'],
    bird:['우리 파랑새자리가 하늘을 한 바퀴 돌았어요.','Our bluebird has flown all around the sky.']
  }[item];
  return line?.[lang==='ko'?0:1]||'';
}
function add(parent,tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!=null)node.textContent=text;
  parent.append(node);
  return node;
}

export function mountPost(api){
  const {after,diary,letters,catalog,houses,origin}=api;
  const L=(ko,en)=>api.lang()==='ko'?ko:en;
  const pair=arr=>L(...arr),who=id=>pair(names[id]);
  const story=()=>L('일곱 번째 집','The Seventh House');
  const room=id=>pair(rooms[id]);
  const title=repo=>api.house(repo)?.label||(api.film?L('작은 집','Cottage'):repo);
  const choices=()=>candidates(catalog,letters.read().lights,origin);
  const updates=()=>gardenChoices(houses,diary.snapshot(),letters.read().lights);
  const button=(parent,id,label,fn,cls='')=>{
    const el=add(parent,'button','s-btn '+cls,label);
    el.type='button';el.dataset.seven=id;el.onclick=fn;return el;
  };
  const entry=document.createElement('button');
  entry.type='button';entry.id='seventhButton';entry.innerHTML=seal;
  after.after(entry);
  const tag=add(entry,'span'),tagTitle=add(tag,'b'),tagText=add(tag,'small');
  const prompt=add(document.body,'button');prompt.type='button';prompt.id='seventhPrompt';prompt.hidden=true;prompt.innerHTML=seal;
  const promptText=add(prompt,'span');
  const dialog=add(document.body,'dialog');dialog.id='seventhPost';dialog.setAttribute('aria-labelledby','s-title');
  let ctrl=null,ticket=0,body,showingRoom=false,current='',previous,reminder=null;
  function refresh(){
    const book=letters.read(),d=diary.snapshot(),late=reunion(book,d);
    const read=code=>book.read.some(e=>e.code===code&&e.day===d.today);
    entry.dataset.unread=String(!read('start')||!!late&&!read('reply')||!!book.lights.length&&!read(book.lights[0].id));
    tagTitle.textContent=story();
    tagText.textContent=book.route?L('단서를 찾았어요 · ','Clue solved · ')+title(book.route.repo):
      late?L('✉ 어제의 등불에서 온 답장','✉ A reply from the house'):
      L('린의 퇴근길 · 세 친구의 초대장','Rin’s Way Home · Three invitations');
    reminder=late&&!read('reply')?late:null;
  }
  function abort(){
    ticket++;
    ctrl?.abort();ctrl=null;
  }
  function exitRoom(){
    if(!showingRoom)return;
    showingRoom=false;
    api.exitRoom();
    document.body.classList.remove('seventhInside');
    dialog.classList.remove('s-room');
  }
  function close(){
    abort();exitRoom();
    if(dialog.open)dialog.close();
    if(api.film)delete dialog.dataset.film;
    document.body.classList.remove('seventhReading');
    dialog.replaceChildren();
    api.clearInput();refresh();
    if(previous?.isConnected&&!previous.closest('[inert],.hidden,[hidden]')&&previous.getClientRects().length)
      previous.focus({preventScroll:true});
    if(!api.film&&(document.activeElement!==previous||previous===document.body))api.focusMenu();
    previous=null;
  }
  function start(){
    if(dialog.open)return true;
    if(!api.ready())return false;
    previous=document.activeElement;
    api.open();
    document.body.classList.add('seventhReading');
    prompt.hidden=true;
    dialog.showModal();
    return true;
  }
  function page(view,name,back=null,art=false){
    abort();
    if(!start())return;
    exitRoom();
    dialog.replaceChildren();dialog.dataset.view=view;
    const header=add(dialog,'header','s-top');
    if(back)button(header,'back','‹',back).setAttribute('aria-label',L('이전','Back'));
    add(header,'b','',L('별빛 마을 우편국','STARLIGHT POST'));
    button(header,'close','×',close).setAttribute('aria-label',L('닫기','Close'));
    if(art)header.insertAdjacentHTML('afterend',village);
    body=add(dialog,'section','s-body');
    const heading=add(body,'h2','',name);heading.id='s-title';heading.tabIndex=-1;
    heading.focus({preventScroll:true});dialog.scrollTop=0;
  }
  function card(parent,key,stamp,text,detail,go,accent=false){
    const b=button(parent,key,null,go,'s-secondary s-card');
    add(b,'i','',stamp).setAttribute('aria-hidden','true');
    const caption=add(b,'span','',text);
    add(caption,'small','',detail);
    if(accent)b.style.borderColor='#ac7041';
    return b;
  }
  const note=(text,parent=body)=>add(parent,'p','s-note',text);
  const reply=text=>add(body,'p','s-reply',text);
  const group=()=>add(body,'div','s-stack');
  function line(parent,id,text){
    const row=add(parent,'div','s-line');row.dataset.id=id;
    add(row,'b','s-name',who(id));add(row,'span','',text);
    return row;
  }
  function clueName(kind){
    return ({clones:L('클론','Clones'),visits:L('조회','Views'),quiet:L('지은 날','Date built'),
      release:L('릴리스','Release')})[kind];
  }
  function showSeals(lamp){
    const {id,kind,votes,homeward}=lamp;
    const row=add(body,'div','s-seals');
    row.dataset.mode=votes?'foundry':homeward?'homeward':'guide';
    const guides=homeward?[id,homeward==='flower'?'nari':'vega']:[id];
    for(const friend of votes?friends:guides){
      const mark=add(row,'div','s-mark');
      mark.dataset.id=friend;
      const chosen=votes?.[friends.indexOf(friend)];
      mark.dataset.chosen=String(!votes||chosen===kind);
      if(chosen)mark.dataset.clue=chosen;
      const icon=add(mark,'i');
      icon.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" fill="#ffeba5">'+insignia[friend]+'</svg>';
      add(mark,'b','',who(friend));
      add(mark,'span','',votes?clueName(chosen):friend===id?L('길잡이','Guide'):
        homeward==='flower'?L('꽃등','Flower'):L('별등','Dipper'));
    }
    if(votes)note(L('친구들이 남긴 최종 투표예요. 이 단서에 표를 준 친구들의 문양이 등불에 빛나요.',
      'These are the final votes. The lantern bears the seals of friends who chose this clue.'),row);
  }
  function fact(kind,v){
    if(api.film)return kind==='clones'?L('클론 기록 있음','Clone activity'):kind==='visits'?
      L('조회 기록 있음','Page views recorded'):clueName(kind);
    const value=typeof v==='number'?v.toLocaleString('en-US'):v;
    return ({clones:L('클론 '+value+'회',value+' clones'),visits:L('조회 '+value+'회',value+' views'),
      quiet:L(value+'에 만든 집','Built on '+value),release:L('릴리스 '+value,'Release '+value)})[kind];
  }
  function inbox(){
    if(api.film)return close();
    if(!dialog.open&&!api.ready())return;
    const b=letters.read(),d=diary.snapshot(),late=reunion(b,d),last=b.lights[0];
    page('inbox',story(),null,true);
    letters.mark('start');
    const stack=group();
    if(late)card(stack,'reply','✉',who(late.leader)+L('의 답장',' wrote back'),title(late.repo),()=>replyLetter(late),true);
    if(!b.route&&(homewardTarget(catalog,b)||last?.homeward)){
      const c=card(stack,'homeward','☾',L('린의 퇴근길','Rin’s Way Home'),
        last?.homeward?L('그날 밤의 등불 다시 보기','See our lantern again'):
          L('정비소에서 온 쪽지 · 별 없는 집에 선물을 남겨요','From the workshop · Leave a gift at a starless gate'),homeward);
      c.classList.add('s-dusk');
    }
    if(b.route)card(stack,'route','➜',L('등불 배달 이어가기','Continue the delivery'),title(b.route.repo),()=>address(b.route));
    else if(choices().length)card(stack,'letter','7',last?L('다음 집을 찾아서','Find another house'):L('린이 보낸 첫 편지','A letter from Rin'),
      L('여섯 개의 핀 너머, 별 없는 집을 찾아요.','Beyond six pins, a house without a star.'),()=>consult('discover'),true);
    else note(L('지금 기록으로 찾을 수 있는 별 없는 집이 없어요.','There is no starless house with a usable clue right now.'),stack);
    api.extraMail?.(stack,card,close);
    const feed=updates();
    const starflower=feed.find(e=>e.kind==='first'&&b.lights.some(h=>h.repo===e.repo));
    if(feed.length)card(stack,'news','❀',starflower?L('등불을 켠 집에 첫 별이 떴어요!','A first star above our lantern!'):
      L('정원에서 온 소식','Garden dispatch'),feed.map(h=>outingTitle(h.kind,api.lang())).join(' · '),()=>consult('news'),!!starflower);
    add(body,'h3','',L('친구들의 초대장','Invitations'));
    const boxes=group();
    const ids=friends.slice().sort((a,b)=>Number(last?.id===b)-Number(last?.id===a));
    for(const id of ids){
      const hearts=affinity(b,id),hello=souvenirLine(id,b,api.lang());
      const message=hello||({rin:L('당신의 자리를 비워 뒀어요.','I saved a seat for you.'),nari:L('꽃씨를 함께 고를래요?','Help me choose some seeds?'),vega:L('망원경으로 별을 이어요.','Join the stars with me.')})[id];
      const c=card(boxes,'invite-'+id,'✉',room(id)+'   '+'♥'.repeat(hearts)+'♡'.repeat(3-hearts),message,()=>invite(id));
      c.dataset.id=id;
    }
    note(L('함께 걷기, 등불 켜기, 방에서 추억 남기기로 친해져요.','Share a walk, light a lantern and leave a keepsake indoors to grow closer.'));
    if(last)note(L('최근 등불 · ','Recent lanterns · ')+b.lights.map(l=>title(l.repo)).join(' / '));
    note(letters.temporary?L('이 페이지에서만 기억해요.','Records last only on this page.'):
      L('등불과 초대 기록은 이 브라우저에 14일간 남아요. 산책 수첩을 비우면 함께 지워져요.','This browser keeps lanterns and visits for up to 14 days. Clear the walk notebook to erase them.'));
  }
  function replyLetter(late){
    letters.mark('reply');
    page('reply',who(late.leader)+L('의 답장',' wrote back'),inbox,true);
    reply(late.homeward?homewardReply(late.homeward,api.lang()):L('우리가 켜 둔 등불이 아직 환해요. 오늘은 셋이서 그 집을 다시 찾아가기로 했어요. 같이 갈래요?',
      'Our lamp is still glowing. The three of us are going back to the house. Will you come?'));
    add(body,'b','s-route',title(late.repo));
    const lamp=letters.read().lights.find(l=>l.repo===late.repo);
    if(lamp)showSeals(lamp);
    button(body,'revisit',L('같이 걷기','Walk together'),()=>{close();api.dispatch(late);});
  }
  function invite(id){
    if(!dialog.open&&!api.ready())return;
    letters.mark(id);const book=letters.read();
    page('invite',room(id),inbox,true);
    const personal=book.lights.find(x=>x.id===id);
    if(personal){
      line(body,id,L(title(personal.repo)+' 앞에서 함께 켠 등불, 기억해요?','Remember the lantern we lit at '+title(personal.repo)+'?'));
      showSeals(personal);
    }
    const msg=souvenirLine(id,book,api.lang())||pair(roomStory[id][0]);
    reply(msg);
    const deep=affinity(book,id);
    note(['♡♡♡','♥♡♡','♥♥♡','♥♥♥'][deep]+' · '+[L('첫 초대','An invitation'),L('반가운 이웃','Neighbor'),L('산책 친구','Walking companion'),L('단짝','Close friend')][deep]);
    button(body,'enter',L('초대장으로 들어가기','Enter with invitation'),()=>enter(id));
    if(api.canVisit(id)){
      const row=add(body,'div','s-row');
      button(row,'walk',L('걸어가기','Walk there'),()=>go({home:id},false),'s-secondary');
      button(row,'taxi',L('기버 타기','Ride with Gitber'),()=>go({home:id},true),'s-secondary');
    }
    note(id==='vega'?L('천문대 입구에서도 들어갈 수 있어요.','You can also enter at the observatory.'):
      L('별빛 주거구역의 집 앞에서도 들어갈 수 있어요.','You can also visit the cottage on Starlight Row.'));
  }

  function consult(mode){
    const news=mode==='news',items=news?updates():choices();
    if(!items.length)return inbox();
    const d=diary.snapshot(),b=letters.read(),r=api.house(origin);
    page('letter',news?L('오늘은 어디로 갈까요?','Where shall we go?'):L('여섯 칸에 담지 못한 집','A house beyond the pins'),inbox,!news);
    const recent=b.lights.length?'light':d.memories.find(e=>['garden','record','sign','first','star','thanks','build','leaves','release'].includes(e.kind))?.kind||'none';
    if(news){
      letters.mark('news');
      const entries=add(body,'div','s-paper');
      for(const item of items)line(entries,({leaves:'nari',star:'vega',first:'vega',build:'rin',release:'rin',thanks:'nari'})[item.kind],
        outingTitle(item.kind,api.lang())+' · '+title(item.repo));
      note(L('공개 GitHub 기록에서 확인한 정원 소식이에요.','From the latest public garden records.'));
    }else{
      reply(L('여행자님, GitHub 프로필에 고정할 수 있는 여섯 칸을 다 채워도 마을엔 더 많은 집이 남아요. 오늘은 지붕에 별이 없는 집에 불을 밝혀 줄래요?',
        'We can fill all six pins on a GitHub profile and still have a town full of stories. Will you help me light a house with no stars?'));
      if(!api.film&&r?.stars===0&&clueValue(r,'clones')!==null){
        const paper=add(body,'div','s-paper');
        add(paper,'strong','',L('별 0개 · ','0 stars · ')+fact('clones',r.clones));
        note(L('‘별 없는 집’의 GitHub 누적 기록이에요. 자동화된 클론도 포함될 수 있어요.','GitHub totals for The House Without Stars. Automated clones may be included.'),paper);
      }
      note(L('린의 수첩에서 · ‘일곱 번째’는 순위가 아니라 다음에 발견할 이야기예요.','From Rin’s notebook · The seventh house is the next story we find, whatever its rank.'));
    }
    const local=()=>localDecision(items,b,d);
    const reveal=(answer,failed=false)=>news?planVisit(items,answer,failed):puzzle(items,answer,failed);
    const enabled=items.length>=2&&api.endpoint();
    if(enabled)button(body,'ask',L('세 친구에게 물어보기 · Foundry','Ask the friends · Foundry'),async()=>{
      page('waiting',L('세 친구가 의논 중이에요','The friends are conferring'),()=>consult(mode),true);
      reply(L('린이 수첩을 폈어요. 나리와 베가는 어느 길을 고를까요?','Rin opens the notebook. Which path will Nari and Vega choose?'));
      const myTurn=ticket;ctrl=new AbortController();
      button(body,'offline',L('기다리지 않고 바로 시작','Start locally now'),()=>reveal(local()),'s-secondary');
      const response=await askSeventh({endpoint:enabled,signal:ctrl.signal,lang:api.lang(),setting:api.setting(),
        options:items.map(h=>h.kind),recent});
      if(ticket!==myTurn||!dialog.open)return;
      ctrl=null;reveal(response||local(),!response);
    });
    button(body,'local',news?L('산책길 고르기','Choose a walk'):L('주소 단서 살펴보기','Read the clue'),()=>reveal(local()),enabled?'s-secondary':'');
    if(enabled)note(L('Foundry에는 언어, 날씨·시간대, 단서 종류, 최근 사건 종류 한 가지만 보내요. 이 페이지에서 최대 두 번 의논해요.',
      'Foundry receives the language, street setting, clue types and one recent event type. Up to two consultations per page.'));
  }

  function conversation(items,answer,failed,puzzle=false){
    if(failed)note(L('지금은 Foundry 대화를 받을 수 없어 수첩의 기록으로 골랐어요.','Foundry is unavailable. The notebook guided this choice.'));
    if(answer.live){
      const rows=add(body,'div','s-lines');
      let previousVote=0;
      const marks=[];
      for(const t of answer.turns){
        previousVote=voteIndex(t.speaker,t.action,items.length,previousVote);
        const mark=String.fromCharCode(65+previousVote);
        marks.push(who(t.speaker)+' '+mark);
        line(rows,t.speaker,t.line);
      }
      // Voting letters are the answer key. Keep them off the puzzle.
      const vote=puzzle?L('친구들이 고른 단서를 찾아보세요.','Find the clue the friends chose.'):marks.join(' / ');
      note('Foundry · '+vote+' · '+L('동점은 베가의 선택을 따라요.','Vega breaks ties.'),rows);
    }
  }
  function planVisit(items,answer,failed){
    const entry=items[answer.pick];
    page('plan',L('정원으로 가는 길','The garden path'),inbox);
    conversation(items,answer,failed);
    const plan=visitPlan(entry,answer.leader,'news');
    const paper=add(body,'div','s-paper');
    add(paper,'strong','',String.fromCharCode(65+answer.pick)+' · '+outingTitle(entry.kind,api.lang()));
    add(paper,'b','',title(entry.repo));
    note((api.film?'':L('기록일 ','Observed ')+entry.sourceDay+' · ')+who(plan.leader)+L(' 안내',' leads'),paper);
    button(body,'join',L('함께 축하하러 가기','Join the celebration'),()=>{
      close();api.dispatch(plan);
    });
  }
  function puzzle(items,answer,failed){
    const correct=items[answer.pick],guide=answer.leader;
    page('clue',L('어느 대문일까요?','Which gate is it?'),inbox);
    conversation(items,answer,failed,true);
    const paper=add(body,'div','s-paper');
    const clue={
      clones:L('이 집의 코드를 복제한 횟수예요.','This many copies of the code were made.'),
      visits:L('이 집의 GitHub 페이지가 열린 횟수예요.','This is the number of GitHub page views.'),
      release:L('이 집이 내놓은 버전에 찍힌 글자예요.','Look for this version on the release label.'),
      quiet:L('이 집이 처음 생긴 날짜예요.','This is the day the house was built.')
    }[correct.kind];
    line(paper,guide,clue);
    add(paper,'strong','',api.film?clueName(correct.kind):String(correct.value.toLocaleString('en-US')));
    note(L('장부에서 이 단서와 맞는 주소를 골라요.','Match the clue to an address in the ledger.'),paper);
    const rows=group(),feedback=add(body,'p','s-feedback');feedback.setAttribute('role','status');
    for(const [i,option] of items.entries()){
      const row=card(rows,'pick-'+i,String.fromCharCode(65+i),title(option.repo),fact(option.kind,option.value),()=>{
        if(option!==correct){
          row.dataset.wrong='true';
          feedback.textContent=L('이쪽은 다른 기록이에요. '+fact(correct.kind,correct.value)+'를 찾아보세요.',
            'That record tells a different story. Look for '+fact(correct.kind,correct.value)+'.');
          feedback.scrollIntoView({block:'nearest'});return;
        }
        if(!letters.choose(correct,guide,clueVotes(items,answer)))return inbox();
        api.changed();
        address(letters.read().route);
      });
    }
  }
  function go(target,taxi){
    close();api.guide(target,taxi);
  }

  // One reversible extra delivery. A pending puzzle keeps its original
  // destination and ballot. In film mode only these four local pages open.
  function duskPage(view,heading){
    if(api.film)dialog.dataset.film='true';
    page(view,heading,api.film?null:inbox);
    const header=dialog.querySelector('.s-top');
    header.querySelector('b').textContent=L('일곱 번째 집   ✦   저녁 배달','THE SEVENTH HOUSE   ✦   EVENING MAIL');
    header.insertAdjacentHTML('afterend',duskPrint());
  }
  function homeward(){
    if(!dialog.open&&!api.ready())return false;
    const b=letters.read(),last=b.lights[0];
    if(b.route){
      if(api.film&&!b.route.homeward)return false;
      address(b.route);return true;
    }
    if(last?.homeward){
      duskPage('memory',L('린의 퇴근길','Rin’s Way Home'));
      add(body,'b','s-route',title(last.repo));
      showSeals(last);
      const late=reunion(b,diary.snapshot());
      line(body,'rin',late?homewardReply(last.homeward,api.lang()):
        L('등불에 걸어 둔 약속, 기억나죠? 다음에 이 길을 지날 때도 그 집에 들러 봐요.',
          'Remember our promise? Let’s stop at that gate next time we pass.'));
      if(late&&!api.film)button(body,'again',L('다시 함께 걷기','Walk back together'),()=>{
        letters.mark('reply');close();api.dispatch(late);
      });
      button(body,'replay',L('그날 밤의 등불 보기','See the lantern again'),()=>{
        close();api.replay(last);
      },'s-hot');
      return true;
    }
    const entry=homewardTarget(catalog,b);
    if(!entry){
      duskPage('quiet',L('린의 퇴근길','Rin’s Way Home'));
      line(body,'remi',L('오늘은 발자국이 확인된 새집이 없어요. 다음 기록이 오면 다시 살펴볼게요.',
        'No new gate has a trail I can verify. I’ll check again after the next update.'));
      return true;
    }
    duskPage('homeward',L('린의 퇴근길','Rin’s Way Home'));
    const copies=entry.kind==='clones';
    line(body,'remi',copies?
      L('퇴근 전에 이것 좀 봐요. 아직 별 하나 없는 집인데 코드가 복제된 기록이 있어요.',
        'Before you clock out, look at this! No stars, but the code has been cloned.'):
      L('퇴근 전에 이것 좀 봐요. 아직 별 하나 없는 집에 조회 기록이 남았어요.',
        'Before you clock out, look! Page views at a house without a star.'));
    const ledger=add(body,'div','s-ledger');
    add(ledger,'span','',title(entry.repo));
    add(ledger,'strong','',L('별 0개','0 stars')+'  ·  '+fact(entry.kind,entry.value));
    note(copies?L('자동 복제도 포함될 수 있어요. 사람 수는 알 수 없어요.','Clones can include bots. We can’t count people from this.'):
      L('같은 사람이 여러 번 열었을 수도 있어요.','Views may include repeat visits.'),ledger);
    line(body,'rin',L('프로필에 고정할 수 있는 건 여섯 개잖아요. 오늘 퇴근길엔 일곱 번째 집을 찾아볼까요?',
      'There’s room for six pins on a profile. Shall we find a seventh house on our way home?'));
    const leave=taxi=>{
      const h=api.house(entry.repo);
      if(h?.stars!==0||clueValue(h,entry.kind)===null||!letters.depart(entry))return homeward();
      api.changed();
      api.depart(entry);
      go(entry,taxi);
    };
    const actions=add(body,'div','s-row');
    if(!api.film)button(actions,'lane',L('걸어가기','Walk there'),()=>leave(false),'s-secondary');
    button(actions,'ride',L('기버와 출발','Ride with Gitber'),()=>leave(true),'s-hot');
    if(!api.film)note(L('실제 마을 기록을 바탕으로 쓴 이야기예요. 핀 목록은 조회하지 않아요.',
      'A local story from the catalog. We don’t read the list of pins.'));
    return true;
  }
  function duskGate(route,here){
    duskPage(here?'keepsake':'enroute',here?L('등불에 걸어 둔 약속','A promise on the lantern'):L('배달 편지','An evening letter'));
    add(body,'b','s-route',title(route.repo));
    if(!here){
      line(body,'rin',L('골목 끝에 봉투가 떠 있어요. 대문 가까이 가서 열어 봐요.',
        'Look for the floating letter. Open it when you reach the gate.'));
      const row=add(body,'div','s-row');
      if(!api.film)button(row,'walk',L('길 다시 보기','Show the path'),()=>go(route,false),'s-secondary');
      button(row,'taxi',L('기버 타기','Ride with Gitber'),()=>go(route,true));
      if(!api.film)button(body,'cancel',L('배달 그만두기','Cancel delivery'),()=>{letters.cancel();api.cancel();api.changed();inbox();},'s-secondary');
      return;
    }
    line(body,'nari',L('꽃잎 일곱 장을 엮어 봤어요. 이 길로 오면 봄을 먼저 만나겠죠?',
      'I wove seven petals into a flower. A little spring for the walk home.'));
    line(body,'vega',L('난 길을 잃지 않게 별 일곱 개를 이었어요. 어느 쪽을 걸까요?',
      'I joined seven stars to light the way. Which shall we hang?'));
    const row=add(body,'div','s-row');
    for(const mark of ['flower','star']){
      button(row,'hang-'+mark,mark==='flower'?L('✿  꽃등 걸기','✿  Flower'):L('✦  별등 걸기','✦  Dipper'),()=>{
        if(!api.at(route.repo)||!letters.light(route.repo,mark))return homeward();
        diary.meet('rin');diary.remember('lamp',route.repo,friends);
        close();api.lit(visitPlan({...route,homeward:mark},'rin','lamp'));
      },mark==='flower'?'s-bloom':'s-stars');
    }
    note(api.film?L('이 촬영 장면에서만 등불이 켜져요.','This light lasts for this take only.'):
      L('등불은 마을에만 남아요. GitHub에 별을 누르지 않아요.','Your light stays in town. It won’t star the project on GitHub.'));
    if(!api.film)button(body,'cancel',L('배달 그만두기','Cancel delivery'),()=>{letters.cancel();api.cancel();api.changed();inbox();},'s-secondary');
  }
  function address(route){
    const house=api.house(route.repo);
    if(!house||house.stars!==0||clueValue(house,route.kind)===null){
      letters.cancel();api.changed();return inbox();
    }
    const here=api.at(route.repo);
    if(route.homeward)return duskGate(route,here);
    page(here?'gate':'address',here?L('등불을 걸 자리','A place for a lantern'):L('주소를 찾았어요','You found the address'),inbox,true);
    add(body,'h3','',title(route.repo));
    const box=add(body,'div','s-paper');
    add(box,'strong','',L('별 0개 · ','0 stars · ')+fact(route.kind,clueValue(house,route.kind)));
    if(!api.film){
      if(house.desc)note(house.desc.length>165?house.desc.slice(0,162)+'…':house.desc,box);
      note('GitHub · '+house.repo+(route.kind==='clones'?L(' · 자동화된 복제 포함 가능',' · May include automation'):''),box);
    }
    showSeals(route);
    if(here){
      line(body,route.id,L('여기서 불을 켜면 다음 여행자도 길을 찾을 수 있을 거예요.','Light the way for the next traveler?'));
      button(body,'light',L('대문에 등불 걸기','Hang the lantern'),()=>{
        if(!api.at(route.repo)||!letters.light(route.repo))return inbox();
        diary.meet(route.id);
        diary.remember('lamp',route.repo,friends);
        close();api.lit(visitPlan(route,route.id,'lamp'));
      },'s-hot');
      note(L('등불은 내 마을 풍경에 남아요. GitHub의 별은 바뀌지 않아요.','The light stays in your browser. It never stars a repository on GitHub.'));
    }else{
      reply(L('대문 앞에 도착하면 봉투를 눌러 등불을 걸어 주세요.','At the gate, tap the envelope to hang a lantern.'));
      const row=add(body,'div','s-row');
      button(row,'walk',L('걸어가기','Walk there'),()=>go(route,false));
      button(row,'taxi',L('기버 타기','Ride with Gitber'),()=>go(route,true),'s-secondary');
    }
    button(body,'cancel',L('배달 그만두기','Cancel delivery'),()=>{letters.cancel();api.cancel();api.changed();inbox();},'s-secondary');
  }

  async function enter(id){
    page('loading',room(id),inbox);
    note(L('문을 열고 있어요…','Opening the door…'));
    const token=ticket;
    try{
      const {createFriendRoom}=await import('./seventh-rooms.js?v=2');
      if(!dialog.open||ticket!==token)return;
      api.openRoom(id,createFriendRoom);
      showingRoom=true;
      diary.meet(id);
      document.body.classList.add('seventhInside');dialog.classList.add('s-room');
      renderRoom(id,0);
    }catch{
      if(ticket!==token)return;
      exitRoom();api.exitRoom();page('unavailable',room(id),inbox);
      note(L('지금은 문을 열 수 없어요. 잠시 후 다시 와 주세요.','This room could not open. Try again in a moment.'));
    }
  }
  function renderRoom(id,stage,item=null){
    dialog.dataset.view='room';dialog.replaceChildren();
    api.focus(stage?1:0);
    if(item)api.keep(item);
    const header=add(dialog,'header','s-top');
    button(header,'leave','↩',close).setAttribute('aria-label',L('마을로 돌아가기','Return to town'));
    add(header,'b','',room(id)).id='s-title';
    button(header,'mail','✉',inbox).setAttribute('aria-label',L('우편함','Mail'));
    const caption=add(dialog,'section','s-caption');
    const book=letters.read(),details=roomStory[id];
    if(stage===0){
      const hello=souvenirLine(id,book,api.lang());
      line(caption,id,hello||pair(details[0]));
      button(caption,'look',pair(details[1]),()=>renderRoom(id,1));
    }else if(stage===1){
      line(caption,id,pair(details[2]));
      const row=add(caption,'div','s-row');
      for(const k of availableSouvenirs(id))button(row,'keep-'+k,pair(keeps[k]),()=>{
        if(letters.visit(id,k))renderRoom(id,2,k);
      });
    }else{
      const label=pair(keeps[item]);
      line(caption,id,L('‘'+label+'’ 이야기를 적어 뒀어요. 우편함에서 다음 산책길을 골라 봐요!',
        'I wrote down our '+label+' story. Check your mail to pick our next walk!'));
      button(caption,'done',L('마을로 돌아가기','Back to town'),close);
    }
    const focus=caption.querySelector('button');focus.focus({preventScroll:true});
  }
  function showPrompt(type,label,near,handler){
    if(!type){prompt.hidden=true;current='';return;}
    if(current===type&&!prompt.hidden&&promptText.textContent===label)return;
    current=type;promptText.textContent=label;prompt.dataset.near=String(near);
    prompt.onclick=handler;prompt.hidden=false;
  }
  function nearby(target){
    if(api.film){
      if(target?.type!=='delivery'||!target.near||dialog.open){
        if(!prompt.hidden)showPrompt(null);
        return;
      }
      prompt.dataset.film='true';
    }
    if(dialog.open||!target&&!reminder){if(!prompt.hidden)showPrompt(null);return;}
    if(!target||target.type==='hidden'){
      if(!target&&reminder)showPrompt('reply',L('새 답장','New reply'),false,inbox);
      else if(!prompt.hidden)showPrompt(null);
      return;
    }
    if(target.type==='home'){
      showPrompt(target.id,room(target.id),true,()=>invite(target.id));return;
    }
    if(target.type==='mail'){
      showPrompt('mail',L('린의 편지','A letter from Rin'),false,inbox);return;
    }
    if(target.type==='stroll'){
      showPrompt('stroll',target.label,false,inbox);return;
    }
    if(target.type==='delivery'){
      showPrompt('route-'+target.repo,L(target.near?'등불 걸기':'배달 편지',target.near?'Hang the lantern':'Delivery letter'),target.near,()=>{
        const route=letters.read().route;
        if(route&&api.ready())address(route);else inbox();
      });return;
    }
    if(target.type==='lit')showPrompt('lit',L('도착한 초대장','An invitation'),true,()=>invite(target.id));
  }
  entry.onclick=inbox;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog||showingRoom)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  });
  window.addEventListener('keydown',e=>{
    if(!dialog.open||e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)close();
    }
  },true);
  refresh();
  return {refresh,nearby,close,homeward,showInbox:inbox,get reading(){return dialog.open;},
    get atAddress(){return dialog.open&&['gate','address','keepsake','enroute','homeward','memory'].includes(dialog.dataset.view);}};
}
