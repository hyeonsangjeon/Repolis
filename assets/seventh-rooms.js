// Only the room being visited exists. The town keeps its own camera, lights and
// residents. Static pieces share a vertex-painted batch, including their trim.
import {borrowVega} from './town-scholars.js?v=1';
import * as THREE from 'three';
import {assembly} from './plaza.js?v=5';

const {sin,cos,PI}=Math, tau=2*PI;
const wood=0x994e2c, oak=0xc77842, honey=0xf0a354, dark=0x472437, ink=0x182442,
  pine=0x13585c, jade=0x279484, brass=0xffc158, linen=0xffecba, red=0xc53944;
const bindings=[0xc53e48,0x107475,0xe58a2a,0x3c4575,0x773352,0x3e966d,0xb33c2a];
const point=(x,y,z)=>new THREE.Vector3(x,y,z);
function randomStream(){
  let seed=7213;
  return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296;};
}

// Short-lived solid shapes are consumed by assembly.add, never scene nodes.
function forms(compact){
  const batch=assembly(),up=point(0,1,0),q=new THREE.Quaternion(),v=point();
  function box(c,x,y,z,w,h,d,a=0,tilt=0,turn=0){
    const geo=new THREE.BoxGeometry(w,h,d);
    if(a)geo.rotateZ(a);
    if(tilt)geo.rotateX(tilt);
    if(turn)geo.rotateY(turn);
    batch.add(geo,c,x,y,z);
  }
  function ball(c,x,y,z,w,h=w,d=w,a=0){
    const geo=new THREE.SphereGeometry(1,compact?7:10,compact?4:6).scale(w,h,d);
    if(a)geo.rotateZ(a);
    batch.add(geo,c,x,y,z);
  }
  function post(c,x,y,z,r,h,base=r,n=compact?10:14){
    batch.add(new THREE.CylinderGeometry(r,base,h,n),c,x,y,z);
  }
  function rod(c,x,y,z,X,Y,Z,r,end=r,n=8){
    v.set(X-x,Y-y,Z-z);
    const length=v.length();
    q.setFromUnitVectors(up,v.normalize());
    batch.add(new THREE.CylinderGeometry(end,r,length,n).applyQuaternion(q),c,(X+x)/2,(Y+y)/2,(Z+z)/2);
  }
  function ring(c,x,y,z,r,t,tilt=0,arc=tau){
    const geo=new THREE.TorusGeometry(r,t,compact?4:6,r>1?48:24,arc);
    if(tilt)geo.rotateX(tilt);
    batch.add(geo,c,x,y,z);
  }
  function star(c,x,y,z,r){
    const shape=new THREE.Shape();
    for(let i=0;i<10;i++){
      const a=i*PI/5,s=i%2?.46*r:r;
      if(!i)shape.moveTo(0,r);else shape.lineTo(-s*sin(a),s*cos(a));
    }
    shape.closePath();
    batch.add(new THREE.ShapeGeometry(shape),c,x,y,z);
  }
  // Folded leaves are much cheaper than ellipsoids in a dense greenhouse.
  function leaf(c,x,y,z,h,a,turn=0){
    const g=new THREE.OctahedronGeometry(1).scale(.421*h,h,.162*h);
    const v=g.getAttribute('position');
    for(let i=0;i<v.count;i++){
      if(v.getY(i)>0)v.setZ(i,.229*h);
      if(v.getX(i))v.setY(i,-.177*h);
    }
    g.computeVertexNormals();
    batch.add(g.rotateY(turn).rotateZ(a),c,x,y,z);
  }
  return {...batch,box,ball,post,rod,ring,star,leaf};
}

function disc(ctx,color,x,y,r){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill();
}
function path(ctx,color,points){
  ctx.fillStyle=color;ctx.beginPath();
  for(const [x,y] of points)ctx.lineTo(x,y);
  ctx.closePath();ctx.fill();
}

// Paint a view beyond the glass. Coordinates are normalized to a 512-high
// canvas so the greenhouse can have a much wider view than the round dome.
function landscape(ctx,w,night,dome){
  const rand=randomStream(),twilight=dome||night;
  const sky=ctx.createLinearGradient(0,0,0,512);
  const stops=dome?['#0c143e','#374aaf','#a76bb2','#ffb97b']:night?
    ['#13275c','#3569ae','#b475a3','#ffbc80']:['#168eb3','#8dd9dc','#ffe6b4','#ffc77d'];
  stops.forEach((c,i)=>sky.addColorStop(i*.25,c));
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,512);
  if(twilight){
    for(let i=0;i<(dome?700:250);i++){
      const x=rand()*w,y=rand()*330,r=rand()**3*1.9+.35;
      disc(ctx,'#f7eddcbd',x,y,r);
      if(i%16===0){
        path(ctx,'#ffffe7',[[x-5,y],[x-1,y-1],[x,y-8],[x+1,y-1],[x+5,y],[x+1,y+1],[x,y+8],[x-1,y+1]]);
      }
    }
  }
  const X=w*.69,Y=dome?144:202;
  const glow=ctx.createRadialGradient(X,Y,4,X,Y,108);
  glow.addColorStop(0,'#ffffd8');glow.addColorStop(.4,'#ffcf8760');glow.addColorStop(1,'#fff4a900');
  disc(ctx,glow,X,Y,108);
  ctx.fillStyle='#ffefb6';ctx.beginPath();
  if(dome){
    ctx.arc(X,Y,36,-.28*PI,1.28*PI);
    ctx.bezierCurveTo(X-30,Y+13,X+30,Y+13,X+22.95,Y-27.74);
  }else ctx.arc(X,Y,twilight?21:38,0,tau);
  ctx.fill();
  for(let i=0;i<3;i++){
    const tint=twilight?['#4c518f','#303866','#1c264e']:['#93aabd','#629aa9','#317480'];
    const pts=[[0,512]];
    for(let x=0;x<=w+32;x+=32)pts.push([x,(dome?355:275)+i*48+sin(x/90+i*3)*32+rand()*48]);
    path(ctx,tint[i],pts.concat([[w,512]]));
    if(i===0)for(let k=2;k<pts.length-1;k++){
      const [x,y]=pts[k];
      if(y<pts[k-1][1]&&y<pts[k+1][1]){
        path(ctx,'#fff0c75e',[[x,y],[x+21,y+(pts[k+1][1]-y)*.65],[x+6,y+12],[x,y+20],[x-6,y+13],[x-14,y+(pts[k-1][1]-y)*.44]]);
      }
    }
  }
  for(let i=0;i<48;i++){
    const x=rand()*w,y=rand()*100+395,s=rand()*52+8;
    for(let k=0;k<3;k++){
      const Y=y-k*s*.42,R=s*(1-k*.21)*.64;
      path(ctx,twilight?'#182442':'#154865',[[x-R,Y],[x,Y-s],[x+R,Y]]);
    }
  }
  for(let i=0;i<w/50;i++){
    const x=i*53+rand()*16,y=(dome?470:410)+rand()*65;
    ctx.fillStyle=twilight?'#293155':'#c37b59';ctx.fillRect(x+11,y-22,6,31);
    ctx.fillStyle=twilight?'#161d3e':'#785b67';ctx.fillRect(x-22,y,44,100);
    path(ctx,twilight?'#121831':'#a64b35',[[x-28,y],[x,y-24],[x+28,y]]);
    path(ctx,twilight?'#96aedb':'#ffbf82',[[x-28,y],[x,y-25],[x+28,y],[x,y-20]]);
    disc(ctx,'#ffce82',x,y-7,3);
    for(const d of [-11,11]){
      const halo=ctx.createRadialGradient(x+d,y+17,2,x+d,y+17,18);
      halo.addColorStop(0,'#ffc054a0');halo.addColorStop(1,'#ffa13b00');
      disc(ctx,halo,x+d,y+17,18);
      ctx.fillStyle='#fff6a0';ctx.fillRect(x+d-3,y+12,6,9);
    }
  }
  const falloff=ctx.createRadialGradient(w*.5,255,80,w*.5,255,w*.53);
  falloff.addColorStop(0,'#22184500');falloff.addColorStop(.88,'#26102d42');falloff.addColorStop(1,'#26102dc0');
  ctx.fillStyle=falloff;ctx.fillRect(0,0,w,512);
}

