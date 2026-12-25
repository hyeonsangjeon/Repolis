import * as THREE from 'three';
import { Plant, orchardTree } from './village-garden.js?v=grove-v6';

const {sin,cos,PI}=Math,TAU=PI*2;
const color=hex=>new THREE.Color(hex);
const palettes={
  spring:[0xe76091,0xff9eb8,0xffd9da,0xfff3e9],
  summer:[0x566ec4,0x718cf6,0xb1b8ff,0xf0e7ff],
  autumn:[0xa23724,0xe35c20,0xff9933,0xffd053],
  winter:[0x1b644d,0x30886a,0xd33339,0xffda80]
};

function evergreen(compact,christmas){
  // Keep the gold visible under the snowy evening sky without extra lights.
  const p=new Plant(),gold=color(0xffa220).multiplyScalar(3.4),light=color(0xffce66).multiplyScalar(9);
  const bark=color(0x774228);
  p.rings(7,[[0,0,0,.24,.24,bark],[0,1.1,0,.18,.18,bark]]);
  // Overlapping skirts of fir branches with alternating warm and cool tips.
  for(let tier=0;tier<5;tier++){
    const r=1.46-.205*tier,y=.71+tier*.652;
    const shade=color(0x103939),pine=color(tier%2?0x16705b:0x196657),tip=color(0x51986b);
    p.rings(14,[[0,y-.06,0,.01,.01,shade],[0,y,0,r,r,pine],[0,y+.316,0,r*.79,r*.79,tip],
      [0,y+1.24,0,.012,.012,pine]],.062);
    const count=compact?15:23;
    for(let i=0;i<count;i++){
      const a=TAU*i/count+tier,dx=cos(a),dz=sin(a);
      p.leaf(r*.74*dx,y+.35,r*.74*dz,a,r*.315,-.38,.113*r,tip,pine);
    }
    // A scalloped garland and pendant glass baubles.
    let first;
    const segments=compact?32:56;
    for(let i=0;i<segments;i++){
      const a=i*TAU/segments+tier,h=.213+.091*sin(a*4+tier),d=r*(1.044-.68*h);
      const x=cos(a)*d,z=sin(a)*d,k=p.point(x,y+h,z,gold);
      p.point(x,y+h+.042,z,light);
      if(!i)first=k;
      const next=i===segments-1?first:k+2;
      p.indices.push(k,k+1,next,k+1,next+1,next);
    }
    for(let j=0;j<(compact?9:14);j++){
      const a=j*TAU/(compact?9:14)+tier,h=.202+.091*sin(a*4+tier),d=r*(1.095-.68*h);
      const x=d*cos(a),z=d*sin(a),t=y+h-.017,s=j%2?.076:.107;
      const tint=j%2?light:color(j%3?0xe02c30:0x3195b2);
      p.rings(5,[[x,t-s,z,.004,.004,tint],[x,t,z,s,s,tint],[x,t+s,z,.013,.013,light]]);
    }
  }
  // Faceted five-point star, visible from both sides of each rotated tree.
  for(let face=0;face<2;face++){
    const apex=p.point(0,4.56,face?.116:-.116,light);
    for(let j=0;j<10;j++){
      const r=j%2?.168:.413,a=j*PI/5;
      p.point(sin(a)*r,4.56+cos(a)*r,0,j%2?gold:light);
      p.indices.push(apex,apex+1+j,apex+1+(j+1)%10);
    }
  }
  christmas?.trimFir(p);
  return p.finish();
}

function pumpkin(p,x,z,r){
  const skin=color(0xf9811c),honey=color(0xffb43c),dark=color(0xb34719);
  for(let j=0;j<7;j++){
    const a=j*TAU/7,u=x+cos(a)*.47*r,v=z+sin(a)*.47*r;
    p.rings(5,[[x,.035,z,.02,.02,dark],[u,r*.31,v,.48*r,.48*r,skin],
      [u,r*.91,v,.55*r,.55*r,skin],[u,r*1.56,v,.346*r,.346*r,honey],[x,r*1.43,z,.017,.017,skin]]);
  }
  const stem=color(0x586834);
  p.rings(5,[[x,r*1.42,z,.154*r,.154*r,stem],[x+r*.147,r*1.98,z,.088*r,.088*r,stem]]);
  p.leaf(x,r*1.61,z,.6,r*.81,r*.13,r*.31,stem,color(0xafbe45));
}

