import {lanternWire,clearLanternClaim} from './lantern-wire.js?v=1';
import {mountLocks} from './lantern-locks.js?v=1';
import {createLanternAlbum} from './lantern-album.js?v=2';
import {nextStops,lanternKey} from './lantern-season.js?v=2';
import {askSeventh} from './seventh-agents.js?v=1';
import {LOCK_COUNT} from './lantern-protocol.js?v=1';

const paths={
  moon:'M14 3a9 9 0 1 0 7 12 8 8 0 0 1-7-12ZM19 3v6m-3-3h6',
  star:'m12 2 3 7 7 .4-5.5 5 1.6 7L12 18l-6.1 3.4 1.6-7-5.5-5L9 9Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  single:'M2 18Q12-9 22 18',double:'M2 18Q7-7 12 18Q17-7 22 18',
  back:'M20 12H4m7-7-7 7 7 7',
  lock:'M2 20h20M5 20V5h14v15M3 5h18M9 20v-8a3 3 0 1 1 6 0v8M12 2v3',
  cab:'M3 11h18l1 3v5H2v-5ZM5 11l2-5h10l2 5M9 6V3h6v3M5 15h2m10 0h2M5 19v2m14-2v2',
  boat:'M2 15h20l-4 5H6ZM11 12V2L4 12Zm4-8v8h6Z',
  letter:'M2 5h20v14H2ZM2 6l10 8L22 6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  camera:'M3 7h4l2-3h6l2 3h4v13H3Zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  shop:'M3 11v10h18V11M5 3h14l3 6q-2 5-5 1-2 4-5 0-3 4-5 0-3 4-5-1ZM10 21v-6h4v6',
  lamp:'M9 4a3 3 0 1 1 6 0M3 8l5-3h8l5 3H3ZM5 9l2 10h10l2-10M5 20h14M12 10v6m-3-3h6m-3 7v3'
};
const el=(tag,cls='',text='')=>{
  const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;
};
function icon(key){
  const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');
  p.setAttribute('d',paths[key]);s.append(p);return s;
}
const focus=e=>e?.focus({preventScroll:true});
const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const sky=['moon','star','sun'],jump=['single','double'];
const signs=(house,seq)=>seq.map(v=>icon((house===1?jump:sky)[v]));
const docks=['bakery','carousel','boat','tower','stalls'];

