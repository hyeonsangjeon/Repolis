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

export function moonFishing(seed,collected=[],reduced=false,challenge=false){
  let phase='aim',age=0,spot=1,choice=-1,cm=0,approach=0;
  let effort=0,pressure=0,holding=false,pulse=0,peak=0,quick=false,lost='';
  const window=challenge?(reduced?2.7:1.6):(reduced?3.6:2.55);
  const flight=reduced?.15:.70,returnTime=reduced?.4:1.38;
  const seen=new Set(collected);
  const progress=()=>choice<0?0:effort/seconds[choice];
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
      const wind=Math.min(holding?step:Math.min(pulse,step),seconds[choice]-effort);
      pulse=Math.max(0,pulse-step);
      // In the faster current it takes more rests to land the same fish.
      // The fish keeps its distance while we rest.
      effort+=wind;
      if(seconds[choice]-effort<1e-8)effort=seconds[choice];
      pressure+=wind*(spot===1?.47:.45)*(challenge?1.38:1);
      peak=Math.max(peak,pressure);
      if(pressure>=1)miss('line');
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
    get tension(){return pressure;},get progress(){return progress();},
    get fish(){return fishBook[choice];},get cm(){return cm;},get lost(){return lost;},
    get won(){return choice>=0&&!lost&&progress()===1;},
    get score(){return this.won?1+Number(quick)+Number(peak<.94):0;}
  };
}
