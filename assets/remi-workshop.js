// Rémi's canal-side repair shop. All coordinates stay local to the building.
// The resident is a separate rig so the town can send him out on his rounds.
import * as T from 'three';
import {assembly} from './plaza.js?v=5';

const {sin,cos,PI}=Math, tau=PI*2;
const ink=0x241e32,oak=0x653129,walnut=0x3b2024,chestnut=0xb45e35,
  brass=0xffb138,cream=0xffefd1,ivory=0xffdf9e,blue=0x113b51,teal=0x136767,
  peppermint=0x56e1b7,bay=0x0b504f,red=0xe03337,rose=0xff6061,leaf=0x508f33;

function paint(compact,material){
  const pieces=assembly(),rot=new T.Matrix4();
  let count=0;
  // Work in the same plane on all four sides of the house.
  function wall(yaw=0){rot.makeRotationY(yaw);}
  wall();
  function add(g,c,x=0,y=0,z=0){
    count+=g.index?.count??g.attributes.position.count;
    pieces.add(g.translate(x,y,z).applyMatrix4(rot),c);
  }
  function box(c,x,y,z,w,h,d,roll=0,pitch=0){
    add(new T.BoxGeometry(w,h,d).rotateZ(roll).rotateX(pitch),c,x,y,z);
  }
  function post(c,x,y,z,r,h,base=r,n=compact?6:10){
    add(new T.CylinderGeometry(r,base,h,n),c,x,y,z);
  }
  function ring(c,x,y,z,r,t,n=compact?12:20,a=tau,start=0){
    add(new T.TorusGeometry(r,t,compact?4:6,n,a).rotateZ(start),c,x,y,z);
  }
  function coin(c,x,y,z,r,d,n=compact?12:18){
    add(new T.CylinderGeometry(r,r,d,n).rotateX(PI/2),c,x,y,z);
  }
  function oval(c,x,y,z,w,h=w,d=w,angle=0,n=compact?7:10){
    add(new T.SphereGeometry(1,n,Math.ceil(n*.58)).scale(w,h,d).rotateZ(angle),c,x,y,z);
  }
  function bud(c,x,y,z,w,h=w,d=w,angle=0){
    add(new T.IcosahedronGeometry().scale(w,h,d).rotateZ(angle),c,x,y,z);
  }
  function line(c,r,a,b,n=5){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)),mid=new T.Vector3(...a).addScaledVector(v,.5);
    const g=new T.CylinderGeometry(r,r,v.length(),n,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    add(g,c,mid.x,mid.y,mid.z);
  }
  function finish(name){
    const mesh=new T.Mesh(pieces.finish(),material);
    mesh.name=name;mesh.receiveShadow=true;
    return mesh;
  }
  return {add,wall,box,post,ring,coin,oval,bud,line,finish,compact,count:()=>count};
}

function cog(p,x,y,z,r,c=brass){
  p.ring(c,x,y,z,r*.72,r*.123);
  for(let j=0;j<10;j++){
    const a=j*tau/10;
    p.box(c,x+.88*r*sin(a),y+.88*r*cos(a),z,.245*r,.217*r,.193*r,-a);
  }
  for(let j=0;j<3;j++)p.box(c,x,y,z,r*.133,r*1.38,r*.13,j*PI/3);
  p.coin(c,x,y,z,.26*r,.32*r);
  p.coin(oak,x,y,z+.18*r,.136*r,.09*r,6);
}

