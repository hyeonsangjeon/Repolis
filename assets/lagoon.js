import * as T from 'three';
import {souvenir} from './lagoon-flight.js?v=1';
import {enamelPin} from './lagoon-pins.js?v=1';
import {pier} from './lagoon-pier.js?v=5';
import {lagoonWorld} from './lagoon-world.js?v=1';
import {games,lagoonBook,shelfKey} from './lagoon-book.js?v=3';
import {fishBook,fishingSpots,fishWeight} from './lagoon-fish-rules.js?v=3';
import {lagoonLevels,courseKey} from './lagoon-levels.js?v=1';
import {lagoonStreak,streakKey} from './lagoon-streak.js?v=1';
import {weeklyJournal} from './lantern-journal.js?v=2';
import {drawFish} from './lagoon-fish-art.js?v=1';
import {placedResult} from './lagoon-ranking.js?v=2';
import {dailyRecords} from './lagoon-records.js?v=2';
import {mountLeaders} from './lagoon-leaders.js?v=2';

const entry={
  row:()=>import('./lagoon-row.js?v=3'),fish:()=>import('./lagoon-fish.js?v=5'),
  stars:()=>import('./lagoon-sky.js?v=4'),moon:()=>import('./lagoon-sky.js?v=4'),
  bird:()=>import('./lagoon-bird.js?v=5')
};
const styles=new Map();
function stylesheet(id){
  const key=id==='moon'||id==='stars'?'sky':id;
  if(!styles.has(key))styles.set(key,new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';link.href=new URL('./'+(id.startsWith('lantern-')?'':'lagoon-')+key+'.css?v='+(id.startsWith('lantern-')?2:3),import.meta.url).href;
    link.onload=resolve;
    link.onerror=()=>{styles.delete(key);link.remove();reject(new Error('Missing lagoon sheet'));};
    document.head.append(link);
  }));
  return styles.get(key);
}

const effects={tap:'fold',splash:'spark',good:'spark',miss:'fold',tick:'stamp',stamp:'stamp',catch:'harbor',
  win:'harbor',beat:'stamp',row:'spark',shine:'spark',cast:'fold',reel:'stamp'};
const symbols={
  relay:'M9 4a3 3 0 1 1 6 0M3 8l5-3h8l5 3H3ZM5 9l2 10h10l2-10M5 20h14M12 10v6m-3-3h6m-3 7v3',
  pace:'M2 17a10 10 0 1 1 20 0M4 17h16M12 5v3M5 8l2 2M19 8l-7 7M4 13h2M18 13h2',
  trophy:'M6 3h12v4c0 6-3 8-6 8S6 13 6 7V3ZM6 5H2q0 6 6 7m10-7h4q0 6-6 7M12 15v5m-5 1h10M10 8h4m-2-2v4',
  exit:'M18 5H7v14h11M13 9l-4 3 4 3m-4-3h12',
  back:'M10 5l-7 7 7 7M3 12h11q7 0 7 7',
  pause:'M8 5v14m8-14v14',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1m-4 3 4 1M15 10l4-1m-4 5 4-1',
  stars:'M4 6l4 6 7-7 4 11-8 3-3-7M4 4v4M2 6h4M15 3v4m-2-2h4M19 14v4m-2-2h4',
};
function node(tag,cls,text){
  const e=document.createElement(tag);
  e.className=cls;if(text)e.textContent=text;
  return e;
}
function icon(name){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('lagoonGlyph');
  path.setAttribute('d',symbols[name]);svg.append(path);return svg;
}
function button(action,text,fn,cls='lagoonBtn',glyph){
  const b=node('button',cls);
  b.type='button';b.dataset.lagoon=action;b.onclick=fn;
  if(glyph)b.append(icon(glyph));
  if(cls==='lagoonRound'){b.title=text;b.setAttribute('aria-label',text);}
  else b.append(text);
  return b;
}

// A borrowed actor can share GPU buffers with the frozen exterior. Only free
// owned children, deduplicating the meshes used for twins and flocks.
export function disposeGroup(root){
  const live=new Set();
  function visit(obj){
    if(obj.userData.lagoonBorrowed)return;
    if(obj.isInstancedMesh)live.add(obj);
    if(obj.geometry&&!obj.isSprite)live.add(obj.geometry);
    for(const mat of [].concat(obj.material||[])){
      if(live.has(mat))continue;
      for(const value of Object.values(mat))if(value?.isTexture)live.add(value);
      live.add(mat);
    }
    for(const child of obj.children)visit(child);
  }
  visit(root);root.removeFromParent();root.clear();
  for(const part of live)part.dispose();
}

