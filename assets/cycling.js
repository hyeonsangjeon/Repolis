// Local X points along a rack, +Z faces the boarding lane.
import { createTownBicycles } from './town-bicycles.js?v=1';
import { workshop } from './fairground.js?v=1';

const {sin,cos,hypot,PI}=Math;
export const PARK={x:128,z:118,yaw:Math.atan2(-47,-37)};
export function parkPoint(x,z){
  const c=cos(PARK.yaw),s=sin(PARK.yaw);
  return {x:PARK.x+c*x+s*z,z:PARK.z-s*x+c*z};
}

export function bicycleStations(clear){
  const atPark=parkPoint(-7,11),stations=[];
  for(const [id,x,z,yaw] of [
    ['square',0,-9.7,0],['homes',68.1,60.5,-PI/4],['wheel',136.8,-48,1.91],
    ['canal',-122.9,-5,0],['library',3.6,145.15,0],['sky',184.6,15.5,-.108],
    ['chrono',-67,-165,1.92],['station',-1.4,17.2,PI/2],['park',atPark.x,atPark.z,PARK.yaw]
  ]){
    // A smaller or foreign catalogue can put a house in a different slot.
    const s=sin(yaw),c=cos(yaw);
    for(const shift of [0,3,-3,5,-5]){
      const X=x+shift*c,Z=z-shift*s;
      if(![-1.34,0,1.34].every(d=>clear(X+c*d,Z-s*d,1.18))||!clear(X+s*2.35,Z+c*2.35,1))continue;
      stations.push({id,x:X,z:Z,yaw,front:{x:X+2.35*s,z:Z+2.35*c}});
      break;
    }
  }
  return stations;
}

export function nearestRack(stations,p,range=Infinity){
  let closest=null;
  for(const rack of stations){
    const d=hypot(p.x-rack.x,p.z-rack.z);
    if(d<range){range=d;closest=rack;}
  }
  return closest;
}

// An articulated pair of trouser legs keeps both soles on the pedals. The
// walking boots remain untouched, including when a room clones the avatar.
function makePedallingLegs(T,material,compact,bike){
  const kit=workshop(T,compact),{put,batch}=kit;
  const legs=new T.Group();bike.add(legs);
  put('tube',0x1c3046,0,-.2,0,.163,.4,.163);
  put('bead',0x1c3046,0,-.39,0,.174,.173,.178);
  batch(legs,'Knee',material);
  put('tube',0x85432a,0,-.19,0,.156,.382,.156);
  put('tube',0xf7dfa7,0,-.071,0,.176,.072,.176);
  batch(legs,'Gaiter',material);
  put('oval',0x924329,0,0,.051,.167,.122,.259);
  put('oval',0x452833,0,-.079,.051,.177,.063,.263);
  batch(legs,'Shoe',material);
  kit.dispose();
  const [thigh,calf,boot]=legs.children;
  legs.add(thigh.clone(),calf.clone(),boot.clone());
  return legs;
}
export function pedalLeg(hip,ankleY,ankleZ,out){
  const y=ankleY-hip,d=hypot(y,ankleZ),bend=Math.sqrt(Math.max(0,.16-.25*d*d));
  out.y=hip+y*.5+ankleZ*bend/d; out.z=ankleZ*.5-y*bend/d;
  return out;
}