// One atlas, drawn once. The lower strip is a painted enamel sign;
// the two upper fields paint clay slates and uneven limewashed bricks.
function facade(compact,lang,signOnly=false){
  const canvas=document.createElement('canvas'),scale=compact?.5:1;
  canvas.width=1024*scale;canvas.height=(signOnly?128:512)*scale;
  const c=canvas.getContext('2d');c.scale(scale,scale);
  const gradient=(y,h,a,b)=>{
    const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  };
  if(signOnly)c.translate(0,-384);
  else{
    c.fillStyle='#142538';c.fillRect(0,0,512,384);
    c.save();c.beginPath();c.rect(0,0,512,384);c.clip();
    for(let j=13;j>=-1;j--)for(let i=-1;i<15;i++){
      const x=i*38+19*(j%2),y=j*32-5;
      const tint=['#207d7b','#287470','#408c83','#126875','#377c76'][(i*17+j*13+67)%5];
      c.fillStyle=gradient(y,46,'#0c344e',tint);c.strokeStyle='#122c37';c.lineWidth=2;
      c.beginPath();c.roundRect(x,y,38,48,[0,0,17,17]);c.fill();c.stroke();
      c.strokeStyle='#94d4b9';c.globalAlpha=.55;
      c.beginPath();c.arc(x+19,y+29,15,.14*PI,.78*PI);c.stroke();c.globalAlpha=1;
    }
    c.restore();
    c.fillStyle='#bb7251';c.fillRect(512,0,512,384);
    c.save();c.beginPath();c.rect(512,0,512,384);c.clip();
    for(let j=0;j<12;j++)for(let i=-1;i<8;i++){
      const x=512+64*i+j%2*32,y=32*j;
      c.fillStyle=gradient(y,32,'#ffdfa1',['#e69059','#f1a871','#e79c6c','#ec9c63','#f7b573'][(j*17+i*13+17)%5]);
      c.beginPath();c.roundRect(x+1,y+1,62,30,4);c.fill();
      c.fillStyle='#9b603520';c.fillRect(x+11+j%5*4,y+12,9,4);
    }
    c.restore();
  }
  c.fillStyle=gradient(384,128,'#196766','#0c3548');c.fillRect(0,384,1024,128);
  c.strokeStyle='#fcca71';c.lineWidth=5;c.beginPath();c.roundRect(12,394,1000,108,27);c.stroke();
  c.font=lang==='ko'?'bold 84px "Apple SD Gothic Neo",sans-serif':'bold 83px Georgia,serif';
  c.fillStyle='#fff0c7';c.textAlign='center';c.textBaseline='middle';
  c.fillText(lang==='ko'?'RÉMI   ·   레미 정비소':'RÉMI   ·   WORKSHOP',512,452,813);
  for(const x of [58,966]){
    c.beginPath();
    for(let i=0;i<8;i++){
      const r=i%2===0?31:11;c.lineTo(x+.81*r*sin(i*PI/4),448+r*cos(i*PI/4));
    }
    c.closePath();c.fillStyle='#ffc24c';c.fill();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const xyz=[],uv=[],indices=[];
  function field(x,y,z,w,h,pitch,yaw,left,top,width,height){
    const base=xyz.length/3,q=new T.Euler(pitch,yaw,0,'YXZ');
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      const v=new T.Vector3((i-.5)*w,(j-.5)*h,0).applyEuler(q);
      xyz.push(v.x+x,v.y+y,v.z+z);
      uv.push((left+3+(width-6)*i)/1024,1-(top+3+(height-6)*(1-j)-(signOnly?384:0))/(signOnly?128:512));
    }
    indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  if(!signOnly)for(const s of [-1,1]){
    field(s*1.79,5.124,0,5.92,Math.hypot(3.5,3),-Math.atan2(3.5,3),s*PI/2,0,0,512,384);
    field(s*3.18,1.86,0,5.03,3.24,0,s*PI/2,512,0,512,384);
    field(0,1.86,s*2.492,6.33,3.24,0,s===1?0:PI,512,0,512,384);
  }
  field(0,3.27,2.941,3.97,.551,0,0,0,384,1024,128);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(indices);geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshLambertMaterial({map,emissiveMap:map}));
  mesh.name=signOnly?'Rémi · enamel':'Rémi · hand-painted tiles';mesh.receiveShadow=true;
  return mesh;
}

function flowers(p,x,y,z,span,n){
  for(let i=0;i<n;i++){
    const a=x+span*((i+.5)/n-.5),b=y+.035*sin(7*i+2);
    p.bud(i%2?leaf:0x246046,a,b,z,span/n,.157,.17);
    const c=[rose,cream,0xf7b239,red,0xaa7eff][i%5];
    if(p.compact)p.bud(c,a,b+.10,z+.084,.125);
    else for(let j=0;j<5;j++){
      const t=j*tau/5;
      p.bud(c,a+.077*cos(t),b+.10+.074*sin(t),z+.112-.035*sin(t),.064);
    }
    p.bud(brass,a,b+.129,z+.171,.052);
  }
}

function sash(p,lit,x,y,z,w,h,awning){
  p.box(walnut,x,y,z+.02,w+.216,h+.19,.161);
  p.box(cream,x,y,z+.109,w+.114,h+.092,.059);
  lit.box(0xffd685,x,y,z+.148,w,h,.037);
  // Pale reflections in the upper panes catch the sky.
  for(const s of [-1,1]){
    p.box(bay,x+s*(w/2+.021),y,z+.168,.089,h+.152,.115);
    lit.box(0xffecaf,x+s*w*.25,y+.251*h,z+.17,w*.41,h*.417,.034);
    p.box(cream,x+s*w*.242,y+.237*h,z+.191,.043,.354*h,.016,-.59);
  }
  p.box(oak,x,y,z+.199,.067,h,.087);
  for(const j of [-.117,.276])p.box(oak,x,y+h*j,z+.202,w,.067,.081);
  p.box(oak,x,y-h/2-.067,z+.22,w+.35,.139,.401);
  if(awning){
    const y0=y+h*.5+.054;
    for(let j=-3;j<=3;j++){
      const a=x+j*(w+.37)/7,col=j%2?red:cream;
      p.box(col,a,y0,z+.46,(w+.376)/7,.069,.828,0,.34);
      p.box(col,a,y0-.192,z+.832,(w+.375)/7,.13,.063);
      p.oval(col,a,y0-.244,z+.832,(w+.38)/14,.103,.032,0,7);
    }
    p.box(bay,x,y-h/2+.063,z+.337,w+.109,.245,.293);
    p.box(brass,x,y-h/2+.145,z+.337,w+.161,.038,.353);
    flowers(p,x,y-h/2+.252,z+.348,w,7);
  }
}

