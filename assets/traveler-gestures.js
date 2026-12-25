import * as THREE from 'three';
import { assembly } from './plaza.js?v=3';
import { createTravelerActions, stepTravelerActions, ease, gesture } from './traveler-actions.js?v=2';

// Folded paper with a river, a route to a red X, or a clothbound book.
// Both sides are finished because visitors normally see the reader from behind.
function paper(book){
  const paper=assembly();
  const half=book ? .245 : .284, height=book ? .56 : .61;
  for(const side of [-1,1]){
    const angle=side*(book ? .47 : .24);
    function add(geometry,color,x,y,z){
      geometry.translate(x+side*half,y,z).rotateY(angle);
      paper.add(geometry,color);
    }
    function box(color,x,y,z,w,h,d,roll=0){
      add(new THREE.BoxGeometry(w,h,d).rotateZ(roll),color,x,y,z);
    }
    if(book){
      box(0x095366,0,0,-.035,half*2+.022,height+.03,.05);
      box(0xffcb55,0,.212,-.064,half*1.8,.02,.01);
      box(0xffcb55,0,-.212,-.064,half*1.8,.02,.01);
      box(0xffcc57,0,0,-.064,.112,.112,.01,Math.PI*.25);
      box(0xffedbe,0,0,.012,half*2,height,.055);
      for(let i=0;i<5;i++) box(0x9b603b,0,.155-i*.077,.043,i===4 ? .22 : .33,.018,.005);
    }else{
      box(0xffe2a1,0,0,0,half*2,height,.018);
      box(0x47a3ae,.01,0,.012,.064,height,.005,side*.38);
      box(0x74b478,.15*side,.127,.015,.12,.14,.006,.52);
      for(let i=0;i<4;i++) box(0xad5c31,(i-1.5)*.11,.04*Math.sin(i*2)-.065,.021,.06,.032,.005);
      box(0x34a29a,0,.182,-.013,.3,.054,.006);
      box(0xce7041,.057,-.07,-.013,.115,.164,.006,.68);
    }
  }
  if(book) paper.add(new THREE.BoxGeometry(.055,.25,.024),0xd93721,.07,-.261,0);
  else for(const a of [-.78,.78]) paper.add(new THREE.BoxGeometry(.042,.205,.012).rotateZ(a),0xda3321,.405,-.067,-.08);
  return paper.finish();
}

// Repeat the compass on the satchel in a single double-sided gold coin.
function wishingCoin(){
  const stamp=assembly();
  stamp.add(new THREE.CylinderGeometry(.122,.122,.037,16),0xcb7520);
  for(const side of [-1,1]){
    stamp.add(new THREE.CylinderGeometry(.106,.106,.008,16),0xffd249,0,side*.021);
    stamp.add(new THREE.OctahedronGeometry(.053).scale(1,.14,1.72),0xfff6c5,0,side*.026);
    stamp.add(new THREE.OctahedronGeometry(.039).scale(1.85,.17,1),0xfff6c5,0,side*.026);
  }
  return stamp.finish();
}

