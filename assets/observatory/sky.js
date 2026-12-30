// Local-only celestial calculations. Only the optional photo and weather actions
// in services.js contact the network. A time is always paired with its zone.
import * as A from './astronomy.js';
import {stars} from './stars.js';

export const cities=[
  ['서울','Seoul',37.567,126.978,'Asia/Seoul'],['부산','Busan',35.18,129.07,'Asia/Seoul'],
  ['제주','Jeju',33.5,126.53,'Asia/Seoul'],['도쿄','Tokyo',35.68,139.69,'Asia/Tokyo'],
  ['싱가포르','Singapore',1.35,103.82,'Asia/Singapore'],['방콕','Bangkok',13.75,100.5,'Asia/Bangkok'],
  ['델리','Delhi',28.61,77.21,'Asia/Kolkata'],['시드니','Sydney',-33.87,151.21,'Australia/Sydney'],
  ['콜마르','Colmar',48.08,7.36,'Europe/Paris'],['런던','London',51.51,-.13,'Europe/London'],
  ['뉴욕','New York',40.71,-74.01,'America/New_York'],['시애틀','Seattle',47.61,-122.33,'America/Los_Angeles'],
  ['케이프타운','Cape Town',-33.92,18.42,'Africa/Johannesburg'],['산티아고','Santiago',-33.45,-70.66,'America/Santiago'],
  ['트롬쇠','Tromsø',69.65,18.96,'Europe/Oslo']
];
// Order of the principal stars defines an original, simplified observing figure.
// The highlighted anchor is the first HIP number, not the constellation centroid.
export const figures=[
  ['오리온자리','Orion','베텔게우스','Betelgeuse',[27989,25336,25930,26311,26727,27366,24436,25930], [26727,27989]],
  ['카시오페이아자리','Cassiopeia','셰다르','Schedar',[3179,746],[3179,4427,6686,8886]],
  ['큰곰자리 · 북두칠성','Ursa Major · Big Dipper','두베','Dubhe',[54061,53910,58001,59774,54061],[59774,62956,65378,67301]],
  ['작은곰자리','Ursa Minor','북극성','Polaris',[11767,85822,82080,77055,72607,75097,77055]],
  ['거문고자리','Lyra','직녀성','Vega',[91262,91971,92420,93194,92791,91971]],
  ['백조자리','Cygnus','데네브','Deneb',[102098,100453,95947],[97165,100453,102488]],
  ['사자자리','Leo','레굴루스','Regulus',[49669,50583,50335,48455,47908],[50583,54872,57632,49669]],
  ['황소자리','Taurus','알데바란','Aldebaran',[21421,20885,20205,20455,20889,25428],[21421,26451]],
  ['큰개자리','Canis Major','시리우스','Sirius',[32349,30324],[32349,34444,33579,35904,34444]],
  ['쌍둥이자리','Gemini','폴룩스','Pollux',[37826,36850,32246,31681],[37826,35350,34088,32246]],
  ['목동자리','Boötes','아크투루스','Arcturus',[69673,72105,74666,73555,71075,69673]],
  ['안드로메다자리','Andromeda','알페라츠','Alpheratz',[677,5447,9640]],
  ['페가수스자리 · 가을 사각형','Great Square of Pegasus','마르카브','Markab',[113963,113881,677,1067,113963]],
  ['마차부자리','Auriga','카펠라','Capella',[24608,28360,28380,25428,23015,24608]],
  ['페르세우스자리','Perseus','미르파크','Mirfak',[15863,14328,13268],[15863,14576]],
  ['전갈자리','Scorpius','안타레스','Antares',[80763,80112,78401,78820],[78401,78265],[80763,81266,82396,82514,86228,85696,85927]],
  ['궁수자리 · 주전자','Sagittarius · Teapot','카우스 아우스트랄리스','Kaus Australis',[90185,89931,90496,92041,92855,93506,90185],[90185,89642,88635,89931,92041]],
  ['남십자자리','Crux','아크룩스','Acrux',[60718,61084],[62434,59747]],
  ['켄타우루스자리','Centaurus','알파 센타우리','Alpha Centauri',[71683,68702,61932,68933]],
  ['여름철 대삼각형','Summer Triangle','견우별','Altair',[97649,102098,91262,97649]],
  ['겨울철 대삼각형','Winter Triangle','시리우스','Sirius',[32349,27989,37279,32349]]
].map(([ko,en,starKo,starEn,...paths],id)=>({ko,en,starKo,starEn,id,paths,ids:[...new Set(paths.flat())]}));

