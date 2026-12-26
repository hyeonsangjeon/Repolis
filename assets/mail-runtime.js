import {mailRoute,mailJourney,couriers} from './mail-route.js?v=1';
import {mailScene} from './mail-scene.js?v=1';
import {paintMailCard,cardCaption,captionLimit,defaultCaption} from './mail-card.js?v=2';

export {replyTrail} from './mail-trail.js?v=1';

const icons={
  letter:'M3 6h18v13H3z M3 6l9 7 9-7M3 19l7-7m4 0 7 7',
  flower:'M12 10c-7-8 7-8 0 0C19 1 26 15 14 12C26 14 16 25 13 14C14 26 1 22 10 13C-1 20-1 5 10 11 M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  star:'M12 2l3 7 7 .5-5.4 4.8 1.6 7.2-6.2-3.8-6.2 3.8 1.6-7.2L2 9.5 9 9Z',
  bird:'M2 6q7 1 9 5Q12 3 20 3l-3 7 5 1-4 2q-3 6-9 4l-6 3 2-6Z',
  cat:'M4 11 4 4l6 4h4l6-4v7c5 12-21 12-16 0ZM9 12v1m6-1v1m-4 2h2',
  save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
  pencil:'M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1ZM14 5l5 5M4 15l5 5',
  reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',
  taxi:'M4 10l2-5h12l2 5m-17 0h18v8H3zM6 13v1m12-1v1M6 18v2m12-2v2M10 2h4',
  tick:'M4 12l5 5L20 6',
  back:'M3 12h18m-7-7 7 7-7 7',
  view:'M2 12q10-15 20 0Q12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  repeat:'M4 9a8 8 0 1 1 0 7M4 3v6h6'
};
const ns='http://www.w3.org/2000/svg';
function icon(key){
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',icons[key]);svg.append(path);return svg;
}
function add(parent,tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  parent.append(el);return el;
}
function button(parent,action,text,draw,run,cls=''){
  const el=add(parent,'button',cls);
  el.type='button';el.dataset.mail=action;
  if(draw)el.append(icon(draw));
  if(text)add(el,'span','',text);
  el.onclick=run;
  return el;
}
function postmarkHeading(api,L){
  api.view.querySelector('#mailTitle').textContent=L('세 집의 답장','Three replies');
  api.view.querySelector('#mailCount').textContent=api.trail.book.collected+' / 3';
}
function reply(row,L){
  const n=typeof row.value==='number'?row.value.toLocaleString('en-US'):row.value;
  const fact={
    clones:L('클론 '+n+'회',n+' clones'),
    visits:L('조회 '+n+'회',n+' views'),
    release:L('릴리스 '+n,'Release '+n),
    quiet:L(n+'에 문을 연 집','Opened '+n)
  }[row.kind];
  const note=row.lit?L('우리 같이 등불을 걸었던 집이야. 오늘은 강 건너까지 빛이 닿네.','We hung a lantern here together. Look how far it shines tonight.'):
    row.kind==='clones'?L('이 집의 코드가 다른 곳으로 떠났대. 여행 가방에 뭘 챙겼을까?','This code has been travelling. What do you suppose it packed?'):
    row.kind==='visits'?L('조회 기록을 보고 창가에 데이지를 심었어. 다음엔 어떤 꽃이 좋을까?','The view count inspired me to plant daisies on the sill. Which flower next?'):
    row.kind==='release'?L('새 버전이 나올 때마다 이 집만의 별자리가 한 뼘 자라.','With each release, this house draws a little more of its sky.'):
    L('이 집이 처음 문을 연 날이야. 기념일에 우리 다시 올까?','That’s the day this house opened. Shall we come back on its birthday?');
  return {note,fact:fact+(row.starless?L('  ·  별 0개','  ·  0 stars'):'')};
}

