import {LOCK_COUNT,code} from './lantern-protocol.js?v=1';

function el(tag,cls,text){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(text)e.textContent=text;
  return e;
}
const drawings={
  0:'M21 3A15 15 0 1 0 35 24A13 13 0 0 1 21 3ZM28 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z',
  1:'M20 1l5 12 13 1-10 9 3 13-11-7-11 7 3-13L2 14l13-1Z',
  2:'M20 10a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM20 1v6m0 26v6M1 20h6m26 0h6M6 6l5 5m18 18 5 5M6 34l5-5m18-18 5-5',
  boat:'M5 24h31l-7 8H13Zm13-3V4L7 21Zm4-14v14h12ZM9 37q3-2 6 0t6 0 6 0 6 0',
  open:'M6 21l9 10L34 8'
};
function emblem(key){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',drawings[key]);path.setAttribute('fill',key==='open'?'none':'currentColor');
  path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width',key==='open'?'5':'2');
  path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
  svg.append(path);return svg;
}
function button(action,text,click,cls=''){
  const b=el('button',cls,text);
  b.type='button';b.dataset.lock=action;b.onclick=click;
  return b;
}
const focus=e=>e.focus({preventScroll:true});

export function mountLocks({root,wire,ko,signal,back,win,effect=()=>{}}){
  const L=(k,e)=>ko?k:e;
  const symbols=L(['달','별','해'],['Moon','Star','Sun']);
  const layer=el('div','lanternLocks'),panel=el('section','locksPanel');
  const header=el('div','locksHeader'),body=el('div','locksBody');
  const title=el('h2','',L('두 사람의 수문','The twin locks'));
  const exit=button('back','×',()=>{unmount();back();},'locksExit');
  const timer=el('span','locksTimer'),badge=el('span','locksBadge');
  badge.append(emblem('boat'));
  exit.setAttribute('aria-label',L('수문에서 나가기','Leave the locks'));
  title.tabIndex=-1;
  header.append(badge,title,timer,exit);panel.append(header,body);
  panel.setAttribute('aria-label',title.textContent);
  layer.append(panel);root.append(layer);
  const announce=el('div','locksReader');announce.setAttribute('role','status');layer.append(announce);
  let pair,deadline,clock,disposed=false,waiting=false,game;
  function reset(){
    clearInterval(clock);deadline=0;timer.textContent='';
    pair?.close();pair=null;waiting=false;game=null;
  }
  function unmount(){
    if(disposed)return;
    disposed=true;reset();layer.remove();
    window.removeEventListener('keydown',keyDown,true);
    document.removeEventListener('visibilitychange',resume);
    signal?.removeEventListener('abort',unmount);
  }
  function step(content,spoken=''){
    body.replaceChildren(...content);
    announce.textContent=spoken;
    panel.scrollTop=0;
    focus(title);
  }
  function lobby(){
    reset();
    if(!wire?.online())return fail('offline');
    const host=button('host',L('별지도를 읽을게요','Read the stars'),()=>connect('host'),'locksHost');
    host.prepend(emblem(1));
    const about=el('p','',L('길잡이는 별을 보고 신호를 보내고 뱃사공은 노를 저어요. 수문 다섯 개를 열면 마을에 함께 등불을 밝혀요.',
      'One reads the stars, the other steers. Open five gates together to light a house for the whole town.'));
    const form=el('form','locksJoin'),label=el('label','',L('배를 몰려면 친구의 초대 번호를 입력해요.','To steer, enter your friend’s code.'));
    const input=el('input');input.type='text';input.inputMode='numeric';
    input.placeholder=L('6자리 번호','6-digit code');input.maxLength=6;input.autocomplete='off';
    input.dataset.lock='code';input.spellcheck=false;
    label.htmlFor=input.id='lantern-locks-code';
    const join=button('join',L('배 타기','Board'),null);join.type='submit';join.disabled=true;
    input.oninput=()=>{input.value=input.value.replace(/\D/g,'').slice(0,6);join.disabled=!code(input.value);};
    form.onsubmit=e=>{e.preventDefault();if(code(input.value))connect('join',input.value);};
    form.append(label,input,join);
    step([about,host,form]);
  }
  function connect(op,number){
    reset();effect('tap');
    pair=wire.pair(receive);
    if(!pair)return fail('offline');
    const text=L('두 물길을 잇고 있어요…','Joining the waterways…');
    step([el('p','',text)],text);
    pair.act(op,number?{code:number}:{});
  }
  function fail(error){
    reset();
    const reason={
      busy:L('잠시 붐비고 있어요. 조금 뒤에 다시 만나요.','The pier is busy. Try again in a moment.'),
      left:L('친구가 배에서 내렸어요. 새 번호로 다시 만나요.','Your partner left. Start again with a new code.'),
      timeout:L('시간이 다 됐어요. 새 번호로 다시 만나요.','Time’s up. Start again with a new code.'),
      gone:L('번호가 끝났거나 두 자리가 모두 찼어요.','That code is invalid, expired or already in use.'),
      offline:L('연결이 끊겼어요. 두 기기 모두 같은 마을에 접속해 주세요.','Reconnect both devices to the same town.')
    };
    const text=reason[error]||L('신호를 놓쳤어요. 다시 해 볼까요?','We lost the signal. Try again?');
    step([el('p','',text),button('retry',L('다시 만나기','Try again'),lobby,'locksHost')],text);
  }
  function tick(){
    const remaining=Math.ceil((deadline-Date.now())/1000);
    if(remaining<=0){fail('timeout');return false;}
    timer.textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
    return true;
  }
  function resume(){
    if(!document.hidden&&pair&&deadline)tick();
  }
  function receive(r){
    if(disposed)return;
    if(r.error)return fail(r.error);
    waiting=false;
    if(r.phase==='won'){unmount();win(r.sequence,r.house,r.shared);return;}
    // Joining starts the four-minute match clock. Delayed messages in a
    // background tab cannot extend an already-running match.
    deadline=game?Math.min(deadline,Date.now()+r.ms):Date.now()+r.ms;
    clearInterval(clock);
    if(!tick())return;
    clock=setInterval(tick,1000);
    if(r.phase==='waiting'){
      const room=el('strong','locksCode',r.code);room.dataset.lock='room';
      const text=L('다른 기기에서 두 사람의 수문을 열고 이 번호를 입력해 주세요.',
        'Open The twin locks on the other device and enter this code.');
      step([el('p','',text),room,el('p','locksSmall',L('뱃사공을 기다리고 있어요…','Waiting for the pilot…'))],text+' '+r.code);
      return;
    }
    if(r.fault)effect('miss');
    else if(!game||game.step!==r.step)effect('good');
    else effect('tap');
    game=r;
    showGate();
  }
  function chart(){
    const line=el('ol','locksChart');line.dataset.lock='chart';
    for(let i=0;i<LOCK_COUNT;i++){
      const post=el('li'),lit=i<game.step,n=game.route?.[i];
      if(lit)post.className='locksLit';
      if(i===game.step)post.setAttribute('aria-current','step');
      if(n!==undefined){
        post.dataset.symbol=n;
        post.setAttribute('aria-label',symbols[n]);
      }
      if(lit||n!==undefined)post.append(emblem(lit?'open':n));
      else if(i===game.step)post.append(emblem('boat'));
      else post.textContent=i+1;
      line.append(post);
    }
    return line;
  }
  function showGate(){
    const {role,phase,step:index,route,gates,symbol,fault}=game;
    const nav=role==='nav',hint=phase==='hint',turn=nav===hint;
    const rank=L(nav?'길잡이':'뱃사공',nav?'Navigator':'Pilot')+'　·　'+L('수문 ','Gate ')+(index+1)+' / '+LOCK_COUNT;
    const text=nav?
      (hint?L('빛나는 문양을 골라 보내세요.','Send the glowing symbol.'):L('신호 도착! 친구가 물길을 골라요.','Signal sent! Your partner is steering.')):
      (hint?L('길잡이의 신호를 기다려요.','Waiting for a signal…'):L('신호와 같은 문양 쪽으로 노를 저어요.','Row toward the matching symbol.'));
    const choice=el('div','locksChoices');
    const prompt=el('p','locksPrompt',text),lights=chart();
    const guide=el('strong','locksRole',rank);
    const detail=[guide,lights,prompt];
    if(!nav&&!hint){
      const sign=el('span','locksSignal',symbols[symbol]);
      sign.dataset.lock='signal';sign.dataset.symbol=symbol;sign.prepend(emblem(symbol));guide.append(sign);
    }
    const error=L('앗, 신호가 엇갈렸어요. ','Signals crossed. ');
    if(fault)prompt.prepend(el('strong','locksFault',error));
    (nav?[0,1,2]:gates).forEach((n,i)=>{
      const label=nav?symbols[n]:(i===0?'← ':'')+symbols[n]+(i===1?' →':'');
      const b=button((nav?'hint-':'steer-')+i,label,()=>move(i));
      b.dataset.symbol=n;b.prepend(emblem(n));b.disabled=!turn;
      choice.append(b);
    });
    detail.push(choice);
    const target=nav?symbols[route[index]]:symbols[symbol]||'';
    step(detail,[rank,fault?error:'',text,target].join(' '));
  }
  function move(i){
    if(waiting||!game)return;
    const {code,turn,phase,role}=game;
    if((role==='nav')!==(phase==='hint'))return;
    waiting=true;
    for(const b of body.querySelectorAll('button'))b.disabled=true;
    pair.act(phase,role==='nav'?{code,turn,symbol:i}:{code,turn,side:i});
  }
  function keyDown(e){
    if(!game||e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return;
    const i=game.role==='nav'?['1','2','3'].indexOf(e.key):['ArrowLeft','ArrowRight'].indexOf(e.key);
    if(i<0)return;
    e.preventDefault();e.stopPropagation();
    if(!e.repeat)move(i);
  }
  window.addEventListener('keydown',keyDown,true);
  document.addEventListener('visibilitychange',resume);
  signal?.addEventListener('abort',unmount,{once:true});
  if(signal?.aborted)unmount();else lobby();
  return unmount;
}
