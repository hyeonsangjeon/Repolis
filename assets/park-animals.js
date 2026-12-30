// The bird table sits between two trees. All paths and poses are evaluated
// from the town clock, so the park can sleep off camera with no catch-up.
import { workshop } from './fairground.js?v=2';
import { animalParts, together } from './town-fauna.js?v=1';

const {sin,cos,PI,hypot,atan2,min,max}=Math;
const floor=.05,cream=0xffe6af,black=0x271f28,peach=0xff8e74,oak=0x743819,
  honey=0xd48232,leaf=0x559938,brass=0xffbf44,brick=0xc43f33,teal=0x116563;
const clamp=x=>max(0,min(1,x));
function smooth(t){
  const x=clamp(t);
  return x*x*(3-2*x);
}
function twig(put,x,y,z,u,v,w,r){
  const a=u-x,b=v-y,c=w-z;
  put('tube',oak,(x+u)/2,(y+v)/2,(z+w)/2,r,hypot(a,b,c),r,atan2(-a,b),atan2(c,hypot(a,b)));
}
function nut(put,x,y,z,s){
  put('bead',0xf3ac49,x,y,z,.123*s,.148*s,.122*s);
  put('bead',oak,x,y+.086*s,z,.142*s,.076*s,.141*s);
  put('tube',0x582514,x-.012*s,y+.174*s,z,.023*s,.102*s,.022*s,.29);
  put('gem',leaf,x+.067*s,y+.188*s,z,.087*s,.041*s,.05*s,.31);
}

function habitat(put,compact){
  const x=2.45,z=-1.6;
  // A seed tray, a round doorway and scalloped red gables.
  put('tube',oak,x,.906,z,.106,1.75,.106);
  put('tube',teal,x,.314,z,.17,.548,.17);
  for(const y of [.573,1.57])put('tube',brass,x,y,z,.175,.082,.175);
  put('box',teal,x,1.675,z+.12,1.65,.16,1.19);
  put('box',0xf7b252,x,1.762,z+.12,1.63,.043,1.17);
  put('box',cream,x,2.124,z-.109,.832,.729,.643);
  put('box',cream,x,2.455,z-.109,.577,.577,.64,PI/4);
  for(const s of [-1,1]){
    put('box',brick,x+.285*s,2.691,z-.086,.859,.112,1.046,-s*PI/4);
    put('box',0xff6544,x+.285*s,2.691,z+.455,.869,.136,.066,-s*PI/4);
    put('box',teal,x+.36*s,2.117,z+.217,.069,.712,.046);
  }
  put('tube',honey,x,2.214,z+.231,.207,.043,.207,0,PI/2);
  put('tube',black,x,2.214,z+.254,.156,.048,.156,0,PI/2);
  put('tube',oak,x,1.978,z+.37,.036,.315,.036,0,PI/2);
  put('bead',0x1ffcc44,x,3.062,z-.105,.082,.095,.082);
  for(let i=0;i<13;i++){
    put('gem',i%3?oak:cream,x+.284+.268*sin(i*3.42),1.805,z+.493+.116*cos(i*.83),.039,.025,.035);
  }
  for(const s of [-1,1]){
    // Two real landing places projecting from the existing trunks.
    const y=s<0?1.37:2.1;
    twig(put,s*5,y-.59,-3,s*4.38,y,-2.278,.103);
    twig(put,s*4.38,y,-2.278,s*3.53,y,-2.25,.079);
    for(let i=0;i<5;i++){
      put('gem',i%2?leaf:0x97bc4e,s*(4.39+.19*cos(i)),y+.092*sin(i),-2.31+.232*sin(i),.147,.092,.132,.41*i);
    }
  }
  for(const [u,v] of [[-3.96,-1.7],[3.91,-1.77],[x,z]]){
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      put('gem',i%2?leaf:0x7faa3d,u+.247*sin(a),.192,v+.193*cos(a),.134,.237,.138,-.7*sin(a),.7*cos(a));
      if(!compact||i%2)put('bead',i%2?cream:brass,u+.371*sin(a),.287,v+.278*cos(a),.075);
    }
    if(u!==x)nut(put,u,.155,v+.408,.724);
  }
}

function joint(T,shape,name,parent,material){
  const part=new T.Mesh(shape,material);
  part.name=name;
  part.receiveShadow=true;
  parent.add(part);
  return part;
}

