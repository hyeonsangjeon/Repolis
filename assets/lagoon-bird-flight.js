// Each bird crosses at a different height. A replay must follow the exact
// same path, including the turn just before the flock dives into the gardens.
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=t=>t*t*(3-2*t);
export function flockFlight(seed,reduced=false){
  let state=seed>>>0;
  const roll=n=>Math.floor(((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)*n);
  let round=0,score=0,choice=-1,phase='meet',elapsed=0,step=0,paths=[];
  const marks=[];
  const stops=()=>3+round;
  const duration=()=>[1.38,1.18,1.02][round];
  function prepare(){
    step=0;elapsed=0;choice=-1;phase='meet';
    const lanes=[-1,0,1];
    if(roll(2))lanes.reverse();
    paths=[[0], [lanes[0]], [lanes[2]]];
    for(let i=0;i<stops();i++){
      const last=paths.map(track=>track[i]);
      if(i===0||i===stops()-1||roll(2)){
        const k=1+roll(2);
        for(let j=0;j<3;j++)paths[j].push(last[(j+k)%3]);
      }else{
        const k=roll(3);
        for(let j=0;j<3;j++)paths[j].push(last[j===k?j:3-k-j]);
      }
    }
  }
  function watch(){
    if(phase!=='meet'&&phase!=='choose')return false;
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
    if(elapsed>=duration()*stops()+.78){phase='choose';step=stops();}
    else step=Math.min(stops(),Math.floor(elapsed/duration()));
  }
  function choose(lane){
    if(phase!=='choose'||![-1,0,1].includes(lane))return false;
    choice=lane;
    const found=paths[0][stops()]===lane;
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
    if(phase==='reveal'||phase==='done')return {x:path[stops()],y:0,fall:i?1:0,turn:0};
    if(step===stops())return {x:path[step],y:0,fall:reduced?0:ease(clamp((elapsed-duration()*step)/.78)),turn:0};
    const t=reduced?0:clamp(elapsed/duration()-step),rise=Math.sin(t*Math.PI);
    const dx=path[step+1]-path[step];
    return {x:path[step]+dx*ease(t),y:rise*([.98,.52,-.19][i]),fall:0,turn:Math.sign(dx)*rise};
  }
  prepare();
  return {
    watch,advance,tick,choose,next,position,
    get phase(){return phase;},
    get round(){return round+1;},
    status(){return {phase,round:round+1,step,stops:stops(),answer:paths[0][stops()]+2,
      choice:phase==='reveal'||phase==='done'?choice+2:null,score,marks:[...marks],reduced};}
  };
}
