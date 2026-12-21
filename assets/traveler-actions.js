// Seconds of uninterrupted rest. Leaving a seat, moving, or handing control
// to a ride or a room abandons the pose, including its unfinished props.
const durations = { pet:3.6, coin:2.7, hat:2.1, map:4.8, book:8 };
export function createTravelerActions(){
  return { action:'idle', elapsed:0, rest:0, seated:false, nearCat:false, petDone:false, tossed:false, next:'hat' };
}

export function stepTravelerActions(state,dt,enabled,seated,nearCat,byFountain,tap=false,sheltering=false){
  const outOfReach=(state.action==='pet' && !nearCat) || (state.action==='coin' && !byFountain);
  // Keep a hand on the umbrella. The other is free to stroke the cat.
  const conflictsWithUmbrella=sheltering&&!seated&&state.action!=='idle'&&state.action!=='pet';
  if(!enabled || state.seated!==seated || outOfReach || conflictsWithUmbrella){
    state.action='idle'; state.elapsed=state.rest=0;
    state.petDone=state.tossed=false; state.next='hat';
  }
  state.seated=seated;
  state.nearCat=enabled && !seated && nearCat;
  if(!enabled) return;
  // A deliberate tap can interrupt an idle pose, but never restarts a stroke.
  if(tap && state.nearCat && state.action!=='pet'){
    state.action='pet'; state.elapsed=state.rest=0; state.petDone=true;
    return;
  }
  if(state.action!=='idle'){
    state.elapsed+=dt;
    if(state.elapsed<durations[state.action]) return;
    state.rest=0; state.elapsed=0; state.action='idle';
  }
  state.rest+=dt;
  if(seated){
    if(state.rest>=1.4) state.action='book';
  }else if(state.nearCat && !state.petDone && state.rest>=1.6){
    state.action='pet'; state.petDone=true;
  }else if(sheltering){
    if(!state.nearCat||state.petDone) state.rest=0;
  }else if(!state.nearCat && byFountain && !state.tossed && state.rest>=3.3){
    state.action='coin'; state.tossed=true;
  }else if(state.rest>=5){
    state.action=state.next;
    state.next=state.action==='hat'?'map':'hat';
  }
}

export function ease(t){
  return t<=0 ? 0 : t>=1 ? 1 : t*t*(3-2*t);
}

export function gesture(action,t,inTime,outTime=inTime){
  return ease(t/inTime)*ease((durations[action]-t)/outTime);
}
