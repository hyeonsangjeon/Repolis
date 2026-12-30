import {fishBook,fishingSpots,moonFishing,fishWeight} from './lagoon-fish-rules.js?v=3';
import {fishingPier} from './lagoon-fish-view.js?v=4';

function add(parent,tag,name,text){
  const el=document.createElement(tag);
  if(name)el.className=name;
  if(text)el.textContent=text;
  parent.append(el);
  return el;
}

export function createGame(api){
  const {signal,lang,seed,collected=[],reduced,camera}=api;
  const L=(ko,en)=>lang==='en'?en:ko;
  const game=moonFishing(seed,collected,reduced,api.challenge,api.level);
  if(api.spot!==undefined)game.select(api.spot);
  const pier=fishingPier(api,game);
  const hud=add(api.root,'section','lagoonFish');
  const title=L('달빛 낚시','Moonfloat Fishing');
  hud.setAttribute('aria-label',title);
  const heading=add(hud,'strong','fishTitle',title+' · Lv.'+game.level);
  const blocked=()=>api.blocked()||signal.aborted;
  const spots=add(hud,'div','fishSpots');
  const labels=fishingSpots[lang];
  const found=labels.map((_,i)=>fishBook.slice(i*2,i*2+2).filter(f=>collected.includes(f.id)).length);
  const buttons=labels.map((name,i)=>{
    const b=add(spots,'button','fishSpot');
    b.type='button';b.dataset.spot=i;b.setAttribute('aria-keyshortcuts',String(i+1));
    add(b,'b','',String(i+1));add(b,'span','',name);
    b.setAttribute('aria-label',name+' · '+L('도감 ','Album ')+found[i]+'/2');
    b.addEventListener('click',()=>choose(i),{signal});
    return b;
  });
  const cue=add(hud,'button','fishCue','!');
  cue.type='button';cue.setAttribute('aria-label',L('지금 낚아채기','Hook now'));
  cue.tabIndex=-1;
  const tray=add(hud,'div','fishTray');
  const hint=add(tray,'div','fishHint');
  hint.setAttribute('role','status');hint.setAttribute('aria-atomic','true');
  const bar=add(tray,'div','fishTension');
  bar.setAttribute('role','meter');
  bar.setAttribute('aria-label',L('줄의 팽팽함','Line tension'));
  bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');
  const needle=add(bar,'i');
  const main=add(tray,'button','lagoonBtn gold fishAct');
  main.type='button';main.setAttribute('aria-keyshortcuts','Space Enter');
  const label=add(main,'span'),distance=add(main,'span');
  add(main,'kbd','',L('스페이스','Space')).setAttribute('aria-hidden','true');
  let previous='',aspect=0,lastSpot=-1,held=null,mode='',force=-1,wound=-1;
  const phaseSound={cast:'cast',wait:'splash',bite:'tick',reel:'good',caught:'catch',lost:'miss',release:'splash'};
  function choose(i){
    if(blocked()||!game.select(i))return;
    api.refresh();
    api.effect('tap');
    updateSpots();
    main.focus({preventScroll:true});
  }
  function updateSpots(){
    if(camera.aspect!==aspect){
      aspect=camera.aspect;
      buttons.forEach((b,i)=>{
        const {x,y}=pier.aimMarker(i);
        b.style.left=x+'%';b.style.top=y+'%';
      });
      lastSpot=-1;
    }
    if(game.spot===lastSpot)return;
    lastSpot=game.spot;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===lastSpot)));
    if(game.phase==='aim'&&collected.length){
      hint.textContent=labels[lastSpot]+' · '+L('도감 ','Album ')+found[lastSpot]+'/2';
    }
    cue.style.left=buttons[lastSpot].style.left;
    cue.style.top=buttons[lastSpot].style.top;
  }
  function present(action,text,prompt){
    main.dataset.fish=action;
    label.textContent=text;hint.textContent=prompt;
    main.setAttribute('aria-disabled',String(action==='wait'));
    main.hidden=!action;
  }
  function reel(){
    const value=Math.round(game.tension*100),percent=Math.floor(game.progress*100);
    const status=game.surge?'dive':game.warning?'warn':game.slack>.42?'slack':
      value>=64||(mode==='hot'&&!game.winding&&value>23)?'hot':'wind';
    if(status!==mode){
      mode=hud.dataset.line=status;
      if(mode==='warn'||mode==='dive'){
        if(mode==='warn')api.effect('tick');
        present('reel',L('손 떼기','Let go'),mode==='warn'?L('곧 힘을 써요!','A pull is coming!'):L('물고기가 힘을 써요!','It’s pulling hard!'));
      }else if(mode==='slack'){
        api.effect('tick');
        present('reel',L('지금 감기','Reel now'),L('줄이 느슨해요!','Too much slack!'));
      }else if(mode==='hot'){
        api.effect('tick');
        present('reel',L('손 떼기','Let go'),L('줄이 팽팽해요!','The line is tight!'));
      }else{
        present('reel',L('꾹 눌러 감기','Hold to reel'),L('빨간 칸에 닿으면 손을 떼요.','Let go when you reach red.'));
      }
    }
    if(mode==='slack')bar.style.setProperty('--loose',(game.slack*100).toFixed(1)+'%');
    if(force!==value){
      needle.style.left=value+'%';bar.setAttribute('aria-valuenow',String(value));
      force=value;
    }
    if(wound!==percent){distance.textContent=percent+'%';wound=percent;}
  }
  function update(){
    const {phase,fish}=game;
    if(previous!==phase){
      previous=hud.dataset.phase=phase;
      if(phaseSound[phase])api.effect(phaseSound[phase]);
      spots.hidden=phase!=='aim';cue.hidden=phase!=='bite';
      distance.hidden=bar.hidden=phase!=='reel';
      if(phase==='aim')present('cast',L('던지기','Cast'),L('낚시할 자리를 골라요.','Choose a fishing spot.'));
      if(phase==='cast')present('wait',L('기다려요','Wait'),L('찌가 쏙 잠기면 낚아채요.','Hook when the float dips.'));
      if(phase==='bite')present('hook',L('낚아채기','Hook now'),L('입질이 왔어요!','You have a bite!'));
      if(phase==='caught'){
        held=null;delete hud.dataset.line;
        if(api.collect(fish.id)){
          heading.textContent=L('물빛 도감','Lagoon album')+' · '+(collected.length+1)+'/6';
        }
        present('release',L('놓아주기','Release'),fish[lang]+' · '+game.cm+' cm · '+fishWeight(game.cm));
      }
      if(phase==='lost'){
        held=null;
        present('','',game.lost==='slack'?L('줄이 풀려 놓쳤어요.','The hook slipped loose.'):game.lost==='line'?L('앗, 줄이 끊겼어요!','Oh! The line snapped.'):L('아쉽게 놓쳤어요.','It swam away.'));
      }
      if(phase==='release')present('','',L('또 만나, '+fish.ko+'!','See you, '+fish.en+'!'));
      if(phase==='done'){
        hud.hidden=true;
        const summary=game.won?fish[lang]+' · '+game.cm+' cm · '+fishWeight(game.cm):
          game.lost==='slack'?L('줄이 느슨해지면 바로 감아요.','Reel in as soon as the line goes slack.'):
          game.lost==='line'?L('빨간 칸에 닿을 때 잠깐 쉬어 봐요.','Let go at red and give the line a rest.'):
            L('찌가 잠기면 바로 낚아채요.','Hook as soon as the float dips.');
        api.finish({won:game.won,score:game.score,cm:game.cm,species:fishBook.indexOf(fish),summary,collect:game.won?[fish.id]:[]});
        return;
      }
    }
    updateSpots();
    if(phase==='bite')cue.style.setProperty('--left',(game.biteLeft*360).toFixed(1)+'deg');
    if(phase==='reel')reel();
  }

  function down(input){
    if(held!==null||blocked())return false;
    const reeling=game.phase==='reel';
    if(!game.press())return false;
    if(game.phase==='reel')held=input;
    if(reeling)api.effect('reel');
    update();
    return true;
  }
  function up(input){
    if(held!==input)return;
    game.lift();held=null;
  }
  function reset(){
    held=null;game.stop();
  }
  // Keep the same primary hit box across hook, wind and rest. Pointer
  // capture lets a finger drift over the water without losing its release.
  hud.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.isPrimary||!main.contains(event.target)&&event.target!==cue)return;
    if(down(event.pointerId)){
      event.preventDefault();
      if(held!==null)main.setPointerCapture(event.pointerId);
    }
  },{signal});
  window.addEventListener('pointerup',event=>up(event.pointerId),{signal});
  for(const type of ['pointercancel','lostpointercapture']){
    main.addEventListener(type,event=>{if(held===event.pointerId)reset();},{signal});
  }
  // Native button activation by a screen reader is a single short wind.
  for(const button of [cue,main])button.addEventListener('click',event=>{
    if(event.detail===0&&down('click'))up('click');
  },{signal});
  window.addEventListener('keydown',event=>{
    if(blocked()||event.defaultPrevented||event.isComposing||event.ctrlKey||event.metaKey||event.altKey)return;
    const {key}=event;
    if(game.phase==='aim'&&(/^[123]$/.test(key)||key==='ArrowRight'||key==='ArrowLeft')){
      event.preventDefault();
      if(!event.repeat)choose(key==='ArrowRight'?(game.spot+1)%3:key==='ArrowLeft'?(game.spot+2)%3:Number(key)-1);
    }else if(key===' '||key==='Enter'){
      const button=event.target.closest?.('button');
      if(button&&button!==main&&button!==cue)return;
      event.preventDefault();
      if(!event.repeat)down(key);
    }
  },{signal});
  window.addEventListener('keyup',event=>up(event.key),{signal});
  window.addEventListener('blur',reset,{signal});
  update();
  return {
    get ticking(){return game.phase!=='aim'&&game.phase!=='caught';},
    frame(dt){
      if(blocked())return;
      const before=game.phase;
      game.tick(dt);pier.update(dt);update();
      if(before!==game.phase)api.refresh();
    },
    pause(paused){if(paused)reset();},
    status(){
      const {phase,spot,progress,tension,holding}=game;
      return {phase,spot,progress,tension,holding,level:game.level,surge:game.surge,warning:game.warning,slack:game.slack,caught:game.won?game.fish.id:null};
    },
    dispose(){reset();hud.remove();}
  };
}