// The yaw, lean and held objects live outside the avatar cloned by the two
// interiors. The camera, collisions, footprints and peers keep the real heading.
export function createGestures({player,traveler,material,scene,cat}){
  const {model,head,armL,armR,plume,scarfEnds}=traveler;
  const arms=[armL,armR];
  const state=createTravelerActions();
  const turn=new THREE.Group(),unwind=new THREE.Group(),hands=new THREE.Group();
  turn.rotation.order='YXZ';
  player.add(turn,hands);
  turn.add(unwind);
  unwind.add(model);
  const map=new THREE.Mesh(paper(false),material),book=new THREE.Mesh(paper(true),material);
  map.name='FoldedTownMap'; book.name='LibraryBook';
  hands.add(map,book);
  const coin=new THREE.Mesh(wishingCoin(),new THREE.MeshBasicMaterial({vertexColors:true}));
  const ring=new THREE.Mesh(new THREE.RingGeometry(.88,1,24),new THREE.MeshBasicMaterial({color:0xe0ffff,transparent:true,depthWrite:false}));
  coin.name='WishingCoin'; ring.name='FountainRipple';
  ring.rotation.x=-Math.PI/2;
  scene.add(coin,ring);
  coin.visible=ring.visible=hands.visible=false;
  const {sin,cos,atan2}=Math;
  let tapped=false;

  function read(t,seated){
    const obj=seated?book:map;
    const q=gesture(state.action,t,.77);
    hands.visible=q>0;
    book.visible=seated; map.visible=!seated;
    hands.position.copy(model.position);
    hands.rotation.y=model.rotation.y;
    const page=sin(2*t);
    obj.scale.setScalar(q);
    obj.position.set(0,(seated?1.51:1.12)+q*(seated ? .39 : .46)+.015*page,(seated ? .78 : .49)+.315*q);
    obj.rotation.set(-.68+.038*page,Math.PI,.035*sin(t*1.8),'YXZ');
    head.rotation.set(q*(.43+.03*page),.135*sin(2.3*t)*q,-.05*q);
    for(const arm of arms){
      arm.rotation.x+=((seated?-1.88:-1.47)-arm.rotation.x)*q;
      arm.rotation.z+=(arm===armL?1:-1)*.13*q;
      arm.position.z=q*(seated ? .37 : .12);
    }
  }
  function tip(t){
    const q=gesture('hat',t,.64);
    // Reach around the outside of the hat and give the brim a small nudge.
    head.rotation.set(.16*q,.085*q,.09*q);
    armL.rotation.x=-2.88*q;
    armL.rotation.z=-.09-1.08*sin(q*Math.PI)-.20*q;
    armL.position.y+=.29*q+.052*sin(10*t)*q;
    armL.position.z=.125*q;
  }
  function pet(t,dx,dz,distance){
    const q=gesture('pet',t,.76),reach=gesture('pet',t,.91,.98)*ease((t-.16)/.42);
    const angle=atan2(dx,dz)-Math.asin(.46/distance)-model.rotation.y;
    const heading=model.rotation.y;
    // Turn at the feet. A short forward bow brings the hand over the crown.
    const stretch=distance-1.04;
    turn.rotation.set((.16+stretch*.31)*q,heading+atan2(sin(angle),cos(angle))*q,0,'YXZ');
    unwind.rotation.y=-heading;
    head.rotation.set(.32*q,.18*q,-.07*q);
    armL.rotation.x=.43*q;
    armR.rotation.x=-(1.24+stretch*.79+.09*sin(6*t))*reach;
    armR.rotation.z=.09*(1-reach)-.091*reach;
    armR.position.z=(.035+stretch*.5)*reach;
    return reach;
  }
  function toss(t,distance){
    const q=gesture('coin',t,.58);
    head.rotation.x=q*(.19-.43*sin(Math.PI*ease((t-.57)/1.38)));
    armR.rotation.x=-.96*q-1.32*ease((t-.5)/.33)*(1-ease((t-.83)/.8));
    if(t<.19||t>2.36) return;
    coin.scale.setScalar(ease((t-.19)/.27));
    if(t<.84){
      coin.visible=true;
      coin.position.set(0,-.779,.092);
      armR.localToWorld(coin.position);
      coin.rotation.set(0,0,.3);
      return;
    }
    const pos=player.position,yaw=model.rotation.y;
    const u=Math.min(1,(t-.84)/1.03);
    const endX=pos.x*1.19/distance, endZ=pos.z*1.19/distance;
    if(u<1){
      coin.visible=true;
      coin.position.set(THREE.MathUtils.lerp(pos.x+.59*cos(yaw)+.53*sin(yaw),endX,u),
        2.20*(1-u)+.72*u+4.9*u*(1-u),THREE.MathUtils.lerp(pos.z-.59*sin(yaw)+.53*cos(yaw),endZ,u));
      coin.rotation.set(u*17,0,.3+u*7);
    }else{
      const k=(t-1.87)/.49;
      ring.visible=true; ring.scale.setScalar(.06+.33*k);
      ring.position.set(endX,.73,endZ); ring.material.opacity=.9*(1-k);
    }
  }
  function update(dt,time,enabled,seated,walking,sheltering){
    const dx=cat.position.x-player.position.x,dz=cat.position.z-player.position.z;
    const distance=enabled ? Math.sqrt(dx*dx+dz*dz) : 0;
    const radius=enabled ? Math.sqrt(player.position.x**2+player.position.z**2) : 0;
    const facesBasin=radius>2.6 && radius<5.7 &&
      player.position.x*sin(model.rotation.y)+player.position.z*cos(model.rotation.y)<-radius*.64;
    stepTravelerActions(state,dt,enabled,seated,distance>=1&&distance<1.48,facesBasin,tapped,sheltering);
    tapped=false;
    hands.visible=ring.visible=coin.visible=false;
    turn.rotation.set(0,0,0); unwind.rotation.y=0;
    armL.position.y=1.63; armL.position.z=armR.position.z=0;
    head.rotation.set(0,0,0);
    const wind=(sin(time*3.4)+.45*sin(time*5.2))*(walking ? .16 : .058);
    plume.rotation.z=wind;
    scarfEnds.rotation.x=2.25*wind+(walking ? .73 : 0);
    switch(state.action){
      case 'hat': tip(state.elapsed); break;
      case 'map': case 'book': read(state.elapsed,seated); break;
      case 'pet': return pet(state.elapsed,dx,dz,distance);
      case 'coin': toss(state.elapsed,radius); break;
    }
    return 0;
  }
  function releaseGpu(){
    for(const m of [book,map,coin,ring]) m.geometry.dispose();
    coin.material.dispose();
    ring.material.dispose();
  }
  function detach(){
    player.add(model);
    turn.removeFromParent();
    hands.removeFromParent();
    coin.removeFromParent();
    ring.removeFromParent();
  }
  return {state,update,releaseGpu,detach,tap(){ tapped=true; }};
}