// The same address book opens both in the boat and in town. All text and
// actions use the finished take's three original public houses.
function addressList(list,api,L){
  const {book,nearby}=api.trail;
  const ready=book.mask===7;
  const guide=api.canGuide();
  const line=ready?L('답장 세 통이 모였어요. 우리, 강에 등을 띄우러 갈까요?','Three replies! Shall we go see the lanterns?'):
    L('세 집 앞에서 답장에 소인을 찍으면 운하에 등이 떠올라요.','Stamp a reply at each gate to light up the canal.');
  add(list,'p','',guide?line:L('배달 중인 편지를 먼저 전해 주세요.','Finish the current delivery before starting another route.'));
  for(const [i,l] of book.letters.entries()){
    const row=add(list,'div','mailDestination');
    const atGate=nearby()===i&&api.showLetter;
    const marked=book.mask&(1<<i);
    const b=button(row,'guide-'+i,l.repo,marked?'tick':couriers[i].seal,
      ()=>atGate?api.showLetter(i):api.leave(l.repo),'mailAddress');
    b.disabled=!guide&&!atGate;b.append(icon(atGate?'letter':'back'));
    b.setAttribute('aria-label',(atGate?L('답장 읽기','Read reply'):L('길 안내','Walk to'))+' · '+l.repo);
    if(marked)b.classList.add('mailVisited');
    if(guide&&!atGate){
      const taxi=button(row,'taxi-'+i,null,'taxi',()=>api.leave(l.repo,true),'mailCab');
      taxi.title=L('기버 택시 타기','Ride with Gitber');
      taxi.setAttribute('aria-label',taxi.title+' · '+l.repo);
    }
  }
  if(ready)button(list,'lanterns',L('등불 축제 보기','Watch the lanterns'),'star',api.festival,'mailGold mailFestival');
  add(list,'small','mailFine',L('소인 '+book.collected+'/3  ·  이번 탭에서만 간직해요.',book.collected+'/3 postmarks  ·  Kept in this tab.'));
}

export function mountReplies(api){
  const {content,view,trail,lang}=api;
  const L=(a,b)=>lang==='ko'?a:b;
  const names=L(['린','나리','베가'],['Rin','Nari','Vega']);
  const words=L([
    '봉투가 조금 젖어서 창가에 말려 뒀어. 아침에 보니 종이 위에 작은 발자국 두 개가 찍혀 있더라.',
    '꽃잎을 한 장 넣어 뒀는데, 펼쳐 보니 세 장이야. 오는 길에 어느 정원에 들렀던 걸까?',
    '우표 밑에 금빛 별 하나가 숨어 있었어. 오늘 밤엔 네가 고른 자리에 달아 줘.'
  ],[
    'The envelope got wet, so I left it by the window. By morning there were two tiny paw prints on the paper.',
    'I tucked one petal inside. Three fell out. I wonder which garden the letter visited on the way.',
    'I found a tiny golden star under the stamp. Pick a spot for it in the sky tonight.'
  ]);
  const {book}=trail;
  const panel=add(content,'div','mailDeck');
  function reveal(i){
    postmarkHeading(api,L);
    panel.replaceChildren();view.dataset.phase='replies';
    const note=add(panel,'div','mailNote');
    const page=book.letters[i];
    if(page&&trail.nearby()===i){
      const line=add(note,'div','mailAddress');
      line.append(icon(couriers[i].pattern));
      add(line,'b','',L(names[i]+'의 답장','From '+names[i]));
      add(line,'span','',page.repo);
      add(note,'p','mailHand',words[i]);
      const foot=add(note,'div','mailFoot');
      const marked=book.mask&(1<<i);
      if(!marked){
        add(foot,'small','',L('세 소인을 모아 밤축제로','Three stamps unlock the lanterns'));
        button(foot,'stamp',L('소인 찍기','Stamp reply'),'letter',()=>{
          if(trail.stamp(i)){api.effect('stamp');api.refresh();reveal(i);}
        },'mailGold');
      }else{
        const seal=add(foot,'span','mailImprint');
        seal.append(icon(couriers[i].pattern));
        add(seal,'b','',L('배달 완료','DELIVERED')+'  ·  '+book.collected+'/3');
        if(book.mask===7)button(foot,'lanterns',L('등불 축제','Lantern night'),'star',api.festival,'mailGold');
        else button(foot,'replies',L('다음 집','Next house'),'back',()=>reveal(-1),'mailGold');
      }
    }else addressList(note,{...api,showLetter:reveal},L);
    note.querySelector('button:enabled')?.focus({preventScroll:true});
  }
  reveal(api.near);
  return {status:()=>({phase:'replies',mask:0}),dispose(){delete view.dataset.phase;}};
}

