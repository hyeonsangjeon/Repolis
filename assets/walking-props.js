import { houseFootprint, clearHouseCorner } from './camera-obstruction.js?v=clearsight-v2';

// Player-only solids. Keep them out of NPC path planning, seeded town layout
// and camera obstruction. Each fixed shape belongs to every 8 m cell it
// overlaps, so movement only visits the current cell even in large towns.
const cell=n=>Math.floor(n/8);
const key=(x,z)=>x+128*z; // town radius 215 m
export function createWalkingProps(){
  const cells=new Map();
  function add(shape,extent){
    for(let x=cell(shape.x-extent);x<=cell(shape.x+extent);x++){
      for(let z=cell(shape.z-extent);z<=cell(shape.z+extent);z++){
        const id=key(x,z);
        let list=cells.get(id);
        if(!list){list=[];cells.set(id,list);}
        list.push(shape);
      }
    }
  }
  function post(x,z,r,winter=r){
    add({x,z,r,winter},Math.max(r,winter));
  }
  function box(x,z,yaw,halfWidth,back,front=back){
    const rect=houseFootprint(x,z,yaw,halfWidth,back,front);
    add(rect,rect.reach);
  }
  function tree(kind,x,z,s,seasonal=false){
    // Allow the traveler under high branches. Only the seasonal orchard
    // swaps its canopy for low, broad fir skirts in winter.
    const radius=.55+s*(kind==='cypress'?.46:kind==='olive'?.32:.38);
    post(x,z,radius,seasonal&&kind==='citrus'?.55+s*1.33:radius);
  }
  function avenue(batch){
    // Copy once, after channel filtering and park planting, before gardenView
    // reuses the instance buffers for the visible subset. Roots are world XZ.
    const kind=batch.name.slice('Avenue_'.length);
    if(!['citrus','olive','cypress','verge'].includes(kind))return;
    const m=batch.instanceMatrix.array;
    for(let i=0;i<batch.count*16;i+=16){
      const x=m[i+12],z=m[i+14],s=m[i+5];
      if(kind==='verge'){
        // The small fir sits left of the berries in the rotated cluster.
        post(x-.39*m[i],z-.39*m[i+2],.51+.72*s);
        post(x+.51*m[i]+.14*m[i+8],z+.51*m[i+2]+.14*m[i+10],.47+.57*s);
      }else tree(kind,x,z,s,true);
    }
  }
  function field({x,z,yaw,scale:s,style}){
    // A sign and its bed share one footprint, as do each copse's two
    // trunks and undergrowth. Leave the low meadow fringes walkable.
    if(style==='fence')box(x,z,yaw,1.62*s+.5,.17*s+.55,1.09*s+.49);
    else if(style==='bed')box(x,z,yaw,1.39*s+.47,.57*s+.46,.8*s+.45);
    else if(style==='copse')box(x,z,yaw,1.49*s+.46,.58*s+.5,1.16*s+.45);
  }
  function clear(p,winter){
    const list=cells.get(key(cell(p.x),cell(p.z)));
    if(!list)return false;
    let hit=false;
    for(let i=0;i<list.length;i++){
      const solid=list[i];
      if(solid.reach){
        if(clearHouseCorner(p,solid))hit=true;
        continue;
      }
      const dx=p.x-solid.x,dz=p.z-solid.z,d2=dx*dx+dz*dz;
      const r=winter?solid.winter:solid.r;
      if(d2>=r*r-1e-9)continue;
      if(d2<1e-12){p.x=solid.x+r;p.z=solid.z;}
      else{
        const k=r/Math.sqrt(d2);
        p.x=solid.x+dx*k;p.z=solid.z+dz*k;
      }
      hit=true;
    }
    return hit;
  }
  // Check the leading wheel as well as the rider on each bicycle substep.
  // A turn beside an obstacle must never pull the rider through to its far side.
  const wheel={x:0,z:0};
  function clearWheel(p,heading,winter){
    const x=p.x+.9*heading.x,z=p.z+.9*heading.z;
    wheel.x=x; wheel.z=z;
    if(!clear(wheel,winter))return;
    const dx=wheel.x-x,dz=wheel.z-z;
    if(dx*heading.x+dz*heading.z<0){p.x+=dx;p.z+=dz;}
  }
  return {post,box,tree,avenue,field,clear,clearWheel};
}
