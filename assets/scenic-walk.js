// The camera visits the town. The visitor (including a seated visitor) stays put.
// Small arcs stay inside surveyed clearances, with a separate portrait framing.
import { BANDSTAND, fairPoint } from './chestnut-fair.js?v=1';
export function scenicViews(quarter,home,cat,wheel,sign){
  const views=[];
  function add(id,ko,en,x,y,z,yaw,pitch,distance,portrait,turn=.095){
    views.push({id,ko,en,x,y,z,yaw,pitch,distance,portrait,turn});
  }
  if(quarter){
    const {x,z}=quarter;
    add('garden','아기새의 꽃밭','The sparrows’ garden',x,1.1,z,3.85,.38,5.4,6.4,.17);
    if(sign) add('sign','별빛 마을 입구','A feathered welcome',x+sign.x,1.85,z+sign.z,3.93,.115,5,8.8,.11);
    add('lane','별빛 골목','Starlight Lane',x-8,1.95,z-8,3.93,.15,12,12.5,.053);
  }
  add('cat','빨간 목도리','A little red scarf',cat.x,.67,cat.z,-2.68,.2,3.8,4.7,.18);
  add('square','분수 광장','Fountain Square',0,2.45,0,-.17,.36,16,19,-.09);
  if(quarter){
    add('books','한 쪽 더','One more page',quarter.x-4.2,1.23,quarter.z,2.17,.2,4.8,7.05,-.095);
    if(home) add('porch','집에 오는 길','The way home',home.porch.x,2.1,home.porch.z,home.rot+.17,.18,9,12.5,.105);
  }
  add('bread','빵 굽는 골목','The bakery lane',.31,1.46,-16.21,-.55,.19,4.46,7.73,.035);
  add('wheel','하늘 한 바퀴','Round the sky',wheel.x,18,wheel.z,-1.38,-.18,46,58,.105);
  if(quarter) add('green','지붕 사이로','Between the rooftops',quarter.x-5,2,quarter.z-5,3.76,.61,24,26,-.14);
  add('canal','꽃다리 아래 오리 가족','Ducklings by the bridge',-129.48,.85,3.4,.08,.235,7,9.2,.078);
  add('carousel','마법의 회전목마','The golden carousel',180,4.25,-80,.018,.135,17.9,31,.123);
  add('mosaic','여섯 물줄기','Fountain mosaic',0,1.5,0,-2.59,.42,6.05,10.7,.09);
  const az=Math.atan2(-47,-37);
  add('park','도토리 한 알','One little acorn',128+.97*Math.sin(az),.91,118+.97*Math.cos(az),az,.24,7.86,11.4,.076);
  const {x,z,yaw}=BANDSTAND,solo=fairPoint(0,1.04);
  add('fair','밤톨 음악당','Chestnut Bandstand',x,2.65,z,yaw-.138,.194,14.6,19.6,.096);
  add('duet','곰과 토끼의 이중주','The bear and the bunny',solo.x,1.91,solo.z,yaw-.04,.083,5.23,9.96,.087);
  add('shelter','등불 아래 쉼터','A seat by the lantern',27,2.29,74,-2.71,.192,13.27,20.6,.089);
  add('artist','종이배에 담은 수채화','A watercolour on the quay',-124.75,1.2,62,1.117,.174,6.7,9.22,.106);
  add('quay','쁘띠 베니스의 카페','Cafés of Petite Venise',-121,3,61,.03,.217,19,21,.04);
  add('hall','창작자의 작업실','Creator Hall',28.2843,2.96,-28.2843,-.773,.213,10.66,18.82,.035);
  add('library','도서관의 오후','At the library',0,11.97,165,Math.PI,.18,40,58,.038);
  add('council','시간의 회의장','The clocktower council',-70,3.02,-193,.348,.129,18,26,.055);
  add('rose','나침반 길목','Compass crossing',-59,1.18,-102.19,1.366,.53,15.6,22,.14);
  return views;
}

export const scenicSeconds=15;
export function frameScenicView(view,seconds,aspect,reduced,position,focus){
  const u=Math.min(1,Math.max(0,seconds/scenicSeconds));
  const drift=reduced?0:-Math.cos(u*Math.PI);
  const portrait=Math.min(1,Math.max(0,(1.25-aspect)/.79));
  const distance=(view.distance+(view.portrait-view.distance)*portrait)*(1-.028*drift);
  const angle=view.yaw+view.turn*drift, reach=distance*Math.cos(view.pitch);
  const slide=(view.slide||0)*drift+(view.portraitSlide||0)*portrait;
  focus.set(view.x+slide*Math.cos(view.yaw),view.y,view.z-slide*Math.sin(view.yaw));
  position.set(focus.x+reach*Math.sin(angle),view.y+distance*Math.sin(view.pitch),focus.z+reach*Math.cos(angle));
  // Hold a few fully dark frames over the cut, even at a low frame rate.
  const edge=Math.min(u,1-u)*scenicSeconds;
  const fade=Math.min(1,Math.max(0,(edge-.08)/.73));
  return 1-fade*fade*(3-2*fade);
}

// A two-minute loop. Preserve the clearances of surveyed shots and the user's
// weather choice. The sky is stationary per shot under reduced motion.
export function eveningReel(views){
  const shots=[];
  function take(id,from,to,slide,extra){
    const shot=views.find(v=>v.id===id);
    if(shot)shots.push({...shot,from,to,slide,...extra});
  }
  take(views.some(v=>v.id==='lane')?'lane':'square',.59,.652,.27,{ko:'노을이 골목에 닿으면',en:'When the sun finds the lane'});
  take('park',.652,.694,.18);
  take('artist',.694,.74,.125);
  take('quay',.74,.787,.31,{portraitSlide:-1.32,x:-121,y:2.1,z:62.6,yaw:.441,pitch:.171,distance:9.84,portrait:12,turn:.067});
  take('fair',.787,.827,.38,{ko:'음악당에 불이 켜지고',en:'Lights at the bandstand'});
  take('duet',.842,.865,.11);
  take(views.some(v=>v.id==='porch')?'porch':'bread',.865,.917,.17,{ko:'집으로 가는 길',en:'On the way home'});
  take('fair',.917,.97,.39,{id:'wishes',ko:'소원을 빌어요',en:'Make a wish',y:8.51,pitch:-.212,
      distance:20.4,portrait:21.1,yaw:BANDSTAND.yaw+.026,turn:.076});
  return shots;
}
export function reelTime(shot,seconds,reduced){
  const u=reduced?.5:Math.max(0,Math.min(1,seconds/scenicSeconds));
  return shot.from+(shot.to-shot.from)*u;
}