function house(p,glass,winter){
  p.box(walnut,0,.151,0,6.51,.304,5.14);
  p.box(0xcf9164,0,.334,0,6.48,.169,5.116);
  p.box(chestnut,0,1.94,0,6.3,3.08,4.93);
  p.box(oak,0,3.405,0,6.615,.284,5.221);
  p.box(brass,0,3.423,0,6.631,.067,5.239);
  for(const x of [-3.106,3.106])for(const z of [-2.437,2.437]){
    p.box(oak,x,1.919,z,.26,3.25,.262);
    p.box(bay,x,.67,z,.291,.643,.318);
    p.box(brass,x,.96,z,.302,.057,.329);
  }
  for(const s of [-1,1]){
    const roll=-s*Math.atan2(3,3.5);
    p.box(walnut,s*1.75,5.03,0,Math.hypot(3.5,3),.18,5.88,roll);
    p.box(teal,s*3.482,3.536,0,.217,.21,6.033);
    p.box(brass,s*3.53,3.545,0,.172,.052,6.073);
    for(const z of [-2.946,2.946]){
      p.box(oak,s*1.75,5.044,z,4.746,.318,.17,roll);
      p.box(cream,s*1.786,5.125,z,4.74,.131,.194,roll);
      p.box(teal,s*1.751,5.12,z,4.795,.045,.229,roll);
    }
    if(winter){
      p.box(0xd6ebff,s*3.396,3.786,0,.446,.093,5.921,roll);
      for(let j=-5;j<=5;j++)p.oval(0xfffdfa,s*3.494,3.669,.509*j,.152,.081+.041*sin(j*7+s),.437,roll);
    }
  }
  for(let j=-7;j<=7;j++){
    p.coin(winter?0xfffcf7:j%2?teal:bay,0,6.585,j*.405,.164,.406);
    if(j%2===0)p.coin(brass,0,6.578,j*.405,.182,.064);
  }
  // Copper chimney and a forked swallowtail weathervane.
  p.box(chestnut,2.23,5.743,-1.45,.788,2.584,.775);
  for(let j=0;j<7;j++)p.box(j%2?oak:0xc46c4a,2.23,5.075+j*.295,-1.45,.798,.055,.8);
  p.box(walnut,2.23,7.072,-1.45,1.02,.275,1.022);
  for(const x of [2.04,2.42]){
    p.post(bay,x,7.303,-1.45,.168,.26);
    p.post(brass,x,7.44,-1.45,.192,.062);
  }
  if(winter)p.box(cream,2.23,7.205,-1.45,1.041,.106,1.042);
  p.post(oak,0,6.94,2.714,.06,.814);
  p.bud(brass,0,7.413,2.714,.124,.171,.124);
  p.box(red,.246,7.107,2.714,.47,.25,.047);
  for(const s of [-1,1])p.box(red,.465,7.109+.067*s,2.714,.315,.112,.055,s*.247);

  for(const side of [-1,1]){
    p.wall(side*PI/2);glass.wall(side*PI/2);
    for(const x of [-1.17,1.17]){
      sash(p,glass,x,1.86,3.152,1.303,1.871,false);
      for(const sign of [-1,1]){
        p.box(bay,x+sign*.899,1.849,3.273,.275,1.966,.086);
        for(const y of [1.247,2.483])p.box(oak,x+sign*.899,y,3.319,.301,.129,.047);
      }
    }
    p.box(oak,0,1.971,3.159,.166,2.933,.19);
  }
  for(const yaw of [PI,0]){
    p.wall(yaw);glass.wall(yaw);
    if(!yaw)for(let j=0;j<14;j++){
      const w=Math.max(.18,6.35-.504*j);
      p.box(j%2?0xffcf90:0xf7c687,0,3.562+j*.217,0,w,.223,5.101);
    }
    for(const s of [-1,1]) {
      p.box(oak,s*1.627,4.805,2.584,4.305,.179,.179,-s*.709);
      p.box(oak,s*1.339,4.375,2.586,.144,1.649,.134);
      p.box(chestnut,s*2.156,4.011,2.6,.854,.117,.154,-s*1.107);
    }
    p.box(oak,0,5.093,2.572,.151,2.788,.131);
    if(yaw){
      for(const x of [-1.81,0,1.81])sash(p,glass,x,1.856,2.466,1.161,1.624,false);
      glass.coin(0xffb956,0,4.724,2.683,.685,.09);
      p.ring(bay,0,4.724,2.747,.699,.118);
      for(let j=0;j<3;j++)p.box(oak,0,4.724,2.778,.074,1.383,.094,j*PI/3);
    }
  }
  // Recessed shop door, enamel fascia and two warm window bays.
  for(const s of [-1,1]){
    sash(p,glass,s*2.022,1.852,2.472,1.476,1.79,true);
    const x=s*.978;
    p.box(oak,x,1.816,2.534,.211,3.207,.244);
    p.box(bay,x,2.461,2.886,.096,.144,.745);
    p.post(brass,x,2.152,3.169,.03,.545);
    glass.post(0xffdc80,x,2.011,3.169,.171,.418,.13,5);
    p.post(bay,x,2.305,3.169,.058,.175,.241,5);
    p.post(oak,x,1.79,3.169,.161,.091,.11,5);
    p.bud(brass,x,1.676,3.169,.06,.114,.06);
  }
  p.box(walnut,0,1.693,2.518,1.822,2.81,.214);
  p.box(teal,0,1.649,2.659,1.447,2.654,.116);
  p.box(bay,0,1.017,2.739,1.226,.935,.071);
  p.box(teal,0,1.036,2.797,1.016,.716,.053);
  p.box(walnut,0,2.213,2.743,1.223,1.107,.101);
  glass.box(0xffb848,0,2.213,2.809,1.04,.952,.05);
  for(const s of [-1,1])p.box(cream,s*.166,2.213,2.842,.042,.964,.045);
  p.box(cream,0,2.272,2.846,1.061,.046,.049);
  p.box(brass,0,1.329,2.852,.442,.105,.058);
  p.oval(brass,.48,1.108,2.875,.089);
  p.box(0x8a5b48,0,.148,2.863,2.036,.297,.693);
  p.box(0xe9bb84,0,.277,2.873,2.119,.071,.688);
  p.box(0xd29256,0,.078,3.31,2.215,.159,.359);
  p.box(bay,0,3.275,2.751,4.219,.715,.278);
  p.box(brass,0,3.275,2.787,4.092,.641,.268);
  for(const side of [-1,1])cog(p,side*2.55,3.249,2.674,.318);

  // Clock hands form a V above the drive sprocket.
  p.coin(walnut,0,4.796,2.69,1.064,.232,28);
  p.coin(brass,0,4.796,2.824,.982,.155,28);
  p.coin(blue,0,4.796,2.92,.918,.085,28);
  glass.coin(0xffdc8c,0,4.796,2.97,.737,.045,28);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    p.box(j%3?ivory:brass,.82*sin(a),4.796+.82*cos(a),2.991,.054,j%3?.07:.13,.052,-a);
  }
  p.box(oak,-.169,4.952,3.037,.133,.556,.093,.803);
  p.box(bay,.215,5.018,3.04,.108,.739,.078,-.744);
  p.coin(brass,0,4.796,3.107,.128,.148);
  cog(p,-.971,4.081,2.932,.422);
  cog(p,1.049,4.145,2.948,.341,chestnut);
}