function tapestry(ctx,id){
  const field={rin:'#a2393d',nari:'#147571',vega:'#293673'}[id];
  ctx.translate(256,256);
  disc(ctx,'#612738',0,0,255);disc(ctx,'#d39a47',0,0,251);disc(ctx,field,0,0,247);
  for(const [r,width] of [[241,3],[199,4],[190,2],[168,2],[124,4],[69,2]]){
    ctx.lineWidth=width;ctx.strokeStyle='#efbc68';ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
  }
  for(let i=0;i<48;i++){
    ctx.rotate(tau/48);
    path(ctx,i%2?'#efad52':'#ffe3a2',[[0,202],[-9,220],[0,237],[9,220]]);
    if(i%2){
      disc(ctx,field,0,220,4);
      path(ctx,'#e6a34b',[[0,127],[-7,145],[0,163],[7,145]]);
    }
    if(i%4===0)path(ctx,'#ffd590',[[0,69],[-9,81],[0,120],[9,81]]);
  }
  for(let i=0;i<8;i++){
    ctx.rotate(tau/8);path(ctx,'#edb958',[[0,-5],[-12,27],[0,61],[12,27]]);
  }
  for(let i=-256;i<=256;i+=3){
    const x=Math.sqrt(65536-i*i);
    ctx.fillStyle='#66272c20';ctx.fillRect(-x,i,x*2,1);
  }
}

// Wood grain, woven rug and ambient occlusion share one map. Shadows are
// recorded at furniture feet as the room is built, without extra draws.
function parquet(r,contacts){
  const floor=r.art(1,ctx=>{
    const tint=r.id==='vega'?['#593647','#714354','#7d494e']:['#9b502f','#ba6539','#ce7a46'];
    const rand=randomStream(),k=512/12;
    ctx.fillStyle='#3c1827';ctx.fillRect(0,0,512,512);
    for(let j=0;j<22;j++){
      const y=j*24,cut=(2+j%3)*86;
      for(const [x,width] of [[0,cut],[cut,512-cut]]){
        ctx.fillStyle=tint[(j+(x?1:0))%3];ctx.fillRect(x+.5,y+.5,width-1,23);
        ctx.fillStyle='#ffcc7466';ctx.fillRect(x+.5,y+.5,width-1,.97);
        for(let i=0;i<32;i++){
          ctx.fillStyle=i%2?'#3b0e1314':'#ffb86214';
          ctx.fillRect(x+rand()*.88*width,y+rand()*23,rand()*.12*width,.669);
        }
        for(const u of [x+3,x+width-3])disc(ctx,'#612c23',u,y+18,.81);
      }
    }
    ctx.translate(256,3.07*k);
    function pool(x,z,a,b,first,last='#2e0a2200'){
      ctx.save();ctx.translate(x*k,z*k);ctx.scale(a*k,b*k);
      const tint=ctx.createRadialGradient(0,0,0,0,0,1);
      tint.addColorStop(0,first);tint.addColorStop(1,last);
      disc(ctx,tint,0,0,1);ctx.restore();
    }
    pool(0,1.02,3.51,3.5,'#240e19');
    ctx.save();ctx.translate(-3.225*k,(1.02-3.225)*k);ctx.scale(6.45/12,6.45/12);
    tapestry(ctx,r.id);
    ctx.restore();
    pool(0,.74,6.88,6.11,'#ffefc80a','#1d0827bc');
    pool(0,-1.464,3.72,1.128,'#66aaff3d');
    for(const s of [-1,1])pool(s*2.85,-.05,1.842,1.69,'#ffc2594a');
    for(const [x,z,w,d] of contacts)pool(x,z,w/2,d/2,'#12071acf');
  },12,12,r.compact?512:1024);
  floor.position.set(0,.009,2.93);floor.rotation.x=-PI/2;
}

function windowView(r){
  const {wall:w,id,art,night}=r,vega=id==='vega',nari=id==='nari';
  const radius=vega?2.7:nari?5.25:2.35,bottom=vega?.48:1.13;
  const h=vega?5.4:4.53,mid=bottom+h/2,z=-3.018;
  const pane=art(vega?0.995:nari?2.32:1.035,(ctx,W)=>{
    if(vega)ctx.arc(W/2,256,256,0,tau);
    else if(!nari){
      ctx.arc(W/2,W/2,W/2,PI,tau);ctx.lineTo(W,512);ctx.lineTo(0,512);
    }else ctx.rect(0,0,W,512);
    ctx.clip();landscape(ctx,W,night,vega);
  },2*radius,h);
  pane.position.set(0,mid,z);
  if(vega){
    for(const [rad,t,c] of [[2.85,.21,ink],[2.77,.052,brass],[2.62,.082,wood],[2.54,.032,honey]]){
      w.ring(c,0,mid,z+.116,rad,t);
    }
    for(let i=0;i<48;i++){
      const a=i*tau/48;
      w.box(brass,2.68*cos(a),mid+2.68*sin(a),z+.17,i%4?.06:.16,.023,.03,a);
      if(i%4===0)w.star(linen,2.93*cos(a),mid+2.93*sin(a),z+.255,.116);
    }
  }else{
    const frame=nari?pine:wood;
    for(let i=-4;i<=4;i++){
      const x=i*radius/4;
      const H=nari?h:h-radius+Math.sqrt(radius*radius-x*x);
      w.box(frame,x,bottom+H*.5,z+.04,.093,H,.127);
      w.box(honey,x-.032,bottom+H*.5,z+.109,.014,H,.018);
    }
    if(nari){
      for(const y of [1.23,2.52,4.07,5.6])w.box(pine,0,y,z+.061,10.6,.08,.137);
      for(const s of [-1,1])for(let i=0;i<4;i++){
        const x=s*(i+.5)*radius/4;
        w.rod(jade,x-.64,4.07,z+.118,x+.64,5.58,z+.118,.031);
        w.rod(jade,x+.64,4.07,z+.118,x-.64,5.58,z+.118,.031);
      }
    }else{
      const Y=bottom+h-radius;
      w.ring(dark,0,Y,z+.084,radius+.07,.15,0,PI);
      w.ring(brass,0,Y,z+.178,radius-.024,.043,0,PI);
      w.box(wood,0,Y,z+.09,radius*2,.085,.12);
      w.box(wood,0,(Y+bottom)/2,z+.09,radius*2,.057,.12);
      for(const s of [-1,1]){
        w.box(0x8f2733,s*2.328,3.26,-2.908,.55,4.14,.176);
        for(let i=0;i<4;i++){
          const x=s*(2.45-i*.13);
          w.ball(i%2?0x922839:0xc5494d,x+s*.04*i,4.265,-2.68,.22,1.633,.168,-s*(.112+i*.07));
          w.ball(i%2?0x7f2238:0xb63946,x,1.88,-2.57,.19,1.203,.145,s*(.08+i*.052));
        }
        w.post(brass,s*2.29,2.86,-2.621,.385,.147);
        w.rod(brass,s*2.317,2.881,-2.309,s*2.111,2.582,-2.326,.019);
        w.post(brass,s*2.111,2.481,-2.326,.045,.22,.099);
      }
    }
    w.box(dark,0,bottom-.017,z+.16,radius*2+.3,.14,.54);
    w.box(honey,0,bottom+.061,z+.16,radius*2+.35,.04,.575);
  }
}