export function mountMail(api){
  const {view,content,lang,renderer,day}=api;
  const letters=api.bonus?api.trail.book.letters:mailRoute(api.catalog,api.gates,day);
  if(letters.length!==3)throw new Error('Three addresses required');
  const L=(a,b)=>lang==='ko'?a:b;
  const names=L(['린','나리','베가'],['Rin','Nari','Vega']);
  const constellations=L(['우편새','데이지','치즈 고양이'],['Mailbird','Daisy','Ginger Cat']);
  const count=view.querySelector('#mailCount');
  const game=mailJourney(api.bonus?api.trail.book:null),stage=mailScene(api,game);
  const postcard=()=>({pattern:couriers[game.lead].pattern,lang,day,festival:api.bonus});
  let draft='';
  let drawn='',pending=false,printing=false,disposed=false;
  let stars=[],trail=[],drag=null,quiet=false,save=null,panel=null;
  let wish=null,knots=[],chosen=-1,dirty=false;
  const signal=new AbortController();
  const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal:signal.signal});
  const active=()=>game.phase==='sail'&&stage.ready;
  const focus=el=>el?.focus({preventScroll:true});
  function setQuiet(on){
    quiet=on;view.classList.toggle('mailQuiet',on);
    if(!disposed)focus(on?view:panel?.querySelector('[data-mail=view]'));
  }
  function begin(i){
    if(!game.start(i))return;
    api.effect('fold');
    draw();
  }
  function collect(i){
    if(!active()||!game.light(i))return;
    api.effect('spark');
    updateStars();
  }
  function updateStars(){
    for(let i=0;i<3;i++){
      const btn=stars[i];
      const current=i===game.taps;
      btn.dataset.state=i<game.taps?'lit':current?'next':'later';
      btn.tabIndex=current?0:-1;
      btn.setAttribute('aria-disabled',String(!current));
    }
    if(stars.includes(document.activeElement)&&stars[game.taps])focus(stars[game.taps]);
  }
  function follow(){
    if(!game.next())return;
    if(game.phase==='sky'){
      api.trail.finish(letters,game.lead);api.refresh();api.effect('harbor');
    }
    draw();
  }
  function saveCard(){
    if(!save||pending||disposed||save.disabled)return;
    // The next render supplies the pixels. Freeze the line at the tap, too.
    pending={draft};save.disabled=true;
  }
  function print(){
    const current=save,requested=pending.draft;
    const reset=(ok)=>{
      if(disposed||save!==current)return;
      pending=printing=false;
      current.disabled=!cardCaption(draft).valid;
      if(draft===requested)current.querySelector('span').textContent=ok?L('한 장 더 저장','Save again'):L('저장 재시도','Retry save');
    };
    try{
      const options=postcard();
      const card=paintMailCard(renderer.domElement,{...options,caption:requested});
      card.toBlob(blob=>{
        if(!blob||disposed||save!==current){reset(false);return;}
        const url=URL.createObjectURL(blob);
        const a=document.createElement('a');a.href=url;
        a.download=(api.bonus?'lanterns-':'starlight-')+options.pattern+'.png';a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);reset(true);
      },'image/png');
    }catch{reset(false);}
  }
  function choose(){
    add(panel,'p','mailHint',game.mask?L('다음 편지는 누구에게 보낼까요?','Who gets the next letter?'):
      L('첫 편지의 우표가 오늘 밤 별자리가 돼요.','The first stamp becomes tonight’s constellation.'));
    const row=add(panel,'div','mailRow');
    for(const [i,c] of couriers.entries()){
      const sent=!!(game.mask&(1<<i));
      const btn=button(row,c.id,names[i],sent?'tick':c.pattern,()=>begin(i),'mailSeal');
      btn.style.setProperty('--wax','#'+c.tint.toString(16));
      btn.disabled=sent;
      btn.setAttribute('aria-label',names[i]+' · '+constellations[i]+(sent?L(' · 배달 완료',' · delivered'):''));
    }
  }
  function sail(){
    const layer=add(content,'div','mailStream');
    for(let j=0;j<2;j++)trail.push(add(layer,'i','mailThread'));
    for(let i=0;i<3;i++){
      const b=button(layer,'spark-'+i,null,'star',()=>collect(i),'mailSpark');
      b.setAttribute('aria-label',L('물별 ','River star ')+(i+1)+' / 3');
      stars.push(b);
    }
    updateStars();
    const l=letters[game.index];
    const clue=add(panel,'p','mailHint');
    add(clue,'b','',names[game.index]+'  ·  ');add(clue,'span','',l.repo);
    add(panel,'p','mailGuide',L('빛나는 별을 차례로 누르거나 쓸어 주세요.','Tap or swipe across the glowing stars in order.'));
  }
  function read(){
    const i=game.index,l=letters[i],r=reply(l,L);
    const page=add(panel,'div','mailNote');
    const label=add(page,'div','mailAddress');
    label.append(icon(couriers[i].seal));
    add(label,'b','',names[i]);add(label,'span','',l.repo);
    add(page,'p','',r.note);
    const foot=add(page,'div','mailFoot');
    add(foot,'small','','GitHub · '+r.fact);
    button(foot,'next',game.mask===7?L('하늘 보기','Look up'):L('다음 편지','Next letter'),'back',follow,'mailGold');
  }
  function placeWish(){
    knots=stage.knots();
    const xs=knots.map(k=>k.x),ys=knots.map(k=>k.y);
    const left=Math.min(...xs)-20,top=Math.min(...ys)-20;
    Object.assign(wish.style,{left:left+'px',top:top+'px',
      width:(Math.max(...xs)+20-left)+'px',height:(Math.max(...ys)+20-top)+'px'});
  }
  function wishOnStar(){
    const hint=add(panel,'p','mailWishHint');
    const describe=()=>{
      hint.textContent=chosen<0?L('별 하나를 눌러 금빛을 입혀 보세요.','Tap a star to turn it gold.'):
        L('고른 별이 엽서에도 담겨요.','Your golden star will be on the postcard.');
    };
    describe();
    wish=button(content,'wish',null,null,e=>{
      if(quiet||game.phase!=='done')return;
      if(e.detail===0)chosen=(chosen+1)%knots.length;
      else{
        let best=Infinity;
        for(const [i,k] of knots.entries()){
          const d=(e.clientX-k.x)**2+(e.clientY-k.y)**2;
          if(d<best){best=d;chosen=i;}
        }
      }
      stage.choose(knots[chosen].pin);dirty=true;
      wish.setAttribute('aria-description',L('선택한 별 ','Selected star ')+(chosen+1)+' / '+knots.length);
      describe();api.effect('spark');
    },'mailWish');
    wish.setAttribute('aria-label',L('금빛 별 고르기 · 누를 때마다 다음 별로','Choose a golden star. Press again for the next star.'));
    placeWish();
  }
  function postcardControls(){
    const strip=add(panel,'div','mailCaption');
    const label=add(strip,'label');
    label.append(icon('pencil'));
    const count=add(label,'span');
    const input=add(label,'input');
    input.type='text';input.maxLength=512;input.autocomplete='off';input.enterKeyHint='done';
    input.placeholder=defaultCaption(postcard());
    input.setAttribute('aria-label',L('엽서 문구','Postcard message'));
    input.value=draft;
    const reset=button(strip,'reset-caption',null,'reset',()=>{
      input.value='';update();focus(input);
    });
    reset.title=L('기본 문구로 되돌리기','Restore original message');
    reset.setAttribute('aria-label',reset.title);
    const warning=add(panel,'div','mailCaptionWarning');
    warning.id='mailCaptionWarning';warning.setAttribute('role','status');
    input.setAttribute('aria-describedby',warning.id);
    const row=add(panel,'div','mailRow');
    save=button(row,'save',L('엽서 저장','Save postcard'),'save',saveCard,'mailGold');
    button(row,'view',L('감상','View'),'view',()=>setQuiet(true),'mailSmall');
    button(row,'more',L('편지함','Letters'),'letter',archive,'mailSmall');
    function update(){
      draft=input.value;
      const state=cardCaption(draft);
      reset.hidden=!draft;
      count.textContent=draft?state.count+'/'+captionLimit:L('문구','Caption');
      input.setAttribute('aria-invalid',String(!state.valid));
      warning.textContent=state.valid?'':L('엽서 문구는 '+captionLimit+'자까지 쓸 수 있어요.','Use up to '+captionLimit+' characters.');
      save.disabled=!!pending||!state.valid;
      save.querySelector('span').textContent=L('엽서 저장','Save postcard');
    }
    input.oninput=e=>{if(!e.isComposing)update();};
    input.addEventListener('compositionend',update);
    input.onkeydown=e=>{
      e.stopPropagation();
      if(e.isComposing||e.keyCode===229)return;
      if(e.key==='Escape'||e.key==='Enter'){
        e.preventDefault();
        if(save.disabled)input.blur();else focus(save);
      }
    };
    update();
  }
  function done(){
    const lead=game.lead;
    const title=add(panel,'div','mailFinal');
    title.append(icon(couriers[lead].pattern));
    add(title,'strong','',api.bonus?L('세 집의 등불 축제','Lantern Night'):
      L('오늘 밤은 '+constellations[lead]+'자리',constellations[lead]+' in the stars'));
    wishOnStar();
    postcardControls();
  }
  function archive(){
    pending=printing=false;save=null;
    wish?.remove();wish=null;
    postmarkHeading(api,L);
    panel.replaceChildren();view.dataset.phase='archive';
    const list=add(panel,'div','mailNote');
    addressList(list,api,L);
    const row=add(list,'div','mailFoot');
    button(row,'return',L('하늘로','Back to sky'),null,draw,'mailGold');
    if(!api.bonus)button(row,'repeat',L('다시 띄우기','Play again'),'repeat',()=>{
      if(game.replay()){draft='';chosen=-1;stage.choose(null);draw();}
    },'mailGold');
    focus(list.querySelector('button:enabled'));
  }
  function draw(){
    stars=[];trail=[];drag=null;save=null;pending=false;
    content.replaceChildren();panel=add(content,'div','mailDeck');
    panel.setAttribute('aria-live','polite');
    const phase=drawn=game.phase;
    view.dataset.phase=phase;
    view.querySelector('#mailTitle').textContent=L('별빛 우편선','Starlight Post');
    count.textContent=[1,2,4].filter(bit=>game.mask&bit).length+' / 3';
    if(phase==='choose')choose();
    else if(phase==='letter'){read();api.effect('harbor');}
    else if(phase==='sail')sail();
    else if(phase==='done')done();
    if(phase!=='sail')focus(save&&!save.disabled?save:panel.querySelector('button:enabled'));
  }
  function place(){
    const p=stars.map((el,i)=>{
      const a=stage.marker(i);
      el.style.left=a.x+'px';el.style.top=a.y+'px';return a;
    });
    trail.forEach((line,i)=>{
      const dx=p[i+1].x-p[i].x,dy=p[i+1].y-p[i].y;
      line.style.cssText='left:'+p[i].x+'px;top:'+p[i].y+'px;width:'+Math.hypot(dx,dy)+'px;transform:rotate('+Math.atan2(dy,dx)+'rad)';
    });
    return p;
  }
  let markers=null;
  function reach(e){
    if(!active()||!markers)return;
    const i=game.taps,a=markers[i];
    if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<34)collect(i);
  }
  listen(content,'pointerdown',e=>{
    if(!active()||e.button!==0||!e.isPrimary)return;
    e.preventDefault();drag=e.pointerId;content.setPointerCapture(drag);reach(e);
  });
  listen(content,'pointermove',e=>{if(e.pointerId===drag)reach(e);});
  listen(content,'lostpointercapture',()=>{drag=null;});
  listen(view,'click',e=>{if(quiet&&!e.target.closest('button'))setQuiet(false);});
  listen(view,'keydown',e=>{
    if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
    if(quiet){setQuiet(false);e.preventDefault();return;}
    if(e.repeat||e.target===view.querySelector('#mailExit'))return;
    const key=e.key;
    if(game.phase==='choose'&&/^[123]$/.test(key)){
      e.preventDefault();begin(Number(key)-1);
    }else if(active()&&(key==='Enter'||key===' ')){
      e.preventDefault();collect(game.taps);
    }
  });
  draw();
  // The compositor keeps a still frame. On reduced motion, redraw it only
  // for a new move, viewport change or an explicit PNG readback.
  let lastPhase='',lastTap=-1,lastW=0,lastH=0;
  function frame(dt,redraw=false){
    if(!redraw&&!dirty&&api.reduced&&lastPhase===game.phase&&lastTap===game.taps&&
       lastW===innerWidth&&lastH===innerHeight&&!pending)return;
    dirty=false;
    game.tick(dt,api.reduced);
    stage.frame(dt);
    if(wish&&(lastW!==innerWidth||lastH!==innerHeight))placeWish();
    lastPhase=game.phase;lastTap=game.taps;lastW=innerWidth;lastH=innerHeight;
    if(game.phase!==drawn)draw();
    if(stars.length&&stage.ready){
      if(!markers||markers.w!==innerWidth||markers.h!==innerHeight){
        markers=place();markers.w=innerWidth;markers.h=innerHeight;
        stars[0].parentElement.classList.add('ready');
        focus(stars[game.taps]);
      }
    }else markers=null;
    if(pending&&!printing&&save){printing=true;print();}
  }
  function dispose(){
    disposed=true;signal.abort();setQuiet(false);
    delete view.dataset.phase;
    stage.dispose();
  }
  return {frame,dispose,status:()=>({phase:game.phase,mask:game.mask,index:game.index,taps:game.taps,
    route:letters,lead:game.lead,sky:game.sky,ready:stage.ready,quiet,chosen})};
}