function bunting(p,level){
  for(const s of [-1,1]){
    const y=f=>3.648+2.02*f-.47*sin(PI*f);
    for(let j=0;j<11;j++){
      const f=j/11,x=s*(2.884-2.126*f);
      p.line(walnut,.018,[x,y(f),3.072],[s*(2.884-2.126*(j+1)/11),y((j+1)/11),3.072]);
      if(j%2)p.bud(j%4===1?ivory:peppermint,x,y(f)-.035,3.09,.082,.107,.082);
    }
  }
  level.push(p.count());
  for(const s of [-1,1]){
    const x=2.523*s;
    for(const dir of [-1,1]){
      p.box(red,x+.128*dir,3.532,3.11,.125,.395,.057,.287*dir);
      p.bud(rose,x+.146*dir,3.757,3.124,.2,.151,.095,.38*dir);
    }
    p.bud(brass,x,3.743,3.185,.095);
  }
  level.push(p.count());
  for(const s of [-1,1])for(const f of [.38,.72]){
    const x=s*(2.884-2.126*f),y=3.648+2.02*f-.47*sin(PI*f);
    p.line(brass,.014,[x,y,3.12],[x,y-.271,3.12]);
    p.bud(0xffffab,x,y-.297,3.12,.078,.222,.063);
    p.bud(0xffffab,x,y-.297,3.12,.19,.073,.063);
  }
  level.push(p.count());
}

function planter(p,level){
  p.post(oak,0,.172,0,.869,.332,.741,10);
  p.post(brass,0,.314,0,.892,.117,.902,10);
  p.post(bay,0,.367,0,.859,.093,.839,10);
  p.post(walnut,0,.434,0,.812,.077,.812,10);
  for(let j=0;j<10;j++){
    const a=tau*j/10;
    p.bud(cream,.864*sin(a),.318,.864*cos(a),.069);
  }
  level.push(p.count());
  for(let j=0;j<11;j++){
    const a=tau*j/11;
    p.bud(j%2?0x27965b:leaf,.5*sin(a),.574,.5*cos(a),.318,.19+.142*sin(7*j),.322);
  }
  level.push(p.count());
  for(let j=0;j<9;j++){
    const a=tau*j/9,x=.653*sin(a),y=.798+.127*cos(j*8),z=.653*cos(a);
    const c=[red,cream,0xffad2a,rose,0xaf88ff][j%5];
    for(let i=0;i<5;i++){
      const b=tau*i/5;
      p.bud(c,x+.116*sin(b)*cos(a),y+.092*cos(b),z-.116*sin(b)*sin(a),.089);
    }
    p.bud(brass,x*1.077,y+.025,z*1.077,.082);
  }
  level.push(p.count());
  p.post(bay,0,1.033,0,.084,1.27,.109);
  p.post(brass,0,1.632,0,.282,.139,.131);
  p.post(0xffdf91,0,1.994,0,.324,.595,.248);
  for(let j=0;j<5;j++){
    const a=tau*j/5;
    p.line(bay,.026,[.245*sin(a),1.685,.245*cos(a)],[.32*sin(a),2.29,.32*cos(a)]);
  }
  p.post(brass,0,2.291,0,.339,.07);
  p.post(teal,0,2.436,0,.061,.233,.391);
  p.bud(brass,0,2.632,0,.117,.186,.117);
  level.push(p.count());
}

