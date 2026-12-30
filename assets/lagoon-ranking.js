// Public rules used by the lagoon and the realtime room. Visitor counters
// keep their existing UTC calendar. Only this board follows Seoul midnight.
export const boards=['fish','row','pair','stars','moon','bird'];
export const rankDay=ms=>new Date(ms+9*3600000).toISOString().slice(0,10);

// Two integers, higher first. A shared place is intentional when both match.
export function validMark(game,mark){
  if(!Array.isArray(mark)||mark.length!==2)return false;
  const [a,b]=mark;
  if(!Number.isInteger(a)||!Number.isInteger(b))return false;
  switch(game){
    case 'fish':return a>=13&&a<=44&&b>=1&&b<=3;
    case 'row':case 'pair':return a>=0&&a<=7&&b>=2&&b<=7;
    case 'stars':case 'moon':return a>=2&&a<=3&&b>=0&&b<=a;
    case 'bird':return a>=2&&a<=3&&b>=-99&&b<=0;
    default:return false;
  }
}

// Stage 1 is the common three-question / eleven-beat course. Its two
// integers remain compatible with existing daily records and room clients.
export function placedResult(id,result,mode='standard',level=1){
  if(mode!=='standard'||level!==1||result?.won!==true)return null;
  let game=id,mark;
  switch(id){
    case 'fish':mark=[result.cm,result.score];break;
    case 'row':
      if(result.players!==1&&result.players!==2)return null;
      if(result.players===2)game='pair';
      mark=[result.perfect,result.best];break;
    case 'stars':case 'moon':mark=[result.score,result.firstTry];break;
    case 'bird':
      if(!Number.isInteger(result.replays)||result.replays<0)return null;
      mark=[result.score,-Math.min(result.replays,99)||0];break;
  }
  return validMark(game,mark)?{game,mark}:null;
}

export const compareMarks=(a,b)=>b[0]-a[0]||b[1]-a[1];
