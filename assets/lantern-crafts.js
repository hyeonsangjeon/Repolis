// Hand-painted pieces for the seven-night procession. Each rigid prop uses
// one enamel batch, a second for lit glass and a single batch of soft halos.
import * as T from 'three';
import {assembly} from './plaza.js?v=4';
import {jewel} from './lagoon-whale.js?v=2';

const {sin,cos,PI}=Math,tau=2*PI;
const wood=0x6c3040,cedar=0xc0653a,night=0x201f42,brass=0xffb547,cream=0xffe6ad;
const bay=0x095661,jade=0x159885,pink=0xee3851,ruby=0xb31939,butter=0xffef83;
export const paper=[0xff5750,0xffba40,0x41dfc5,0xff87ca,0x4bb7f4,0xff8152,0xffe46c];

function candles(centers,colors,offsets,indices){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(centers,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('offset',new T.Float32BufferAttribute(offsets,2));
  g.setIndex(indices);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec2 offset;
      attribute vec3 tint;
      varying vec2 p;
      varying vec3 color;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        p=sign(offset); color=tint;
        v.xy+=offset;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 p;
      varying vec3 color;
      void main(){
        float falloff=max(0.,1.-length(p));
        gl_FragColor=vec4(color,.49*falloff*falloff);
        #include <colorspace_fragment>
      }`
  });
  return new T.Mesh(g,mat);
}

export function workshop(compact){
  const clay=assembly(),glass=assembly(),centers=[],colors=[],offsets=[],indices=[];
  let emits=false,painted=false;
  const basis=new T.Matrix4(),shade=new T.Color(),center=new T.Vector3();
  function place(x,y,z,yaw=0){
    basis.makeRotationY(yaw);basis.setPosition(x,y,z);
  }
  function add(g,c,x=0,y=0,z=0,lit=false){
    if(lit)emits=true;else painted=true;
    (lit?glass:clay).add(g.translate(x,y,z).applyMatrix4(basis),c);
  }
  function box(c,x,y,z,w,h,d,tilt=0,lit=false){
    add(new T.BoxGeometry(w,h,d).rotateX(tilt),c,x,y,z,lit);
  }
  function post(c,x,y,z,r,h,base=r,n=compact?8:12,lit=false){
    add(new T.CylinderGeometry(r,base,h,n),c,x,y,z,lit);
  }
  function oval(c,x,y,z,w,h=w,d=w,a=0,lit=false){
    const n=compact?7:10;
    add(new T.SphereGeometry(1,n,compact?4:6).scale(w,h,d).rotateZ(a),c,x,y,z,lit);
  }
  function bud(c,x,y,z,w,h=w,d=w,lit=false){
    add(new T.IcosahedronGeometry(1).scale(w,h,d),c,x,y,z,lit);
  }
  function stick(c,r,a,b){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a));
    const g=new T.CylinderGeometry(r,r,v.length(),5);
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
    add(g.applyQuaternion(q),c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
  }
  function glow(c,x,y,z,r){
    center.set(x,y,z).applyMatrix4(basis);shade.setHex(c);
    const base=centers.length/3;
    for(let i=0;i<4;i++){
      centers.push(center.x,center.y,center.z);
      colors.push(shade.r,shade.g,shade.b);
      offsets.push((i%2?1:-1)*r,(i<2?-1:1)*r);
    }
    indices.push(base,base+1,base+2,base+2,base+1,base+3);
  }
  function finish(name){
    const group=new T.Group();group.name=name;
    if(painted)group.add(new T.Mesh(clay.finish(),new T.MeshLambertMaterial({vertexColors:true})));
    if(emits)group.add(new T.Mesh(glass.finish(),new T.MeshBasicMaterial({vertexColors:true})));
    if(centers.length)group.add(candles(centers,colors,offsets,indices));
    return group;
  }
  return {place,add,box,post,oval,bud,stick,glow,finish,compact};
}

export function paperLamp(b,x,y,z,s,c){
  b.post(c,x,y,z,.61*s,.64*s,s,8,true);
  b.post(c,x,y-.64*s,z,s,.64*s,.61*s,8,true);
  for(const a of [.35,-.98]){
    b.post(wood,x,y+s*a,z,.652*s,.13*s,.652*s,8);
    b.post(brass,x,y+s*(a+.07),z,.68*s,.048*s,.68*s,8);
  }
  b.post(brass,x,y-1.35*s,z,.074*s,.62*s,.074*s,5);
  b.bud(butter,x,y-1.68*s,z,.14*s,.24*s,.14*s,true);
  b.bud(0xfff9cd,x,y-.31*s,z+s,.23*s,.42*s,.104*s,true);
  b.glow(c,x,y-.31*s,z+s,3.67*s);
}

export function garland(b,x1,x2,y,z,sag,n,scale){
  const high=f=>y-sag*4*f*(1-f);
  for(let i=0;i<n;i++){
    const x=x1+(x2-x1)*i/n,next=x1+(x2-x1)*(i+1)/n;
    b.stick(wood,.019,[x,high(i/n),z],[next,high((i+1)/n),z]);
    if(!i)continue;
    const y0=high(i/n),c=paper[(i+1)%7];
    if(i%3===0){
      b.stick(brass,.013,[x,y0,z],[x,y0-.19,z]);
      paperLamp(b,x,y0-.26,z,scale,c);
    }else{
      b.bud(i%2?c:butter,x,y0-.054,z,.062,.089,.062,true);
      b.glow(i%2?c:brass,x,y0-.06,z+.04,.52);
    }
  }
}

function dais(b,w,d){
  b.box(wood,0,.18,0,w-.07,.46,d-.08);
  b.box(bay,0,.32,0,w,.14,d);
  b.box(brass,0,.21,0,w,.048,d);
  for(let i=0;i<10;i++)
    b.box(i%2?0xb56847:0xcd7949,0,.439,(i-4.5)*d*.1,w+.035,.097,d*.097);
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=(w/2-.089)*s,z=(d/2-.094)*t;
    b.post(wood,x,.31,z,.139,.83);
    b.post(brass,x,.592,z,.154,.083);
    b.post(bay,x,.74,z,.161,.109);
    b.post(cream,x,.799,z,.146,.035);
  }
  for(let i=-3;i<=3;i++)b.bud(butter,i*w*.108,.325,d*.505,.048,.048,.034,true);
}

function flowers(b,x,y,z,w,n,shift=0){
  for(let j=0;j<n;j++){
    const a=x+w*((j+.5)/n-.5),h=y+.049*sin(4.81*j+shift),r=w/n;
    b.bud(j%2?0x329753:0x19815a,a,h,z,r,.16,.186);
    const c=[pink,cream,brass,0xff88b6][(j+shift)%4];
    if(j%2&&b.compact){b.bud(c,a,h+.096,z+.083,.094);continue;}
    for(let k=0;k<5;k++){
      const angle=k*tau*.2;
      b.bud(c,a+.082*cos(angle),h+.103+.061*sin(angle),z+.112-.048*sin(angle),.064);
    }
    b.bud(butter,a,h+.126,z+.153,.049);
  }
}

// Pastry booth. A gingerbread roof, scalloped fabric and a croissant on a
// brass-framed enamel sign; each loaf is slashed across the crust.
function bakery(b){
  const {box,post,bud,add,oval,glow}=b;
  dais(b,4.32,3.12);
  box(wood,0,1.76,-.724,3.65,2.63,.34);
  box(0xe9985b,0,1.762,-.516,3.52,2.39,.069);
  box(bay,0,1.814,-.472,2.87,1.96,.069);
  box(0xffaa57,0,1.8,-.41,2.702,1.81,.06,0,true);
  for(let i=-2;i<=2;i++)box(wood,i*.45,1.8,-.33,.041,1.87,.052);
  for(const y of [1.45,2.29])box(wood,0,y,-.33,2.71,.053,.055);
  for(const s of [-1,1]){
    const x=1.69*s;
    box(wood,x,1.573,.735,.145,2.24,.141);
    box(brass,x,2.36,.736,.197,.084,.191);
    box(brass,x,.58,.736,.207,.16,.215);
    box(cedar,x,2.36,.27,.127,.112,1.22);
    b.stick(wood,.019,[x,2.469,.762],[x*1.07,2.219,.95]);
    paperLamp(b,x*1.07,2.155,.95,.174,brass);
    box(wood,x,.798,1.14,.75,.394,.53);
    box(brass,x,.963,1.14,.785,.052,.58);
    flowers(b,x,1.065,1.14,.695,4,s+1);
  }
  for(let i=-5;i<=5;i++){
    const x=i*.368,c=i%2?pink:cream;
    box(c,x,2.971,.05,.369,.129,2.227,.351);
    box(c,x,2.52,1.094,.369,.179,.109);
    oval(c,x,2.464,1.095,.185,.161,.061);
    bud(butter,x,2.427,1.161,.038,.047,.021,true);
  }
  box(wood,0,3.421,-1.018,4.09,.172,.143);
  for(const s of [-1,1])post(brass,.616*s,3.215,-.123,.044,.825);
  oval(brass,0,3.653,-.101,1.05,.616,.135);
  oval(bay,0,3.653,-.054,1.01,.562,.151);
  for(const s of [-1,1])bud(butter,s*.821,3.67,.115,.047,.126,.058,true);
  for(let i=-3;i<=3;i++){
    const a=i*.365;
    oval(i%2?0xffae43:0xffcf6a,.604*sin(a),3.452+.344*cos(a),.207,.156,.205-.032*Math.abs(i),.104,-a);
  }
  box(wood,0,.827,.756,2.924,.741,.884);
  box(bay,0,.815,1.196,2.83,.613,.079);
  for(let i=-3;i<=3;i++){
    box(jade,i*.385,.828,1.24,.35,.543,.031);
    bud(brass,i*.385,.828,1.269,.047,.082,.019);
    for(const s of [-1,1])bud(cream,i*.385,.828+s*.143,1.268,.017);
  }
  for(const s of [-1,1])box(brass,0,.828+s*.236,1.265,2.72,.023,.026);
  box(brass,0,1.105,.761,2.967,.076,.958);
  box(cedar,0,1.164,.75,3.03,.109,1.129);
  for(const s of [-1,1]){
    box(wood,s*.94,1.241,.803,.898,.072,.82);
    for(let i=-1;i<=1;i++){
      const x=s*.94+i*.259;
      add(new T.SphereGeometry(1,10,7).scale(.125,.125,.361).rotateX(.49),0xf7a347,x,1.437,.811);
      for(let j=-1;j<=1;j++)oval(cream,x,1.542-.063*j-.013*Math.abs(j),.86+j*.118,.081,.016,.032);
    }
  }
  for(let i=-1;i<=1;i++){
    oval(0xffbc68,.241*i,1.31,.91,.125,.106,.13);
    oval(i%2?cream:0xfe88a3,.241*i,1.371,.91,.128,.059,.128);
    bud(pink,.241*i,1.441,.91,.047);
  }
  // The baker's eyes and cherry cheeks peek out over the cakes.
  oval(0xffcb94,0,1.846,.305,.401,.374,.371);
  oval(0x5e3347,0,2.019,.263,.442,.241,.415);
  for(let i=-2;i<=2;i++)oval(0x5e3347,.145*i,1.981-.018*Math.abs(i),.637-.035*i*i,.126,.103,.061);
  for(const s of [-1,1]){
    oval(0x512542,s*.142,1.79,.666,.037,.054,.024);
    bud(0xffffff,s*.142-.007,1.814,.689,.011,.014,.008,true);
    oval(0xff8566,s*.238,1.714,.603,.062,.035,.036);
    oval(0xffcb94,s*.389,1.793,.305,.069,.098,.086);
    oval(cream,s*.281,2.24,.32,.242,.193,.312);
    oval(ruby,s*.303,1.342,.342,.133,.204,.141,.65*s);
  }
  oval(wood,0,1.699,.651,.054,.021,.024);
  oval(cream,0,2.279,.311,.299,.227,.38);
  post(cream,0,2.164,.317,.423,.164,.412,14);
  post(ruby,0,2.127,.317,.43,.04,.43,14);
  oval(ruby,0,1.281,.318,.33,.317,.291);
  box(cream,0,1.318,.578,.404,.402,.067);
  glow(brass,0,1.74,-.21,2.35);
  // Paper sacks of flour near the pier.
  for(const i of [-1,1]){
    oval(cream,i*1.889,.741,-.138,.217,.284,.226);
    post(cedar,i*1.889,.993,-.138,.125,.061);
    post(cream,i*1.889,1.07,-.138,.154,.106,.089);
  }
}

function tower(b){
  const {box,post,bud,glow}=b;
  dais(b,3.39,3.39);
  const r=y=>1.355-.082*y;
  for(let i=0;i<8;i++){
    post(i%2?cream:0xd32739,0,.99+i,0,r(1.5+i),1,r(.5+i),16);
    post(i%2?0xe6b580:0x92162f,0,.526+i,0,r(.526+i)+.006,.056,r(.526+i)+.011,16);
    if(!b.compact)for(let j=0;j<7;j++){
      const a=PI*(j+.5*(i%2))/8;
      const y=.721+i+.53*Math.abs(sin(1.226*j+i*3.31));
      b.add(new T.BoxGeometry(.264,.089,.064).rotateY(a),i%2?0xffdb9c:0xed4852,r(y)*sin(a),y,r(y)*cos(a));
    }
    if(i%2){
      const y=.99+i;
      box(night,0,y,r(y),.398,.633,.12);
      box(brass,0,y,r(y)+.064,.288,.529,.068,0,true);
      box(night,0,y,r(y)+.112,.038,.534,.029);
      box(night,0,y,r(y)+.112,.303,.037,.029);
      glow(brass,0,y,r(y)+.152,.753);
    }
  }
  post(night,0,.699,0,1.417,.498,1.422,16);
  box(wood,0,1.471,1.271,.981,1.91,.338);
  box(bay,0,1.412,1.441,.792,1.82,.064);
  for(let j=-2;j<=2;j++)box(jade,j*.139,1.412,1.478,.125,1.749,.022);
  for(const y of [.729,1.342,2.186])box(brass,0,y,1.496,.759,.064,.035);
  bud(brass,.241,1.192,1.535,.078);
  for(const s of [-1,1])flowers(b,1.185*s,.711,1.249,.808,4,1);
  for(let i=0;i<4;i++)post(i%2?brass:bay,0,8.5+i*.109,0,.954+i*.162,.139,.939+i*.162,16);
  // A little amber pilot light. The weekly stall batch supplies the
  // lighthouse lens and its aureole when the first shop opens.
  post(0xffac52,0,9.551,0,.85,1.419,.85,12,true);
  for(let j=0;j<12;j++){
    const a=j*tau/12;
    post(night,.867*sin(a),9.551,.867*cos(a),.059,1.443,.059,6);
    post(wood,1.35*sin(a),9.139,1.35*cos(a),.034,.65,.034,5);
  }
  b.add(new T.TorusGeometry(1.354,.048,5,24).rotateX(PI/2),brass,0,9.441);
  post(brass,0,10.286,0,1.272,.142,1.253,18);
  post(bay,0,10.88,0,.204,1.099,1.334,18);
  post(brass,0,11.58,0,.044,.48,.094);
  bud(butter,0,11.96,0,.208,.371,.208,true);
}

function kiosk(b,i){
  const {box,post,oval,bud}=b;
  dais(b,3.28,2.42);
  const accent=[jade,pink,0x3474cc][i];
  box(wood,0,1.67,-.724,2.984,2.371,.224);
  box(0xffbc63,0,1.83,-.596,2.774,1.638,.07,0,true);
  for(let j=-2;j<=2;j++)box(wood,j*.47,1.77,-.539,.079,1.92,.069);
  for(let j of [-1,1])post(wood,j*1.376,1.651,.727,.063,2.36);
  for(let j=-4;j<=4;j++){
    box(j%2?cream:accent,j*.357,2.883,.077,.36,.108,1.857,.344);
    oval(j%2?cream:accent,j*.357,2.451,.945,.191,.204,.116);
  }
  box(accent,0,.812,.509,2.72,.798,.646);
  box(cream,0,1.212,.509,2.792,.083,.796);
  for(let j=-3;j<=3;j++){
    const x=j*.324;
    if(i===1){
      post(j%2?cedar:cream,x,1.442,.513,.124,.394,.088);
      bud(pink,x,1.716,.514,.153);
    }else if(i===0)paperLamp(b,x,1.601,.536,.166,paper[j+3]);
    else bud(j%2?brass:pink,x,1.362,.495,.178);
    bud(brass,x,.876,.843,.041,.108,.049,true);
  }
  b.glow(brass,0,1.914,.03,1.9);
}

export function banks(compact){
  const b=workshop(compact);
  for(const s of [-1,1]){
    b.place(8.102*s,0,-4.547,-s*1.34);
    kiosk(b,s<0?0:1);
    if(!compact){b.place(8.91*s,0,-9.675,-s*1.21);kiosk(b,2);}
    b.place(4.611*s,0,-1.92,s<0?.38:-.12);
    if(s<0)bakery(b);else dais(b,4.502,4.423);
    b.place(0,0,0);
    for(const z of [-6.6,-14.4]){
      b.post(wood,9.91*s,3.61,z,.068,7.74);
      b.post(brass,9.91*s,7.316,z,.104,.464);
      b.bud(butter,9.91*s,7.66,z,.12,.236,.12,true);
    }
  }
  b.place(-3.782,0,-18.48,-.145);tower(b);
  b.place(0,0,0);
  garland(b,-9.91,9.91,7.27,-6.6,1.33,24,.209);
  garland(b,-9.91,9.91,7.17,-14.4,2.74,21,.136);
  return b.finish('Lantern market · quay stalls');
}

function rosette(points,inner){
  const shape=new T.Shape();
  for(let j=0;j<points*2;j++){
    const a=j*PI/points,r=j%2?inner:1;
    shape[j?'lineTo':'moveTo'](r*sin(a),r*cos(a));
  }
  return new T.ShapeGeometry(shape);
}

// The signs are small raised appliqués. Shared lights never imply that we
// know which three signs the other visitor picked.
function stitch(b,house,value,x,y,z){
  const tint=house===1?0xffdf70:[0x99f2ff,0xffea69,0xff925a][value];
  if(house===1){
    const n=value+1,w=.414/n;
    for(let i=0;i<n;i++){
      const arch=new T.Shape(),left=-.207+w*i;
      arch.moveTo(left-.017,-.118);
      arch.quadraticCurveTo(left+w*.5,.453,left+w+.017,-.118);
      arch.lineTo(left+w-.022,-.137);
      arch.quadraticCurveTo(left+w*.5,.329,left+.022,-.137);
      b.add(new T.ShapeGeometry(arch,7),tint,x,y,z,true);
    }
  }else if(value===0){
    const crescent=new T.Shape();
    crescent.absarc(0,0,.195,1.31,5.99,false);
    crescent.quadraticCurveTo(-.074,-.025,.195*cos(1.31),.195*sin(1.31));
    b.add(new T.ShapeGeometry(crescent,10),tint,x,y,z,true);
    b.bud(cream,x+.136,y+.096,z,.036,.064,.018,true);
  }else if(value===1)b.add(rosette(5,.472).scale(.228,.228,1),tint,x,y,z,true);
  else{
    b.add(new T.CircleGeometry(.119,16),tint,x,y,z,true);
    for(let j=0;j<8;j++){
      const a=j*PI*.25;
      b.add(new T.PlaneGeometry(.028,.071).rotateZ(a),tint,x-.181*sin(a),y+.181*cos(a),z,true);
    }
  }
}

function cloth(b,i,code){
  const tint=paper[i];
  for(let j=-4;j<=4;j++){
    const x=j*.321,c=j%2?cream:tint;
    b.box(c,x,3.031,0,.322,.112,1.704,.321);
    b.bud(c,x,2.246,.811,.175,.157,.087);
    b.bud(butter,x,2.207,.908,.024,.035,.01,true);
  }
  b.box(tint,0,2.528,.822,2.88,.571,.111);
  b.box(night,0,2.529,.891,1.96,.55,.037);
  for(const s of [-1,1]){
    b.box(brass,0,2.529+s*.266,.922,1.97,.031,.014);
    b.bud(cream,s*1.194,2.534,.893,.076,.165,.047);
    b.bud(brass,s*.9,2.533,.926,.037,.091,.014,true);
  }
  if(code)code.forEach((v,j)=>stitch(b,i,v,(j-1)*.565,2.533,.93));
  else{
    for(const s of [-1,1])b.box(brass,s*.476,2.53,.932,.54,.026,.018);
    b.add(rosette(4,.355).scale(.145,.204,1),cream,0,2.534,.943,true);
  }
}

// Tiny feathered shopkeepers, piled books, rolls of fabric and hand lamps.
function counter(b,i){
  const c=paper[i],coat=[0x468dea,0xff8b55,0xf86572,0x2ab597,0x8765cc,0x33b7e5,0xffc446][i];
  b.box(wood,0,1.682,-.594,2.52,2.305,.144);
  b.box(0xffb04f,0,1.831,-.514,2.36,1.241,.053,0,true);
  for(let j=-3;j<=3;j++)b.box(cedar,j*.334,1.832,-.452,.051,1.231,.082);
  for(const s of [-1,1]){
    b.box(wood,s*1.19,1.431,.58,.119,2.167,.13);
    b.box(brass,s*1.19,1.227,.582,.15,.064,.146);
    b.box(brass,s*1.19,2.109,.582,.151,.077,.143);
    b.stick(wood,.017,[s*1.309,2.334,.814],[s*1.309,2.014,.814]);
    paperLamp(b,s*1.309,1.915,.814,.125,c);
  }
  b.box(bay,0,.793,.45,2.354,.723,.701);
  b.box(brass,0,.821,.817,2.224,.52,.043);
  b.box(jade,0,.821,.85,2.159,.475,.04);
  for(let j=-2;j<=2;j++)b.bud(j?cream:c,j*.371,.821,.881,.075,j?.084:.15,.031,true);
  b.box(cedar,0,1.149,.439,2.411,.135,.877);
  b.box(cream,0,1.172,.879,2.406,.073,.035);
  b.bud(coat,0,1.31,.147,.347,.403,.303);
  b.add(new T.SphereGeometry(.359,12,8),coat,0,1.681,.158);
  for(const s of [-1,1]){
    b.oval(cream,s*.119,1.59,.432,.202,.195,.082);
    b.oval(night,s*.138,1.67,.492,.041,.06,.027);
    b.bud(0xffffff,s*.138-.007,1.694,.519,.013,.016,.009,true);
    b.bud(0xff7765,s*.204,1.588,.491,.056,.027,.021);
    b.bud(coat,s*.331,1.35,.31,.142,.184,.243);
  }
  b.bud(0xff941c,0,1.555,.529,.095,.059,.106);
  // The hop keeper wears long ears, the director a beret, the lookout a
  // sailor hat, and the archivist has tiny brass spectacles.
  if(i===1){
    for(const s of [-1,1]){
      b.oval(coat,s*.127,2.026,.174,.086,.19,.079,-s*.201);
      b.oval(cream,s*.127,2.061,.241,.047,.144,.033,-s*.201);
    }
  }else if(i===2||i===5){
    b.post(night,0,1.949,.192,.252,.084,.211);
    b.post(i===2?ruby:cream,0,2.022,.18,.273,.103,.226);
    b.bud(brass,0,2.111,.191,.057);
    b.bud(brass,0,1.997,.444,.041,.051,.026,true);
  }else{
    b.oval(coat,.072,2.001,.136,.066,.132,.069,-.56);
    if(i===0)b.add(rosette(5,.48).scale(.094,.094,.054),butter,-.183,1.862,.518,true);
    if(i===3)b.oval(cream,.205,1.981,.103,.058,.214,.052,-.643);
    if(i===4){
      for(const s of [-1,1])b.oval(night,s*.328,1.65,.188,.097,.167,.135);
      b.add(new T.TorusGeometry(.36,.026,4,12,PI),brass,0,1.748,.143);
    }
    if(i===6){
      for(const s of [-1,1])b.add(new T.TorusGeometry(.097,.012,4,12),brass,s*.138,1.673,.529);
      b.box(brass,0,1.673,.529,.098,.02,.02);
    }
  }
  for(let j=0;j<3;j++){
    const a=paper[(j+i+1)%7],y=1.273+j*.105;
    b.box(a,-.774,y,.527,.436-.042*j,.091,.341);
    b.box(cream,-.772,y,.701,.377-.042*j,.052,.028);
    const x=.573+j*.159;
    b.post(a,x,1.361,.481,.072,.289+j*.051,.085,6);
    b.bud(cream,x,1.53+j*.026,.481,.077,.074,.081);
  }
  b.glow(brass,0,1.741,.293,1.456);
}

function stand(b,i,open,code){
  b.box(wood,0,.173,0,2.994,.364,2.059);
  b.box(bay,0,.249,0,3,.136,2.072);
  b.box(brass,0,.186,0,3.017,.032,2.074);
  b.box(cedar,0,.39,0,3.041,.148,2.091);
  for(const s of [-1,1]){
    b.post(wood,s*1.359,.356,.918,.097,.717,.106,7);
    b.post(brass,s*1.359,.693,.918,.104,.054,.104,7);
  }
  if(open){
    cloth(b,i,code);counter(b,i);
  }else{
    // Closed awnings are furled and their shutters latched.
    b.box(wood,0,1.429,-.251,2.524,1.944,.37);
    for(let j=-3;j<=3;j++)b.box(j%2?0x665580:0x736089,j*.331,1.398,-.017,.314,1.723,.12);
    for(const y of [.816,2.037]){
      b.box(wood,0,y,.062,2.364,.102,.064);
      for(const x of [-1.057,-.193,.193,1.057])b.bud(brass,x,y,.106,.031);
    }
    for(let j=-4;j<=4;j++){
      b.box(j%2?0xffc98c:paper[i],j*.311,2.442,-.239,.314,.093,1.081,.352);
      b.bud(j%2?0xffc98c:paper[i],j*.311,2.208,.247,.173,.165,.086);
    }
    b.box(brass,0,2.239,.327,2.818,.039,.033);
    b.add(new T.TorusGeometry(.104,.028,4,12,PI),brass,0,1.523,.149);
    b.box(brass,0,1.354,.12,.405,.343,.08);
    b.box(bay,0,1.354,.161,.335,.294,.042);
    b.bud(cream,0,1.39,.196,.057,.062,.027);
    b.box(cream,0,1.325,.196,.045,.116,.027);
    for(const s of [-1,1]){
      b.box(jade,s*1.168,1.488,.176,.107,1.475,.102);
      b.box(brass,s*1.168,1.029,.176,.138,.066,.143);
      b.bud(paper[i],s*1.168,1.783,.236,.082,.174,.091);
    }
    b.box(bay,0,.594,.687,2.114,.254,.427);
    b.box(brass,0,.688,.685,2.173,.056,.454);
    flowers(b,0,.773,.69,1.993,b.compact?5:7,i);
  }
}

// Only the glowing nodes take part in Vega's line, regardless of order.
const dipper=[[-2.12,.41],[-1.48,.65],[-.71,.461],[-.06,.13],[.327,-.469],[1.57,-.34],[1.944,.466]];
function chart(b,lit){
  const path=[];
  for(let i=0;i<7;i++){
    const [p,q]=dipper[i];
    if(!lit.includes(i)){
      b.bud(0xb2b6ec,p,q,0,.029,.038,.019,true);
      continue;
    }
    const r=i===0?.162:.119;
    b.add(rosette(4,.294).scale(r,r*1.34,1),cream,p,q,0,true);
    b.glow(paper[i],p,q,.026,.512);
    path.push([p,q]);
  }
  function link([a,c],[d,e]){
    const strip=new T.PlaneGeometry(Math.hypot(d-a,e-c),.019);
    b.add(strip.rotateZ(Math.atan2(e-c,d-a)),0xffdd93,(a+d)/2,(c+e)/2,-.014,true);
  }
  for(let j=1;j<path.length;j++)link(path[j-1],path[j]);
  if(path.length===7)link(path[6],path[3]);
  return path;
}

export function stalls(compact,lit,local,center){
  const b=workshop(compact);
  for(let j=-3;j<=3;j++){
    const i=(center+j+7)%7;
    b.place(j*3.223,0,-24.39+.198*j*j,-j*.109);
    stand(b,i,lit.includes(i),local[i]);
  }
  b.place(0,0,0);
  if(lit.length){
    b.post(butter,-3.782,9.551,-18.48,.864,1.417,.864,12,true);
    b.glow(0xffcc5c,-3.782,9.658,-17.234,2.42+lit.length*.18);
  }
  const root=b.finish('Lantern market · seven house stalls');
  const sky=workshop(compact),path=chart(sky,lit),stars=sky.finish('Vega · seven house stars');
  root.add(stars);
  return {root,stars,path};
}

function pony(b,coat,mane,cloth){
  const {post,oval,stick,bud}=b;
  post(brass,0,1.788,0,.037,2.228);
  oval(coat,0,1.626,0,.437,.218,.171);
  oval(mane,.317,1.839,0,.184,.385,.127,-.29);
  oval(coat,.316,1.814,0,.151,.32,.169,-.51);
  oval(coat,.479,2.043,0,.209,.173,.156,-.315);
  oval(coat,.649,1.949,0,.144,.117,.121,-.186);
  oval(mane,.428,2.157,0,.166,.069,.151,-.271);
  oval(mane,-.458,1.55,0,.099,.224,.077,.642);
  oval(mane,-.563,1.391,0,.084,.168,.074,.213);
  oval(cloth,-.051,1.766,0,.284,.122,.21);
  oval(wood,-.056,1.832,0,.234,.097,.22);
  for(const side of [-1,1]){
    bud(coat,.364,2.219,.068*side,.055,.126,.051);
    bud(night,.51,2.053,.157*side,.03,.038,.017);
    bud(brass,-.051,1.769,.222*side,.086,.047,.01);
    for(const end of [-1,1]){
      const lift=end===side,x=.292*end,z=.096*side;
      const knee=[x+(lift?.195:.058)*end,lift?1.439:1.297,z];
      const hoof=[x+(lift?.226:-.036)*end,lift?1.252:1.093,z];
      stick(coat,.068,[x,1.58,z],knee);
      stick(coat,.055,knee,hoof);
      bud(wood,...hoof,.086,.067,.065);
    }
  }
}

export function carousel(compact){
  const b=workshop(compact);
  const {post,add,glow,bud,oval}=b;
  post(bay,0,.617,0,2.013,.24,2.037,24);
  post(brass,0,.714,0,2.054,.079,2.054,24);
  post(cedar,0,.791,0,2.014,.09,2.014,24);
  for(let j=0;j<16;j++){
    const a=j*tau/16;
    add(new T.RingGeometry(.621,1.746,3,1,a,.383).rotateX(-PI/2),
      j%2?0xdd8e4e:0xb65d3b,0,.839);
    const x=sin(a+.191),z=cos(a+.191);
    bud(cream,x*1.893,.844,z*1.893,.041,.013,.041);
  }
  post(bay,0,1.946,0,.452,2.31,.481);
  for(const y of [.898,1.103,2.554,2.717])post(brass,0,y,0,.56,.09,.56);
  post(bay,0,2.96,0,2.101,.362,2.088,24);
  post(brass,0,3.16,0,2.129,.085,2.128,24);
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    for(const j of [0,1]){
      const radii=j?[.207,1.099]:[1.099,2.151];
      const g=new T.CylinderGeometry(...radii,j?.672:.452,3,1,true,a-PI/16,PI/8);
      add(g,i%2?cream:(j?ruby:pink),0,j?3.987:3.425,0);
    }
    const x=sin(a),z=cos(a);
    b.stick(brass,.018,[x*2.145,3.202,z*2.145],[x*1.106,3.651,z*1.106]);
    b.stick(brass,.018,[x*1.106,3.651,z*1.106],[x*.2,4.318,z*.2]);
    oval(i%2?ruby:pink,x*2.014,2.927,z*2.014,.215,.236,.215);
    bud(butter,x*2.219,2.911,z*2.219,.084,.11,.084,true);
    bud(butter,x*2.033,.595,z*2.033,.049,.057,.049,true);
    if(i%2)glow(brass,x*2.21,2.88,z*2.21,.553);
  }
  post(brass,0,4.367,0,.251,.141,.237);
  post(bay,0,4.503,0,.048,.261);
  add(jewel(.285),butter,0,4.787,0,true);
  add(jewel(.271).rotateY(PI/2),butter,0,4.787,0,true);
  glow(brass,0,4.786,.133,.879);
  const count=compact?4:6;
  for(let i=0;i<count;i++){
    const a=i*tau/count;
    b.place(1.312*sin(a),.08*cos(a*3),1.312*cos(a),a);
    pony(b,i%2?0xffe5b4:0xfff2dc,i%2?0xc45638:0x6771b8,i%2?jade:ruby);
  }
  return b.finish('Lantern market · carousel');
}

export function florist(compact){
  const b=workshop(compact);
  const {add,box,post,stick,bud}=b;
  // Curved prow and stern lift away from the waterline.
  function plank(c,h,y,top,bottom){
    const g=new T.CylinderGeometry(top,bottom,h,24).scale(1.962,1,.823);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.32*Math.abs(p.getX(i)/1.95)**3);
    g.computeVertexNormals();
    add(g,c,0,y);
  }
  plank(wood,.246,.079,.912,.733);
  plank(bay,.182,.292,.98,.913);
  plank(brass,.047,.392,1.001,.98);
  plank(cedar,.119,.472,1.037,1.005);
  plank(cream,.041,.547,1.043,1.033);
  plank(wood,.027,.577,.946,.96);
  box(cedar,0,.617,0,1.253,.123,1.07);
  for(const side of [-1,1]){
    post(wood,side*1.68,1.425,0,.043,1.711);
    post(brass,side*1.68,2.26,0,.074,.067);
    bud(brass,side*1.68,2.354,0,.083,.11,.083);
    stick(wood,.026,[side*1.384,2.226,0],[side*1.739,2.226,0]);
    paperLamp(b,side*1.431,2.016,0,.218,side<0?pink:brass);
    bud(brass,side*1.752,.711,.435,.065);
    add(new T.TorusGeometry(.147,.026,5,14).rotateY(.4*side),brass,side*1.752,.559,.448);
    flowers(b,side*1.145,.799,-.061,1.09,6,side+1);
    flowers(b,side*.948,.731,.361,1.004,6,2-side);
    for(let i=1;i<=3;i++)bud(butter,side*i*.387,.321+.033*i,.82-.039*i*i,.041,.059,.054,true);
  }
  flowers(b,0,.624,.593,.943,5,3);
  add(jewel(.186),brass,0,.38,.885);
  for(const side of [-1,1])
    stick(cream,.018,[side*.132,.34,.865],[side*.462,.327,.798]);
  return b.finish('Lantern market · flower skiff');
}
