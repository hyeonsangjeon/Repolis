// The two win streaks belong to this tab. A loss never takes back the
// captain's hat, and changing pace never mixes challenge and ranked rounds.
export const streakKey='repolis:lagoon:streak:v1';
export function lagoonStreak(raw){
  let saved;
  try{if(typeof raw==='string'&&raw.length<=192)saved=JSON.parse(raw);}catch{}
  const modes=['standard','challenge'];
  let mode=saved?.mode==='challenge'?'challenge':'standard';
  const rounds={};
  for(const name of modes){
    const state=saved?.[name],n=state?.wins;
    const wins=Number.isInteger(n)&&n>=0&&n<=999?n:0;
    rounds[name]={wins,hat:state?.hat===true||wins>=3};
  }
  return {
    choose(name){if(modes.includes(name))mode=name;},
    finish(won){
      const round=rounds[mode];
      round.wins=won===true?Math.min(999,round.wins+1):0;
      const reward=!round.hat&&round.wins===3;
      if(reward)round.hat=true;
      return {difficulty:mode,streak:round.wins,reward};
    },
    get challenge(){return mode==='challenge';},
    get mode(){return mode;},
    get wins(){return rounds[mode].wins;},
    get hat(){return rounds[mode].hat?mode:'';},
    export(){return JSON.stringify({mode,...rounds});}
  };
}