function shell(r){
  const {wall:w,id}=r,nari=id==='nari',vega=id==='vega';
  const trim=nari?pine:vega?ink:dark,fill=nari?0x267171:vega?0x24295a:0x9d553c;
  w.box(fill,0,3.18,-3.18,12.3,6.5,.24);
  w.box(trim,0,6.38,1,12.3,.22,12);
  w.box(dark,0,-.18,2,12,.25,12);
  for(const s of [-1,1]){
    w.box(fill,s*5.93,3.18,2,.24,6.5,11);
    w.box(trim,s*5.77,.52,1,.17,1.12,10);
    w.box(honey,s*5.66,1.04,1,.18,.07,10);
    for(let i=0;i<5;i++){
      const z=i*2.3-2.9;
      w.box(trim,s*5.63,3.12,z,.29,6.35,.3);
      w.box(vega?wood:oak,s*5.61,3.14,z+.14,.033,6.21,.029);
      w.box(brass,s*5.6,1.87,z,.39,.093,.4);
      w.rod(trim,s*5.61,4.25,z,s*3.04,6.23,z,.18);
    }
  }
  w.box(trim,0,6.12,-2.91,11.45,.25,.41);
  w.box(honey,0,5.99,-2.91,11.45,.053,.47);
  w.box(trim,0,.49,-2.94,11.8,1.02,.31);
  for(let i=-13;i<=13;i++){
    w.box(fill,i*.421,.51,-2.77,.37,.88,.066);
    w.box(brass,i*.421,.65,-2.721,.105,.105,.04,PI/4);
  }
  windowView(r);
  if(!vega){
    // Hand-strung lights with a sag between the window hooks.
    let y=4.96;
    for(let i=1;i<=16;i++){
      const t=i/16,x=6*t-3,Y=4.96-1.071*sin(PI*t);
      w.rod(dark,x-.375,y,-2.172,x,Y,-2.172,.013);
      const len=i%2?.101:.188;
      w.rod(brass,x,Y,-2.172,x,Y-len,-2.172,.021);
      const c=i%4===0?0xffec97:i%2===0?0xff8f57:0xffefbf;
      r.bright.ball(c,x,Y-len-.046,-2.172,.059,.075,.059);
      if(i%4===0)r.glow(x,Y-len-.046,-2.096,.936,.77,c);
      y=Y;
    }
  }
}

function pendant(r,x,base,z,scale=1){
  const {wall:w,bright:e}=r;
  const y=base+.35*scale;
  w.rod(dark,x,6.3,z,x,y+.57*scale,z,.022);
  w.post(brass,x,y+.5*scale,z,.07*scale,.17*scale);
  w.post(pine,x,y+.32*scale,z,.118*scale,.24*scale,.371*scale);
  e.post(0xffdb85,x,y,z,.224*scale,.48*scale,.16*scale);
  w.post(brass,x,y+.218*scale,z,.37*scale,.046*scale);
  for(const s of [-1,1])w.rod(brass,x+s*.169*scale,y-.215*scale,z,x+s*.243*scale,y+.24*scale,z,.021*scale);
  w.post(wood,x,y-.23*scale,z,.21*scale,.092*scale,.144*scale);
  w.ball(brass,x,y-.343*scale,z,.074*scale,.128*scale,.074*scale);
  r.glow(x,y,z+.21*scale,2.5*scale);
}

function table(r,c,x,y,z,w,d){
  const p=r.wall;
  for(const s of [-1,1]){
    const X=x+s*(w*.5-.163);
    for(const t of [-1,1]){
      const Z=z+t*(d*.5-.16);
      p.post(c,X,(y-.12)*.5,Z,.087,y-.13,.152);
      for(const j of [.12,y-.26])p.post(brass,X,j,Z,.146,.078);
      r.shade(X,Z,.817,.719);
    }
    p.box(dark,X,.245,z,.18,.142,d-.22);
  }
  p.box(c,x,y-.249,z,w-.22,.301,d-.22);
  for(let i=-1;i<=1;i++){
    const X=x+i*w*.286;
    p.box(dark,X,y-.27,z+d*.5-.105,w*.28,.201,.03);
    p.box(c,X,y-.268,z+d*.5-.085,w*.256,.159,.023);
    p.ball(brass,X,y-.27,z+d*.5-.038,.044);
  }
  p.box(honey,x,y-.134,z,w+.012,.052,d+.012);
  p.box(oak,x,y-.059,z,w,.118,d);
  for(const s of [-1,0,1])r.shade(x+.285*s*w,z,w*.826,d*1.71);
}

function books(r,x,y,z,n){
  if(y<.08)r.shade(x,z,1.653,1.153);
  for(let i=0;i<n;i++){
    const c=bindings[(i+2*n)%bindings.length];
    const X=x+.09*sin(i*2),Y=y+.165*i;
    for(const h of [.017,.142])r.wall.box(c,X,Y+h,z,.71,.032,.474);
    r.wall.box(linen,X,Y+.079,z,.639,.104,.455);
    r.wall.box(c,X-.312,Y+.08,z,.078,.122,.473);
  }
}

function shelf(r,x,base,z,tiers){
  const {wall:w,id,rng}=r,back=id==='vega'?ink:dark;
  const top=base+.846*tiers;
  r.shade(x,z+.547,4.65,2.1);
  w.box(wood,x,base*.5,z+.25,2.44,base,.72);
  w.box(back,x,(base+top)/2,z,2.43,top-base,.51);
  for(const s of [-1,1]){
    const X=x+s*1.17;
    w.box(wood,X,(base+top)/2,z+.276,.164,top-base,.46);
    w.box(oak,X,(base+top)/2,z+.515,.078,top-base,.045);
    w.box(brass,X,top-.14,z+.552,.111,.111,.043,PI*.25);
  }
  for(let i=0;i<=tiers;i++){
    const y=base+i*.846;
    w.box(wood,x,y,z+.346,2.55,.108,.632);
    w.box(honey,x,y+.033,z+.673,2.54,.032,.044);
    if(i===tiers)break;
    let start=x-1.041;
    for(let k=0;k<11;k++){
      const h=.443+rng()*.261,width=.105+rng()*.156;
      const X=start+width*.5;
      if(start+width>x+1.056)break;
      start+=width+.021;
      w.box(bindings[Math.floor(rng()*bindings.length)],X,y+.06+h*.5,z+.414,width,h,.351);
      for(const j of [.14,h-.024])w.box(i%2?brass:linen,X,y+j,z+.594,width*.87,.022,.021);
      if(k%3===1)w.box(honey,X,y+.018+h*.61,z+.598,.064,.064,.029,PI*.25);
      if(width>.198){
        w.box(dark,X,y+.023+h*.461,z+.593,width*.741,.09,.017);
        w.box(brass,X,y+.023+h*.461,z+.607,width*.429,.013,.009);
      }
    }
  }
}

