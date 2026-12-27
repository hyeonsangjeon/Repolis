import {skyQuiz} from './lagoon-sky-quiz.js?v=3';
import {skyPlate,phaseAt} from './lagoon-sky-atlas.js?v=2';

function add(parent,tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  parent.append(el);
  return el;
}

export function createGame(api){
  const {root,signal,id,lang,seed,camera}=api;
  const L=(ko,en)=>lang==='en'?en:ko,moon=id==='moon';
  const quiz=skyQuiz(id,lang,seed,api.challenge);
  camera.position.set(0,2.8,12);camera.rotation.set(.244,0,0);
  const game=add(root,'section','lagoonSky');
  game.dataset.sky=id;
  const title=moon?L('달의 여행','Moon voyage'):L('별자리 찾기','Star hunt');
  game.setAttribute('aria-label',title);
  const meter=add(game,'div','skyMeter');
  meter.setAttribute('role','group');
  add(meter,'strong','',title);
  const count=add(meter,'span','skyCount');
  const marks=add(meter,'div','skyMarks');
  marks.setAttribute('aria-hidden','true');
  const art=add(game,'div','skyArt');
  const canvas=add(art,'canvas');
  canvas.setAttribute('role','img');
  const plate=skyPlate(canvas,api);
  const tray=add(game,'div','skyTray');
  const report=add(tray,'div','skyReport');
  report.setAttribute('role','status');report.setAttribute('aria-atomic','true');
  const description=add(report,'span','lagoonReader');
  const heading=add(report,'div','skyPrompt');
  const message=add(report,'div','skyNote');
  const choices=add(tray,'div','skyChoices');
  const reveal=add(tray,'div','skyReveal');

  function button(parent,key,label,cls=''){
    const b=add(parent,'button','lagoonBtn '+cls,label);
    b.type='button';b.dataset.sky=key;return b;
  }
  const options=[1,2,3,4].map(n=>{
    const b=button(choices,String(n),'','skyOption');
    b.setAttribute('aria-keyshortcuts',String(n));
    add(b,'b','',String(n));add(b,'span');return b;
  });
  if(moon){
    for(const d of [-1,1]){
      const b=button(reveal,d===-1?'prev':'next','', 'skyTurn');
      b.setAttribute('aria-label',d===-1?L('이전 달 모양','Previous phase'):L('다음 달 모양','Next phase'));
      b.setAttribute('aria-keyshortcuts',d===-1?'ArrowLeft':'ArrowRight');
      add(b,'b','',d===-1?'‹':'›').setAttribute('aria-hidden','true');
      add(b,'span','',d===-1?L('이전 모습','Earlier'):L('다음 모습','Later'));
    }
  }
  const forward=button(reveal,'continue','','gold skyContinue');
  let current;
  function update(action,delta){
    const s=current=quiz.status(),solved=s.phase==='reveal';
    game.dataset.phase=s.phase;
    count.textContent=s.round+' / '+s.total;
    marks.replaceChildren();
    for(let i=0;i<s.total;i++){
      const tag=s.marks[i]===true?'earned':s.marks[i]===false?'missed':i===s.round-1?'here':'';
      add(marks,'span',tag,tag==='earned'?'✦':'');
    }
    meter.setAttribute('aria-label',title+' · '+count.textContent+' · '+s.score+L('개 정답',' correct'));
    canvas.setAttribute('aria-label',s.description);
    description.textContent=solved?'':count.textContent+' · '+s.description;
    canvas.style.cursor='';
    const motion=action==='browse'?'turn':s.prediction&&solved?'predict':action==='good'?'burst':'';
    if(action!=='hint')plate.paint(s,motion,delta);
    choices.hidden=solved;reveal.hidden=!solved;
    if(!solved){
      heading.textContent=s.misses.length&&!s.prediction?L('한 번 더 골라 볼까요?','One more try?'):s.prompt;
      message.textContent=s.misses.length?s.hint:s.prediction?L('지금 모습 · ','Current phase · ')+s.name:
        moon?L('북반구에서 북쪽을 위로 둔 모습이에요.','Northern Hemisphere · north up'):
        L('점선을 따라 별들이 그린 모양을 살펴봐요.','Follow the lines between the bright stars.');
      options.forEach((b,i)=>{
        b.disabled=s.misses.includes(i+1);
        b.lastElementChild.textContent=s.choices[i];
        b.setAttribute('aria-label',(i+1)+' · '+s.choices[i]);
        b.firstElementChild.textContent=b.disabled?'×':String(i+1);
      });
      if(action==='next'||action==='hint'){
        options.find(b=>!b.disabled).focus({preventScroll:true});
      }
      return;
    }
    const answer=s.marks.at(-1)?'✦ ':L('정답은 ','Answer · ');
    heading.textContent=(s.view===s.subject?answer:'')+s.name;
    message.textContent=s.note;
    forward.textContent=s.round===s.total?L('결과 보기','See results'):L('다음 문제','Next question');
    if(action!=='browse')forward.focus({preventScroll:true});
  }
  function turn(delta){
    if(quiz.browse(delta)){api.effect('tick');update('browse',delta);}
  }
  function act(key){
    if(api.blocked()||signal.aborted)return;
    if(key==='continue'){
      const result=quiz.advance();
      if(result==='next'){api.effect('tap');update('next');}
      else if(result)api.finish(result);
    }else if(key==='prev'||key==='next'){
      turn(key==='prev'?-1:1);
    }else{
      const outcome=quiz.pick(Number(key));
      if(!outcome)return;
      api.effect(outcome==='good'?(current.round===current.total?'shine':'good'):'miss');
      update(outcome);
    }
  }
  if(moon){
    const stop=e=>phaseAt(canvas.getBoundingClientRect(),e.clientX,e.clientY);
    canvas.addEventListener('pointermove',e=>{
      if(e.pointerType==='mouse'&&!api.blocked())canvas.style.cursor=stop(e)<0?'':'pointer';
    },{signal});
    canvas.addEventListener('click',e=>{
      if(api.blocked()||current.phase!=='reveal')return;
      const i=stop(e);
      if(i!==-1)turn((i-current.view+12)%8-4);
    },{signal});
  }
  game.addEventListener('click',e=>{
    const b=e.target.closest('button[data-sky]');
    if(b&&!b.disabled)act(b.dataset.sky);
  },{signal});
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||api.blocked())return;
    if(e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target instanceof Element&&game.contains(e.target)){
      e.preventDefault();return;
    }
    let key;
    if(current.phase==='question'&&/^[1-4]$/.test(e.key))key=e.key;
    if(current.phase==='reveal'){
      if(moon&&e.key==='ArrowLeft')key='prev';
      if(moon&&e.key==='ArrowRight')key='next';
      if((e.key==='Enter'||e.key===' ')&&!e.target.closest?.('button'))key='continue';
    }
    if(!key)return;
    e.preventDefault();if(!e.repeat)act(key);
  },{signal});
  update();
  return {frame:plate.frame,status:quiz.status,dispose(){plate.dispose();game.remove();}};
}
