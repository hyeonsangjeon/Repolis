import * as T from 'three';
import {assembly} from './plaza.js?v=5';
import {scales} from './lagoon-fish-art.js?v=1';
import {townGeometry} from './town-art.js?v=2';

const honey=0xffbc48,wood=0x713633,teal=0x11545c,ink=0x29233b,cream=0xfff0c6,red=0xe33129;
const tau=Math.PI*2;
function kit(){
  const {add,finish}=assembly();
  return {add,finish,
    box:(color,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),color,x,y,z),
    post:(color,x,y,z,r,h,b=r,n=10)=>add(new T.CylinderGeometry(r,b,h,n),color,x,y,z),
    oval:(color,x,y,z,w,h,d,a=0,t=0,n=10)=>{
      add(new T.SphereGeometry(1,n,Math.ceil(n*.65)).scale(w,h,d).rotateZ(a).rotateY(t),color,x,y,z);
    }
  };
}

// The close-up has an articulated tail and scale patterns on both flanks.
export function prizeFish(id,lit){
  const {top,side,fin,edge,pearl,h,fan,spots}=scales[id];
  const body=kit(),tail=kit();
  const flank=new T.SphereGeometry(1,36,22).scale(1,h,.48);
  const count=flank.attributes.position.count;
  body.add(flank,side);
  for(const s of [-1,1]){
    const yaw=-s*.38;
    body.oval(cream,-.621,.047,.352*s,.231,.243,.072,0,yaw,18);
    body.oval(ink,-.656,.046,.397*s,.194,.211,.08,0,yaw,18);
    body.oval(0xffffff,-.711,.118,.465*s,.064,.067,.039,0,yaw);
    body.oval(0xffedb6,-.59,-.027,.504*s,.032,.033,.02);
    body.oval(0xff8274,-.44,-.163,.411*s,.13,.058,.024,-.13,yaw);
    const mouth=[[-.986,-.07,.094],[-.96,-.126,.128],[-.923,-.135,.181],[-.875,-.079,.245]];
    const path=new T.CatmullRomCurve3(mouth.map(([x,y,z])=>new T.Vector3(x,y,z*s)));
    body.add(new T.TubeGeometry(path,9,.017,5),ink);
    body.oval(fin,.16,-h*.33,.48*s,.33,.127,.061,-.45,-s*.24,12);
    body.oval(edge,.122,-h*.25,.513*s,.288,.094,.055,-.45,-s*.24,12);
    // Small curved decals following the scales on both sides of the fish.
    for(const [x,y,r] of spots){
      // Concentric rings also follow the belly between centre and edge.
      // A single fan cuts through the large spots on the pearl koi.
      const shape=new T.RingGeometry(0,r,20,r>.16?6:3);
      const p=shape.attributes.position;
      for(let i=0;i<p.count;i++){
        const star=id==='comet'?1-.75*Math.abs(Math.sin((i%21)*tau/10)):1;
        let u=x+p.getX(i)*star,v=y+p.getY(i)*star/h;
        const limit=Math.max(1,Math.hypot(u,v)/.982);
        u/=limit;v/=limit;
        p.setXYZ(i,u,v*h,s*.48*Math.sqrt(Math.max(.01,1.02-u*u-v*v)));
      }
      if(s<0)for(let i=0;i<shape.index.count;i+=3){
        const a=shape.index.array;
        [a[i],a[i+1]]=[a[i+1],a[i]];
      }
      shape.computeVertexNormals();body.add(shape,pearl);
    }
    if(id==='moon'){
      const crescent=new T.TorusGeometry(.175,.057,6,24,4.5);
      const p=crescent.attributes.position;
      for(let i=0;i<p.count;i++){
        const f=(i%25)/24,k=Math.sin(f*Math.PI);
        p.setXYZ(i,T.MathUtils.lerp(.175*Math.cos(f*4.5),p.getX(i),k),
          T.MathUtils.lerp(.175*Math.sin(f*4.5),p.getY(i),k),p.getZ(i)*k);
      }
      body.add(crescent.rotateZ(.39),pearl,.222,.123,s*.48);
    }
    // Two gilded lobes with fine ray-like folds.
    const a=s*.59;
    tail.oval(fin,.408,s*.225*fan,0,.546,.208*fan,.101,a,0,16);
    tail.oval(edge,.384,s*.282*fan,0,.478,.178*fan,.11,a,0,16);
    for(const k of [-1,1])tail.oval(0xffdf9c,.391,s*.246*fan,k*.096,.303,.019,.022,a);
  }
  body.oval(fin,.14,h*.836,0,.46,.246,.09,.31,0,15);
  body.oval(edge,.131,h*.812,0,.41,.204,.117,.33,0,15);
  body.oval(fin,.22,-h*.84,0,.356,.163,.084,-.46,0,12);
  body.oval(0xffe9ba,-.966,-.038,0,.067,.057,.123);
  const g=body.finish();
  const rgb=g.attributes.color;
  const shade=new T.Color(),a=new T.Color(top),b=new T.Color(side),c=new T.Color(0xfff5ce);
  for(let i=0;i<count;i++){
    const y=g.attributes.position.getY(i)/h;
    if(y>0)shade.lerpColors(b,a,y);
    else shade.lerpColors(b,c,Math.min(1,-y*1.35));
    rgb.setXYZ(i,shade.r,shade.g,shade.b);
  }
  const root=new T.Mesh(g,lit),plume=new T.Mesh(tail.finish(),lit);
  plume.position.x=.77;root.add(plume);
  return {root,plume};
}