function bicycle(p){
  // Inlaid ivory tires, swept handlebars, porteur tool roll and headlamp.
  const mint=0x51e5b7,leather=0xa5542c;
  for(const s of [-1,1]){
    const x=.696*s;
    p.ring(ink,x,.43,0,.377,.052,20);
    p.ring(cream,x,.43,0,.345,.023,20);
    p.ring(mint,x,.43,0,.46,.035,12,PI*.86,PI*.07);
    p.coin(brass,x,.43,0,.07,.19);
    for(let j=0;j<(p.compact?4:6);j++)p.box(0xd7d7d6,x,.43,0,.013,.689,.014,j*PI/(p.compact?4:6));
    p.line(mint,.048,[x,.43,.061],[x-.226*s,.941,.034]);
  }
  p.line(mint,.047,[-.695,.43,.071],[-.065,.443,.069]);
  p.line(mint,.05,[-.065,.443,.069],[-.313,1.05,0]);
  p.line(mint,.049,[-.065,.443,.069],[.23,.577,.069]);
  p.line(mint,.049,[.23,.577,.069],[.469,.933,.036]);
  p.line(cream,.023,[-.17,.668,0],[.473,1.007,.027]);
  p.line(bay,.035,[.455,.88,.048],[.424,1.394,.014]);
  p.line(brass,.042,[.424,1.394,.014],[.337,1.425,.018]);
  p.box(brass,.307,1.42,.018,.062,.071,.619);
  for(const d of [-1,1])p.box(leather,.276,1.424,.263*d,.129,.11,.184);
  p.oval(leather,-.319,1.067,0,.197,.085,.154);
  p.ring(bay,-.065,.443,.132,.118,.034);
  p.line(brass,.023,[-.064,.44,.153],[.027,.295,.17]);
  p.box(blue,.032,.291,.19,.121,.047,.127);
  p.box(chestnut,-.77,.934,0,.537,.062,.301);
  p.box(leather,-.77,1.063,0,.408,.261,.31);
  p.box(0xffb965,-.77,1.143,0,.438,.153,.334);
  for(const s of [-1,1])p.box(oak,-.77+s*.122,1.069,0,.05,.29,.364);
  p.box(cream,-.771,1.112,.184,.079,.061,.027);
  p.post(chestnut,.747,1.074,0,.295,.35,.211);
  for(const y of [.975,1.118,1.224])p.post(0xf8bf69,.747,y,0,.235+(y-.90)*.219,.034);
  flowers(p,.751,1.273,.023,.45,4);
  p.oval(brass,.906,.885,.02,.103);
  p.oval(cream,.97,.885,.02,.071);
}

function wrench(p){
  const chrome=0xe3e6df;
  p.line(chrome,.048,[0,-.749,0],[.196,-.276,.269],7);
  p.ring(chrome,-.013,-.759,-.014,.063,.027,9);
  p.ring(chrome,.204,-.255,.272,.092,.041,11,PI*1.47,PI*.395);
}

// Closed eyes | expression | open eyes. Each combination is a contiguous
// slice, so a blink or a change of task never needs a new mesh or texture.
function expressions(compact,detail){
  const p=paint(compact,detail),faces=new Map();
  for(const mood of ['quiet','focused','curious','glad']){
    const focused=mood==='focused',curious=mood==='curious',glad=mood==='glad';
    const closed=p.count();
    for(const s of [-1,1])p.oval(ink,s*.203,-.031,.502,.071,.014,.025,-s*.06);
    const open=p.count();
    for(const s of [-1,1]){
      const y=focused?.082:curious&&s===1?.155:.119;
      p.oval(0x65302a,s*.208,y,.472,.073,.022,.029,s*(focused?.248:-.177));
      p.oval(glad?0xff775c:0xff9774,s*.325,-.14,.423,glad?.104:.087,glad?.057:.044,.032);
    }
    const lip=0x7f342c;
    if(focused)p.oval(lip,.036,-.208,.497,.062,.016,.019,.13);
    else if(curious)p.oval(lip,0,-.214,.494,.047,.048,.022);
    else if(glad){
      p.oval(lip,0,-.216,.491,.105,.064,.023);
      p.oval(rose,0,-.242,.507,.062,.026,.012);
    }else p.ring(lip,0,-.133,.502,.091,.016,10,PI*.717,PI*1.14);
    const endBlink=p.count();
    for(const s of [-1,1]){
      if(glad)p.ring(ink,s*.203,-.049,.508,.063,.019,8,PI*.864,PI*.068);
      else{
        p.oval(ink,s*.203,-.023,.487,.07,focused?.063:curious?.105:.09,.057);
        p.oval(0xffffff,s*.203-.014,.009,.541,.022,.024,.013);
      }
    }
    faces.set(mood,{closed,open,blinkCount:endBlink-closed,openCount:p.count()-open});
  }
  const mesh=p.finish('Rémi · expression');
  function show(mood,blink){
    const face=faces.get(mood)??faces.get('quiet');
    if(blink)mesh.geometry.setDrawRange(face.closed,face.blinkCount);
    else mesh.geometry.setDrawRange(face.open,face.openCount);
  }
  return {mesh,show};
}

