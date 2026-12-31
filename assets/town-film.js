// Only the display label changes. Geometry, collisions and route planning
// still refer to the public catalog. Neither half of a name uses the slug.
const trees=['Rowan','Birch','Willow','Cedar','Hazel','Aspen','Spruce','Elm','Linden','Holly','Alder','Juniper'];
const doors=['House','Cottage','Lodge','Hall','Mill','Loft','Atelier','Post','Inn','Studio','Barn','Library'];
export function filmName(index){
  const n=index%trees.length,m=Math.floor(index/trees.length);
  return trees[n]+' '+doors[(m+5*n)%doors.length];
}

// Use only the lines on the actors in this local encounter. No chat,
// transcript, notebook entry, data attribute or visible page text is copied.
export function filmSpeaker(encounter){
  if(!encounter||encounter.live)return null;
  const actor=encounter.speaker??encounter.cast[encounter.index<0?1:encounter.index];
  if(!actor?.bub?.speaking)return null;
  const id=actor.id||['rin','nari','vega'][encounter.cast.indexOf(actor)];
  const text=actor.bub.sprite.userData.currentLine;
  if(!['rin','nari','vega'].includes(id)||!text||text.length>160||
    /[\x00-\x1f@#<>/:\\_]|\w\.\w|github|hyeon|wingnut|repolis/i.test(text))return null;
  return {id,text};
}

export function filmCamera(){
  // Stay just behind the party on the first walk. The regular movement loop
  // still owns every step, including clipping against the village colliders.
  let anchor=null,previousDistance=Infinity,stalled=0;
  const shot={manual:false,yaw:3.74,pitch:.24,distance:11,pace:0};
  function follow(player,trip,move,dt){
    shot.pace=0;
    if(shot.manual||!trip?.opening||trip.stage!=='walking')return;
    const p=trip.cast[2].group.position;
    const d=Math.hypot(p.x-player.x,p.z-player.z);
    if(!anchor||Math.hypot(anchor.x-p.x,anchor.z-p.z)>1.2){
      anchor={x:p.x,z:p.z};previousDistance=Infinity;
    }
    const remaining=Math.hypot(anchor.x-player.x,anchor.z-player.z);
    if(d<=4.4||remaining<.5){stalled=0;return;}
    stalled=remaining>previousDistance-.001?stalled+dt:0;
    if(stalled>1.2){shot.manual=true;return;}
    previousDistance=remaining;
    move.set(anchor.x-player.x,0,anchor.z-player.z);
    shot.pace=Math.min(5.5,(d-4.4)*1.3);
  }
  function frame(player,plaza,trip,aspect,dt){
    if(shot.manual||!plaza&&!trip?.opening)return;
    const portrait=aspect<.9;
    // Keep the listener in the foreground. An offset clears the central
    // speaker's face when the avatar is standing at the edge of the group.
    const g=plaza||trip;
    const a=g.cast[0].group.position,b=g.cast[1].group.position,c=g.cast[2].group.position;
    const x=player.x-(a.x+b.x+c.x)/3,z=player.z-(a.z+b.z+c.z)/3;
    if(x*x+z*z>3){
      const delta=Math.atan2(x,z)+(plaza ? .11 : .22)-shot.yaw;
      shot.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*1.2));
    }
    shot.distance=portrait?Math.max(13,6.9/aspect):9.8;
    const pitch=plaza ? .27 : trip.stage==='walking' ? .485 : .39;
    shot.pitch+=(pitch-shot.pitch)*(1-Math.exp(-dt*1.6));
  }
  return Object.assign(shot,{frame,follow});
}

export function mountFilm(ko,reduced){
  const camera=filmCamera();
  const stage=document.getElementById('filmBar'),sub=document.getElementById('filmCaption');
  const name=sub.querySelector('b'),line=sub.querySelector('span'),exit=document.getElementById('filmExit');
  const full=document.getElementById('filmFull'),tip=document.getElementById('filmTip');
  const names=ko?{rin:'린',nari:'나리',vega:'베가'}:{rin:'Rin',nari:'Nari',vega:'Vega'};
  camera.manual=reduced;
  const manual=()=>{camera.manual=true;};
  const canvas=document.getElementById('app');
  canvas.addEventListener('pointerdown',manual);
  canvas.addEventListener('wheel',manual,{passive:true});
  document.title=ko?'별빛 산책':'Starlight walk';
  exit.ariaLabel=ko?'촬영 모드 나가기':'Leave film mode';
  exit.onclick=()=>location.replace(location.pathname);
  full.ariaLabel=ko?'전체 화면 전환':'Toggle fullscreen';
  full.hidden=!document.fullscreenEnabled;
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{full.hidden=true;}
    full.blur();
  };
  tip.textContent=ko?'로컬 대화 · 드래그로 구도 조정':'Local dialogue · Drag to frame a shot';
  tip.textContent+=full.hidden?(ko?' · 주소창은 잘라 주세요':' · Crop out the address bar'):
    (ko?' · 전체 화면에서 녹화하세요':' · Record in fullscreen');
  stage.hidden=false;
  function letter(open){
    const button=document.createElement('button');
    button.id='filmLetter';button.type='button';
    button.title=button.ariaLabel=ko?'린의 퇴근길':'Rin’s Way Home';
    button.innerHTML='<svg viewBox="0 0 22 22" aria-hidden="true"><rect x="2" y="4" width="18" height="14" rx="3"/><path d="m3 6 8 6 8-6M4 17l5-6m4 0 5 6"/></svg>';
    tip.after(button);
    button.onclick=()=>{if(open())manual();};
  }
  // Keep menu shortcuts and world actions out of a take. Browser shortcuts,
  // motion controls and the focusable film buttons keep working.
  addEventListener('keydown',e=>{
    if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||window.REPOLIS_ARRIVAL.blocked)return;
    if(document.body.classList.contains('seventhReading')||document.body.classList.contains('scenicWalking'))return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)exit.click();return;}
    if(e.key==='Tab'||stage.contains(e.target))return;
    if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){manual();return;}
    e.stopImmediatePropagation();
  },true);
  function caption(encounter){
    const speaker=filmSpeaker(encounter);
    if(!speaker){if(!sub.hidden)sub.hidden=true;return;}
    if(line.textContent===speaker.text&&sub.dataset.who===speaker.id&&!sub.hidden)return;
    sub.dataset.who=speaker.id;name.textContent=names[speaker.id];line.textContent=speaker.text;
    sub.hidden=false;
  }
  return {camera,caption,letter};
}