function paintedSquirrel(T,name,root,material){
  const pieces=animalParts(name,['Body','Face','Eyes','Paws','Tail']);
  if(!pieces)return null;
  const [torso,face,eyes,feet,plume]=pieces;
  const body=joint(T,torso,'Squirrel',root,material);
  const head=joint(T,together(T,face,eyes),'SquirrelCheeks',body,material);
  const paws=joint(T,feet,'SquirrelAcorn',body,material);
  const tail=joint(T,plume,'SquirrelPlume',body,material);
  return {body,head,paws,tail,closed:face.index.count};
}

function squirrel(paint,dark,kit,root,material,compact){
  const {put,batch}=kit;
  function part(name,parent){
    batch(parent,name,material);
    return parent.children[parent.children.length-1];
  }
  put('bead',paint,0,.336,0,.302,.414,.282);
  put('bead',cream,0,.34,.159,.233,.314,.159);
  for(const s of [-1,1]){
    put('bead',paint,s*.226,.19,-.029,.151,.21,.218);
    put('bead',dark,s*.222,.072,.088,.12,.085,.224);
  }
  const body=part('Squirrel',root);
  // The cheeks, ears and nut are separate from the hind legs. A visitor
  // entering the clearing can make a squirrel pause midway through a bite.
  put('oval',paint,0,.083,.013,.385,.344,.325);
  put('bead',cream,0,-.055,.211,.304,.165,.168);
  for(const s of [-1,1]){
    put('bead',dark,s*.237,.349,.023,.126,.168,.087,-s*.294);
    put('bead',peach,s*.237,.358,.075,.077,.103,.048,-s*.294);
    put('bead',cream,s*.237,-.027,.191,.136,.14,.131);
    put('bead',peach,s*.241,-.013,.315,.062,.034,.019);
    put('oval',black,s*.154,.106,.304,.057,.074,.036);
    put('bead',0x1fff2dd,s*.143,.131,.336,.019);
    if(!compact)put('bead',dark,s*.151,.209,.274,.056,.017,.013,.18*s);
    put('bead',oak,s*.03,-.058,.376,.039,.013,.012,s*.27);
    put('bead',cream,s*.131,.33,.163,.046,.069,.156,.15*s,-.56);
  }
  put('bead',black,0,-.001,.382,.061,.041,.036);
  const head=part('SquirrelCheeks',body);
  for(const side of [-1,1]){
    put('bead',paint,.184*side,-.021,.163,.083,.094,.17,.24*side,.119);
    put('bead',cream,.126*side,-.022,.299,.073,.071,.085);
  }
  nut(put,0,-.001,.306,.842);
  const paws=part('SquirrelAcorn',body);
  // Plush C-shaped tail with a dark dorsal stripe and ivory edges.
  const curl=[[.055,-.203,.148],[.16,-.394,.191],[.34,-.531,.232],
    [.571,-.563,.249],[.745,-.463,.233],[.753,-.288,.159]];
  for(let i=0;i<curl.length;i++){
    const [y,z,r]=curl[i];
    put('bead',paint,0,y,z,r*.9,r,r);
    const prev=curl[max(0,i-1)],next=curl[min(curl.length-1,i+1)];
    const a=atan2(next[1]-prev[1],next[0]-prev[0]);
    for(const side of [-1,1]){
      put('bead',cream,side*r*.664,y,z,r*.313,r*.981,r*.658,0,a);
      put('bead',dark,side*r*.84,y,z,r*.186,r*.874,r*.292,0,a);
    }
  }
  return {body,head,paws,tail:part('SquirrelPlume',body)};
}

function scurry(actor,time,side,guestX,guestZ){
  // Start beside the path. Stagger the two trips so one squirrel remains
  // within view while the other bounds towards a hazel tree.
  const u=side<0?(time/17)%1:(time/19+.235)%1;
  const outbound=clamp((u-.51)/.155),home=clamp((u-.79)/.155);
  const distance=outbound-home;
  const x=side*((side<0?1.28:1.12)+2.67*distance);
  const z=(side<0?.75:.97)-2.575*distance+.251*sin(distance*PI);
  const turn=smooth((u-.456)/.061)-smooth((u-.743)/.055);
  const yaw=side*(-.865+3.17*turn);
  const hop=sin((outbound+home)*PI*5)**2;
  const notice=(1-smooth((hypot(guestX-x,guestZ-z)-1.32)/2.73))*(1-distance);
  const look=atan2(guestX-x,guestZ-z)-yaw;
  const gather=smooth((u-.665)/.043)-smooth((u-.711)/.039);
  const nibble=(1-notice)*(1-distance)*(.5+.5*sin(time*(side<0?8.76:6.34)));
  const {body,head,paws,tail}=actor;
  body.position.set(x,floor+.026+.247*hop,z);
  body.rotation.y=yaw;
  head.position.set(0,.671+.049*notice-.056*nibble-.221*gather,.115+.183*gather);
  head.rotation.set(.053+.127*nibble-.285*notice+.53*gather,.526*notice*sin(look),side*.176*notice);
  if(actor.closed)head.geometry.setDrawRange(0,(time+side*.94)%4.27>4.13?actor.closed:head.geometry.index.count);
  paws.position.set(0,.513-.073*notice+.041*nibble-.095*gather,.102);
  paws.rotation.x=.117-.174*nibble+1.014*gather;
  tail.position.set(0,.219,-.125);
  tail.rotation.set(.088*sin(3.3*time)+.254*hop,-side*(.28+.126*sin(2.4*time)),0);
}

