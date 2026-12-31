// One optional outing per sky phase. A guest, conversation or rendezvous
// can claim the resident at any time. No timer or new AI calls are involved.
export function dayPlan(live,cast,part,libraryZ,roam){
  if(!live.house||live._pNear||live._commute||live._rest||live._stroll||
     live._meeting||live._joy||live._joinWalk||live._rt)return null;
  if(live._porchReturn&&part==='night'&&live._atHome){
    return {kind:'return',x:live.home.x,z:live.home.z,stay:6};
  }
  if(live._dayPart===part)return null;
  const i=live.house.index;
  if(part==='morn'&&!live._atHome){
    if(live.res.id==='rin'&&Number.isFinite(libraryZ)){
      // Take a library book to the reading stalls on the south approach.
      return {kind:'library',x:4.5,z:libraryZ-33,stay:18};
    }
    const stop=roam(live);
    if(stop)return {kind:'walk',x:stop.x,z:stop.z,stay:3};
  }
  if(part==='day'&&!live._atHome){
    // The first picnic can happen at work, without sending everyone to
    // the same table. Later idle moments go back to individual crafts.
    return {kind:'lunch',stay:11};
  }
  if(part==='eve'&&!live._atHome){
    // The baker faces the gap between the tea cart and the bicycle stand.
    if(live.res.id==='tae')return {kind:'market',x:.09,z:-14.64,stay:8};
    if(live.res.id==='sol')return {kind:'market',x:1.1,z:-11.21,stay:8};
    if(live.res.id==='nari')return {kind:'flowers',x:3.8,z:14.05,stay:12};
  }
  if(part==='night'&&live._atHome&&i%2){
    const host=cast.find(other=>other.house?.index===i-1);
    if(!host?._atHome||host._meeting||host._commute||host._joy||host._joinWalk)return null;
    // Stand beside the porch, never claim a friend's seat or overlap them.
    const dx=live.home.x-host.home.x,dz=live.home.z-host.home.z;
    const stride=2.05/Math.max(2.05,Math.hypot(dx,dz));
    return {kind:'visit',x:host.home.x+stride*dx,z:host.home.z+stride*dz,host,stay:12};
  }
  // The neighbours take turns bringing bread and setting the porch table.
  if(part==='night'&&live._atHome&&!(i%2)&&cast.some(other=>other.house?.index===i+1)){
    return {kind:'host',x:live.home.x,z:live.home.z,stay:21};
  }
  return null;
}

export function finishErrand(live,plan,time){
  live._rt=null;
  live._rp=time+plan.stay;
  live._dayStop=plan.kind;
  if(plan.kind==='supper'&&plan.host){
    const other=plan.host;
    const a=live.group.position,b=other.group.position;
    if(Math.hypot(a.x-b.x,a.z-b.z)<4&&!other._rt&&!other._meeting&&!other._rest&&!other._pNear){
      live._facePeer=other;live._facePeerUntil=time+1.35;
      other._facePeer=live;other._facePeerUntil=time+1.35;
      live._noticeTryAt=live._noticeCd=0;
    }
  }
  if(plan.kind==='visit'){
    live._porchReturn=true;
    live._noticeTryAt=live._noticeCd=0;
    live._facePeer=plan.host;live._facePeerUntil=time+3.2;
  }
  if(live._craft)live._craft.elapsed=0;
}

export function resetErrand(live,time){
  if(live._rt?.day)live._rt=null;
  if(live._dayStop&&live._rp>time)live._rp=time;
  live._dayPart=live._dayStop=null;
  live._hadTea=false;
  live._napUntil=0;
  live._porchReturn=false;
}

export function commuter(index,compact){
  return index===4||index===0||(!compact&&(index===2||index===6));
}

// Start these brief pauses only when no one is waiting for the actor. A
// returning guest can always wake a napping neighbour and use the stool.
export function doorstepPause(live,part,time,seats,occupied,compact=false){
  if(!live.house||live._pNear||live._commute||live._rest||live._stroll||live._meeting||
      live._joy||live._joinWalk||live._rt||live._gt>0||live._stretch>0||live.bub.speaking||
      time<live._routineLock||time<live._settleUntil||time<live._speechLockUntil)return false;
  if(part==='morn'&&!live._hadTea){
    live._hadTea=true;
    finishErrand(live,{kind:'breakfast',stay:7.5+live.house.index%3},time);
    return true;
  }
  if(part!=='night'||!live._atHome||live._porchReturn||time<(live._napUntil||0))return false;
  // Keep neighbours awake for ordinary visits and chance meetings.
  let resting=0,seat;
  for(const s of seats){
    if(s._residentHome===live.res.id)seat=s;
    if(s._occ?._rest?.nap&&++resting>=(compact?2:3))return false;
  }
  const p=live.group.position;
  if(!seat||seat===occupied||seat._occ||Math.hypot(seat.x-p.x,seat.z-p.z)>3.7)return false;
  seat._occ=live;
  live._rest={seat,phase:'goto',until:time+6,nap:true};
  live._napUntil=time+47+live.house.index*1.3;
  return true;
}