const blooms=[0xff5e48,0xffb419,0xff99ba,0xb785ff,0xfff1c8];
function flower(p,x,y,z,s,c,n=5){
  for(let i=0;i<n;i++){
    const a=i*tau/n;
    p.ball(c,x-sin(a)*s*.53,y+cos(a)*s*.53,z,s*.297,s*.540,s*.246,a);
  }
  p.ball(0xffa819,x,y,z+.031,s*.359,s*.339,s*.261);
}
function fern(r,x,y,z,s,variant=0){
  const {wall:w,compact}=r;
  if(y<.08)r.shade(x,z,1.83*s,1.44*s);
  w.post(variant%2?0xc65132:pine,x,y+s*.26,z,.362*s,.52*s,.271*s);
  w.post(variant%2?0xed9150:jade,x,y+s*.52,z,.387*s,.144*s);
  w.post(brass,x,y+s*.43,z,.365*s,.047*s);
  w.post(dark,x,y+s*.59,z,.331*s,.04*s);
  w.box(brass,x,y+.249*s,z+.318*s,.128*s,.128*s,.025*s,PI/4);
  w.box(variant%2?red:jade,x,y+.249*s,z+.34*s,.08*s,.08*s,.019*s,PI/4);
  const n=compact?7:10;
  for(let i=0;i<n;i++){
    const a=i*2.4,off=.234+.075*sin(i*.76);
    w.leaf([0x128062,0x378e42,0x76b943,0x1f5643][i%4],x+off*cos(a)*s,y+(.736+off*.46)*s,z+.218*sin(a)*s,
      (variant===-1?.61:.382)*s,-cos(a)*.947,sin(a)*.558);
  }
  if(variant<0)return;
  for(let i=-1;i<=1;i++){
    const X=x+.327*i*s,Y=y+(1.49-Math.abs(i)*.28)*s;
    w.rod(0x326144,X,Y,z,x,y+.5*s,z,.024*s);
    flower(w,X,Y,z+.106*s,.21*s,blooms[(variant+(i===0?0:2))%5]);
  }
}
function trail(r,x,y,z,s,n){
  const {wall:w,compact}=r;
  let X=x,Y=y;
  for(let i=0;i<n;i++){
    const next=x+.13*sin(i*1.2)*s,h=.21*s;
    w.rod(pine,X,Y,z,next,Y-h,z,.027*s);
    X=next;Y-=h;
    const side=i%2?-1:1;
    w.leaf(i%4===0?0x9bbd46:0x3f8f5e,X+side*.101*s,Y,z,.189*s,side*.921);
    if(!compact&&i%5===3)flower(w,X,Y,z+.075,.10*s,linen);
  }
}

function pageArt(ctx){
  const field=ctx.createLinearGradient(0,0,512,0);
  field.addColorStop(0,'#ce985e');field.addColorStop(.9,'#ffedbd');field.addColorStop(1,'#ffdc90');
  ctx.fillStyle=field;ctx.fillRect(0,0,512,512);
  ctx.strokeStyle='#bd8356';ctx.lineWidth=4;
  ctx.strokeRect(27,22,459,465);
  // A seventh cottage drawn in ink beside six stars, with a dotted trail to the door.
  ctx.lineWidth=5;ctx.strokeStyle='#a6582d';ctx.setLineDash([7,9]);ctx.beginPath();
  ctx.moveTo(144,328);ctx.bezierCurveTo(215,409,325,310,372,431);ctx.stroke();
  ctx.fillStyle='#d68b40';ctx.fillRect(161,195,192,131);
  ctx.fillStyle='#ffda8e';ctx.fillRect(168,195,178,123);
  ctx.fillStyle='#754332';ctx.fillRect(307,115,34,78);
  path(ctx,'#a83336',[[118,204],[256,91],[397,204]]);
  path(ctx,'#e76537',[[118,190],[256,83],[397,190]]);
  path(ctx,'#a83336',[[122,198],[132,216],[255,117],[376,211],[390,195],[256,92]]);
  ctx.fillStyle='#126264';ctx.fillRect(183,233,54,92);
  disc(ctx,'#ffa338',220,274,5);
  ctx.fillStyle='#693436';ctx.fillRect(268,224,57,53);
  for(const x of [273,299])for(const y of [229,254]){
    ctx.fillStyle='#ffbb23';ctx.fillRect(x,y,22,19);
  }
  for(const x of [88,131,370,414]){
    for(let i=0;i<3;i++)path(ctx,i%2?'#218060':'#235345',[[x-36,311-i*28],[x,233-i*28],[x+36,311-i*28]]);
    ctx.fillStyle='#764836';ctx.fillRect(x-5,311,10,23);
  }
  for(let i=0;i<6;i++){
    const x=i*64+92,y=62+sin(i*3)*10;
    path(ctx,'#d78224',[[x,y-17],[x+6,y-4],[x+14,y],[x+5,y+4],[x,y+15],[x-4,y+4],[x-14,y],[x-4,y-4]]);
  }
}

// The marker lies on the book, so it shares the bookstand's tilt in both views.
function bookmarks(r,page){
  const petal=forms(r.compact),ticket=forms(r.compact);
  petal.box(pine,0,0,0,.143,.766,.012);
  for(const x of [-.055,.055])petal.box(honey,x,0,.007,.008,.751,.004);
  petal.ball(brass,0,-.347,.009,.062,.061,.011);
  petal.star(pine,0,-.347,.021,.047);
  petal.rod(0x87e4ae,0,-.238,.02,.014,.184,.02,.011);
  for(const s of [-1,1])petal.leaf(0x66d892,s*.041,-.138+s*.051,.027,.083,-s*.722);
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    petal.ball(i%2?0xff568a:0xfc80ad,-.068*sin(a),.111+.068*cos(a),.032,.051,.086,.018,a);
  }
  petal.ball(0xffc33e,0,.111,.051,.055,.052,.019);
  petal.ball(linen,0,.111,.069,.021,.021,.005);

  // Punched rail ticket, with a little head-on locomotive in the centre.
  ticket.box(ink,0,0,0,.261,.726,.012);
  ticket.box(0xffc76d,0,0,.009,.239,.701,.009);
  for(const s of [-1,1]){
    ticket.box(pine,0,.28*s,.018,.239,.113,.009);
    ticket.star(linen,0,.28*s,.024,.044);
    for(let i=-2;i<=2;i++)ticket.ball(ink,i*.047,.188*s,.017,.012,.012,.004);
    ticket.box(ink,s*.061,-.109,.025,.021,.095,.009,s*-.417);
  }
  ticket.box(0x9c2c3e,0,.012,.018,.16,.187,.009);
  ticket.box(linen,0,.053,.024,.129,.076,.009);
  ticket.box(0x9c2c3e,0,.053,.031,.012,.078,.006);
  ticket.box(ink,0,.126,.024,.122,.018,.009);
  for(const s of [-1,1])ticket.ball(linen,s*.047,-.035,.031,.018,.018,.005);
  for(const [item,batch] of [['petal',petal],['ticket',ticket]]){
    const mark=r.mesh(batch,true);
    mark.rotation.order='ZXY';mark.rotation.set(-PI/2,0,-.057);
    mark.position.set(-.147,.234,.187);
    page.add(mark);r.variant(item,mark);
  }
}