function mechanic(compact,lit,skin,detail){
  const normal=compact?10:16,cap=0x0b8b7d,hair=0x64302a,tan=0xffbd85,denim=0x204673;
  const rig=new T.Group(),body=new T.Group();rig.name='Rémi';rig.add(body);
  const head=paint(compact,skin),face=expressions(compact,detail),torso=paint(compact,lit);
  const arms=[],legs=[];
  head.oval(tan,0,0,0,.575,.544,.53,0,compact?16:24);
  head.oval(0xf28760,0,-.107,.519,.042,.031,.028);
  head.oval(hair,0,.084,-.134,.609,.531,.516,0,normal);
  for(const s of [-1,1]){
    head.oval(tan,s*.55,-.033,.018,.103,.127,.111);
    head.oval(0xc05c45,s*.585,-.032,.104,.044,.062,.039);
    head.oval(hair,s*.504,.128,.162,.097,.237,.159,-.147*s);
    head.oval(hair,s*.468,-.074,-.312,.139,.24,.158,-.414*s);
    for(let i=0;i<3;i++){
      const x=.279+i*.054;
      head.bud(0x9d462b,s*x,-.112+.022*sin(i*4),.53*Math.sqrt(1-(x/.581)**2),.013);
    }
    head.oval(hair,s*.214,.245,.411,.242,.121,.124,-.431*s,normal);
    head.oval(hair,s*.217,-.107,-.482,.238,.213,.123,.07*s);
  }
  head.oval(hair,-.055,.264,.463,.151,.073,.147,.72,normal);
  // Brass-rimmed safety goggles sit up on a soft mechanic's flat cap.
  head.oval(cap,.019,.46,-.048,.679,.307,.608,.063,normal);
  head.oval(bay,0,.346,.374,.582,.061,.344,0,normal);
  head.oval(cap,0,.371,.381,.575,.058,.35,0,normal);
  head.oval(bay,.048,.75,-.075,.062,.056,.056);
  for(const s of [-1,1]){
    head.line(oak,.09,[s*.281,.531,.495],[s*.575,.512,.298]);
    head.line(oak,.084,[s*.575,.512,.298],[s*.669,.485,.027]);
    head.coin(oak,s*.221,.557,.521,.215,.224);
    head.ring(brass,s*.221,.557,.639,.179,.039);
    head.coin(blue,s*.221,.557,.633,.157,.041);
    head.coin(0x2ab5c6,s*.221,.557,.659,.126,.011);
    head.oval(0xd9fcfa,s*.221-.043,.598,.668,.029,.076,.013,-.63);
    head.oval(cream,s*.221+.058,.525,.67,.021);
  }
  head.box(brass,0,.56,.57,.139,.077,.08);
  const headRig=head.finish('Rémi · eyes up');
  body.add(headRig);headRig.add(face.mesh);
  torso.oval(tan,0,1.547,0,.18,.263,.151);
  torso.oval(ivory,0,1.188,0,.417,.432,.302,0,normal);
  torso.oval(denim,0,.977,0,.432,.328,.339,0,normal);
  torso.box(denim,0,1.159,.257,.536,.377,.117);
  torso.box(0x33729b,0,1.13,.326,.293,.184,.037);
  torso.box(cream,0,1.082,.348,.112,.042,.018);
  torso.oval(red,0,1.52,0,.333,.111,.323);
  torso.oval(rose,.221,1.457,.247,.103,.071,.078);
  torso.oval(red,.314,1.394,.299,.073,.15,.048,.656);
  torso.oval(red,-.339,1.451,-.063,.193,.075,.065,.612);
  torso.oval(red,-.291,1.558,-.105,.172,.078,.053,-.143);
  torso.oval(0x5b3129,0,.893,0,.439,.114,.349);
  torso.box(brass,0,.891,.343,.165,.127,.045);
  torso.box(oak,0,.891,.38,.097,.06,.021);
  for(const s of [-1,1]){
    torso.line(denim,.048,[s*.208,1.272,.289],[s*.291,1.49,.068]);
    torso.line(denim,.044,[s*.291,1.49,.068],[-s*.19,1.134,-.286]);
    torso.coin(brass,s*.205,1.302,.325,.043,.031);
    const arm=paint(compact,lit),leg=paint(compact,lit);
    arm.oval(ivory,0,-.16,0,.173,.268,.161);
    arm.post(0xfff5d7,0,-.326,0,.155,.118,.165);
    arm.post(tan,0,-.451,0,.117,.22,.111);
    arm.post(oak,0,-.549,0,.14,.115,.143);
    arm.oval(chestnut,0,-.643,.029,.139,.135,.146);
    arm.oval(0xf69d51,-.073*s,-.601,.136,.062,.082,.068);
    if(s===1) wrench(arm);
    const sleeve=arm.finish('Rémi · glove');arms.push(sleeve);
    sleeve.position.set(s*.448,1.402,0);body.add(sleeve);
    leg.post(denim,0,-.17,0,.169,.427,.148);
    leg.post(0x4381a4,0,-.342,0,.181,.115,.167);
    leg.post(oak,0,-.485,0,.163,.222,.152);
    leg.oval(chestnut,0,-.591,.061,.188,.151,.263);
    leg.oval(ink,0,-.692,.064,.201,.061,.287);
    leg.box(brass,0,-.524,.196,.131,.03,.037);
    const boot=leg.finish('Rémi · boots');legs.push(boot);
    boot.position.set(s*.194,.756,0);rig.add(boot);
  }
  // The worn leather pouch hangs low enough to show the crossed straps.
  torso.box(oak,-.336,.93,-.163,.374,.376,.416);
  torso.box(chestnut,-.348,.971,-.163,.413,.221,.438);
  torso.box(0xe88f49,-.354,1.063,-.165,.425,.084,.448);
  torso.box(brass,-.55,.921,-.126,.058,.093,.107);
  torso.line(brass,.029,[-.37,.995,-.317],[-.527,1.386,-.367]);
  torso.oval(red,-.536,1.358,-.373,.065,.133,.068,.29);
  body.add(torso.finish('Rémi · overalls'));

  let work=0,walk=0,wave=0,look=0;
  function animate(t,dt,pose,mood,reduced){
    const a=reduced||!dt?1:1-Math.exp(-9*dt);
    work+=((pose==='repair'?1:0)-work)*a;
    walk+=((pose==='walk'?1:0)-walk)*a;
    wave+=((pose==='wave'?1:0)-wave)*a;
    look+=((pose==='inspect'?1:0)-look)*a;
    const phase=reduced?0:t,stride=walk*sin(8*phase),swing=work*sin(9*phase);
    const breathing=reduced?0:.015*sin(phase*2.65);
    body.position.y=breathing+.055*Math.abs(stride)-work*.129;
    body.rotation.z=-.024*stride+.031*swing;
    headRig.position.set(0,1.982-.064*look,.103*(work+look));
    headRig.rotation.set(.321*work+.294*look-.047*wave+.032*swing,.14*sin(phase*1.42)-.211*work,.059*sin(phase*1.7)+.162*look);
    face.show(mood,!reduced&&Math.abs(phase%3.87-3.672)<.063);
    arms[0].rotation.set(-.098-.54*stride-.73*work-1.17*look+.437*wave,0,-.132-wave*(1.932+.286*sin(phase*6)));
    arms[1].rotation.set(-.267+.54*stride-.83*work-.32*swing-.242*look,0,.19-.064*work);
    legs[0].rotation.x=.61*stride;legs[1].rotation.x=-.61*stride;
  }
  animate(0,0,'idle','quiet',true);
  return {rig,animate};
}

