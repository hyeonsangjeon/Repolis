// Public wire values are small integers. Neither avatar credentials nor
// user-supplied words belong on the shared lantern route.
export const LOCK_COUNT=5;
export const BOAT_LIMIT=7;
export const houseId=n=>Number.isInteger(n)&&n>=0&&n<7;
export const mark=n=>Number.isInteger(n)&&n>=0&&n<3;
export const code=s=>typeof s==='string'&&/^\d{6}$/.test(s);
export const token=s=>typeof s==='string'&&/^[0-9a-f]{32}$/.test(s);
export const pattern=(a,house)=>Array.isArray(a)&&a.length===3&&a.every(n=>mark(n)&&(house!==1||n<2));
export const seoulDay=ms=>new Date(ms+9*3600000).toISOString().slice(0,10);
export function seoulWeek(ms){
  const day=new Date(ms+9*3600000).getUTCDay();
  return seoulDay(ms-((day+6)%7)*86400000);
}