function study(r){
  const {wall:w,bright:e}=r;
  for(const s of [-1,1]){
    shelf(r,s*4,.18,-2.59,6);
    books(r,s*4.37,5.32,-2.41,3);
    fern(r,s*3.42,5.32,-2.391,.713,-1);
    trail(r,s*3.31,5.59,-1.88,1,7);
    table(r,wood,s*4,.735,-.73,2.28,1.1);
    books(r,s*4.53,.735,-.53,4);fern(r,s*3.54,.735,-.753,.86,s>0?3:0);
    pendant(r,s*2.81,3.03,-.2,s>0?1.18:.95);
  }
  for(const s of [-1,1])w.rod(oak,-3.82+.323*s,0,-.194,-3.82+.323*s,3.85,-1.873,.066);
  for(let i=1;i<=8;i++)w.box(honey,-3.82,.43*i,-.194-.187*i,.657,.09,.173,0,-.454);
  books(r,-2.63,.021,.67,4);
  fern(r,-2.37,.02,-.48,1.53,-1);
  table(r,wood,.56,1.12,.901,3.28,1.615);
  w.box(dark,.514,1.141,.91,2.93,.036,1.313);
  w.box(brass,.514,1.163,.91,2.78,.014,1.192);
  w.box(pine,.514,1.172,.91,2.73,.013,1.143);
  // A tilted bookstand with a raised spine and two leaves at different angles.
  const book=forms(r.compact);
  book.box(dark,0,.032,0,1.57,.085,1.021);
  book.box(red,0,.075,0,1.604,.055,1.058);
  for(const s of [-1,1]){
    book.box(0xd6a055,s*.386,.122,0,.748,.086,.964,.057*s);
    book.box(linen,s*.386,.173,0,.751,.049,.969,.057*s);
  }
  for(let i=0;i<8;i++){
    const x=i%3===1?-.421:-.347;
    book.box(i===0?red:0xaa6741,x,.208,-.346+i*.081,i%3===1?.387:.502,i===0?.008:.005,.016,-.057);
  }
  book.box(brass,0,.161,.006,.045,.024,.961);
  for(let i=0;i<7;i++)book.ring(brass,0,.202,-.386+i*.129,.048,.013,PI/2);
  const page=r.mesh(book);
  page.position.set(.445,1.332,1.104);page.rotation.x=.299;
  const ribbon=forms(r.compact);
  ribbon.box(red,-.147,.195,.406,.064,.019,.353);
  ribbon.ball(brass,-.148,.194,.545,.055,.018,.055);
  const original=r.mesh(ribbon);
  page.add(original);r.variant(null,original);
  bookmarks(r,page);
  const picture=r.art(1,pageArt,.736,.949);
  picture.rotation.order='ZXY';picture.rotation.set(-PI/2,0,.057);
  page.add(picture);picture.position.set(.387,.202,0);
  const pen=forms(r.compact);
  pen.post(brass,0,.365,0,.026,.745,.018);
  pen.ball(pine,0,.832,0,.119,.401,.041);
  pen.ball(jade,.041,.916,.027,.077,.299,.022);
  pen.box(brass,-.005,.814,.055,.015,.791,.012);
  for(let i=0;i<6;i++)for(const s of [-1,1])
    pen.rod(s>0?0x51dfa6:0x1bab9a,0,.571+i*.076,.055,s*.093,.693+i*.064,.052,.009);
  const quill=r.mesh(pen);
  page.add(quill);
  r.animate(t=>{
    quill.rotation.set(-.25,.035*sin(3*t),.37+.08*cos(5*t));
    quill.position.set(-.439+.123*sin(1.81*t),.223,.285+.017*sin(9*t));
  });
  w.post(ink,-.616,1.277,.839,.151,.185,.144);
  w.post(brass,-.616,1.398,.839,.107,.084);
  w.post(ink,-.616,1.436,.839,.081,.029);
  w.box(brass,-.616,1.292,.98,.065,.065,.021,PI/4);
  // A folded letter waiting for the traveler, with a red wax seal.
  w.box(linen,-.595,1.196,1.401,.484,.017,.302);
  for(const d of [-1,1])w.rod(0xac7257,-.595+.242*d,1.211,1.256,-.595,1.211,1.449,.006);
  w.post(red,-.595,1.221,1.449,.055,.031);
  w.post(honey,-.595,1.238,1.449,.025,.009,.026,4);
  books(r,1.662,1.177,.573,2);
  w.post(brass,1.699,1.233,1.307,.236,.061);
  w.post(linen,1.699,1.468,1.307,.122,.422);
  w.post(dark,1.699,1.717,1.307,.012,.096);
  e.ball(0xffcb57,1.699,1.847,1.307,.072,.144,.07);
  const flame=r.glow(1.699,1.83,1.35,1.293);
  r.animate(t=>{flame.material.opacity=.63+.09*sin(8*t)+.06*sin(11*t);});
}

function flowerChoices(r,x,y){
  const original=forms(r.compact),star=forms(r.compact),poppy=forms(r.compact),daisy=forms(r.compact);
  flower(original,x,y,1.14,.343,0xfff1ac,7);
  star.star(0xffcc4c,x,y,1.326,.174);
  r.variant(null,r.mesh(original),r.mesh(star,true),r.glow(x,y,1.316,1.06,.313));
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    poppy.ball(i%2?0xff253e:0xed1527,x-sin(a)*.169,y+cos(a)*.169,1.147+i*.013,.217,.248,.061,a);
  }
  poppy.ball(0x462040,x,y,1.261,.153,.147,.064);
  for(let i=0;i<10;i++)poppy.ball(honey,x-.101*sin(i*tau/10),y+.101*cos(i*tau/10),1.319,.018);
  poppy.ball(ink,x,y,1.334,.069,.071,.034);
  for(let i=0;i<13;i++){
    const a=i*tau/13;
    daisy.ball(i%2?0xffffff:0xf5f4ff,x-sin(a)*.229,y+cos(a)*.229,1.168+i%2*.021,.073,.19,.04,a);
  }
  daisy.ball(0xffa70e,x,y,1.223,.156,.152,.101);
  for(let i=0;i<7;i++)daisy.ball(0xffed5a,x-.093*sin(i*tau/7),y+.093*cos(i*tau/7),1.301,.021);
  r.variant('daisy',r.mesh(daisy));
  r.variant('poppy',r.mesh(poppy));
}