// Vertex paint for contact shadows, lantern halos and pools of lamplight.
// The porch uses one call across day and night with no added scene lights.
function washes(porch){
  const xyz=[],colors=[],index=[];
  function pool(x,y,z,w,h,alpha,warm=false,upright=false){
    const base=xyz.length/3;
    for(let i=-1;i<16;i++){
      const a=i*tau/16,r=i<0?0:1;
      xyz.push(x+r*w*cos(a),y+(upright?r*h*sin(a):0),z-(upright?0:r*h*sin(a)));
      colors.push(...(warm?[1,.506,.094]:[.072,.018,.057]),r?0:alpha);
      if(i>=0)index.push(base,base+i+1,base+(i+1)%16+1);
    }
  }
  if(porch){
    pool(0,.032,0,5.7,4.38,.82);
    pool(-2.45,.039,3.65,1.417,1.276,.73);
    pool(2.35,.036,3.75,1.605,.419,.66);
  }else pool(0,.047,0,.675,.675,.62);
  const day=index.length;
  if(porch){
    pool(0,.051,3.119,3.675,2.549,.36,true);
    for(const s of [-1,1]){
      pool(s*2.028,1.919,2.964,1.448,1.683,.28,true,true);
      pool(s*.978,2.02,3.356,.759,.855,.62,true,true);
    }
    pool(0,4.797,3.177,1.682,1.617,.21,true,true);
  }
  const dusk=index.length;
  if(porch){
    pool(-2.45,1.985,4.012,.867,.975,.93,true,true);
    pool(-2.45,.046,3.951,2.518,1.839,.68,true);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geom.setIndex(index);
  const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  mesh.raycast=()=>{};
  return {mesh,show:(night,flower)=>geom.setDrawRange(0,night?(flower?index.length:dusk):day)};
}

export function createRemiWorkshop({compact=false,reduced=false,winter=false,night=false,lang='ko',defer=false}={}){
  const root=new T.Group();root.name='Rémi · atelier';
  const lit=new T.MeshLambertMaterial({vertexColors:true});
  const skin=new T.MeshLambertMaterial({vertexColors:true});
  const glowing=new T.MeshBasicMaterial({vertexColors:true});
  const detail=new T.MeshBasicMaterial({vertexColors:true});
  const remi=new T.Group();
  remi.name='Rémi';
  let painted,view,loading,model='waiting',disposed=false;
  const ctrl=new AbortController();
  // Leave a silhouette in distant views and during slow downloads. These
  // two batches retire as soon as the full model or its fallback is ready.
  function outline(){
    const wall=paint(true,lit),worker=paint(true,lit);
    wall.box(cream,0,1.86,0,6.3,3.6,4.95);
    wall.box(oak,0,4.14,0,3.89,3.89,4.92,PI/4);
    for(const s of [-1,1]){
      wall.box(blue,1.86*s,4.97,0,4.91,.24,5.93,-s*.67);
      wall.box(brass,2*s,1.87,2.53,1.72,1.71,.18);
    }
    wall.coin(ivory,0,4.8,2.59,.93,.27,10);
    wall.box(bay,0,1.36,2.59,1.65,2.69,.26);
    worker.post(blue,0,.78,0,.39,1.52);
    worker.bud(chestnut,0,1.99,0,.68,.71,.68);
    worker.post(teal,0,2.46,0,.64,.47,.78);
    const house=wall.finish('Rémi · distant gable'),cap=worker.finish('Rémi · distant cap');
    root.add(house);remi.add(cap);
    return [house,cap];
  }
  // The original sculpt remains playable offline or without meshopt.
  function classic(){
    const frame=paint(compact,lit),glass=paint(compact,glowing),mint=paint(compact,lit);
    house(frame,glass,winter);
    const timber=frame.finish('Rémi · timber and copper');
    timber.castShadow=true;
    bicycle(mint);
    const bike=mint.finish('Rémi · mint bicycle');bike.position.set(2.35,.016,3.75);bike.rotation.y=-.156;
    const {rig,animate}=mechanic(compact,lit,skin,detail);
    root.add(timber,glass.finish('Rémi · honey glass'),bike);remi.add(rig);
    return {bike,animate,rig};
  }
  const flowers=paint(compact,lit),decor=paint(compact,glowing);
  // The milestones are prefixes of a single indexed mesh. Replaying an
  // earlier day or changing stages never allocates or frees a geometry.
  const planting=[],festoon=[0];
  planter(flowers,planting);bunting(decor,festoon);
  const garden=flowers.finish('Rémi · canal garden'),ornament=decor.finish('Rémi · festoon');
  garden.position.set(-2.45,0,3.65);
  const porch=washes(true);
  remi.position.set(0,0,4.1);remi.add(washes(false).mesh);
  root.add(garden,ornament,remi,porch.mesh);
  const owned=new Set([lit,skin,glowing,detail]);
  const distant=outline();
  function own(o){
    if(o.isMesh){owned.add(o.geometry);owned.add(o.material);}
  }
  root.traverse(own);
  async function prepare(){
    if(disposed)return;
    model='loading';
    let timer;
    try{
      // Dynamic imports themselves cannot be aborted. Bound them too and
      // discard any result that arrives after fallback or scene teardown.
      const load=async()=>{
        const {loadAtelier,attachAtelier}=await import('./remi-model.js?v=2');
        ctrl.signal.throwIfAborted();
        const asset=await loadAtelier(compact,ctrl.signal);
        if(ctrl.signal.aborted){asset.release();return;}
        view=attachAtelier(asset,{root,remi,lit,skin,glowing,detail,winter,reduced});
        model='blender';
      };
      await Promise.race([load(),new Promise((_,fail)=>{
        timer=setTimeout(()=>fail(Error('Workshop load timeout')),8000);
      })]);
    }catch{
      ctrl.abort();
      if(disposed)return;
      view=classic();
      model='classic';
    }finally{clearTimeout(timer);}
    if(disposed)return;
    for(const mesh of distant){
      mesh.removeFromParent();owned.delete(mesh.geometry);mesh.geometry.dispose();
    }
    distant.length=0;
    painted=facade(compact,lang,model==='blender');root.add(painted);
    owned.add(painted.material.map);
    root.traverse(own);
    // The town reparents Rémi to the scene and attaches its own speech
    // sprite. Only the rig and shadow belong to this factory.
    view.rig.traverse(own);
    lightingReady=false;
    setNight(night);
    root.updateMatrixWorld(true);remi.updateMatrixWorld(true);
  }
  function preload(){return loading??=prepare();}
  let inBloom=false,lightingReady=false;
  function setStage(stage){
    const n=T.MathUtils.clamp(stage|0,0,3);
    inBloom=n===3;
    garden.geometry.setDrawRange(0,planting[n]);porch.show(night,inBloom);
  }
  function setOrnament(stage){
    const count=festoon[T.MathUtils.clamp(stage|0,0,3)];
    ornament.geometry.setDrawRange(0,count);ornament.visible=count>0;
  }
  function setNight(on){
    view?.clock?.(Date.now());
    if(lightingReady&&night===on)return;
    lightingReady=true;
    night=on;porch.show(night,inBloom);
    lit.color.setRGB(...(on?[2.91,2.17,1.29]:[1,1,1]));
    skin.color.setRGB(...(on?[3.46,2.49,1.33]:[1,1,1]));
    lit.emissive.setHex(on?0x20151c:0x09050b);
    skin.emissive.setHex(on?0x3a2420:0x22120c);
    if(painted)painted.material.emissive.setScalar(on?.437:.131);
    glowing.color.setRGB(...(on?[1.68,1.06,.67]:[.946,.946,.946]));
  }
  setStage(0);setOrnament(0);setNight(night);
  if(!defer)preload();
  return {root,remi,garden,ornament,setNight,setStage,setOrnament,preload,
    get bike(){return view?.bike;},get model(){return model;},get ready(){return preload();},
    restartRepair(){view?.restartRepair?.();},
    tick(t,dt,pose='idle',mood='quiet'){view?.animate(t,dt,pose,mood,reduced);},
    dispose(){
      if(disposed)return;
      disposed=true;ctrl.abort();view?.dispose?.();
      remi.removeFromParent();root.removeFromParent();
      for(const resource of owned)resource.dispose();
      owned.clear();distant.length=0;root.clear();remi.clear();view=painted=null;
    }
  };
}
