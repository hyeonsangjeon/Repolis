import {flockFlight} from './lagoon-bird-flight.js?v=1';
import {floatingGardens} from './lagoon-garden.js?v=1';

export function createGame(api){
  const {root,lang,signal,reduced}=api;
  const L=(ko,en)=>lang==='ko'?ko:en;
  const flock=flockFlight(api.seed,reduced),gardens=floatingGardens(api,flock);
  const names=L(['하트','해님','별님'],['Heart','Sun','Star']);
  function add(parent,tag,cls,text){
    const el=document.createElement(tag);el.className=cls;
    if(text)el.textContent=text;parent.append(el);return el;
  }
  function button(parent,key,cls){
    const b=add(parent,'button',cls);
    b.type='button';b.dataset.bird=key;
    b.addEventListener('click',()=>act(key),{signal});return b;
  }
  const hud=add(root,'section','lagoonBird');
  const meter=add(hud,'div','birdMeter');
  const heading=add(meter,'strong','',L('파랑새 찾기','Find Blue'));
  const marks=add(meter,'span','');
  const prompt=add(hud,'div','birdPrompt');
  prompt.setAttribute('role','status');prompt.setAttribute('aria-atomic','true');
  const question=add(prompt,'strong',''),hint=add(prompt,'span','');
  const path=add(hud,'div','birdPath');
  path.setAttribute('aria-live','polite');
  const deck=add(hud,'div','birdDeck');
  const main=button(deck,'next','lagoonBtn gold');
  const replay=button(deck,'again','lagoonBtn');
  replay.textContent=L('다시 보기','Watch again');
  const answers=names.map((label,i)=>{
    const b=button(hud,String(i+1),'birdChoice');
    b.setAttribute('aria-keyshortcuts',String(i+1));
    const tab=add(b,'span','');
    add(tab,'b','',String(i+1));add(tab,'span','',label);
    return b;
  });
  let time=0,ratio=0;
  function place(){
    ratio=api.camera.aspect;
    answers.forEach((b,i)=>{
      const {x,y}=gardens.pin(i);b.style.left=x+'%';b.style.top=y+'%';
    });
  }
  function display(){
    const {phase,round,marks:earned,step,stops,answer,choice}=flock.status();
    const fly=phase==='fly',ask=phase==='choose',show=phase==='reveal',right=earned.at(-1);
    api.refresh();
    const changed=hud.dataset.flight!==phase;
    hud.dataset.flight=phase;
    heading.textContent=L('파랑새 찾기','Find Blue')+'  '+round+' / 3';
    marks.textContent=Array.from({length:3},(_,i)=>i<earned.length?earned[i]?'✦':'×':'○').join(' ');
    if(phase==='meet'){
      question.textContent=L('가운데 파랑새를 따라가요','Follow Blue in the middle');
      hint.textContent=L('빨간 목도리를 눈여겨보세요.','Watch the little red scarf.');
    }else if(fly){
      question.textContent=L('어느 꽃섬으로 날아갈까요?','Where will Blue land?');
      hint.textContent=reduced?L('한 장면씩 따라가 보세요.','Follow one step at a time.'):L('목도리를 놓치지 마세요!','Keep an eye on the scarf!');
    }else if(ask){
      question.textContent=L('파랑새는 어디에 숨었을까요?','Where is Blue hiding?');
      hint.textContent=L('새집을 누르거나 1, 2, 3으로 골라요.','Tap a birdhouse or press 1, 2 or 3.');
    }else if(show){
      question.textContent=right?L('찾았다!','Found you!'):L('여기 있었네요!','There you are!');
      hint.textContent=L(names[answer-1]+'섬에 사뿐히 내려앉았어요.','Blue landed on '+names[answer-1]+' Island.');
    }
    path.hidden=!fly||!reduced;
    if(!path.hidden)path.textContent=L('파랑새가 있는 섬','Blue is above')+' · '+names[flock.position(0).x+1]+' · '+(step+1)+' / '+(stops+1);
    main.hidden=ask||fly&&!reduced;
    main.textContent=phase==='meet'?L('날아올라요','Take flight'):fly?step<stops?L('다음 장면','Next step'):L('착륙하기','Land'):
      round===3?L('결과 보기','Results'):L('다음 비행','Next flight');
    replay.hidden=!ask;
    answers.forEach((b,i)=>{
      b.hidden=!ask&&!show;b.disabled=!ask;
      b.dataset.mark=!show?'':answer===i+1?'yes':choice===i+1?'no':'';
    });
    if(changed&&(ask||show||fly)){
      (main.hidden?root.closest('dialog'):main)?.focus({preventScroll:true});
    }
  }
  function act(key){
    if(api.blocked())return;
    const before=flock.phase;
    if(key==='next'){
      if(before==='meet')flock.watch();
      else if(before==='fly')flock.advance();
      else if(before==='reveal')flock.next();
    }else if(key==='again'&&before==='choose')flock.watch();
    else if(!flock.choose(Number(key)-2))return;
    if(flock.phase==='done'){
      const {score}=flock.status();
      api.finish({won:score>=2,score,summary:L('파랑새를 세 번 중 '+score+'번 찾았어요.','You found Blue '+score+' out of 3 times.')});
      return;
    }
    api.effect(flock.phase==='reveal'?flock.status().marks.at(-1)?'good':'miss':'tap');
    display();
  }
  window.addEventListener('keydown',e=>{
    if(api.blocked()||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.repeat)return;
    if(['1','2','3'].includes(e.key)&&flock.phase==='choose'){
      e.preventDefault();act(e.key);
    }else if((e.key==='Enter'||e.code==='Space')&&!main.hidden&&!e.target.closest?.('button')){
      e.preventDefault();act('next');
    }
  },{signal});
  function frame(dt){
    const phase=flock.phase;
    if(!reduced)time+=dt;
    flock.tick(dt);
    if(phase!==flock.phase){api.effect('splash');display();}
    gardens.frame(time);
    if(ratio!==api.camera.aspect)place();
  }
  display();frame(0);
  return {frame,get ticking(){return flock.phase==='fly'&&!reduced;},status:flock.status,dispose(){hud.remove();}};
}