function greenhouse(r){
  const {wall:w}=r;
  for(const s of [-1,1]){
    table(r,pine,3.64*s,.814,-1.857,3.38,1.31);
    for(let i=0;i<3;i++){
      fern(r,(2.55+i*1.052)*s,.822,-1.924,1.08+i*.235,(s+2+i)%5);
      fern(r,(3.09+i*.925)*s,.014,.463-i*.226,.896+i*.258,i===0?-1:i);
    }
    for(let i=0;i<2;i++){
      const x=s*(1.894+2.266*i),y=i?3.11:3.792,z=i?-1.21:-1.774;
      fern(r,x,y,z,.83,i===0?2:3);
      for(const d of [-1,1]){
        w.rod(brass,x+d*.298,y+.435,z,x,y+1.386,z,.014);
        trail(r,x+.283*d,y+.611,z+.32,.827,d>0?7:4);
      }
      w.rod(brass,x,y+1.386,z,x,6.24,z,.023);
    }
    pendant(r,s*2.914,2.525,-.36,.941);
    w.rod(pine,3.4*s,.022,-1.23,3.4*s,5.994,-1.23,.106);
    w.post(brass,3.4*s,2.836,-1.23,.113,.179);
  }
  w.box(pine,0,5.316,-1.23,11.34,.159,.159);
  for(let i=-8;i<=8;i++)trail(r,i*.59,5.505,-1.23,.586,(i*i+7)%8+2);
  // Terracotta tiles and a brass watering can around a box of starflowers.
  table(r,pine,.547,.802,.962,3.128,1.319);
  fern(r,1.77,.81,.769,.662,2);
  w.box(wood,.583,1.041,1.035,1.558,.426,.761);
  for(let i=-3;i<=3;i++)w.box(i%2?0xda7343:0xd77e52,.583+i*.218,1.041,1.413,.206,.412,.026);
  for(const y of [.864,1.218])w.box(brass,.583,y,1.036,1.594,.072,.808);
  w.box(dark,.583,1.26,1.035,1.421,.047,.647);
  for(const s of [-1,1]){
    for(const y of [.931,1.141])w.ball(wood,.583+s*.661,y,1.432,.019);
    w.box(brass,.583+s*.335,1.039,1.442,.392,.024,.012);
    w.box(linen,.583+s*.567,1.039,1.445,.047,.047,.019,PI/4);
  }
  w.box(pine,.583,1.046,1.439,.233,.233,.042,PI/4);
  w.star(linen,.583,1.046,1.468,.121);
  for(let i=-2;i<=2;i++){
    const x=.573+.322*i,h=2.17-.137*Math.abs(i)+.084*sin(4*i);
    w.rod(pine,.583+i*.261,1.246,1.071,x,h,1.031,.032);
    for(const d of [-1,1])w.leaf(d===1?0x338655:0x74a640,x+.097*d,1.494+.048*cos(i),1.171-.061*d,.231,-d*.753,d*.33);
    if(i)flower(w,x,h,1.049+(i%2)*.075,.229,blooms[i+2],6);
    else flowerChoices(r,x,h);
  }
  w.post(jade,-.585,1.031,1.183,.184,.414,.228);
  w.post(brass,-.585,1.24,1.183,.199,.04);
  w.post(pine,-.585,1.271,1.183,.159,.03);
  w.post(brass,-.585,.867,1.183,.229,.031);
  flower(w,-.585,1.044,1.397,.089,linen);
  w.ring(brass,-.767,1.115,1.183,.174,.026);
  w.rod(jade,-.482,.939,1.183,-.148,1.353,1.21,.078,.031);
  w.rod(brass,-.18,1.314,1.209,-.127,1.383,1.216,.044,.083);
  const insect=new THREE.Group();
  r.scene.add(insect);
  const wings=[-1,1].map(s=>{
    const wing=forms(r.compact);
    for(const [x,y,h] of [[.118,.054,.136],[.082,-.044,.085]]){
      wing.ball(0x833448,s*x,y,0,h,h*.799,.017,s*.587);
      wing.ball(0xffaf29,s*x,y,.014,h*.805,h*.598,.015,s*.587);
      wing.ball(linen,s*x*1.16,y+.012,.027,h*.244,h*.222,.01);
    }
    const mesh=r.mesh(wing);insect.add(mesh);return mesh;
  });
  r.animate(t=>{
    const a=t*.84;
    insect.position.set(.534+.737*sin(a),2.58+.194*sin(1.657*t)+.138*cos(a),.972+.342*cos(a));
    insect.rotation.z=.317*sin(1.67*t);
    wings[0].rotation.y=.238+.953*(.5+.5*sin(15*t));
    wings[1].rotation.y=-wings[0].rotation.y;
  });
}

function constellations(r){
  const cat=forms(r.compact),bird=forms(r.compact);
  // Join starlight with fine threads. Keep the middle of each drawing clear
  // so the sky and the first stars still shine through.
  function connect(batch,color,points){
    let prev=null;
    for(const [x,y,s] of points){
      if(prev)batch.rod(color,prev[0],prev[1],0,x,y,0,.018);
      if(s)batch.star(linen,x,y,.023,s);
      prev=[x,y];
    }
  }
  const gold=0xffd37e,blue=0x66edff;
  connect(cat,gold,[[0,-.731,.101],[.559,-.617,.068],[.831,-.332,.061],[.827,.19],
    [.736,.856,.117],[.266,.497,.068],[0,.533],[-.266,.497,.068],[-.736,.856,.117],
    [-.827,.19],[-.831,-.332,.061],[-.559,-.617,.068],[0,-.731]]);
  for(const s of [-1,1]){
    cat.star(linen,.339*s,.028,.009,.121);
    connect(cat,gold,[[0,-.178],[.069*s,-.303],[.169*s,-.268]]);
    for(const d of [-1,1])cat.rod(gold,.503*s,-.202+d*.058,0,1.153*s,-.215+d*.156,0,.018);
  }
  cat.ball(0xffadab,0,-.165,0,.085,.067,.032);
  connect(bird,blue,[[1.003,.312,.094],[.829,.541,.061],[.538,.574,.094],[.24,.368],
    [-.546,.887,.105],[-.483,.567],[-.732,.572],[-.537,.277,.058],[-.726,.251],[-.388,-.046],
    [-1.166,-.339,.091],[-.828,-.417],[-1.022,-.707,.081],[-.313,-.508,.064],
    [.081,-.634,.084],[.563,-.516,.076],[.931,-.146,.082],[1.003,.312]]);
  connect(bird,blue,[[.24,.368],[.273,.023,.063],[.023,-.227],[-.388,-.046,.066]]);
  connect(bird,gold,[[1.003,.312],[1.292,.158,.059],[.991,.073]]);
  bird.star(linen,.72,.26,.015,.104);
  const chart=forms(r.compact);
  connect(chart,0x9cddff,[[-1.21,.118,.081],[-.86,.464,.081],[-.351,.143,.081],[.141,.327,.081],
    [.446,.023,.081],[.846,.298,.081],[1.028,-.223,.165]]);
  const sky=new THREE.Group();
  sky.position.set(-.68,3.424,-2.684);
  r.scene.add(sky);
  for(const [item,drawing] of [[null,chart],['cat',cat],['bird',bird]]){
    const mesh=r.mesh(drawing,true);
    sky.add(mesh);r.variant(item,mesh);
  }
  r.animate(t=>{sky.rotation.z=.117*sin(.316*t);});
}

