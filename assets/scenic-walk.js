// The camera visits the town. The visitor (including a seated visitor) stays put.
// Small arcs stay inside surveyed clearances, with a separate portrait framing.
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
  add('park','도토리 한 알','One little acorn',128,1.08,118,Math.atan2(-47,-37),.165,5.87,9.7,.076);
  add('shelter','등불 아래 쉼터','A seat by the lantern',27,2.29,74,-2.71,.192,13.27,20.6,.089);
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
  focus.set(view.x,view.y,view.z);
  position.set(view.x+reach*Math.sin(angle),view.y+distance*Math.sin(view.pitch),view.z+reach*Math.cos(angle));
  // Hold a few fully dark frames over the cut, even at a low frame rate.
  const edge=Math.min(u,1-u)*scenicSeconds;
  const fade=Math.min(1,Math.max(0,(edge-.08)/.73));
  return 1-fade*fade*(3-2*fade);
}
