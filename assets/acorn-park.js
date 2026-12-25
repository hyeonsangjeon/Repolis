// The two hazels flank the animals' paths. Larger trees reuse the town's
// instanced foliage, including its near-camera fade and seasonal colours.
import { workshop } from './fairground.js?v=1';
import { PARK, parkPoint } from './cycling.js?v=3';
import { createAcornGarden } from './acorn-garden.js?v=1';
import { createParkAnimals } from './park-animals.js?v=1';
import { createParkFriends, inClearing } from './park-friends.js?v=1';
const {sin,cos,PI,hypot,atan2}=Math;

export function parkTrees(compact){
  const trees=[];
  function at(kind,x,z,s){
    const p=parkPoint(x,z);
    trees.push([kind,p.x,p.z,s]);
  }
  for(const side of [-1,1]){
    at('citrus',5*side,-3,1.47);
    at('olive',9.6*side,2.7,1.38);
    at('cypress',9.7*side,.02,1.31);
    at('olive',3.3*side,-10,1.73);
    at('cypress',5.6*side,-8.2,1.32);
    at('citrus',4.2*side,14.6,1.26);
    if(!compact){
      at('olive',3.8*side,19.5,1.05);
      at('citrus',8.9*side,-6.2,1.52);
      at('cypress',1.1*side,-11.5,1.32);
      at('olive',8.6*side,6.69,.94);
    }
  }
  return trees;
}

export function createAcornPark(T,{scene,material,compact,reduced,signTexture,bench,colliders}){
  const root=new T.Group(),kit=workshop(T,compact),{put}=kit;
  root.name='AcornPark';
  root.position.set(PARK.x,0,PARK.z);root.rotation.y=PARK.yaw;
  scene.add(root);
  function block(x,z,r){colliders.push({...parkPoint(x,z),r});}
  // Low, broken edges let the seasonal grass or snow show through the lawn.
  const stones=[0xc38858,0xdca873,0xe6bc80,0xe2ad78,0xdf9860];
  for(let i=0;i<72;i++){
    const a=i*PI/36;
    for(let j=0;j<3;j++){
      const b=a+j*.031,r=6.79+j*.58;
      put('box',stones[(i*2+j*3)%5],r*sin(b),.008+.002*j,r*cos(b),r*.089,.058,.571,0,0,b);
    }
    for(const r of [6.39,8.35]){
      if(cos(a)>.93)continue;
      put('box',i%5?0xfae2ab:0xfff2c9,r*sin(a),.06,r*cos(a),r*.085,.115,.166,0,0,a);
    }
  }
  for(let i=0;i<21;i++)for(let j=-1;j<=1;j++){
    const z=8.44+i*.697;
    put('box',stones[(i*3+j+5)%5],j*.998+.23*sin(i*.42),.007,z,.986,.061,.682);
  }
  // Edged flower islands with a few seed heads along each side of the walk.
  for(const side of [-1,1]){
    for(let i=0;i<16;i++){
      const a=(.456+i*.154)*side;
      const x=8.98*sin(a),z=8.98*cos(a);
      put('bead',i%2?0x28674b:0x3d7950,x,.22,z,.756,.427,.694);
      for(let j=0;j<(compact?2:4);j++){
        const b=(a+j*2.45);
        put('gem',[0xffbd38,0xfe7072,0xfff4cd,0xa887dc][i%4],x+sin(b)*.46,.568+.093*cos(b),z+.394*cos(b),.165,.183,.16);
      }
    }
    for(const z of [9.25,15.85,21.45]){
      const x=2.04*side,wood=0x693d2e;
      put('box',wood,x,.713,z,.154,1.426,.154);
      put('taper',0xb57631,x,1.372,z,.244,.217,.244);
      put('taper',0x1ffd77b,x,1.693,z,.197,.44,.197);
      put('cap',0x185e57,x,2.023,z,.294,.286,.294);
      put('gem',0xf7c85e,x,2.211,z,.081);
      block(x,z,.22);
    }
    const p=parkPoint(5.23*side,2.48);
    bench(p.x,p.z,PARK.yaw+atan2(-side*5.23,-2.48));
    block(side*5,-3,.45);
  }
  for(const [x,z,r] of [[-1.97,-4.12,1.36],[3.15,-4.08,1.04],[2.45,-1.6,.56]])block(x,z,r);
  const sx=3.98,sz=9.14;
  for(const dx of [-1.1,1.1])put('box',0x703c1d,sx+dx,.856,sz,.132,1.712,.143);
  put('box',0x844525,sx,1.455,sz,3.014,1.04,.18);
  put('box',0x19574c,sx,2.04,sz,3.252,.148,.478);
  put('oval',0xe5a14c,sx,2.268,sz,.191,.229,.184);
  put('bead',0x804725,sx,2.371,sz,.228,.151,.217);
  put('gem',0x589330,sx+.18,2.492,sz,.195,.093,.048,.484);
  const sign=new T.Mesh(new T.PlaneGeometry(2.914,.926),new T.MeshBasicMaterial({
    map:signTexture('도토리 공원 · Acorn Park',0x25735c),transparent:true
  }));
  sign.position.set(sx,1.455,sz+.102);root.add(sign);
  kit.batch(root,'HazelWalk',material,true);kit.dispose();
  createAcornGarden(T,{root,material,compact});
  const animals=createParkAnimals(T,{root,material,compact,reduced});
  const friends=createParkFriends(T,{root,material,compact,reduced});
  const c=cos(PARK.yaw),s=sin(PARK.yaw);
  function nearby(player){
    const x=player.x-PARK.x,z=player.z-PARK.z;
    return root.visible&&inClearing(x*c-z*s,x*s+z*c);
  }
  return {root,nearby,meal:friends.clock,update(t,player,eye,dt=0){
    if(!root.visible)return;
    const d2=(eye.x-PARK.x)**2+(eye.z-PARK.z)**2;
    friends.update(t,dt,d2);
    if(d2>64**2)return;
    const x=player.x-PARK.x,z=player.z-PARK.z;
    animals.update(t,x*c-z*s,x*s+z*c);
  }};
}
