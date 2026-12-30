// The two neighbours at each fishing spot share a page in the lagoon album.
// Until the page is full a return visit always reveals the missing neighbour.
export const fishingSpots={ko:['수련 옆','물살','등불 곁'],en:['Lilies','Stream','Lanterns']};
export const fishBook=[
  {id:'petal',ko:'꽃잎붕어',en:'Petal carp'},
  {id:'pearl',ko:'진주비단잉어',en:'Pearl koi'},
  {id:'comet',ko:'혜성송어',en:'Comet trout'},
  {id:'aurora',ko:'오로라연어',en:'Aurora salmon'},
  {id:'lantern',ko:'등불금붕어',en:'Lantern goldfish'},
  {id:'moon',ko:'초승달돔',en:'Crescent bream'}
];
const lengths=[16,27,25,32,13,21],seconds=[2.6,2.8,2.95,3.05,2.6,2.85];

// Fictional album weight, in proportion to the catch's volume.
export const fishWeight=cm=>Math.round(.014*cm**3)+' g';
export function moonFishing(seed,collected=[],reduced=false,challenge=false,level=1){
  const rank=level-1;
  let slack=0,goal=1,run=0,warning=false,runAge=0,lunges=[];
  const loose=(reduced?5:3.6)-rank*.31;
  let phase='aim',age=0,spot=1,choice=-1,cm=0,approach=0;
  let effort=0,pressure=0,holding=false,pulse=0,peak=0,quick=false,lost='';
  const window=(challenge?(reduced?2.7:1.6):(reduced?3.6:2.55))*(1-.09*rank);
  const flight=reduced?.15:.70,returnTime=reduced?.4:1.38;
  const seen=new Set(collected);
  const progress=()=>choice<0?0:effort/goal;
  const enter=next=>{ phase=next; age=0; };
  const stop=()=>{ holding=false;pulse=0; };
  function select(index){
    if(phase!=='aim'||!Number.isInteger(index)||index<0||index>2)return false;
    spot=index;
    return true;
  }
  function cast(){
    let n=seed>>>0;
    const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    const a=spot*2,first=seen.has(fishBook[a].id),second=seen.has(fishBook[a+1].id);
    const side=rand()>=.5;
    choice=a+Number(first===second?side:first);
    cm=lengths[choice]+Math.floor(rand()*13);
    approach=1.85+rand()*1.35;
    // Every pull is telegraphed. Rank 5 saves its strongest dive for
    // the last few metres. Taps and reduced-motion users get extra time.
    goal=seconds[choice]+rank*.32;
    lunges=Array.from({length:rank},(_,i)=>({
      start:.85+.32*rand()+i*(1.73+.43*rand()),length:.48+rank*.065+.21*rand()
    }));
    enter('cast');
  }
  function press(){
    if(phase==='aim')cast();
    else if(phase==='bite'||phase==='reel'){
      if(holding)return false;
      if(phase==='bite'){
        quick=age<=window*.58;
        enter('reel');
      }
      // A short tap gives one small turn of the handle. A sustained press
      // simply carries on winding. Stacking taps never accelerates time.
      holding=true;pulse=.29;
    }else if(phase==='caught')enter('release');
    else return false;
    return true;
  }
  function miss(reason){
    lost=reason;
    stop();enter('lost');
  }
  function tick(dt){
    const step=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;
    if(phase==='done')return;
    age+=step;
    if(phase==='cast'&&age>=flight)enter('wait');
    else if(phase==='wait'&&age>=approach)enter('bite');
    else if(phase==='bite'&&age>=window)miss('bite');
    else if(phase==='reel'){
      // Stop exactly at the dock. A long frame must not add another tenth
      // of a second of tension to a fish that was already safely landed.
      const lunge=lunges.find(p=>age>=p.start-.48&&age<p.start+p.length);
      if(level===5&&effort/goal>=.82&&!lunges[rank]){
        lunges.push({start:age+.47,length:.78});
      }
      run=lunge&&age>=lunge.start?1:0;
      runAge=run?age-lunge.start:0;
      warning=!!lunge&&!run;
      const wind=Math.min(holding?step:Math.min(pulse,step),goal-effort);
      pulse=Math.max(0,pulse-step);
      effort+=wind*(run?.09:1);
      if(goal-effort<1e-8)effort=goal;
      const strain=(spot===1?.47:.45)*(challenge?1.38:1)+rank*.035;
      pressure+=wind*(strain+run*(reduced?.54:1.07));
      slack=wind>0||pressure>.1||warning||run?0:slack+step;
      peak=Math.max(peak,pressure);
      if(slack>=loose)miss('slack');
      else if(pressure>=1)miss('line');
      else if(progress()===1){stop();enter('caught');}
      else pressure=Math.max(0,pressure-(step-wind)*.86);
      pressure=Math.min(1,pressure);
    }else if((phase==='release'&&age>=returnTime)||(phase==='lost'&&age>=1.4))enter('done');
  }
  return {
    select,press,tick,stop,lift(){holding=false;},
    get phase(){return phase;},get age(){return age;},get spot(){return spot;},
    get flight(){return phase==='cast'?age/flight:1;},
    get approach(){return phase==='wait'?age/approach:1;},
    get biteLeft(){return phase==='bite'?1-age/window:0;},
    get released(){return phase==='release'?age/returnTime:0;},
    get holding(){return holding;},get winding(){return holding||pulse>0;},
    get slack(){return slack/loose;},get surge(){return run;},get warning(){return warning;},get runAge(){return runAge;},
    get level(){return level;},get feint(){return level===5&&phase==='wait'&&this.approach>.45&&this.approach<.57;},
    get tension(){return pressure;},get progress(){return progress();},
    get fish(){return fishBook[choice];},get cm(){return cm;},get lost(){return lost;},
    get won(){return choice>=0&&!lost&&progress()===1;},
    get score(){return this.won?1+Number(quick)+Number(peak<.94):0;}
  };
}
