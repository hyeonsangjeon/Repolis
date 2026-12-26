import {fishBook} from './lagoon-fish-rules.js?v=1';

export const games=['fish','row','stars','moon','bird'];
export const shelfKey='repolis:lagoon:v1';
const species=fishBook.map(f=>f.id);

// Only five scores, five stamps and six known fish can ever be stored.
// A failed round can earn a personal best, but not a festival stamp.
export function lagoonBook(raw){
  let data;
  try{if(typeof raw==='string'&&raw.length<=300)data=JSON.parse(raw);}catch{}
  const stamps=games.filter(id=>Array.isArray(data?.stamps)&&data.stamps.includes(id));
  const caught=species.filter(id=>Array.isArray(data?.caught)&&data.caught.includes(id));
  const rating=n=>Number.isInteger(n)&&n>=0&&n<=3?n:0;
  const best=Object.fromEntries(games.map(id=>[id,rating(data?.best?.[id])]));
  function collect(id){
    if(!species.includes(id)||caught.includes(id))return false;
    caught.push(id);
    return true;
  }
  function record(id,result){
    if(!games.includes(id))return false;
    best[id]=Math.max(best[id],rating(result.score));
    if(result.won!==true||stamps.includes(id))return false;
    stamps.push(id);
    return true;
  }
  return {
    collect,record,
    get caught(){return [...caught];},
    get stamps(){return [...stamps];},
    get best(){return {...best};},
    get festival(){return stamps.length===games.length;},
    export(){return JSON.stringify({stamps,caught,best});}
  };
}
