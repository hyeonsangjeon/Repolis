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
export function rowRace(seed,reduced=false,challenge=false){
  const route=rowCourse(seed);
  const period=challenge?(reduced?2:1.25):(reduced?2.4:1.7);
  const window=challenge?(reduced?.6:.34):(reduced?.74:.46),sync=reduced?.5:.3;
  const limit=challenge?(reduced?24:15):(reduced?28:20),first=limit-period*(ROW_BEATS-1)-window;
  const race={
    route,period,window,sync,limit,
    phase:'choose',players:0,beat:0,time:0,progress:0,streak:0,best:0,perfect:0,
    result:'',last:'',at:-10,moveAt:-10,presses:[null,null],
    get offset(){return this.time-first-this.beat*period;},
    get target(){return Math.sign(route[this.progress+1]-route[this.progress])||0;},
    get open(){return this.phase==='row'&&!this.result&&Math.abs(this.offset)<=window+1e-8;},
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
      this.time=Math.min(this.time+dt,limit);
      // At most 11 iterations, including deterministic replay in tests.
      while(this.phase==='row'){
        const firstTap=this.presses[0]||this.presses[1];
        if(!this.result&&firstTap&&this.time-firstTap.time>sync+1e-8)resolve('apart');
        if(this.offset<window-1e-8)return;
        if(!this.result)resolve(firstTap?'apart':'miss');
        if(this.beat===ROW_BEATS-1){this.phase='finish';return;}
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
      else resolve(Math.max(Math.abs(a.offset),Math.abs(b.offset))<=window*.43?'perfect':'good');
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
