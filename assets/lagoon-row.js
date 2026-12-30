import {ROW_GOAL,ROW_BEATS,rowRace} from './lagoon-row-race.js?v=3';
import {rowStage} from './lagoon-row-stage.js?v=3';

const controls={KeyA:[1,-1],KeyD:[1,1],ArrowLeft:[2,-1],ArrowRight:[2,1]};
function node(tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  return el;
}
function icon(d){
  const ns='http://www.w3.org/2000/svg',el=document.createElementNS(ns,'svg');
  el.setAttribute('viewBox','0 0 24 24');el.setAttribute('aria-hidden','true');
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d',d);el.append(path);
  return el;
}
function arrow(dir){
  return icon(dir<0?'M20 12H4m7-7-7 7 7 7':'M4 12h16m-7-7 7 7-7 7');
}
function label(el,text){
  if(el.textContent!==text)el.textContent=text;
}

export function createGame(api){
  const {seed,reduced,lang,root,signal,blocked,effect}=api;
  const ko=lang==='ko',t=(kr,en)=>ko?kr:en;
  const race=rowRace(seed,reduced,api.challenge,api.level),stage=rowStage(api,race);
  const direction=d=>d<0?t('왼쪽','Left'):t('오른쪽','Right');
  const messages={
    perfect:t('딱 맞았어요!','Perfect!'),good:t('좋아요!','Together!'),
    crossed:t('같은 쪽으로!','Same side!'),wrong:t('화살표 쪽으로!','Match the arrow!'),
    apart:t('동시에 눌러요!','Tap together!'),miss:t('금빛일 때 톡!','Tap on gold!')
  };
  const ui=node('div','lagoonRow');
  const choose=node('div','rowChoose');
  const title=node('h2','',t('리듬 노 젓기','Row to the beat'));
  const tip=node('p','',t('금빛 화살표에 맞춰 7번 저어요.','Follow the gold arrow for seven strokes.'));
  tip.prepend('Lv.'+race.level+' · ');
  tip.append(' ',node('br'),t('둘이 할 땐 같은 쪽을 동시에 눌러요.','Two players tap the same way together.'));
  const pick=node('div','rowPick');
  for(const players of [1,2]){
    const btn=node('button','lagoonBtn'+(players===1?' gold':''));
    btn.type='button';btn.dataset.rowMode=players;
    btn.append(node('b','',players+'P'),players===1?t('나리와 함께','With Nari'):t('한 화면에서','Same screen'));
    btn.addEventListener('click',()=>start(players),{signal});
    pick.append(btn);
  }
  choose.append(title,tip,pick);
  const play=node('div','rowPlay');
  play.hidden=true;
  const stats=node('div','rowStats'),score=node('b'),dots=node('span','rowGates'),clock=node('b');
  dots.setAttribute('aria-hidden','true');
  for(let i=0;i<ROW_GOAL;i++)dots.append(node('i'));
  stats.append(score,dots,icon('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'),clock);
  const deck=node('div','rowDeck');
  const cue=node('div','rowCue'),call=node('span','rowCall'),voice=node('span','lagoonReader');
  voice.setAttribute('role','status');
  const sign=node('strong'),action=node('span'),left=arrow(-1),right=arrow(1);
  sign.append(left,action,right);
  const track=node('div','rowTrack'),tipper=node('i');
  track.setAttribute('aria-hidden','true');
  track.append(node('b'),tipper);
  cue.append(sign,call,track);
  const buttons=[];
  const oar=(player,dir)=>{
    const btn=node('button','rowOar');
    btn.type='button';
    btn.dataset.rowPlayer=player;btn.dataset.rowDir=dir;
    btn.append(arrow(dir));
    const key=player===1?(dir<0?'A':'D'):(dir<0?'←':'→');
    btn.append(node('kbd','',key));
    btn.setAttribute('aria-label',player+'P '+direction(dir));
    const arrowKey=dir<0?'ArrowLeft':'ArrowRight';
    btn.setAttribute('aria-keyshortcuts',race.players===1?key+' '+arrowKey:player===1?key:arrowKey);
    // Listen for each finger independently. Browsers normally only emit
    // click for the primary touch. The click fallback is for keyboard/AT.
    btn.addEventListener('pointerdown',e=>{
      if(e.button!==0||blocked())return;
      e.preventDefault();
      press(player,dir,e.timeStamp/1000);
    },{signal});
    btn.addEventListener('click',e=>{
      if(e.detail===0)press(player,dir,e.timeStamp/1000);
    },{signal});
    buttons.push({btn,player,dir});
    return btn;
  };
  play.append(stats,deck,voice);ui.append(choose,play);root.append(ui);
  let tail=0,done=false,lastCue=-1,lastResult=-10,earlyUntil=0;
  let shownState='',shownPrompt='',shownBeat=-1,shownSeconds=-1,finished=false;
  function start(players){
    if(blocked()||!race.start(players))return;
    choose.hidden=true;play.hidden=false;ui.dataset.players=players;
    if(players===1){
      deck.append(oar(1,-1),cue,oar(1,1));
    }else{
      for(const player of [1,2]){
        const pair=node('div','rowPair');
        pair.append(node('b','',player+'P'),oar(player,-1),oar(player,1));
        deck.append(pair);
        if(player===1)deck.append(cue);
      }
    }
    root.closest('dialog')?.focus({preventScroll:true});
    effect('tap');paint();
  }

  function paint(pressedNow=false){
    const {phase,time,limit,open,presses,last,at,progress}=race;
    const stamp=phase==='finish';
    const pending=open&&presses.some(Boolean);
    const show=stamp||!!race.result||!open&&time-at<.44;
    const dir=race.target;
    if(!reduced&&!show){
      // One pass across the dial per beat. The gold zone spans exactly
      // the simulation's acceptance window, centered on the brightest dot.
      const pass=Math.max(-1,Math.min(1,race.offset/(race.period*.5)));
      tipper.style.transform='translateX('+50*pass+'%)';
    }
    const seconds=Math.max(0,Math.ceil(limit-time));
    if(shownSeconds!==seconds||stamp!==finished){
      shownSeconds=seconds;
      label(clock,seconds+t('초','s'));
      clock.classList.toggle('hurry',seconds<=4&&!stamp);
    }
    const early=time<earlyUntil&&!open;
    const hit=last==='good'||last==='perfect';
    const prompt=pending?t('함께!','Together!'):open?t('지금!','Now!'):early?t('기다려요','Wait'):t('준비','Ready');
    const state=show?(hit?'hit':'miss'):open?'gold':'ready';
    if(!pressedNow&&state===shownState&&prompt===shownPrompt&&race.beat===shownBeat&&stamp===finished)return;
    shownState=state;shownPrompt=prompt;shownBeat=race.beat;finished=stamp;
    const feedback=stamp?(race.won?t('도착했어요!','Made it!'):t('시간이 다 됐어요','Time’s up')):messages[last];
    if(cue.dataset.state!==state)cue.dataset.state=state;
    const word=show?feedback:direction(dir);
    label(action,word);
    left.style.display=show||dir===1?'none':'';
    right.style.display=show||dir===-1?'none':'';
    const streak=race.streak;
    const stretch=race.obstacle?t('통나무 피하기','Dodge the log'):race.rapid?t('전력 질주','Sprint'):'';
    const hint=show?(hit&&streak>1?t(streak+'번 연속',streak+' in a row'):''):!open&&stretch?stretch:prompt;
    if(!reduced)track.style.setProperty('--zone',200*race.window/race.period+'%');
    label(call,hint);
    label(voice,word+' '+hint);
    label(score,progress+' / '+ROW_GOAL);
    for(let i=0;i<ROW_GOAL;i++)dots.children[i].classList.toggle('lit',i<progress);
    for(const {btn,player,dir:d} of buttons){
      const pressed=presses[player-1]?.dir===d;
      const active=!show&&d===dir;
      btn.classList.toggle('aim',active);
      btn.classList.toggle('now',active&&open);
      btn.classList.toggle('sent',pressed);
      btn.classList.toggle('wrong',pressed&&state==='miss');
    }
  }

  function press(player,dir,stamp){
    if(blocked())return;
    if(!race.press(player,dir,stamp)){
      if(race.phase==='row'&&race.offset< -race.window)earlyUntil=race.time+.42;
      return;
    }
    stage.stroke(player,dir);
    if(race.players===1)stage.stroke(2,race.presses[1].dir);
    paint(true);
  }
  window.addEventListener('keydown',e=>{
    if(blocked()||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    if(race.phase==='choose'&&['Digit1','Digit2','Numpad1','Numpad2'].includes(e.code)){
      e.preventDefault();
      if(!e.repeat)start(Number(e.code.slice(-1)));
      return;
    }
    if(race.phase!=='row'||!Object.hasOwn(controls,e.code))return;
    e.preventDefault();
    if(e.repeat)return;
    const [player,dir]=controls[e.code];
    press(race.players===1?1:player,dir,e.timeStamp/1000);
  },{signal});

  function frame(dt){
    if(done||blocked())return;
    if(race.phase==='finish')tail+=dt;
    else race.tick(dt);
    stage.frame(dt,tail);
    if(race.phase==='choose')return;
    if(lastResult!==race.at){
      lastResult=race.at;
      effect(race.last==='good'||race.last==='perfect'?'row':'miss');
    }
    if(race.open&&lastCue!==race.beat){
      lastCue=race.beat;effect('beat');
    }
    paint();
    if(race.phase==='finish'&&tail>=1.2){
      done=true;
      const total=race.progress+'/'+ROW_GOAL;
      const summary=race.won?t('완벽한 박자 '+race.perfect+'번 · 최고 '+race.best+'번 연속',
        race.perfect+' perfect · Best streak '+race.best):
        t(total+'번 성공 · 금빛 화살표를 함께 눌러요.',total+' strokes · Follow the gold arrow.');
      api.finish({won:race.won,score:race.score,players:race.players,perfect:race.perfect,best:race.best,summary});
    }
  }
  function status(){
    const {phase,players,beat,offset,open,target,progress,perfect,streak,best,last,won,score,window,sync,time,limit}=race;
    return {level:race.level,period:race.period,obstacle:race.obstacle,phase,players,beat,offset,open,target,progress,perfect,streak,best,last,won,score,window,sync,
      waiting:race.presses.map(p=>p?.dir||0),remaining:Math.max(0,limit-time),beats:ROW_BEATS,goal:ROW_GOAL};
  }
  if(reduced)ui.classList.add('still');
  else track.style.setProperty('--zone',200*race.window/race.period+'%');
  return {frame,status,get ticking(){return race.phase!=='choose';},pause(stop){if(stop)race.cancelPending();},dispose(){done=true;ui.remove();}};
}