let session,daily,pace,courses,practice=false;
function readBook(){
  let raw;
  try{raw=sessionStorage.getItem(shelfKey);}catch{}
  return lagoonBook(raw);
}
function persist(book){
  try{sessionStorage.setItem(shelfKey,book.export());}catch{}
}
function savePace(){
  try{sessionStorage.setItem(streakKey,pace.export());}catch{}
}

export function mountLagoon(api){
  const {view,lang,leave}=api,ko=lang==='ko';
  const local=(kr,en)=>ko?kr:en;
  const title=local('물빛 놀이터','Lagoon Games');
  const names=ko?['낚시','노 젓기','별자리','달 모양','새 찾기']:['Fishing','Rowing','Stars','Moon','Birds'];
  const label=id=>names[games.indexOf(id)];
  const book=session??=readBook();
  if(!pace){
    try{pace=lagoonStreak(sessionStorage.getItem(streakKey));}catch{pace=lagoonStreak();}
  }
  if(!courses){
    try{courses=lagoonLevels(localStorage.getItem(courseKey));}catch{courses=lagoonLevels();}
    // A recorded length also identifies a previously released fish. Refill
    // the species shelf without granting this tab any stamps or streaks.
    fishBook.forEach((fish,i)=>{if(courses.catchAt(i))book.collect(fish.id);});
  }
  const course=id=>courses.course(pace.mode,id);
  const level=()=>practice?local('연습','Practice'):pace.challenge?local('도전','Challenge'):local('보통','Standard');
  const hatName=()=>pace.challenge?local('산호빛 선장 모자','Coral captain’s hat'):local('황금 선장 모자','Golden captain’s hat');
  const chain=()=>pace.wins+local('연승',' in a row');
  if(!daily){
    try{daily=dailyRecords(localStorage);}catch{daily=dailyRecords(null);}
  }
  const world=lagoonWorld(api),controller=new AbortController();
  const {scene,camera}=world,signal=controller.signal;
  const name=node('span','lagoonReader',title);name.id='lagoonTitle';
  const bar=node('div','lagoonBar'),play=node('div','lagoonPlay'),sheet=node('div','lagoonSheet');
  view.replaceChildren(name,play,bar,sheet);
  const home=local('놀이터로','Games'),town=local('마을로 돌아가기','Return to town');
  let active,phase,closeLeaders;
  const refresh=()=>{if(active)active.dirty=true;};
  const set=p=>{phase=p;view.dataset.phase=p;};
  const focus=e=>e?.focus({preventScroll:true});
  const sfx=kind=>{if(Object.hasOwn(effects,kind))api.effect(effects[kind]);};
  function drop(){
    closeLeaders?.();
    if(active){
      const previous=active;active=null;previous.controller.abort();
      try{previous.game?.dispose();previous.display?.dispose?.();}finally{disposeGroup(previous.group);}
    }
    play.inert=false;play.replaceChildren();bar.hidden=false;bar.replaceChildren();sheet.replaceChildren();sheet.hidden=true;
  }
  function take(id){
    drop();world.set(id);
    const group=new T.Group();scene.add(group);group.name='Lagoon · '+id;
    active={id,group,controller:new AbortController(),dirty:true,elapsed:0};
    view.dataset.game=id;
    name.textContent=id==='hub'?title:id==='festival'?local('별고래의 밤','Starwhale Night'):label(id);
    return active;
  }
  function controls(back,pause){
    bar.replaceChildren(button('back',back===leave?town:home,()=>back(),'lagoonRound',back===leave?'exit':'back'));
    if(pause)bar.append(button('pause',local('잠시 멈추기','Pause'),pause,'lagoonRound','pause'));
  }
  function ranksButton(game){
    const trigger=button('ranks',local('오늘의 랭킹','Daily rankings'),()=>{
      const previous=phase,panel=sheet.firstElementChild,box=node('section');
      if(panel)panel.hidden=true;
      play.inert=true;bar.hidden=true;sheet.hidden=false;sheet.append(box);set('ranks');
      const dispose=mountLeaders({box,records:daily,initial:game,socket:api.rankSocket,ko,button,close:()=>closeLeaders()});
      closeLeaders=()=>{
        closeLeaders=null;dispose();box.remove();
        if(panel)panel.hidden=false;else dismiss();
        set(previous);focus(trigger);
      };
    },'lagoonBtn lagoonRankOpen','trophy');
    trigger.setAttribute('aria-label',trigger.textContent);
    return trigger;
  }
  function hub(last){
    const turn=take('hub');set('hub');controls(leave);
    const paceButton=button('pace',level(),selectPace,
      'lagoonBtn lagoonPace'+(pace.challenge?' gold':''),'pace');
    if(!practice&&pace.wins)paceButton.append(node('span','lagoonWinCount',pace.wins+'✦'));
    paceButton.setAttribute('aria-label',local('난이도','Difficulty')+' · '+level()+' · '+chain());
    bar.append(paceButton,ranksButton(games.includes(last)?last:'fish'));
    if(api.season){
      const invite=button('relay',local('별빛 이어달리기','Lantern Relay'),()=>openRelay(),'lagoonBtn lagoonRelayOpen','relay');
      invite.setAttribute('aria-label',invite.textContent);bar.append(invite);
    }
    turn.display=pier({...api,camera,group:turn.group,stamps:book.stamps.length,caught:book.caught,hat:pace.hat});
    const entry=node('div','lagoonHome'),heading=node('div','lagoonHeading');
    heading.append(node('small','','PETITE VENISE'),node('h1','',title));
    const nav=node('nav','lagoonGames');
    nav.setAttribute('aria-label',title);
    for(const id of games){
      const b=button(id,label(id),()=>start(id),'lagoonGame');
      b.prepend(enamelPin(id));
      const {done,level}=course(id);
      if(done||book.stamps.includes(id))b.append(node('b','',done===5?'♛':'✦'));
      if(!practice&&level>1)b.append(node('small','lagoonTier','L'+level));
      nav.append(b);
    }
    const shelf=button('book',local('물빛 도감','Album')+' · '+book.stamps.length+'/5',album,'lagoonBtn','book');
    const pet=button('pet',local('별고래에게 인사하기','Greet the starwhale'),()=>{
      turn.display.pet();refresh();sfx('splash');
    },'lagoonPet');
    const footer=node('div','lagoonFooter');
    footer.append(shelf);
    if(book.festival)footer.append(festivalTicket());
    entry.append(heading,pet,nav,footer);play.append(entry);
    focus(last?view.querySelector('[data-lagoon="'+last+'"]'):view);
  }
  function selectPace(){
    const box=panel('pace',local('어떤 물살을 탈까요?','Choose your current'),
      local('놀이를 바꿔도 연승은 이어져요. 세 번 연속 성공하면 별고래가 이 탭에서 새 모자를 써요.',
        'Switch games and keep your streak. Three wins in a row dress the starwhale in a new hat for this tab.'));
    let selected;
    for(const challenge of [false,true]){
      const mode=challenge?'challenge':'standard';
      const pick=button(mode,'',()=>{practice=false;pace.choose(mode);savePace();hub('pace');},'lagoonPaceChoice');
      pick.setAttribute('aria-pressed',String(!practice&&mode===pace.mode));
      pick.append(node('strong','',challenge?local('도전 · 산호빛 모자','Challenge · Coral hat'):local('보통 · 황금 모자','Standard · Gold hat')),
        node('span','',challenge?local('빠른 물살과 새, 한 번에 푸는 퀴즈. 랭킹은 쉬어 가요.',
          'Faster currents and birds. One guess per question. Unranked.'):
          local('1단계에서만 랭킹에 도전해요. 성공하면 다음 단계가 열려요.','Win to unlock the next stage. Only stage 1 counts for rankings.')));
      if(mode===pace.mode)selected=pick;
      box.append(pick);
    }
    const calm=button('practice','',()=>{practice=true;hub('pace');},'lagoonPaceChoice');
    calm.setAttribute('aria-pressed',String(practice));
    calm.append(node('strong','',local('연습 · 잔잔한 물살','Practice · Quiet waters')),
      node('span','',local('1단계에서 연습해요. 기록과 연승은 그대로예요.','Try the first stage without changing scores or streaks.')));
    if(practice)selected=calm;
    box.append(calm);
    if(!practice){
      box.append(node('h3','',local('이 기기의 단계별 기록','Stages on this device')));
      for(const id of games){
        const row=node('div','lagoonCourse'),{grades,unlocked,level:current}=course(id);
        row.append(node('strong','',label(id)));
        grades.forEach((grade,i)=>{
          const num=i+1;
          const b=button(id+'-'+num,String(num),()=>{courses.select(pace.mode,id,num);start(id);},'');
          b.append(node('small','','★'.repeat(grade)||'·'));
          b.disabled=num>unlocked;
          b.setAttribute('aria-label',label(id)+local(' '+num+'단계',' stage '+num)+' · '+grade+'/3');
          b.setAttribute('aria-pressed',String(num===current));
          row.append(b);
        });
        box.append(row);
      }
    }
    box.append(node('p','',level()+' · '+chain()+(pace.hat?' · '+hatName():'')),
      button('close',home,()=>{dismiss();set('hub');focus(bar.querySelector('[data-lagoon=pace]'));}));
    focus(selected);
  }
  async function openRelay(stamp=''){
    const turn=take('market');set('loading');controls(()=>hub('relay'));
    name.textContent=local('별빛 이어달리기','Lantern Relay');
    play.append(node('div','lagoonLoading',local('야시장을 여는 중…','Lighting the market…')));
    try{
      const [{mountRelay},{lanternMarket}]=await Promise.all([
        import('./lantern-relay.js?v=2'),import('./lantern-market.js?v=2'),
        ...['relay','locks','album'].map(k=>stylesheet('lantern-'+k))
      ]);
      if(active!==turn)return;
      play.replaceChildren();bar.hidden=true;set('relay');
      turn.display=api.buildMarket(()=>lanternMarket({...api,scene,camera,group:turn.group,hat:pace.hat,lit:api.season.read().lit.length}));
      turn.game=mountRelay({...api,root:play,market:turn.display,signal:turn.controller.signal,
        refresh,effect:sfx,exit:()=>hub('relay'),watchParade:()=>api.watchParade(pace.hat),stamp});
    }catch(error){
      if(active!==turn)return;
      console.warn('Lantern Relay unavailable',error);
      drop();const box=panel('error',local('야시장을 열지 못했어요','Market unavailable'));
      const back=button('home',home,()=>hub('relay'));box.append(back);focus(back);
    }
  }
  function festivalTicket(){
    return button('festival',local('별고래의 밤','Starwhale Night'),()=>{
      if(!book.festival)return;
      const turn=take('festival');set('festival');controls(()=>hub('festival'));sfx('win');
      turn.display=pier({...api,camera,group:turn.group,stamps:5,festival:true,caught:book.caught,hat:pace.hat});
      turn.card=souvenir({...api,root:play,signal:turn.controller.signal,button,effect:sfx});
      focus(view);
    },'lagoonBtn gold','stars');
  }
  function panel(p,title,summary){
    set(p);play.inert=true;bar.hidden=true;sheet.hidden=false;
    const box=node('section','lagoonPanel');
    box.setAttribute('role','group');box.setAttribute('aria-label',title);
    sheet.replaceChildren(box);
    box.append(node('small','','PETITE VENISE'),node('h2','',title));
    if(summary)box.append(node('p','',summary));
    return box;
  }
  function dismiss(){
    sheet.hidden=true;sheet.replaceChildren();bar.hidden=false;play.inert=false;
  }
  function album(){
    const back=()=>{dismiss();set('hub');focus(play.querySelector('[data-lagoon="book"]'));};
    const box=panel('album',local('물빛 도감','Lagoon album'),book.festival?
      local('다섯 도장을 모았어요. 별고래와 함께 날아볼까요?','All five stamps! The starwhale is ready to fly.'):
      local('다섯 놀이에서 도장을 하나씩 모으면 별고래가 하늘을 날아요.','Earn a stamp in every game to see the starwhale fly.'));
    const scores=node('div','lagoonScores');
    for(const id of games){
      const stamped=book.stamps.includes(id);
      const e=button('play-'+id,'',()=>start(id),stamped?'earned':'');
      e.setAttribute('aria-label',label(id)+' · '+(stamped?local('도장 획득','Stamped'):local('도전하기','Play'))+' · '+book.best[id]+'/3');
      e.append(enamelPin(id),node('span','',label(id)),node('b','','★'.repeat(book.best[id])+'☆'.repeat(3-book.best[id])));
      scores.append(e);
    }
    box.append(scores,node('h3','',local('물고기','Fish')+' · '+book.caught.length+'/6'));
    const shelf=node('div','lagoonFishbook');
    fishingSpots[lang].forEach((place,spot)=>{
      const column=button('spot-'+spot,'',()=>start('fish',spot),'');
      const names=[];
      column.append(node('strong','',place+' ›'));
      for(const f of fishBook.slice(spot*2,spot*2+2)){
        const item=node('span',''),canvas=node('canvas',''),seen=book.caught.includes(f.id);
        canvas.width=160;canvas.height=110;drawFish(canvas.getContext('2d'),f.id);
        if(seen)names.push(f[lang]);else item.className='unknown';
        item.append(canvas,seen?f[lang]:'?');
        const cm=courses.catchAt(fishBook.indexOf(f));
        if(cm)item.append(node('small','',cm+' cm · '+fishWeight(cm)));column.append(item);
      }
      column.setAttribute('aria-label',[local('낚시하러 가기','Go fishing'),place,names.length+'/2',...names].join(' · '));
      shelf.append(column);
    });
    const done=button('close',home,back);
    box.append(shelf,node('p','',local('도감에 모은 물고기는 선착장에 놀러 와요.','Fish you collect swim back to visit the pier.')));
    if(book.festival)box.append(festivalTicket());
    box.append(done);
    // A short screen may only fit the top of the album. Start inside the
    // scrollable panel so keyboard users can read it from the first stamp.
    box.tabIndex=-1;
    focus(box.scrollHeight>box.clientHeight?box:done);
  }
  function pause(){
    if(phase!=='playing')return;
    const {game}=active;
    game.pause?.(true);
    const box=panel('paused',local('잠시 쉬어 가요','Take a breather'));
    const resume=button('resume',local('계속하기','Resume'),()=>{
      dismiss();set('playing');game.pause?.(false);focus(view);
    },'lagoonBtn gold');
    box.append(resume,button('home',home,()=>hub(active.id)));focus(resume);
  }
  function finish(take,result){
    if(active!==take||phase!=='playing')return;
    const {id}=take;
    const roundLevel=take.level;
    if(practice){
      const box=panel('results',local('연습 · ','Practice · ')+label(id),result.summary);
      const retry=button('retry',local('다시 연습','Practise again'),()=>start(id),'lagoonBtn gold');
      box.append(retry,button('home',home,()=>hub(id)),button('pace',local('난이도','Difficulty'),()=>{hub('pace');selectPace();}));
      focus(retry);return;
    }
    const stamp=book.record(id,result);persist(book);sfx(result.won?'win':'tap');
    if(result.won){
      courses.finish(pace.mode,id,roundLevel,result);
      try{
        courses.merge(localStorage.getItem(courseKey));
        localStorage.setItem(courseKey,courses.export());
      }catch{}
    }
    const run=pace.finish(result.won);savePace();
    const placed=placedResult(id,result,pace.mode,roundLevel);
    if(placed)daily.add(placed,Date.now());
    if(result.won&&api.season)weeklyJournal(api.storage).record({kind:'play',game:id});
    api.onGameResult?.({id,won:result.won,score:result.score,...run});
    const box=panel('results',result.won?local('해냈어요!','You did it!'):local('한 번 더 해 볼까요?','Try again?'),result.summary);
    box.prepend(enamelPin(id));
    const stars=node('div','lagoonStars','★'.repeat(result.score)+'☆'.repeat(3-result.score));
    box.querySelector('h2').after(stars);
    if(result.won)box.append(node('p','lagoonStreak',run.reward?
      local('3연승! 별고래의 '+hatName()+'를 받았어요.','Three wins! '+hatName()+' unlocked.'):
      level()+' · '+chain()+(pace.hat?' · '+hatName():local(' · 모자까지 '+(3-pace.wins)+'승',' · '+(3-pace.wins)+' more for a hat'))));
    if(stamp)box.append(node('strong','lagoonStamp',label(id)+local(' 도장 · ',' stamp · ')+book.stamps.length+'/5'));
    const spot=id==='fish'?take.game.status().spot:undefined;
    const advance=result.won&&roundLevel<5;
    if(result.won&&roundLevel===5)box.append(node('strong','lagoonStamp','♛ '+label(id)+local('의 달인',' master')));
    const retry=button('retry',local('한 번 더','Play again'),()=>{
      courses.select(pace.mode,id,roundLevel);start(id,spot);
    },'lagoonBtn'+(advance?'':' gold'));
    const harder=advance?button('advance',local((roundLevel+1)+'단계로','Stage '+(roundLevel+1)),()=>start(id,spot),'lagoonBtn gold'):null;
    const next=button('home',home,()=>hub(id));
    let primary=harder||(result.won?next:retry);
    if(stamp&&book.festival){
      primary=festivalTicket();
      box.append(node('p','',local('별고래가 하늘로 날아올라요!','The starwhale is taking flight!')),primary,node('br',''));
    }
    if(harder)box.append(harder);
    box.append(retry,next);
    if(placed)box.append(ranksButton(placed.game));
    if(result.won&&api.season)box.append(button('light',local('도장으로 등불 띄우기','Send a stamp lantern'),
      ()=>openRelay(id),'lagoonBtn','relay'));
    focus(primary);
    primary.scrollIntoView({block:'nearest'});
  }
  async function start(id,spot){
    const round=take(id);set('loading');bar.hidden=false;controls(()=>hub(id));sfx('tap');
    const wait=node('div','lagoonLoading',local('준비 중…','Getting ready…'));
    play.append(wait);
    try{
      const [source]=await Promise.all([entry[id](),stylesheet(id)]);
      if(active!==round)return;
      wait.remove();set('playing');controls(()=>hub(id),pause);focus(view);
      const blocked=()=>active!==round||phase!=='playing'||document.hidden;
      round.level=practice?1:course(id).level;
      round.game=source.createGame({
        level:round.level,practice,
        id,lang,spot,scene,camera,refresh,group:round.group,root:play,signal:round.controller.signal,
        compact:api.compact,reduced:api.reduced,traveler:api.traveler,challenge:!practice&&pace.challenge,
        seed:crypto.getRandomValues(new Uint32Array(1))[0],effect:sfx,blocked,
        finish:result=>finish(round,result),collected:book.caught,collect:fish=>{
          if(practice||blocked()||id!=='fish'||!book.collect(fish))return false;
          persist(book);return true;
        }
      });
      if(document.hidden)pause();
    }catch(error){
      if(active!==round)return;
      console.warn('Lagoon game unavailable',error);
      drop();
      const box=panel('error',local('놀이를 열지 못했어요','Game unavailable'));
      const back=button('home',home,()=>hub(id));box.append(back);focus(back);
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else refresh();},{signal});
  function cancel(){
    if(phase==='hub')return false;
    if(phase==='relay')active.game.cancel();
    else if(phase==='ranks')closeLeaders();
    else if(phase==='playing')pause();
    else if(phase==='paused')sheet.querySelector('[data-lagoon="resume"]').click();
    else if(phase==='album'||phase==='pace')sheet.querySelector('[data-lagoon="close"]').click();
    else hub(active?.id);
    return true;
  }
  function frame(dt,redraw){
    if(!active||phase==='loading'||(!redraw&&(phase==='paused'||phase==='album'||phase==='results'||phase==='ranks'||phase==='pace')))return;
    // A still quiz or a paused book has no GPU work. Timed inputs still
    // run every tick. Only the background uses a lower cadence on phones.
    const turn=active;
    if(phase==='relay')turn.game.clock();
    if(phase==='playing'&&(!api.reduced||turn.game?.ticking||turn.dirty||redraw)){
      world.resize();
      turn.game?.frame(dt);
    }
    if(turn.display?.tick(dt))turn.dirty=true;
    turn.elapsed+=dt;
    if(!redraw&&!turn.dirty&&!turn.card?.pending&&!turn.game?.ticking){
      if(api.reduced||(api.compact||phase==='relay')&&turn.elapsed<.032)return;
    }
    turn.dirty=false;
    world.resize();turn.display?.draw();
    world.draw(turn.elapsed,turn.group);turn.elapsed=0;
    turn.card?.afterDraw(turn.display.ready);
    if(phase==='relay')turn.game.afterDraw();
  }
  function status(){
    const {calls,triangles}=api.renderer.info.render;
    return {phase,id:active?.id,ready:active?.card?.ready,quiet:active?.card?.quiet,render:{calls,triangles},game:active?.game?.status(),stamps:book.stamps,best:book.best,caught:book.caught,
      difficulty:practice?'practice':pace.mode,level:active?.level,streak:pace.wins,hat:pace.hat};
  }
  function dispose(){
    controller.abort();drop();world.dispose();view.replaceChildren();delete view.dataset.game;
  }
  try{if(api.directRelay)openRelay();else hub();}catch(error){dispose();throw error;}
  return {frame,status,cancel,dispose};
}