function observatory(r){
  const {wall:w,bright:e}=r;
  for(const s of [-1,1]){
    shelf(r,4.05*s,.166,-2.605,3);
    books(r,3.36*s,2.784,-2.293,3);
    const x=4.365*s;
    w.post(wood,x,2.886,-2.31,.359,.214,.403);
    w.ring(brass,x,3.621,-2.31,.657,.045);
    w.ball(0x164675,x,3.621,-2.31,.5);
    w.ring(0xe5b556,x,3.621,-2.31,.691,.025,1.27);
    for(const d of [-1,1]){
      w.ring(honey,x,3.621+d*.215,-2.31,.452,.012,PI/2);
      w.ring(honey,x,3.621,-2.31,.503,.012,0.435*d);
    }
    for(let i=0;i<6;i++){
      const u=sin(i*3.7)*.321,v=.271*cos(i*2.29);
      w.star(linen,x+u,3.621+v,-2.288+Math.sqrt(.25-u*u-v*v),.052);
    }
    pendant(r,2.893*s,3.348,-.595);
    for(let i=0;i<3;i++){
      const x=s*(2.085+.859*i),y=4.175+i*.513;
      w.rod(brass,x,6.173,-1.156,x,y,-1.156,.01);
      e.star(i%2?0xffdb6e:0xfff1be,x,y,-1.156,.139+i*.058);
      r.glow(x,y,-1.121,1.171,.428);
    }
  }
  // A hand-cranked brass telescope. Three concentric tubes share one pivot.
  const x=.728,z=.774;
  for(let i=0;i<3;i++){
    const a=i*tau/3+PI;
    const X=x+.979*cos(a),Z=z+.82*sin(a);
    w.rod(wood,X,.127,Z,x,1.756,z,.087,.123);
    w.rod(brass,X,.039,Z,x+.864*cos(a),.315,z+.723*sin(a),.124,.122);
    w.ball(ink,X,.061,Z,.125,.052,.125);
    w.rod(brass,x+.307*cos(a),1.257,z+.257*sin(a),x+.253*cos(a),1.352,z+.211*sin(a),.132);
    w.rod(brass,x,1.73,z,x+.128*cos(a),1.528,z+.107*sin(a),.131);
    r.shade(X,Z,.843,.639);
  }
  w.ring(brass,x,.62,z,.634,.034,PI/2);
  w.post(ink,x,.609,z,.601,.05,.608,24);
  w.post(brass,x,.652,z,.326,.035,.353,24);
  w.post(pine,x,.679,z,.253,.021,.262,24);
  w.post(linen,x,.704,z,.139,.028,.139,8);
  w.post(ink,x,1.733,z,.169,.448);
  w.post(brass,x,1.684,z,.203,.056);
  w.post(brass,x,1.893,z,.217,.048);
  const tube=forms(r.compact);
  function barrel(a,b,rad,c,R=rad){
    tube.rod(c,a,0,0,b,0,0,rad,R,22);
  }
  barrel(-.928,-.413,.113,brass);
  barrel(-1.029,-.886,.154,ink);
  barrel(-.523,.543,.226,0x254174,.265);
  barrel(.505,1.193,.316,0x27366c,.374);
  for(const [x,rad] of [[-.514,.26],[-.363,.26],[.157,.289],[.469,.353],[.582,.359],[1.12,.406]]){
    barrel(x,x+.073,rad,brass);
  }
  barrel(1.195,1.251,.404,honey);
  barrel(1.251,1.277,.361,ink);
  barrel(1.277,1.281,.321,0x1ed3dc);
  tube.ball(0x98fff9,1.281,0,0,.039,.287,.287);
  for(let i=0;i<5;i++)tube.star(brass,.635+.087*i,0,.371,i%2?.032:.058);
  tube.rod(ink,0,0,0,0,0,.317,.151,.151,18);
  tube.rod(brass,0,0,.316,0,0,.381,.129,.129,18);
  tube.star(ink,0,0,.382,.107);
  tube.rod(brass,-.22,.254,0,-.22,.429,0,.031);
  tube.rod(brass,-.41,.417,0,.041,.417,0,.058,.082);
  tube.rod(ink,-.449,.417,0,-.364,.417,0,.087);
  tube.rod(honey,-.024,.417,0,.061,.417,0,.11);
  const scope=r.mesh(tube);
  scope.position.set(x,1.96,z);
  scope.rotation.order='YXZ';scope.rotation.y=-.431;
  const lens=r.glow(0,0,0,1.655,.316,0x8ce6ff);
  scope.add(lens);lens.position.set(1.362,0,0);
  r.animate(t=>{scope.rotation.z=.466+.063*sin(t*.593);});
  constellations(r);
  for(const s of [-1,1]){
    const X=3.561*s;
    table(r,wood,X,.612,.294,1.651,1.339);
    books(r,X+s*.237,.632,.34,3);
    w.post(brass,X-.46*s,.748,.315,.164,.24,.224);
    w.post(linen,X-.46*s,1.043,.315,.116,.368);
    e.ball(0xffc859,X-.46*s,1.331,.315,.066,.114,.066);
    r.glow(X-.46*s,1.338,.35,1.367);
  }
}

// Whitelist just the traveler rig, without the visitor name, mood, speech,
// group UI or outdoor pose. Borrowed mesh buffers remain owned by the town.
function welcome(r,source){
  if(!source?.isGroup)return;
  const {id}=r,body=new THREE.Group();
  let head,arm;
  const visitor=id==='vega'&&borrowVega(body,source,r.lit,r.ink);
  if(visitor){
    ({head,arm}=visitor);
    body.scale.setScalar(.897);
  }else if(id==='vega'){
    // The scholar's hat, hair, spectacles and eyes live beside the head.
    // Bake them around a common neck pivot, using private copies of the geometry.
    const coat=forms(r.compact),face=forms(r.compact),details=forms(r.compact);
    for(const part of source.children){
      if(!part.isMesh||!part.material?.color||part.userData.residentJob)continue;
      const limb=part===source._armL||part===source._armR||part===source._legL||part===source._legR;
      const rotation=limb?new THREE.Quaternion():part.quaternion;
      const matrix=new THREE.Matrix4().compose(part.position,rotation,part.scale);
      const high=part.position.y>1.8;
      if(high)matrix.elements[13]-=1.87;
      const dest=high?(part.material.isMeshBasicMaterial?details:face):coat;
      dest.add(part.geometry.clone().applyMatrix4(matrix),part.material.color.getHex());
      const boot=part.getObjectByName('ScholarBoot');
      if(boot?.isMesh){
        const shoe=boot.clone();
        shoe.material=r.lit;
        shoe.applyMatrix4(matrix);
        body.add(shoe);
      }
    }
    details.star(linen,0,1.471,.041,.116);
    coat.post(brass,0,2.554,-.012,.429,.057,.452,18);
    coat.box(0x224e8e,.501,1.227,.391,.385,.473,.019,0,-.5);
    coat.box(honey,.501,1.237,.413,.185,.185,.017,PI/4,-.50);
    coat.box(ink,.501,1.242,.43,.139,.139,.017,PI/4,-.5);
    coat.box(linen,.501,1.247,.446,.036,.175,.017,-.273,-.5);
    for(const [x,y] of [[-.21,1.46],[.226,1.317],[-.078,1.156]])coat.star(0xaccdfa,x,y,.382,.084);
    head=new THREE.Group();
    head.position.y=1.87;
    head.add(r.mesh(face),r.mesh(details,true));
    body.add(head,r.mesh(coat));
    body.scale.setScalar(.897);
  }else{
    for(const part of source.children){
      if(!['Coat','Face','Sleeve','Boot'].includes(part.name))continue;
      const clone=part.clone();
      clone.traverse(child=>{
        if(child.isMesh)child.material=child.material.isMeshBasicMaterial?r.ink:r.lit;
      });
      clone.rotation.set(0,0,0);
      if(part.name==='Face'){head=clone;head.position.y=2;}
      if(part===source._armL)arm=clone;
      body.add(clone);
    }
  }
  const x=id==='vega'?-1.083:-1.173,z=id==='vega'?.63:.31;
  body.position.set(x,.009,z);body.rotation.y=.43;
  r.scene.add(body);
  r.shade(x,z,1.873,1.441);
  for(const s of [-1,1])r.shade(x+s*.198,z+.046,.723,.771);
  r.animate(t=>{
    const looking=1-r.focus(),wave=Math.max(0,1-Math.abs(t-1.32)/1.31);
    if(arm){
      arm.rotation.z=-.168-wave*(1.761+.294*sin(t*9));
      arm.rotation.x=-.232-.317*wave;
    }
    if(head){
      head.rotation.y=-.26*looking+.28*(1-looking)+.069*sin(1.336*t);
      head.rotation.z=.047*cos(t*1.446);
      head.rotation.x=(id==='vega'?-.088:.121)*(1-looking)-.11+.058*sin(t*1.67);
    }
  });
}