const deg=Math.PI/180;
const planets=['Venus','Jupiter','Mars','Saturn','Mercury'];
const dates=new Map();
export function civil(date,zone){
  if(!dates.has(zone)) dates.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}));
  const p=Object.fromEntries(dates.get(zone).formatToParts(date).map(i=>[i.type,i.value]));
  return p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute;
}
export function fromCivil(value,zone){
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)||+value.slice(0,4)<1900||+value.slice(0,4)>2100)return null;
  const stamp=Date.parse(value+'Z');
  if(!Number.isFinite(stamp))return null;
  let instant=stamp;
  for(let n=0;n<4;n++){
    const local=civil(new Date(instant),zone);
    if(local===value)return new Date(instant);
    instant+=stamp-Date.parse(local+'Z');
  }
  return null; // skipped hour during a daylight-saving transition
}
function observer(city){
  return new A.Observer(city[2],city[3],0);
}
function bodyAt(body,time,place){
  const eq=A.Equator(body,time,place,true,true);
  const {altitude:alt,azimuth:az}=A.Horizon(time,place,eq.ra,eq.dec,'normal');
  return {body,alt,az};
}
function starAt(id,time,place,rotation){
  const [lon,lat,mag]=stars[id];
  const r=Math.cos(lat*deg),v=new A.Vector(r*Math.cos(lon*deg),r*Math.sin(lon*deg),Math.sin(lat*deg),time);
  const eq=A.EquatorFromVector(A.RotateVector(rotation,v));
  const {altitude:alt,azimuth:az}=A.Horizon(time,place,eq.ra,eq.dec,'normal');
  return {id,alt,az,mag};
}
export function tonight(now,city){
  const place=observer(city);
  if(bodyAt('Sun',now,place).alt < -12)return now;
  const dark=A.SearchAltitude('Sun',place,-1,now,1,-12);
  return dark?new Date(dark.date.getTime()+15*60000):now;
}
export function observe(time,city){
  const place=observer(city),rotation=A.Rotation_EQJ_EQD(time);
  const catalog={};
  for(const id of Object.keys(stars))catalog[id]=starAt(id,time,place,rotation);
  const groups=figures.map(f=>{
    const members=f.ids.map(id=>catalog[id]),main=members[0],lowest=Math.min(...members.map(m=>m.alt));
    return {...f,main,lowest,rank:(lowest>8?90:0)+main.alt-main.mag*12};
  }).sort((a,b)=>b.rank-a.rank);
  const phase=A.MoonPhase(time),next=A.SearchMoonQuarter(time);
  return {time,city,catalog,groups,moon:bodyAt('Moon',time,place),sun:bodyAt('Sun',time,place),
    planets:planets.map(p=>bodyAt(p,time,place)).filter(p=>p.alt>0).sort((a,b)=>b.alt-a.alt),
    phase,lit:Math.round((1-Math.cos(phase*deg))*50),quarter:next.quarter,nextPhase:next.time.date,
    rise:A.SearchRiseSet('Moon',place,1,time,2)?.date,set:A.SearchRiseSet('Moon',place,-1,time,2)?.date,
    dark:A.SearchAltitude('Sun',place,-1,time,1,-12)?.date,
    dawn:A.SearchAltitude('Sun',place,1,time,1,-12)?.date};
}

// Sample once per chosen city/time. Switching figures never repeats the solar
// calculation. The highest dark sample is an observing suggestion, not transit.
export function nightSlots({time,city}){
  const place=observer(city),slots=[];
  for(let i=0;i<48;i++){
    const when=new Date(time.getTime()+i*1800000);
    if(bodyAt('Sun',when,place).alt< -12)slots.push({when,place,rotation:A.Rotation_EQJ_EQD(when)});
  }
  return slots;
}
export function anchorWindow(slots,figure){
  let best=null;
  for(const {when,place,rotation} of slots){
    const at=starAt(figure.ids[0],when,place,rotation);
    if(at.alt>=10&&(!best||at.alt>best.alt))best={when,...at};
  }
  return best;
}

export function compass(az,ko){
  const points=ko?['북','북동','동','남동','남','남서','서','북서']:['N','NE','E','SE','S','SW','W','NW'];
  return points[Math.round(az/45)%8];
}

// Stereographic projection about the mean vector keeps the shape recognizable
// even for circumpolar stars, a figure overhead or one crossing azimuth zero.
export function plate(catalog,f){
  const xyz=f.ids.map(id=>{
    const {alt,az}=catalog[id],r=Math.cos(alt*deg);
    return [r*Math.sin(az*deg),r*Math.cos(az*deg),Math.sin(alt*deg)];
  });
  const avg=[0,1,2].map(k=>xyz.reduce((sum,p)=>sum+p[k],0));
  const az=Math.atan2(avg[0],avg[1]),alt=Math.atan2(avg[2],Math.hypot(avg[0],avg[1]));
  const points=xyz.map(([east,north,up])=>{
    const fwd=east*Math.sin(az)+north*Math.cos(az);
    const focal=2/(1+fwd*Math.cos(alt)+up*Math.sin(alt));
    return [focal*(east*Math.cos(az)-north*Math.sin(az)),focal*(up*Math.cos(alt)-fwd*Math.sin(alt))];
  });
  const bounds=[0,1].map(k=>[Math.min(...points.map(p=>p[k])),Math.max(...points.map(p=>p[k]))]);
  const [w,h]=bounds.map(([a,b])=>b-a),scale=1/Math.max(w,h,.001);
  return Object.fromEntries(f.ids.map((id,i)=>[id,points[i].map((v,k)=>(v-(bounds[k][0]+bounds[k][1])/2)*scale)]));
}
export function darkAt(time,city){
  return bodyAt('Sun',time,observer(city)).alt< -12;
}

// Approximate annual seasons, not an ephemeris for the exact peak.
// https://science.nasa.gov/solar-system/meteors-meteorites/facts/
const streams=[
  ['01-04','사분의자리','Quadrantids'],['04-22','거문고자리','Lyrids'],
  ['05-05','물병자리 에타','Eta Aquariids'],['07-30','남쪽 물병자리 델타','Southern Delta Aquariids'],
  ['08-12','페르세우스자리','Perseids'],['10-22','오리온자리','Orionids'],
  ['11-17','사자자리','Leonids'],['12-14','쌍둥이자리','Geminids']
];
export function showerSeason(date,zone){
  const md=civil(date,zone).slice(5,10);
  return streams.find(([peak])=>peak>=md)||streams[0];
}
