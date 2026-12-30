// Seven turns on the lagoon. Never use the town RNG or wall clock for the
// course. A missed beat costs a stroke but leaves the same turn ahead.
export const ROW_GOAL=7, ROW_BEATS=11;

export function rowCourse(seed){
  let lane=0;
  const route=[0];
  for(let i=0;i<ROW_GOAL;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const turn=Math.abs(lane)===2 ? -Math.sign(lane) : seed>>>31 ? 1 : -1;
    lane+=turn;
    route.push(lane);
  }
  return route;
}

// time = simulation seconds. Each duet also checks both real event stamps.
// Two presses separated by a stall cannot combine into a single stroke, even
// on a device running the simulation at less than real time.
export function rowRace(seed,reduced=false,challenge=false,level=1){
  const route=rowCourse(seed);
  const basePeriod=challenge?(reduced?2:1.25):(reduced?2.4:1.7);
  const baseWindow=challenge?(reduced?.6:.34):(reduced?.74:.46);
  const period=basePeriod*(1-.043*(level-1)),window=baseWindow*(1-.048*(level-1));
  const sync=reduced?.5:.3,baseLimit=challenge?(reduced?24:15):(reduced?28:20);
  let beatTime=baseLimit-basePeriod*(ROW_BEATS-1)-baseWindow;
  // Keep the current duet's timing fixed until both taps have been judged.
  // A successful stroke shortens the next interval. Higher stages gain
  // speed at the first bend, then end with a two-beat sprint.
  function interval(progress){
    const rush=level>=3&&progress>=5?.085:level>=2&&progress>=2?.035:0;
    return period*(1-progress*.022-rush);
  }
  const race={
    route,window,sync,level,
    get period(){return interval(this.progress);},
    get limit(){return Math.round((beatTime+this.period*(ROW_BEATS-this.beat-1)+this.window)*1e9)/1e9;},
    get rapid(){return level>=3&&this.progress>=5;},
    get obstacle(){return level>=4&&(this.progress===2||this.progress===4||level===5&&this.progress===5);},
    phase:'choose',players:0,beat:0,time:0,progress:0,streak:0,best:0,perfect:0,
    result:'',last:'',at:-10,moveAt:-10,presses:[null,null],
    get offset(){return this.time-beatTime;},
    get target(){return Math.sign(route[this.progress+1]-route[this.progress])||0;},
    get open(){return this.phase==='row'&&!this.result&&Math.abs(this.offset)<=this.window+1e-8;},
    get won(){return this.progress===ROW_GOAL;},
    get score(){
      if(!this.won)return 0;
      if(this.perfect>=4&&this.best>=5)return 3;
      return this.perfect>=2||this.best>=4?2:1;
    },
    start(players){
      if(this.phase!=='choose'||(players!==1&&players!==2))return false;
      this.phase='row';this.players=players;
      return true;
    },
    cancelPending(){
      if(!this.result)this.presses.fill(null);
    },
    tick(dt){
      if(this.phase!=='row'||!(dt>0)||!Number.isFinite(dt))return;
      this.time=Math.min(this.time+dt,this.limit);
      // At most 11 iterations, including deterministic replay in tests.
      while(this.phase==='row'){
        const firstTap=this.presses[0]||this.presses[1];
        if(!this.result&&firstTap&&this.time-firstTap.time>sync+1e-8)resolve('apart');
        if(this.offset<this.window-1e-8)return;
        if(!this.result)resolve(firstTap?'apart':'miss');
        if(this.beat===ROW_BEATS-1){
          // The comparison above tolerates sub-frame rounding. Snap to
          // zero so a timeout cannot display one second on the clock.
          this.time=this.limit;this.phase='finish';return;
        }
        beatTime+=this.period;
        this.window=window*(1-this.progress*.019);
        this.beat++;this.result='';this.presses.fill(null);
      }
    },
    press(player,dir,stamp=this.time){
      if(!this.open||!(player===1||player===2)||player>this.players||
         this.presses[player-1]||!(dir===-1||dir===1)||!Number.isFinite(stamp))return false;
      this.presses[player-1]={dir,stamp,time:this.time,offset:this.offset};
      // Nari takes the other oar on the indicated side, never a second
      // physical input in pair mode.
      if(this.players===1)this.presses[1]={...this.presses[0],dir:this.target};
      const [a,b]=this.presses;
      if(!a||!b)return true;
      if(Math.abs(a.stamp-b.stamp)>sync+1e-8)resolve('apart');
      else if(a.dir!==b.dir&&this.players===2)resolve('crossed');
      else if(a.dir!==this.target)resolve('wrong');
      else resolve(Math.max(Math.abs(a.offset),Math.abs(b.offset))<=this.window*.43?'perfect':'good');
      return true;
    }
  };
  function resolve(kind){
    race.last=race.result=kind;race.at=race.time;
    if(kind==='good'||kind==='perfect'){
      race.moveAt=race.time;race.progress++;
      race.best=Math.max(race.best,++race.streak);
      if(kind==='perfect')race.perfect++;
      if(race.won)race.phase='finish';
    }else race.streak=0;
  }
  return race;
}
