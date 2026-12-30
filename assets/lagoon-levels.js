import {games} from './lagoon-book.js?v=3';

// Standard stage 1 is the shared contest. Only grades and released fish
// lengths survive a visit. No nicknames, clocks or daily ranking tokens.
export const courseKey='repolis:lagoon:courses:v1';
const modes=['standard','challenge'];
const grade=n=>Number.isInteger(n)&&n>=1&&n<=3;
const length=n=>Number.isInteger(n)&&n>=13&&n<=44;
export function lagoonLevels(raw){
  const grades=Object.fromEntries(modes.map(m=>[m,games.map(()=>[0,0,0,0,0])]));
  const best=Array(6).fill(0),selected=new Map();
  // Re-read before writing to preserve progress made in another tab. A
  // corrupt or incomplete row never unlocks stages past the first gap.
  function merge(raw){
    let saved;
    try{if(typeof raw==='string'&&raw.length<768)saved=JSON.parse(raw);}catch{return;}
    if(!saved)return;
    for(const mode of modes){
      if(!Array.isArray(saved[mode]))continue;
      grades[mode].forEach((row,g)=>{
        const past=saved[mode][g];
        if(!Array.isArray(past))return;
        for(let i=0;i<5&&grade(past[i]);i++)row[i]=Math.max(row[i],past[i]);
      });
    }
    if(Array.isArray(saved.catch))for(let i=0;i<6;i++){
      if(length(saved.catch[i]))best[i]=Math.max(best[i],saved.catch[i]);
    }
  }
  merge(raw);
  function course(mode,id){
    const row=grades[mode][games.indexOf(id)],done=row.filter(Boolean).length;
    const unlocked=Math.min(5,done+1),level=selected.get(mode+id)||unlocked;
    return {unlocked,level,done,grades:row.slice()};
  }
  function select(mode,id,level){
    if(!modes.includes(mode)||!games.includes(id)||!Number.isInteger(level)||level<1||level>course(mode,id).unlocked)return false;
    selected.set(mode+id,level);return true;
  }
  function finish(mode,id,level,result){
    if(result?.won!==true||!grade(result.score)||!select(mode,id,level))return;
    const row=grades[mode][games.indexOf(id)];
    row[level-1]=Math.max(row[level-1],result.score);
    selected.set(mode+id,Math.min(level+1,5));
    if(id==='fish'&&Number.isInteger(result.species)&&result.species>=0&&result.species<6&&length(result.cm))
      best[result.species]=Math.max(best[result.species],result.cm);
  }
  return {course,merge,select,finish,catchAt:i=>best[i],export:()=>JSON.stringify({...grades,catch:best})};
}