// Dress the existing fountain beds and the edges of the walks. No extra
// building sites, colliders, texture maps or changes to the town's season data.
function beds(season,compact){
  const p=new Plant(),palette=palettes[season].map(color),stem=color(0x296445),leaf=color(0x7bb960);
  for(let i=0;i<4;i++){
    const a=i*PI/2+.5,x=cos(a)*2.75,z=sin(a)*2.75;
    if(season==='autumn'){
      pumpkin(p,x,z,.31);pumpkin(p,x+.4*sin(a),z-.4*cos(a),.182);
    }else if(season==='winter'){
      for(let j=0;j<12;j++){
        const b=j*2.399;
        p.leaf(x,.12,z,b,.41,.28+cos(j)*.13,.107,stem,palette[1]);
        p.leaf(x,.31,z,b,.27,.16+sin(j)*.086,.071,color(0xc0332c),color(0xf85440));
      }
      p.daisy(x,.521,z,.105,palette[3],0);
    }else{
      for(let j=0;j<(compact?8:14);j++){
        const b=j*2.399,r=.366*Math.sqrt(j/(compact?8:14));
        p.flower(x+cos(b)*r,.55-r*.55,z+sin(b)*r,.129,palette[1+j%3],.58*sin(b));
      }
    }
  }
  // Small sprays of petals on the stones, or windblown maple leaves.
  if(season==='spring'||season==='autumn'){
    for(let i=0;i<(compact?83:182);i++){
      const a=i*.571+.22*sin(i*4.1),d=2.86+6.2*(.5+.5*cos(i*.37));
      const x=cos(a)*d,z=sin(a)*d,r=(season==='spring'?.104:.162)*(1+.31*sin(i*2.2));
      const c=palette[i%4];
      p.leaf(x,.036,z,i,r,.018,.36*r,c,palette[(i+1)%4]);
      if(season==='autumn')for(const side of [-1,1])p.leaf(x,.038,z,i+side*.91,r*.72,.009,.21*r,c,c);
    }
  }
  return p.finish();
}

export function createSeasonDecor({square,batches,material,compact,reduced,lamps,createChristmas}){
  const orchard=batches.find(batch=>batch.name==='Avenue_citrus'),original=orchard.geometry;
  const christmas=createChristmas?.({lamps,orchard,material,compact,reduced});
  const group=new THREE.Group(),cache=new Map();
  group.name='CompassSeason';
  if(christmas)group.add(christmas.group);
  const dummy=new THREE.Object3D(),count=compact?48:114;
  const piece=new Plant(),white=color(0xffffff);
  piece.leaf(-.078,0,0,0,.163,.032,.061,white,white);
  const drift=new THREE.InstancedMesh(piece.finish(),material,count);
  drift.name='DriftingPetals';drift.frustumCulled=false;drift.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(drift);
  let season='',bed=null,time=0;
  const seeds=Array.from({length:count},(_,i)=>{
    const a=i*2.4,d=3+((i*17)%59)*.251;
    return [cos(a)*d,sin(a)*d,.074+.036*sin(i*.76),.5+.5*sin(i*2.53)];
  });
  function set(value){
    if(!Object.hasOwn(palettes,value)||season===value)return;
    season=value;
    if(christmas)christmas.group.visible=season==='winter';
    if(!cache.has(value))cache.set(value,{
      canopy:value==='winter'?evergreen(compact,christmas):orchardTree(value,compact),
      ground:beds(value,compact)
    });
    const {canopy,ground}=cache.get(value);
    orchard.geometry=canopy;
    orchard.computeBoundingSphere();orchard.boundingBox=null;
    if(!bed){
      bed=new THREE.Mesh(ground,material);
      bed.name='FountainFlowers';bed.receiveShadow=true;group.add(bed);
    }else bed.geometry=ground;
    const colors=palettes[season].map(color);
    for(let i=0;i<count;i++) drift.setColorAt(i,colors[i%4]);
    drift.instanceColor.needsUpdate=true;
    drift.visible=false;
  }
  function update(dt,scale,clear,position){
    if(christmas?.group.visible)christmas.update(dt,scale);
    // Reuse the plaza's bounded petal batch at the second green.
    const homes=square&&(position.x-square.x)**2+(position.z-square.z)**2<40**2;
    drift.visible=!reduced&&clear&&(season==='spring'||season==='autumn')&&(!!homes||position.x**2+position.z**2<44**2);
    drift.position.set(homes?square.x:0,0,homes?square.z:0);
    if(!drift.visible)return;
    time=(time+dt)%7200;
    drift.count=Math.round(count*scale);
    for(let i=0;i<drift.count;i++){
      const [x,z,speed,phase]=seeds[i],u=(phase+time*speed)%1,a=time*1.6+i;
      dummy.position.set(x+sin(a)*.67+3*u-1.5,(1-u)*5.68+.14*sin(2*a),z+.63*cos(a*.82));
      dummy.rotation.set(a*1.23,i+time*.81,cos(a)*1.01);
      dummy.scale.setScalar(Math.min(1,u*12,(1-u)*14)*(season==='spring'?.82:1.34));
      dummy.updateMatrix();drift.setMatrixAt(i,dummy.matrix);
    }
    drift.instanceMatrix.needsUpdate=true;
  }
  function releaseGpu(){
    christmas?.releaseGpu();
    for(const {canopy,ground} of cache.values()){canopy.dispose();ground.dispose();}
    drift.dispose();drift.geometry.dispose();
  }
  function dispose(){
    releaseGpu();cache.clear();group.removeFromParent();orchard.geometry=original;
  }
  return {group,set,update,releaseGpu,dispose,snapshot:()=>({season,variants:cache.size,drifting:drift.visible?drift.count:0,
    christmas:!!christmas?.group.visible})};
}