export function createFriendRoom({id,compact=false,reduced=false,host=null,night=false}={}){
  if(!['rin','nari','vega'].includes(id))throw new RangeError('Unknown room');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(41,1,.064,50);
  scene.background=new THREE.Color(ink);
  const owned=new Set(),ticks=[],rng=randomStream();
  let time=0,amount=0,detail=0,closed=false;
  function own(resource){owned.add(resource);return resource;}
  const lit=own(new THREE.MeshLambertMaterial({vertexColors:true}));
  const print=own(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  function plane(width,height,material){
    const item=new THREE.Mesh(own(new THREE.PlaneGeometry(width,height)),material);
    scene.add(item);return item;
  }
  function art(aspect,draw,width,height,h=compact?256:512){
    const canvas=document.createElement('canvas');
    canvas.height=h;canvas.width=Math.round(h*aspect);
    const ctx=canvas.getContext('2d');
    ctx.scale(h/512,h/512);
    draw(ctx,canvas.width*512/h);
    const map=own(new THREE.CanvasTexture(canvas));
    map.colorSpace=THREE.SRGBColorSpace;
    return plane(width,height,own(new THREE.MeshBasicMaterial({map,alphaTest:.4,toneMapped:false})));
  }
  const radial=new Uint8Array(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const idx=(y*64+x)*4;
    const radius=Math.hypot(x-31.5,y-31.5)/32;
    radial[idx]=radial[idx+1]=radial[idx+2]=255;
    radial[idx+3]=Math.round(255*Math.max(0,1-radius)**2.1);
  }
  const map=own(new THREE.DataTexture(radial,64,64));
  map.magFilter=map.minFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  const contacts=[],variants=[];
  // Bake both choices once. Changing a keepsake or restoring a previous
  // visit only changes visibility, including in reduced-motion mode.
  function keep(item){
    if(closed)return;
    let selection=null;
    for(const variant of variants)if(variant.item===item)selection=item;
    for(const variant of variants)variant.mesh.visible=variant.item===selection;
  }
  const r={id,scene,night,compact,rng,art,lit,ink:print,wall:forms(compact),bright:forms(compact),
    variant(item,...objects){
      for(const mesh of objects)variants.push({item,mesh});
    },
    animate:fn=>ticks.push(fn),focus:()=>amount,
    mesh(batch,illuminated=false){
      const mesh=new THREE.Mesh(own(batch.finish()),illuminated?print:lit);
      scene.add(mesh);return mesh;
    },
    glow(x,y,z,s,opacity=.71,color=0xffb548){
      const sprite=new THREE.Sprite(own(new THREE.SpriteMaterial({map,color,blending:THREE.AdditiveBlending,
        toneMapped:false,opacity,transparent:true,depthWrite:false})));
      sprite.position.set(x,y,z);sprite.scale.set(s,s,1);scene.add(sprite);return sprite;
    },
    shade(...args){contacts.push(args);}
  };
  shell(r);
  ({rin:study,nari:greenhouse,vega:observatory})[id](r);
  keep(null);
  r.mesh(r.wall);r.mesh(r.bright,true);
  r.wall=r.bright=null;
  welcome(r,host);
  parquet(r,contacts);
  const ice=id==='vega';
  const hemi=new THREE.HemisphereLight(ice?0xffedff:0xfff0db,0xe6927a,ice?1.19:1.44);
  const sun=new THREE.DirectionalLight(0xffdcac,1.67);
  const rim=new THREE.DirectionalLight(ice?0x6dc8ff:0x9adeff,1.8);
  const lamp=new THREE.PointLight(ice?0xffc084:0xffb356,6.5,6,1.65);
  sun.position.set(-2.8,5.1,3.4);rim.position.set(2.34,4.1,-4.1);
  lamp.position.set(.683,2.81,2.124);
  scene.add(hemi,sun,rim,lamp);
  if(!reduced){
    const particles=own(new THREE.BufferGeometry()),n=compact?22:48;
    const origin=new Float32Array(n*3);
    for(let i=0;i<n;i++)origin.set([rng()*8-4,rng()*4.8+.42,2.3-rng()*4.5],3*i);
    const position=new THREE.BufferAttribute(origin.slice(),3);
    particles.setAttribute('position',position);
    const dust=new THREE.Points(particles,own(new THREE.PointsMaterial({map,size:.091,color:0xffe1a2,transparent:true,
      opacity:.736,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false})));
    scene.add(dust);
    r.animate(t=>{
      for(let i=0;i<n;i++){
        position.setX(i,origin[3*i]+.159*sin(t*.573+i));
        position.setY(i,origin[3*i+1]+.295*sin(t*.45+i*2));
      }
      position.needsUpdate=true;
    });
  }
  // Frame the two subjects horizontally on portrait phones. On wider screens
  // the extra floor below the props is available for the dialogue overlay.
  const zoom={rin:[.576,1.55,1.121,.707,2.67,2.06],nari:[.164,1.486,1.051,.26,3.041,4.057],
    vega:[.25,2.37,.79,.067,3.58,4.112]}[id];
  function frame(){
    const mix=(a,b)=>a+(b-a)*amount;
    const x=mix(0,zoom[0]),y=mix(camera.aspect<.8?1.464:1.747,zoom[1]),z=mix(.371,zoom[2]);
    const pitch=mix(.213,zoom[3]),yaw=mix(.079,id==='rin'?.058:id==='nari'?-.16:.211);
    const range=mix(8.19,5.31);
    const span=mix(Math.max(6.18,4.715/camera.aspect),Math.max(zoom[4],zoom[5]/camera.aspect));
    camera.fov=2*Math.atan(span/(2*range))*180/PI;
    camera.updateProjectionMatrix();
    camera.position.set(x+range*cos(pitch)*sin(yaw),y+range*sin(pitch),z+range*cos(pitch)*cos(yaw));
    camera.lookAt(x,y,z);
  }
  function update(dt){
    if(closed||reduced)return;
    dt=Number.isFinite(dt)?Math.min(.1,Math.max(dt,0)):0;
    time+=dt;
    if(detail!==amount){
      amount+=(detail-amount)*(1-Math.exp(-7.1*dt));
      if(Math.abs(detail-amount)<.001)amount=detail;
      frame();
    }
    for(const tick of ticks)tick(time);
  }
  function resize(aspect){
    if(closed||!(aspect>0&&Number.isFinite(aspect)))return;
    camera.aspect=aspect;frame();
  }
  function focus(index){
    if(closed)return;
    detail=index===1?1:0;
    if(reduced){
      amount=detail;frame();
      for(const tick of ticks)tick(0);
    }
  }
  function dispose(){
    if(closed)return;
    closed=true;
    ticks.length=0;
    variants.length=0;
    scene.clear();
    for(const item of owned)item.dispose();
    owned.clear();
  }
  frame();
  for(const tick of ticks)tick(0);
  return {scene,camera,resize,update,focus,keep,dispose};
}