export function mountRelay(api){
  const {market,homes,season,signal,root,effect,refresh,lang}=api,ko=lang==='ko';
  const L=(kr,en)=>ko?kr:en;
  const names={rin:L('린','Rin'),nari:L('나리','Nari'),vega:L('베가','Vega')};
  const word=i=>i===1?L(['한 번','두 번'],['Single','Double']):L(['달','별','해'],['Moon','Star','Sun']);
  const presets={stars:[1,0,1],fish:[0,0,2],row:[1,1,0],bird:[2,1,2],moon:[0,1,0]};
  const stamps=L({stars:'별자리',fish:'낚시',row:'노 젓기',bird:'새 찾기',moon:'달 모양'},
    {stars:'Stars',fish:'Fishing',row:'Rowing',bird:'Birds',moon:'Moon'});
  const wire=lanternWire({socket:api.rankSocket,signal});
  api.bindClaimReset(clearLanternClaim);
  const album=createLanternAlbum({lang,storage:api.storage,houseNames:homes.map(h=>h.name)});
  let book=season.read(),net=null,step='',back=null,unmount=null,controller,photo=null,spot='market';
  const shell=el('div','relayView');
  root.append(shell);
  let expiry=0;
  const now=()=>{
    book=season.read();expiry=Date.parse(book.week)+7*86400000-9*3600000;
    api.buildMarket(()=>market.setLit(book.lit.length,book));refresh();
  };
  const choices=()=>nextStops(homes,book,api.memory().memories);
  function btn(key,text,fn,cls='',sign){
    const b=el('button',cls,text);b.dataset.relay=key;b.type='button';b.onclick=()=>fn();
    if(sign)b.prepend(icon(sign));return b;
  }
  function stop(){
    controller?.abort();unmount?.();unmount=null;photo=null;
  }
  function page(id,cancel,where='market'){
    stop();controller=new AbortController();step=id;back=cancel;shell.dataset.page=id;
    shell.replaceChildren();
    if(spot!==where){api.buildMarket(()=>market.focus(where));spot=where;}
    refresh();return controller.signal;
  }
  function paper(id,heading,info,cancel=home,where='boat'){
    page(id,cancel,where);
    const shade=el('div','relayShade'),panel=el('section','relayPaper');
    panel.tabIndex=-1;panel.setAttribute('aria-label',heading);
    const top=el('div','relayLine');
    top.append(btn('back',L('뒤로','Back'),cancel,'relayLink','back'),el('small','','PETITE VENISE'));
    panel.append(top,el('h2','',heading));
    if(info)panel.append(el('p','',info));
    shade.append(panel);shell.append(shade);focus(panel);return panel;
  }
  function journal(kind,house,pattern,game){
    album.record({kind,house,signal:pattern,game});
  }
  function snapshot(done){
    if(photo)return;
    photo=done;refresh();
  }
  function remember(h,seq,kind){
    season.complete(h.index,seq);api.relayRemember(h);
    journal(kind,h.index,seq);now();effect('win');
  }
  function progress(){
    const b=btn('progress',book.lit.length+' / 7',()=>pick(),'relayMeter');
    b.setAttribute('aria-label',L('일곱 집의 불빛','Seven houses')+' '+b.textContent);
    const line=el('span');
    for(const h of homes)line.append(el('i',book.lit.includes(h.index)?'on':''));
    b.prepend(line);return b;
  }
  function ribbon(exit){
    const bar=el('div','relayBar'),photos=btn('album',L('사진첩','Album'),openAlbum,'','book');
    bar.append(btn('back',exit?L('놀이터','Games'):L('야시장','Market'),exit?api.exit:home,'','back'),progress(),photos);
    shell.append(bar);
  }
  function home(){
    now();page('home',api.exit);ribbon(true);
    const nav=el('nav','relayNav');
    const start=btn('choose',L('등불 띄우기','Send a light'),()=>pick(),'honey','lamp');
    nav.append(start,btn('inbox',L('배 이어받기','Take a boat'),inbox,'','letter'),
      btn('locks',L('수문 열기','Locks'),locks,'','lock'),btn('tour',L('야시장 산책','Stroll'),()=>wander(0),'','shop'));
    const label=el('div','relayBanner');
    label.append(el('small','','PETITE VENISE'),el('h1','',L('별빛 이어달리기','Lantern Relay')));
    if(book.parade)label.replaceChildren(btn('parade',L('일곱 밤의 퍼레이드','Seven Nights Parade'),parade,'honey','star'));
    shell.append(label,nav);focus(start);
  }
  function openAlbum(){
    const from=step,oldSpot=spot;
    const exit=from==='tour'?()=>wander(docks.indexOf(oldSpot)):from==='parade'?()=>parade(false):home;
    page('album',exit,spot);
    const container=el('div','relayAlbum');shell.append(container);
    unmount=album.mount({root:container,onClose:exit,onPhoto:()=>snapshot(()=>{})});
  }
  function wanderingControls(replay){
    const box=el('div','relayTour'),note=el('p');note.setAttribute('role','status');
    let replaceUntil=0;
    const retake=L('오늘 사진 교체','Replace today’s photo');
    const snap=btn('photo',album.hasToday()?retake:L('사진 찍기','Take photo'),()=>{
      if(photo)return;
      const now=performance.now();
      if(album.hasToday()&&now>=replaceUntil){
        replaceUntil=now+5000;
        note.textContent=L('5초 안에 다시 누르면 사진이 바뀌어요.','Tap again within 5 seconds to replace it.');
        return;
      }
      replaceUntil=0;
      snapshot(ok=>{
        note.textContent=ok?L('오늘 사진을 저장했어요.','Today’s photo is saved.'):L('사진을 담지 못했어요.','Could not save the photo.');
        if(ok)snap.lastChild.textContent=retake;
      });
    },'','camera');
    box.append(note,snap);shell.append(box);
    if(replay)box.append(btn('town',L('광장에서 보기','Watch in town'),api.watchParade,'honey','star'));
    return {box,snap};
  }
  function wander(i){
    const captions=L(['갓 구운 달빵','한밤의 회전목마','치즈의 꽃배','일곱 빛 등대','일곱 집의 가판대'],['Moonroll Bakery','Midnight Carousel','Cheese’s Flower Boat','Seven Lights Beacon','Seven House Stalls']);
    const show=j=>wander((j+docks.length)%docks.length);
    page('tour',home,docks[i]);ribbon(false);
    const {box}=wanderingControls(false);
    const row=el('div','relayPager'),next=btn('next','›',()=>show(i+1)),prev=btn('prev','‹',()=>show(i-1));
    next.setAttribute('aria-label',L('다음 풍경','Next view'));prev.setAttribute('aria-label',L('이전 풍경','Previous view'));
    row.append(prev,el('strong','',captions[i]),next);
    if(docks[i]==='stalls'){
      const story=book.last!==null?L('나리 · 네 신호를 차양에 수놓았어!','Nari · I stitched your signal into the awning!'):
        book.lit.length?L('베가 · 불이 켜진 집들을 이어 봐.','Vega · Join the lights above the stalls.'):
        L('린 · 등불을 배달하면 그 집이 가게를 열어.','Rin · Deliver a light to open a stall.');
      box.prepend(el('p','relayTourLine',story));
    }
    box.prepend(row);focus(next);
  }
  function parade(first=true){
    now();if(!book.parade)return home();
    page('parade',home,'parade');ribbon(false);
    const {box,snap}=wanderingControls(true);
    box.prepend(el('strong','',L('일곱 집의 불빛을 따라 별고래가 돌아왔어요.','Seven lights guided the starwhale home.')));
    if(first){api.relayParade();journal('parade',book.last,book.local[book.last]);}
    focus(snap);
  }
  function pick(){
    now();
    const box=paper('choose',L('어느 집에 보낼까요?','Choose a destination'),
      L('일곱 집에 불이 켜지면 별고래가 찾아와요. 혼자서도 모두 밝힐 수 있어요.','Light all seven houses to bring the starwhale home. Solo deliveries count too.'));
    const row=el('div','relayLine');
    row.append(btn('friends',L('세 친구의 추천','Ask the trio'),friends,'relayLink','star'),
      el('small','',book.lit.length+' / 7 · '+L('월요일 새 출발','Resets Mon')+' KST'));
    box.append(row);
    if(book.lit.some(i=>homes[i].repo))box.append(btn('walk',L('별고래 산책길','Starwhale walk')+' · '+book.visits.length+' / 7',walk,'primary','lamp'));
    for(const h of homes){
      const lit=book.lit.includes(h.index);
      const b=btn('house-'+h.index,'',()=>compose(h),'relayHouse'+(lit?' lit':''));
      const txt=el('span','',h.name);txt.append(el('small','',h.repo||L('마을 이야기','Village story')));
      b.append(icon(lit?'lamp':h.index===1?'double':'star'),txt,el('b','',lit?L('켜짐','Lit'):'›'));
      box.append(b);
    }
    if(book.ephemeral)box.append(el('p','',L('이 창에서만 기록해요.','Progress lasts while this page stays open.')));
  }
  function walk(){
    now();
    const lit=homes.filter(h=>h.repo&&book.lit.includes(h.index));
    if(!lit.length)return pick();
    const box=paper('walk',L('별고래 산책길','Starwhale walk'),
      L('불을 켠 집 대문에서 답장을 열어 봐요. 첫 답장을 읽으면 아기 별고래가 함께 걸어요.',
        'Open a letter at a glowing garden gate. A little starwhale joins you after the first letter.'),pick,'stalls');
    let byCab=false;
    const transport=btn('cab','',()=>{byCab=!byCab;mode();},'relayLink');
    function mode(){
      transport.setAttribute('aria-pressed',String(byCab));
      transport.replaceChildren(icon('cab'),byCab?L('택시 이용 중 · 걷기로 바꾸기','Taxi · Switch to walking'):L('걸어서 이동 · 택시로 바꾸기','Walking · Switch to taxi'));
      for(const label of box.querySelectorAll('.relayHouse:not(.lit) b'))label.textContent=byCab?L('택시 ›','Taxi ›'):L('길 찾기','Walk ›');
    }
    mode();box.append(transport);
    if(book.visits.length){
      const follow=btn('follow','',()=>{book=season.follow(!book.companion);paint();},'relayLink');
      function paint(){
        follow.replaceChildren(icon('star'),L('아기 별고래와 걷기','Walk with the starwhale')+' · '+(book.companion?L('켜짐','On'):L('꺼짐','Off')));
        follow.setAttribute('aria-pressed',String(book.companion));
      }
      paint();box.append(follow);
    }
    for(const h of lit){
      const seen=book.visits.includes(h.index);
      const b=btn('gate-'+h.index,'',()=>api.relayVisit(h,false,byCab),'relayHouse'+(seen?' lit':''));
      const title=el('span','',h.name);title.append(el('small','',h.repo));
      b.append(icon('letter'),title,el('b','',seen?L('읽음','Read'):L('길 찾기','Walk ›')));
      box.append(b);
    }
  }
  async function friends(live=false){
    const options=choices().slice(0,3);
    const endpoint=options.length>=2&&api.relayEndpoint();
    const box=paper('friends',L('다음 불빛을 찾아서','The next light'),'',pick,'bakery');
    const s=controller.signal;
    let plan=null;
    if(live&&endpoint){
      const wait=el('p','',L('세 친구가 지도를 펴고 있어요…','The three friends are checking their map…'));box.append(wait);
      plan=await askSeventh({endpoint,lang,signal:s,options:options.map(h=>h.cue),setting:api.relaySetting(),recent:book.last===null?'none':'light'});
      if(s.aborted)return;
      wait.remove();
    }
    const target=options[plan?.pick??0];
    const prev=book.last!==null?homes[book.last].name:null;
    const lines=plan?.turns||[
      {speaker:'rin',line:prev?L(`${prev} 옆에 새 불빛을 그려 볼까?`,`Remember ${prev}? Let’s draw another light.`):
        target.index===0&&target.stars===0?L('북극성이라는 이름을 가진 집에 아직 별이 하나도 없대.','A house named after the North Star still has no stars.'):
        L('내 수첩에 아직 어두운 골목을 표시해 뒀어.','I marked some quiet corners in my notebook.')},
      {speaker:'nari',line:book.games.includes(target.game)?L('우리 도장에 어울리는 집을 찾았어!','I found a home for our game stamp!'):L('꽃배에 등불 하나 더 실을 자리가 있어.','There’s room for one more lantern on the flower boat.')},
      {speaker:'vega',line:L(`그럼 오늘은 ${target.name} 쪽으로 가 볼까?`,`How about a trip to ${target.name}?`)}
    ];
    box.append(el('small','',plan?'FOUNDRY · LIVE':L('마을 이야기','Town story')));
    for(const line of lines){
      const p=el('p','relayQuote',line.line);p.prepend(el('b','',names[line.speaker]+'　'));box.append(p);
    }
    box.append(btn('suggestion',target.name+' ›',()=>compose(target),'primary'));
    if(endpoint&&!live)box.append(btn('ask',L('Foundry에서 세 친구에게 묻기','Consult the trio on Foundry'),()=>friends(true),'relayLink'));
    if(live&&!plan)box.append(el('small','',L('지금은 마을 수첩을 참고했어요.','The friends used their local notes.')));
  }
  function compose(h,stamp=false){
    const box=paper('compose',h.name,h.tip,pick);
    if(h.repo){
      const facts=[h.repo];
      if(h.stars!==null)facts.push('★ '+h.stars);
      if(h.count)facts.push(h.count+L('회 복제',' clones'));
      if(h.views)facts.push(h.views+L('회 조회',' views'));
      box.append(el('small','relayFact',facts.join(' · ')));
    }
    const seq=stamp?[...presets[h.game]]:[],slots=el('div','relaySlots'),row=el('div','relayPad');
    const tip=el('p','relayHint');tip.setAttribute('aria-live','polite');
    const undo=btn('undo',L('한 칸 지우기','Undo'),()=>{seq.pop();paint();},'relayLink');
    const solo=btn('solo',L('이 화면에서 이어받기','Pass on this screen'),()=>reveal(h,seq),'primary','boat');
    const send=btn('send',L('다른 손님에게 띄우기','Send to another guest'),()=>sendBoat(h,seq),'','letter');
    const addMark=n=>{if(seq.length<3){effect('tap');seq.push(n);paint();}};
    word(h.index).forEach((w,i)=>row.append(btn('mark-'+i,w,()=>addMark(i),'',(h.index===1?jump:sky)[i])));
    function paint(){
      slots.replaceChildren(...signs(h.index,seq));
      for(let j=seq.length;j<3;j++)slots.append(el('span','',String(j+1)));
      for(const b of row.children)b.disabled=seq.length===3;
      undo.disabled=!seq.length;
      solo.disabled=send.disabled=seq.length<3;
      tip.textContent=seq.length<3?L('세 칸을 원하는 순서대로 채워 주세요.','Choose any sequence of three.'):sequenceText(h,seq);
      if(seq.length===3)focus(solo);
    }
    box.append(slots,tip,row);
    if(book.games.includes(h.game)){
      const preset=presets[h.game];
      const label=stamps[h.game]+L(' 도장 찍기',' stamp')+' · '+sequenceText(h,preset);
      box.append(btn('stamp',label,()=>{seq.splice(0,3,...preset);effect('tick');paint();},'relayLink','star'));
    }
    box.append(undo,solo);
    if(wire.online()){
      box.append(send,el('small','',L('다른 손님에게는 집과 신호만 보여요.','Guests see just the house and signal.')));
    }else box.append(el('small','',L('지금은 혼자 또는 한 화면에서 즐길 수 있어요.','Offline · Play solo or pass this screen.')));
    paint();
  }
  function sequenceText(h,seq){return seq.map(n=>word(h.index)[n]).join(' · ');}
  function ticket(h,seq){
    const card=el('div','relayTicket'),art=el('div');
    for(const [i,svg] of signs(h.index,seq).entries()){
      const lamp=el('span','relaySeal');
      lamp.dataset.color=h.index===1?['orange','pink'][seq[i]]:['blue','yellow','orange'][seq[i]];
      lamp.append(svg);art.append(lamp);
    }
    card.append(art,el('b','',sequenceText(h,seq)));return card;
  }
  function reveal(h,seq,boat=null){
    const box=paper('read',h.name,L('왼쪽부터 세 칸을 기억하세요. 순서대로 누르면 수문이 열려요.','Remember the three signs from left to right. Repeat them to open the lock.'),boat?inbox:()=>compose(h),'tower');
    box.append(ticket(h,seq),btn('try',L('가리고 도전하기','Hide and try'),()=>solve(h,seq,boat),'primary'));
  }
  function solve(h,seq,boat){
    const again=()=>reveal(h,seq,boat);
    const box=paper('solve',L('어떤 순서였죠?','What was the order?'),'',again,'tower');
    let hits=0;
    const slots=el('div','relaySlots'),note=el('p','relayHint'),row=el('div','relayPad');
    note.setAttribute('role','status');
    function paint(){
      slots.replaceChildren(...signs(h.index,seq.slice(0,hits)));
      for(let j=hits;j<3;j++)slots.append(el('span','',String(j+1)));
    }
    function tap(i){
      if(i===seq[hits]){
        hits++;effect('good');
        if(hits===3)return boat?deliver(h,boat,seq):success(h,seq,'lit');
        note.textContent=hits+' / 3';
      }else{
        hits=0;effect('miss');note.textContent=L('첫 칸부터 다시 해 봐요.','Try again from the first sign.');
      }
      paint();
    }
    word(h.index).forEach((w,i)=>row.append(btn('mark-'+i,w,()=>tap(i),'',(h.index===1?jump:sky)[i])));
    box.append(slots,row,note,btn('repeat',L('신호 다시 보기','See the signal again'),again));paint();
  }

  function failure(reason){
    const text={
      busy:L('부두가 붐벼요. 잠시 후 다시 와 주세요.','The dock is busy. Try again later.'),
      gone:L('다른 손님이 먼저 배를 이어받았어요.','A guest has already taken this boat.'),
      pending:L('먼저 띄운 배가 아직 물 위에 있어요.','Your first boat is still afloat.'),
      wrong:L('신호가 달라요. 다시 확인해 주세요.','Check the signal and try again.')
    }[reason]||L('지금은 연결이 어려워요. 나리와 함께 놀아 보세요.','The dock is offline. Nari can join you instead.');
    const box=paper('notice',L('선착장 소식','Dock news'),text);
    box.append(btn('refresh',L('배 다시 확인하기','Check boats again'),inbox,'primary'),btn('nari',L('나리와 수문 열기','Play with Nari'),solo));
  }
  async function request(fn){
    paper('waiting',L('부두를 살피는 중…','Checking the dock…'));
    const s=controller.signal;
    const result=await fn();
    if(s.aborted)return false;
    if(result.error){failure(result.error);return false;}
    net=result;season.join(net);now();return true;
  }
  async function sendBoat(h,seq){
    if(!await request(()=>wire.send(h.index,seq)))return;
    effect('good');journal('sent',h.index,seq);
    dock();
  }
  async function deliver(h,boat,seq){
    if(await request(()=>wire.answer(boat.id,seq)))success(h,seq,'lit');
  }
  async function inbox(){
    if(!wire.online())return failure('offline');
    if(await request(()=>wire.list()))dock();
  }
  function dock(){
    const mine=net.mine;
    const box=paper('inbox',L('등불 선착장','Lantern landing'),
      L('배는 다음 날 밤까지 머물러요. 기다리는 동안 다른 손님의 배를 찾아보세요.','Boats stay through the next day in Korea. Pick up another guest’s light while yours travels.'));
    if(mine){
      const h=homes[mine.house];
      const delivered=mine.done;
      box.append(el('p','relayQuote',h.name+' · '+(delivered?L('도착했어요!','Delivered!'):L('다음 손님을 기다려요','Waiting for a guest'))),ticket(h,mine.pattern));
      if(delivered){
        // Reading an old Sunday receipt must not relight this week's street.
        if(mine.doneDay>=book.week&&mine.doneDay<=book.day&&!book.local[h.index]){
          remember(h,mine.pattern,'lit');
        }
        box.append(el('p','',L('린이 편지를 남겼어요. “네 신호를 알아본 사람이 있었어.”','Rin left a note. “Someone knew your signal.”')));
        if(h.repo&&book.lit.includes(h.index))box.append(visit(h));
      }
    }
    if(net.boats.length)box.append(el('h3','',L('이어받을 배','Waiting boats')));
    for(const b of net.boats){
      const h=homes[b.house];
      box.append(btn('receive-'+h.index,h.name+' ›',()=>reveal(h,b.pattern,b),'primary','boat'));
    }
    if(!net.boats.length)box.append(el('p','',L('새로 들어온 배가 없어요.','No new boats yet.')),btn('nari',L('나리와 수문 열기','Play with Nari'),solo,'primary'));
    if(book.parade)box.append(btn('parade',L('퍼레이드 보기','See parade'),parade));
    box.append(btn('refresh',L('새로고침','Refresh'),inbox),btn('choose',L('집 고르기','Choose a house'),pick,'relayLink'));
  }
  function visit(h){
    const together=book.local[h.index];
    return btn('visit',together?L('세 친구와 답장 받으러 가기','Walk to the letter with the trio'):L('답장 받으러 가기','Walk to the letter'),()=>api.relayVisit(h,!!together),'','lamp');
  }
  function success(h,seq,kind){
    remember(h,seq,kind);
    const box=paper('lit',L('창문에 불이 켜졌어요!','A window lights up!'),h.name+'　·　'+book.lit.length+' / 7',home,'market');
    box.append(ticket(h,seq));
    const line=L(
      ['수첩에 네 신호를 그려 뒀어. 저 집 처마에 똑같은 등불이 달렸어!',
       '창가에도 불이 들어왔어. 우리 꽃 보러 갈래?',
       '네가 만든 별자리가 저 집 처마에 떠 있어. 다음 별은 어디에 달까?'],
      ['I drew your signal in my book. Look for those lights under the eaves!',
       'The windows are glowing. Shall we go see the flowers?',
       'I can see your constellation over the door. Where shall we put the next star?']);
    const reply=h.repo?line[['rin','nari','vega'].indexOf(h.lead)]:L('오늘 신호는 사진첩에 남겨 둘게.','I’ll keep today’s signal in the album.');
    box.append(el('p','relayQuote',names[h.lead]+'　'+reply));
    if(book.parade)box.append(btn('parade',L('퍼레이드 시작','Start parade'),parade,'primary','star'));
    else box.append(btn('continue',L('다음 집으로','Next house')+' ›',()=>compose(choices()[0]),'primary'));
    if(h.repo){
      box.append(visit(h));
      if(h.count||h.views)box.append(el('small','relayFact',L(
        'GitHub 복제 수에 따라 창문이, 조회 수에 따라 화단이 달라져요.',
        'GitHub clones light windows. Views help the flower bed grow.')));
    }
    box.append(btn('stalls',L('가판대 보러 가기','Visit the stalls'),()=>wander(docks.indexOf('stalls')),'','shop'),
      btn('market',L('야시장으로','Night market'),home,'relayLink'));
  }
  function locks(){
    const box=paper('locks',L('두 사람의 수문','The twin locks'),
      L('길잡이는 별지도를 읽고, 뱃사공은 같은 문양이 걸린 물길을 골라요. 수문 다섯 개를 지나면 다음 집에 불이 켜져요.',
        'The navigator reads a star chart. The pilot steers toward the matching sign. Open five gates to light the next house.'),home,'tower');
    box.append(btn('nari',L('나리와 혼자 놀기','Solo with Nari'),solo,'primary','boat'));
    if(wire.online())box.append(btn('pair',L('두 기기로 함께 놀기','Two devices'),pair,'','lock'));
    else box.append(el('p','relayHint',L('온라인 연결 시 두 기기로 함께할 수 있어요.','Connect to the town to play on two devices.')));
  }
  function pair(){
    page('pair',locks,'tower');
    const container=el('div','relayPair');shell.append(container);
    unmount=mountLocks({root:container,wire,ko,signal:controller.signal,back:locks,effect,win:(sequence,index,shared)=>{
      if(shared)season.join(shared);
      success(homes[index],sequence,'lock');
    }});
  }
  function solo(){
    const h=choices()[0],route=Array.from({length:LOCK_COUNT},()=>random(3));
    const box=paper('solo',L('나리의 뱃길','Nari’s crossing'),h.name,locks,'tower');
    const cue=el('div','relayTicket'),row=el('div','relayPad'),note=el('p','relayHint');
    note.setAttribute('role','status');
    box.append(cue,note,row);
    let i=0;
    function gate(){
      const mark=route[i],left=random(2),options=[mark,(mark+1+random(2))%3];
      if(left)options.reverse();
      cue.replaceChildren(icon(sky[mark]),el('b','',L('나리의 신호','Nari’s signal')+' · '+word(0)[mark]));
      note.textContent=(i+1)+' / '+LOCK_COUNT+'　'+L('같은 문양으로 노를 저어요.','Steer toward the matching sign.');
      row.replaceChildren();
      options.forEach((n,k)=>{
        const b=btn('steer-'+k,(k?'→ ':'← ')+word(0)[n],()=>{
          if(n!==mark){
            note.textContent=L('물살이 빨라요. 다른 쪽으로!','Strong current! Try the other side.');effect('miss');return;
          }
          if(++i===route.length)return success(h,route.slice(0,3).map(v=>h.index===1?v%2:v),'lock');
          effect('good');gate();
        },'',sky[n]);b.dataset.symbol=n;row.append(b);
      });
      focus(row.children[0]);
    }
    gate();
  }
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
    let k;
    if((step==='compose'||step==='solve')&&/^[1-3]$/.test(e.key))k='mark-'+(+e.key-1);
    if(step==='solo'&&['ArrowLeft','ArrowRight'].includes(e.key))k='steer-'+Number(e.key==='ArrowRight');
    if(k){e.preventDefault();shell.querySelector('[data-relay="'+k+'"]')?.click();}
  },{signal});
  function syncWeek(){
    const old=book;
    now();
    // Never interrupt a crossing, an active pair or an unsaved postcard.
    if(step==='home'||step==='parade'&&!book.parade)home();
    else if(step==='tour'&&book.week!==old.week)wander(docks.indexOf(spot));
    else if(step==='choose')pick();
    else if(step==='walk')walk();
  }
  window.addEventListener('storage',e=>{if(!e.key||e.key===lanternKey)syncWeek();},{signal});
  const first=api.stamp&&book.games.includes(api.stamp)&&
    (choices().find(h=>h.game===api.stamp)||homes.find(h=>h.game===api.stamp));
  if(first){
    now();compose(first,true);
  }else home();
  return {
    cancel(){back();},
    clock(){if(Date.now()>=expiry)syncWeek();},
    afterDraw(){if(photo&&market.ready!==false){const done=photo;photo=null;done(album.capture(api.renderer.domElement));}},
    status:()=>({...market.status(),step,online:wire.online(),lit:book.lit.slice(),parade:book.parade}),
    dispose(){stop();album.dispose();shell.remove();}
  };
}
