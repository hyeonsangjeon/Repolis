import {flockFlight} from './lagoon-bird-flight.js?v=4';
import {floatingGardens} from './lagoon-garden.js?v=4';

export function createGame(api){
  const {root,lang,signal,reduced}=api;
  const L=(ko,en)=>lang==='ko'?ko:en;
  const flock=flockFlight(api.seed,reduced,api.challenge,api.level),gardens=floatingGardens(api,flock);
  const names=L(['하트','해님','별님','잎새','달빛','노을','바다'],['Heart','Sun','Star','Leaf','Moon','Dusk','Sea']);
  const birds=L(['파랑새','주황새','민트새','홍관조','카나리아','부엉이','참새'],['Blue','Tangerine','Mint','Cardinal','Canary','Owl','Sparrow']);
  const scarves=L(['빨간','초록','보라','노란','파란','청록','분홍'],['red','green','purple','yellow','blue','teal','pink']);
  const sides=L(['왼쪽','가운데','오른쪽'],['left','middle','right']);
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
  const heading=add(meter,'strong','');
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
  const answers=names.slice(0,flock.capacity).map((label,i)=>{
    const b=button(hud,String(i+1),'birdChoice');
    b.setAttribute('aria-keyshortcuts',String(i+1));
    b.setAttribute('aria-label',(i+1)+' · '+label);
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
    const {phase,round,marks:earned,step,stops,answer,choice,target}=flock.status();
    const bird=birds[target],scarf=scarves[target];
    const fly=phase==='fly',ask=phase==='choose',show=phase==='reveal',right=earned.at(-1);
    api.refresh();
    const changed=hud.dataset.flight!==phase;
    hud.dataset.flight=phase;
    hud.dataset.target=target;
    hud.dataset.count=flock.count;
    hud.style.setProperty('--birds',flock.count);
    if(changed)place();
    heading.textContent='Lv.'+api.level+' '+L('새 찾기','Birds')+'  '+round+' / 3';
    marks.textContent=Array.from({length:3},(_,i)=>i<earned.length?earned[i]?'✦':'×':'○').join(' ');
    if(phase==='meet'){
      const lane=flock.position(target).x+1;
      const side=flock.count===3?sides[lane]:L((lane+1)+'번','#'+(lane+1));
      question.textContent=L(side+' '+bird+'를 따라가요','Follow '+bird+' · '+side);
      hint.textContent=L(scarf+' 목도리를 눈여겨보세요.','Watch the little '+scarf+' scarf.');
    }else if(fly){
      question.textContent=L(bird+'는 어디로 갈까요?','Where will '+bird+' land?');
      hint.textContent=reduced?L('한 장면씩 따라가 보세요.','Follow one step at a time.'):L(scarf+' 목도리를 놓치지 마세요!','Keep an eye on the '+scarf+' scarf!');
    }else if(ask){
      question.textContent=L(bird+'는 어디에 숨었을까요?','Where is '+bird+' hiding?');
      hint.textContent=L('새집을 누르거나 1~'+flock.count+'로 골라요.','Tap a birdhouse or press 1–'+flock.count+'.');
    }else if(show){
      question.textContent=right?L('찾았다!','Found you!'):L('여기 있었네요!','There you are!');
      hint.textContent=L(bird+'가 '+names[answer-1]+'섬에 내려앉았어요.',bird+' landed on '+names[answer-1]+' Island.');
    }
    path.hidden=!fly||!reduced;
    if(!path.hidden)path.textContent=bird+' · '+names[flock.position(target).x+1]+' · '+(step+1)+' / '+(stops+1);
    main.hidden=ask||fly&&!reduced;
    main.textContent=phase==='meet'?L('날아올라요','Take flight'):fly?step<stops?L('다음 장면','Next step'):L('착륙하기','Land'):
      round===3?L('결과 보기','Results'):L('다음 비행','Next flight');
    replay.hidden=!ask;
    answers.forEach((b,i)=>{
      b.hidden=i>=flock.count||!ask&&!show&&!(phase==='meet'&&flock.count>3);b.disabled=!ask||i>=flock.count;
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
      const {score,replays}=flock.status();
      api.finish({won:score>=2,score,replays,summary:L('새를 세 번 중 '+score+'번 찾았어요.','You found '+score+' of the 3 birds.')});
      return;
    }
    api.effect(flock.phase==='reveal'?flock.status().marks.at(-1)?'good':'miss':'tap');
    display();
  }
  window.addEventListener('keydown',e=>{
    if(api.blocked()||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.repeat)return;
    if(/^[1-7]$/.test(e.key)&&Number(e.key)<=flock.count&&flock.phase==='choose'){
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