// Seen from the pier, each returning fish only spans a few dozen pixels.
// Bake the markings and glints into a single mesh. The visible cheek
// always faces the camera.
export function pierFish(id){
  const {side,fin,edge,pearl,h,fan,spots}=scales[id],b=kit();
  b.oval(side,0,0,0,1,h,.47,0,0,12);
  b.oval(edge,.13,h*.82,0,.44,.21,.1,.24);
  b.oval(fin,.17,-h*.22,.43,.32,.131,.085,-.46);
  for(const s of [-1,1]){
    b.oval(fin,1.11,s*.228*fan,0,.521,.21*fan,.12,s*.55);
    b.oval(edge,1.12,s*.241*fan,0,.371,.116*fan,.13,s*.55);
  }
  for(const [x,y,r] of spots)
    b.oval(pearl,x,y*h,.475*Math.sqrt(1-x*x-y*y),r,r,r*.62,0,0,6);
  if(id==='moon')b.add(new T.TorusGeometry(.169,.065,4,12,4.47).rotateZ(.42),pearl,.2,.1,.466);
  b.oval(cream,-.59,.076,.361,.255,.259,.069);
  b.oval(ink,-.624,.076,.4,.198,.213,.061);
  b.oval(0xffffff,-.68,.152,.461,.069,.069,.026,0,0,6);
  b.oval(0xff8978,-.4,-.116,.434,.148,.069,.028);
  return b.finish();
}

export function pontoon(){
  const b=kit();
  b.box(wood,0,.24,9.36,8.1,.34,6.24);
  b.box(teal,0,.35,6.24,8.1,.13,.06);
  b.box(honey,0,.4,6.195,8.1,.016,.021);
  const stains=[0xc7763c,0xb95e3b,0xd47e47,0xcd7446,0xd78a50];
  for(let j=0;j<13;j++){
    const z=6.46+j*.48;
    b.box(stains[j%5],0,.429,z,8.16,.096,.461);
    b.box(0xe79352,0,.477,z-.20,8.15,.002,.023);
    const seam=j%3===0?.86:j%3===1?-2.49:2.72;
    b.box(wood,seam,.477,z,.015,.002,.46);
    for(const x of [-3.84,-1.6,1.6,3.84,seam-.068,seam+.068]){
      b.post(wood,x,.477,z+.062,.029,.009,.03,6);
    }
    for(let k=-2;k<=2;k++){
      b.box(j%2?0xa45132:0xe59254,k*1.62,.48,z+.14*Math.sin(k+1.7*j),1+.48*Math.sin(4*k+j),.002,.012);
    }
  }
  for(const s of [-1,1]){
    for(const z of [6.47,8.87]){
      const x=s*3.85;
      b.post(wood,x,.543,z,.195,1.2,.213);
      for(let i=0;i<4;i++)b.post(i%2?0xecaa58:0xd88843,x,.675+i*.046,z,.212,.045);
      b.post(teal,x,1.101,z,.243,.12);
      b.post(honey,x,1.173,z,.243,.035);
    }
  }
  return b.finish();
}

export function lamppost(){
  // The pier and fishing scene dispose their own meshes when a round
  // ends. Keep the library's source buffers out of those lifetimes.
  const lamp=townGeometry('V_Lamp');
  if(lamp)return lamp.clone();
  const b=kit();
  b.post(wood,0,.44,0,.164,.885,.185);
  for(let j=0;j<4;j++)b.post(j%2?0xd99142:0xffcb7d,0,.33+j*.054,0,.195,.053);
  b.post(honey,0,.829,0,.24,.058);
  b.post(teal,0,.925,0,.29,.144,.226,6);
  b.post(0xffe285,0,1.31,0,.291,.66,.251,6);
  for(let j=0;j<6;j++){
    const a=j*tau/6;
    b.post(teal,.276*Math.cos(a),1.312,.276*Math.sin(a),.024,.682,.024,5);
  }
  b.post(honey,0,1.655,0,.41,.055,.393,6);
  b.post(teal,0,1.809,0,.092,.276,.405,6);
  b.oval(honey,0,1.967,0,.085,.103,.085);
  return b.finish();
}

