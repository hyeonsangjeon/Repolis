// The three gestures are the only choices accepted from each pinned street
// persona. Both the Worker and the game derive the destination from them.
export const ballotActions=Object.freeze({
  rin:Object.freeze(['inspect','record','visit']),
  nari:Object.freeze(['garden','visit','inspect']),
  vega:Object.freeze(['home','visit','record']),
});
const roles=Object.keys(ballotActions);
const news=['first','star','thanks','build','leaves','release'];
const clues=[...news,'clones','visits','quiet'];
const memories=[...news,'none','garden','sign','record','light'];

// Never spread the caller's state into a request. The candidate list in the
// game can contain full repository objects. Only these anonymous cues travel.
export function seventhInput(body){
  if(!body||body.action!=='seventh'||Object.keys(body).some(k=>!['action','lang','setting','options','recent'].includes(k)))return null;
  const {lang,setting,options,recent='none'}=body;
  if(!['ko','en'].includes(lang)||!['day','night','snow','rain'].includes(setting)||
    !memories.includes(recent)||!Array.isArray(options)||![2,3].includes(options.length)||
    !Array.from(options).every(key=>clues.includes(key)))return null;
  return {action:'seventh',lang,setting,options:[...options],recent};
}

// With two candidates the third gesture backs the preceding friend's pick.
// Rin goes first, so her third gesture defaults to the first suggestion.
export function voteIndex(speaker,action,count,previous=0){
  const index=ballotActions[speaker].indexOf(action);
  return index<count?index:previous;
}

export function validSeventhLine(line,speaker,lang){
  if(typeof line!=='string'||line.length>(lang==='ko'?55:75)||
    /[<>@\/\\#`\d\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|https?:|www\.|\w\.\w|hyeonsang|wingnut/i.test(line))return false;
  const ko=lang==='ko',toRin=speaker==='nari';
  const address=ko?(toRin?'린아,':'나리야,'):(toRin?'Rin,':'Nari,');
  if(!line.startsWith(address))return false;
  const text=line.slice(address.length);
  return (ko?/[가-힣]/.test(text):/[a-z]/i.test(text)&&!/[가-힣]/.test(text))&&
    (toRin||/[?？]$/.test(text))&&
    (speaker!=='vega'||(ko?text.includes('여행자'):/\btravell?er\b/i.test(text)));
}

// Two votes carry the day. If everyone wants a different stop, Vega breaks
// the tie. Whoever first suggested the winning stop shows the way.
export function seventhDecision(turns,{lang,options}){
  if(!Array.isArray(turns)||turns.length!==3)return null;
  const votes=[],lines=[];
  for(const speaker of roles){
    const turn=turns[lines.length];
    if(turn?.speaker!==speaker||!ballotActions[speaker].includes(turn.action)||
       !validSeventhLine(turn.line,speaker,lang))return null;
    const {action,line}=turn;
    votes.push(voteIndex(speaker,action,options.length,votes.at(-1)));
    lines.push({speaker,action,line});
  }
  const pick=votes[0]===votes[1]?votes[0]:votes[2];
  return {live:true,pick,leader:roles[votes.indexOf(pick)],turns:lines};
}