export function createCycling(T,{scene,material,foreground=material,compact,stations,player,traveler,reduced}){
  const racks=new T.Group();scene.add(racks);
  const {bike,pose,update}=createTownBicycles(T,{scene:racks,material,compact,stations});
  for(const rack of racks.children)rack.material=foreground;
  // Only the parked bike can obstruct the view. Keep the rider and borrowed
  // bikes solid, even when crossing the camera's focus plane.
  function paintBike(paint){
    for(const part of bike.children)if(part.isMesh)part.material=paint;
  }
  const legs=makePedallingLegs(T,material,compact,bike);
  const {model,legL,legR,armL,armR}=traveler,knee={};
  const hip=pose.seat[0]+.096;
  const state={riding:false,parked:false,phase:0,speed:0};
  bike.visible=false;player.add(bike);
  function board(){
    if(state.riding)return;
    if(state.parked)paintBike(material);
    player.add(bike);bike.position.set(0,0,0);
    bike.visible=legs.visible=state.riding=true;
    state.parked=false;
    legR.visible=legL.visible=false;
    animate(0,0);
  }
  function leave(atRack,place){
    if(!state.riding)return;
    state.riding=false; state.speed=0;
    state.parked=!atRack;
    bike.visible=state.parked;legs.visible=false;
    if(state.parked){
      paintBike(foreground);
      racks.add(bike);
      bike.position.copy(place);
      bike.rotation.set(0,model.rotation.y,-.095);
    }
    legR.visible=legL.visible=true;
    model.position.y=0;model.rotation.z=0;
    armR.rotation.set(0,0,0);armL.rotation.set(0,0,0);
  }
  function animate(travel,height){
    state.phase=(state.phase+travel/pose.wheelRadius)%(2*PI);
    const a=state.phase;
    bike.position.y=height;
    bike.rotation.set(0,model.rotation.y,0);
    update(a);
    model.position.y=hip-.925+height;
    model.rotation.z=reduced?0:.019*sin(a)*state.speed/18;
    armL.rotation.set(-1.025,0,0);armR.rotation.copy(armL.rotation);
    turnPedals(legs,a);
  }
  // A resident uses the same saddle, crank and leg IK. Clones are mounted
  // once at boot and share the visitor bicycle's geometry and materials.
  function lendBike(g){
    const cycle=bike.clone(),pair=cycle.children.at(-1),lift=hip-.925;
    cycle.position.y=-lift;g.add(cycle);
    let armsL=0,armsR=0,oldY=0,hadProp=false;
    function dismount(){
      if(!cycle.visible)return;
      cycle.visible=false;
      if(g.position.y===oldY+lift)g.position.y=oldY;
      g._shadow.position.y+=lift;
      g._legL.visible=g._legR.visible=true;
      g._armL.rotation.x=armsL;g._armR.rotation.x=armsR;
      if(g._jobProp)g._jobProp.visible=hadProp;
    }
    function ride(distance){
      if(cycle.visible)return;
      cycle.visible=true;
      oldY=g.position.y;g.position.y+=lift;g._shadow.position.y-=lift;
      armsL=g._armL.rotation.x;armsR=g._armR.rotation.x;
      g._armL.rotation.x=g._armR.rotation.x=-1.025;
      g._legL.visible=g._legR.visible=false;
      if(g._jobProp){hadProp=g._jobProp.visible;g._jobProp.visible=false;}
      const a=(distance/pose.wheelRadius)%(2*PI);
      for(let i=1;i<=3;i++)cycle.children[i].rotation.x=a;
      turnPedals(pair,a);
    }
    return {cycle,ride,dismount};
  }
  function turnPedals(legs,a){
    for(let i=0;i<2;i++){
      const side=i?1:-1,x=side*.334;
      const ankleY=pose.crank[0]+side*pose.radius*cos(a)+.174;
      const ankleZ=pose.crank[1]+side*pose.radius*sin(a)-.055;
      pedalLeg(hip,ankleY,ankleZ,knee);
      const thigh=legs.children[i*3],calf=legs.children[i*3+1],shoe=legs.children[i*3+2];
      thigh.position.set(x,hip,0);
      thigh.rotation.x=Math.atan2(-knee.z,hip-knee.y);
      calf.position.set(x,knee.y,knee.z);
      calf.rotation.x=Math.atan2(knee.z-ankleZ,knee.y-ankleY);
      shoe.position.set(x,ankleY,ankleZ);
    }
  }
  function stepDistance(dt,input){
    if(!input){state.speed=0;return 0;}
    state.speed=Math.min(18*input,state.speed+dt*42);
    return dt*state.speed;
  }
  function nearby(p){
    if(state.parked&&hypot(p.x-bike.position.x,p.z-bike.position.z)<2.9)return bike;
    return nearestRack(stations,p,4.25);
  }
  return {racks,bike,stations,state,board,leave,animate,nearby,stepDistance,lendBike};
}