export function flowerbox(){
  const b=kit();
  b.box(teal,0,.16,0,1.56,.32,.62);
  b.box(0x127676,0,.252,0,1.61,.113,.668);
  b.box(honey,0,.311,0,1.636,.032,.675);
  for(let j=0;j<16;j++){
    const x=(j%8-3.5)*.18,z=j<8?.108:-.107,y=.35+.056*Math.sin(j*2.91);
    b.add(new T.IcosahedronGeometry(.19),j%3?0x1b8056:0x66a34a,x,y-.039,z);
    if(j%4===1)continue;
    const tint=[0xff7773,cream,0xffc851,0xd22a48,cream][j%5];
    for(let k=0;k<5;k++){
      const a=tau*k/5;
      b.add(new T.IcosahedronGeometry(.065),tint,x+.075*Math.cos(a),y+.124+.05*Math.sin(a),z+.051*Math.sin(a));
    }
    b.oval(honey,x,y+.143,z+.018,.055,.05,.054,0,0,6);
  }
  return b.finish();
}

// A wicker creel with a coiled line and a spare cork float.
export function creel(){
  const basket=townGeometry('V_Creel');
  if(basket)return basket.clone();
  const b=kit();
  for(let i=0;i<10;i++){
    const r=.312+.074*Math.sin(i*.33);
    b.post(i%2?0xe79a46:0xc76935,0,.052+i*.054,0,r,.059);
  }
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    b.post(0xb0612a,.353*Math.sin(a),.296,.353*Math.cos(a),.019,.445);
  }
  b.post(teal,0,.58,0,.362,.069);
  b.post(honey,0,.615,0,.304,.017);
  b.post(wood,0,.625,0,.261,.014);
  b.add(new T.TorusGeometry(.338,.022,6,20,Math.PI),0xba6630,0,.599,0);
  for(let i=0;i<3;i++)b.add(new T.TorusGeometry(.254,.029,6,16).rotateX(-1.57),cream,.452,.038+i*.053,.275);
  b.oval(red,.449,.16,.288,.11,.148,.11);
  b.post(cream,.449,.14,.288,.121,.061);
  return b.finish();
}

export function bambooRod(){
  const rod=townGeometry('V_Rod');
  if(rod)return rod.clone();
  const b=kit();
  const shaft=(z,length,r0,r1,color)=>b.add(new T.CylinderGeometry(r1,r0,length,9).rotateX(Math.PI/2),color,0,0,z);
  shaft(-.04,.586,.061,.049,wood);
  shaft(1.29,2.08,.048,.014,teal);
  for(const z of [-.33,-.16,.12,.26,.778,1.256,1.784,2.265]){
    const r=z<.3?.067:.059-z*.016;
    shaft(z,.049,r,r,honey);shaft(z+.04,.024,r,r,red);
  }
  for(const s of [-1,1])b.add(new T.CylinderGeometry(.13,.13,.065,12).rotateZ(Math.PI/2),s>0?teal:honey,s*.043,-.109,.215);
  b.add(new T.TorusGeometry(.047,.014,5,10).rotateY(Math.PI/2),honey,0,-.039,2.32);
  return b.finish();
}

export function cork(){
  const float=townGeometry('V_Cork');
  if(float)return float.clone();
  const b=kit();
  b.oval(red,0,.139,0,.183,.242,.183,0,0,18);
  b.post(cream,0,.131,0,.185,.105,.183,18);
  b.post(ink,0,.446,0,.029,.195);
  b.oval(honey,0,.56,0,.076,.076,.076);
  return b.finish();
}

export function lilies(){
  const b=kit();
  for(const [x,z,r] of [[0,0,.41],[.53,.32,.27],[-.21,.63,.26],[.23,-.57,.22],[-.59,-.24,.25]]){
    const azimuth=x*2+z;
    b.add(new T.CircleGeometry(r,17,azimuth,5.88).rotateX(-Math.PI/2),0x67bc6d,x,.038,z);
    b.add(new T.CircleGeometry(r*.92,17,azimuth,5.88).rotateX(-Math.PI/2),0x1b815b,x,.043,z);
    if(!x||x===.53){
      for(let j=0;j<10;j++){
        const a=tau*j/10;
        b.oval(j%2?0xff907e:0xffdea1,x+.098*Math.cos(a),.125,z-.098*Math.sin(a),.133,.042,.06,.52,a,6);
      }
      b.oval(honey,x,.186,z,.086,.092,.086);
    }
  }
  return b.finish();
}

export function lanterns(){
  const b=kit();
  for(const [x,z,s] of [[0,0,1],[.533,.507,.79],[.58,-.671,.66]]){
    b.post(red,x,.083,z,.338*s,.139,.225*s,8);
    b.post(honey,x,.164,z,.343*s,.039,.352*s,8);
    b.post(0xffe496,x,.167+.254*s,z,.179*s,.476*s,.18*s,7);
    b.post(0xea542f,x,.185+.474*s,z,.204*s,.052,.196*s,7);
    b.oval(cream,x,.177+.52*s,z,.05,.116,.05);
  }
  return b.finish();
}
