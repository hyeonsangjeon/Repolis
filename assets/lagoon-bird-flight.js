// Each bird crosses at a different height. A replay must follow the exact
// same path, including the turn just before the flock dives into the gardens.
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=t=>t*t*(3-2*t);
export function flockFlight(seed,reduced=false,challenge=false,level=1){
  const hopSeconds=challenge?[.46,.36,.29]:[.72,.53,.42],landingSeconds=challenge?.32:.42;
  let state=Math.imul(seed,0x9e3779b1)>>>0;
  const roll=n=>Math.floor(((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)*n);
  function shuffle(list){
    for(let i=list.length-1;i>0;i--){
      const j=roll(i+1);
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  let round=0,score=0,choice=-1,phase='meet',elapsed=0,step=0,paths=[],replays=0;
  // Grow after a correct answer. Pick a fresh member of the current
  // flock on every round, independent of the destination and the replay.
  const targets=[],marks=[],times=[];
  let count=3;
  const capacity=Math.min(7,level+4);
  const stops=()=>(challenge?4:3)+round;
  const answer=()=>paths[targets[round]][stops()];
  function prepare(){
    step=0;elapsed=0;choice=-1;phase='meet';
    count=Math.min(7,level+2+score);
    const lanes=Array.from({length:count},(_,i)=>i);
    targets.push(shuffle(lanes.filter(i=>!targets.includes(i)))[0]);
    paths=shuffle(lanes).map(lane=>[lane-1]);
    times.length=0;times.push(0);
    for(let i=0;i<stops();i++){
      const last=paths.map(track=>track[i]);
      let next;
      if(i===0||i===stops()-1||roll(2)){
        const k=1+roll(count-1);
        next=last.map((_,j)=>last[(j+k)%count]);
      }else{
        next=shuffle(last.slice());
        if(next.every((v,j)=>v===last[j]))next.push(next.shift());
      }
      for(let j=0;j<count;j++)paths[j].push(next[j]);
      const speed=1-.045*(level-1)+(level>2?.05*(roll(3)-1):0);
      times.push(times[i]+hopSeconds[round]*speed);
    }
  }
  function watch(){
    if(phase!=='meet'&&phase!=='choose')return false;
    if(phase==='choose')replays++;
    elapsed=0;step=0;phase='fly';return true;
  }
  function advance(){
    if(!reduced||phase!=='fly')return false;
    if(step===stops())phase='choose';
    else step++;
    return true;
  }
  function tick(dt){
    if(phase!=='fly'||reduced||!(dt>0)||!Number.isFinite(dt))return;
    elapsed+=dt;
    if(elapsed>=times[stops()]+landingSeconds){phase='choose';step=stops();}
    else while(step<stops()&&elapsed>=times[step+1])step++;
  }
  function choose(lane){
    if(phase!=='choose'||!Number.isInteger(lane)||lane< -1||lane>=count-1)return false;
    choice=lane;
    const found=answer()===lane;
    if(found)score++;
    marks.push(found);
    phase='reveal';
    return true;
  }
  function next(){
    if(phase!=='reveal')return false;
    if(round===2)phase='done';
    else {round++;prepare();}
    return true;
  }
  function position(i){
    const path=paths[i];
    if(phase==='meet')return {x:path[0],y:0,fall:0,turn:0};
    if(phase==='choose')return {x:path[stops()],y:0,fall:1,turn:0};
    if(phase==='reveal'||phase==='done')return {x:path[stops()],y:0,fall:i===targets[round]?0:1,turn:0};
    if(step===stops())return {x:path[step],y:0,fall:reduced?0:ease(clamp((elapsed-times[step])/landingSeconds)),turn:0};
    const t=reduced?0:clamp((elapsed-times[step])/(times[step+1]-times[step])),rise=Math.sin(t*Math.PI);
    const dx=path[step+1]-path[step];
    return {x:path[step]+dx*ease(t),y:rise*(1.03-i*1.28/(count-1)),fall:0,turn:Math.sign(dx)*rise};
  }
  prepare();
  return {
    watch,advance,tick,choose,next,position,capacity,get count(){return count;},
    get phase(){return phase;},
    get round(){return round+1;},
    get target(){return targets[round];},
    status(){return {phase,count,level,round:round+1,step,stops:stops(),target:targets[round],answer:answer()+2,replays,
      choice:phase==='reveal'||phase==='done'?choice+2:null,score,marks:[...marks],reduced};}
  };
}