function paintedBird(T,name,root,material){
  const pieces=animalParts(name,['Body','Eyes','Wing']);
  if(!pieces)return null;
  const [feathers,eyes,wing]=pieces;
  const body=joint(T,together(T,feathers,eyes),'Songbird',root,material);
  joint(T,wing,'SongbirdWing',body,material);
  return wings(body,feathers.index.count);
}

function bird(colors,kit,root,material){
  const [coat,bib,flight]=colors,{put,batch}=kit;
  put('oval',coat,0,.264,-.027,.205,.199,.248);
  put('bead',bib,0,.239,.078,.167,.166,.18);
  put('oval',coat,0,.448,.11,.211,.194,.202);
  put('gem',brass,0,.424,.354,.077,.06,.118);
  for(const s of [-1,1]){
    put('bead',black,s*.12,.484,.263,.031);
    put('gem',flight,s*.049,.265,-.304,.086,.06,.223,0,.327);
    put('box',honey,s*.059,.056,.06,.052,.084,.104);
  }
  batch(root,'Songbird',material);
  const body=root.children[root.children.length-1];
  put('bead',flight,.171,0,-.109,.191,.06,.109,0,0,.346);
  put('bead',bib,.214,.039,-.12,.065,.027,.104);
  batch(body,'SongbirdWing',material);
  return wings(body,0);
}
function wings(body,closed){
  const right=body.children[0],left=right.clone();
  left.scale.x=-1;
  right.position.set(.143,.338,.012);
  left.position.set(-.143,.338,.012);
  body.add(left);
  return {body,left,right,closed};
}

function flutter(actor,t,blue){
  const phase=blue?(t/11)%1:(t/13+.134)%1;
  const way=clamp((phase-.477)/.15),back=clamp((phase-.805)/.15);
  const u=way-back,flight=sin(PI*u);
  const hop=blue?0:(1-u)*.074*max(0,sin(7*t))**2;
  const {body,left,right}=actor;
  const x=blue?2.123+1.74*u:-.201-3.672*u;
  const y=blue?1.793+.392*u:floor+1.403*u;
  const z=blue?-1.093-1.16*u:-.539-1.711*u;
  // The blue bird swings out over the tray before clearing the eaves.
  body.position.set(x,y+1.161*flight+hop,z+(blue?.917:.266)*flight);
  const turn=smooth((phase-.44)/.066)-smooth((phase-.771)/.059);
  const peck=(1-flight)*max(0,sin(t*4.3))**4;
  if(actor.closed)body.geometry.setDrawRange(0,peck>.91?actor.closed:body.geometry.index.count);
  body.rotation.set(.42*peck-.127*flight,(blue?1:-1)*(.5+1.71*turn-1.234*u+.126*sin(t*3)),0);
  right.rotation.z=-1.24+min(1,flight*6)*(1.44+.76*sin(t*29));
  left.rotation.z=-right.rotation.z;
}

export function createParkAnimals(T,{root,material,compact,reduced}){
  const kit=workshop(T,compact);
  habitat(kit.put,compact);
  kit.batch(root,'SparrowHouse',material,true);
  const hazel=paintedSquirrel(T,'Red',root,material)??squirrel(0xc35d22,0x662911,kit,root,material,compact);
  const maple=paintedSquirrel(T,'Maple',root,material)??squirrel(0xeb882c,0x923914,kit,root,material,compact);
  const blue=paintedBird(T,'Sky',root,material)??bird([0x3aa6b9,cream,0x185477],kit,root,material);
  const gold=paintedBird(T,'Gold',root,material)??bird([0xffc334,0xffebaf,0xb1672c],kit,root,material);
  kit.dispose();
  function pose(time,x,z){
    scurry(hazel,time,-1,x,z);
    scurry(maple,time,1,x,z);
    flutter(blue,time,true);
    flutter(gold,time,false);
  }
  pose(0,12,12);
  return {update(time,localX=12,localZ=12){
    if(!reduced)pose(time,localX,localZ);
  }};
}
