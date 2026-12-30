import * as T from 'three';
import {townGeometry} from './town-art.js?v=2';
import {assembly} from './plaza.js?v=5';
import {createTraveler,TRAVELER_COAT} from './traveler.js?v=compass-v5';

const {sin,cos,PI}=Math,turn=2*PI;
const navy=0x112e45,blue=0x154869,jade=0x058e86,teal=0x08525e;
const rose=0xe93048,wine=0x8b243c,honey=0xe98532,gold=0xffc149,light=0xffe197,cream=0xfff0cd;
const brown=0x713633,cedar=0xcd7442,green=0x168368;

// A whole wooden fitting is one painted mesh. Geometry and materials stay
// under the game's root, so a retry can release them with the rest of the set.
function paint(compact){
  const b=assembly(),n=compact?8:12;
  function oval(c,x,y,z,w,h,d,a=0){
    b.add(new T.SphereGeometry(1,n,compact?4:6).scale(w,h,d).rotateZ(a),c,x,y,z);
  }
  function turned(c,x,y,z,r,h,r2=r,count=n){
    b.add(new T.CylinderGeometry(r,r2,h,count),c,x,y,z);
  }
  function box(c,x,y,z,w,h,d,a=0){
    b.add(new T.BoxGeometry(w,h,d).rotateZ(a),c,x,y,z);
  }
  function line(c,r,points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    b.add(new T.TubeGeometry(curve,points.length*2,r,compact?4:6),c);
  }
  function flower(c,x,y,z,r){
    for(let i=0;i<5;i++){
      const a=i*turn/5;
      oval(c,x+.62*r*sin(a),y+.62*r*cos(a),z-.16*r*cos(a),.32*r,.48*r,.24*r,-a);
    }
    oval(gold,x,y,z+.24*r,.34*r,.34*r,.21*r);
  }
  return {...b,turned,box,oval,line,flower};
}

function skiff(compact){
  const b=paint(compact),glass=assembly();
  const {box,turned,oval,line,flower}=b;
  // Flare each strake up towards the stem, with a flat transom to carry
  // the enamel badge. The last three strips turn in to meet the floor.
  const frames=[[0,-2.42],[.52,-2.13],[.9,-1.79],[1.16,-1.39],[1.34,-.87],
    [1.415,-.28],[1.42,.28],[1.39,.84],[1.28,1.38],[1.17,1.68],[.98,1.79]];
  const rim=frames.map(([x,z])=>[-x,z]).concat(frames.slice(1).reverse());
  function contour(w,h){
    return rim.map(([x,z])=>[x*w,h+.108*Math.max(0,-z-.9)**2+.07*Math.max(0,z-.88)**2,z*(.64+w*.36)]);
  }
  let prev=contour(.77,-.18);
  function band(c,w,h){
    const next=contour(w,h),vertices=[],index=[];
    for(let i=0;i<rim.length;i++){
      const j=(i+1)%rim.length,k=i*4;
      vertices.push(...prev[i],...prev[j],...next[j],...next[i]);
      index.push(k,k+1,k+2,k,k+2,k+3);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(index);g.computeVertexNormals();b.add(g,c);
    prev=next;
  }
  band(wine,.87,.045);
  band(rose,.897,.081);
  band(gold,.921,.122);
  band(navy,.967,.25);
  band(blue,.975,.287);
  band(jade,.99,.422);
  band(cream,.995,.464);
  band(rose,1,.54);
  band(wine,1.016,.56);
  band(gold,1.018,.605);
  band(light,.981,.621);
  band(cedar,.919,.622);
  band(brown,.905,.16);
  band(brown,.01,.116);
  for(let j=0;j<frames.length-1;j++){
    const [x,z]=frames[j],[xn,zn]=frames[j+1];
    const plank=new T.PlaneGeometry(1,1).rotateX(-PI/2);
    const pos=plank.attributes.position;
    for(let i=0;i<pos.count;i++){
      const top=pos.getZ(i)<0;
      pos.setXYZ(i,(top?x:xn)*1.85*pos.getX(i),.225,(top?z:zn)*.981);
    }
    b.add(plank,j%2?0xb96237:0x9e4b36);
  }
  box(brown,0,.454,-.032,2.65,.119,.67);
  box(cedar,0,.519,-.032,2.66,.064,.67);
  box(honey,0,.503,.31,2.634,.053,.025);
  box(brown,0,.324,-1.437,1.04,.274,.841);
  box(cedar,0,.492,-1.437,1.05,.071,.85);
  box(gold,0,.46,-1.01,1,.033,.048);

  // A painted rosette in the centre of the stern and a scallop of
  // alternating gold beads on the quarters. Keep the feet visible.
  oval(navy,0,.41,1.796,.34,.309,.05);
  const rosette=townGeometry('V_Rosette');
  if(!rosette){
    b.add(new T.TorusGeometry(.265,.039,6,compact?16:24),gold,0,.41,1.837);
    b.add(new T.TorusGeometry(.226,.012,5,compact?16:24),light,0,.41,1.856);
    flower(cream,0,.408,1.866,.181);
  }
  for(const s of [-1,1]){
    oval(0x763234,.65*s,.229,.472,.373,.009,.344);
    for(let j=0;j<3;j++)box(j===1?light:gold,s*(.59-j*.042),.451-j*.085,1.824,.553-.113*j,.05,.036,s*.081);
    for(let i=0;i<3;i++)oval(gold,s*(.92+i*.091),.35+.04*i,1.784-.036*i,.032,.035,.035);
    // Brass rowlocks.
    turned(navy,1.405*s,.646,.69,.073,.126,.112);
    turned(gold,1.405*s,.697,.69,.101,.063);
    oval(gold,1.405*s,.738,.69,.106,.066,.106);

    // The lanterns sit in little coppertop pots planted with daisies.
    const x=1.064*s,z=1.597;
    turned(brown,x,.684,z,.26,.234,.19);
    turned(honey,x,.706,z,.266,.078,.251);
    turned(gold,x,.786,z,.294,.046);
    turned(teal,x,.833,z,.287,.081);
    for(let j=0;j<8;j++){
      const a=j*turn/8;
      b.add(new T.OctahedronGeometry(1).scale(.123,.196,.073).rotateX(1.83).rotateY(a),
        j%2?green:teal,x+.24*sin(a),.847+.054*(j%2),z+.251*cos(a));
    }
    for(let i=-1;i<=1;i++)flower([rose,cream,0xff8843][i+1],x+i*.17,.901-.038*(i%2),z+.239-.047*Math.abs(i),.114);
    turned(navy,x,.896,z,.084,.176);
    turned(gold,x,.98,z,.149,.074,.078);
    glass.add(new T.CylinderGeometry(.167,.131,.224,8),0xffe694,x,1.119,z);
    for(const k of [-1,1])turned(teal,x+.136*k,1.119,z,.012,.246,.015,5);
    turned(gold,x,1.241,z,.187,.027);
    turned(teal,x,1.307,z,.063,.121,.207,8);
    b.add(new T.OctahedronGeometry(.071).scale(1,1.5,1),gold,x,1.411,z);
    line(gold,.018,[[s*.32,.524,1.83],[s*.551,.449,1.893],[s*.812,.493,1.867],[x,.761,1.759]]);
    for(let i=0;i<3;i++)b.add(new T.OctahedronGeometry(.043).scale(1,1.5,1),light,
      s*(.46+.14*i),.449+.027*(i%2===0),1.89);
  }
  return {hull:b.finish(),glass:glass.finish()};
}

// Local +X is the outboard end, origin is the brass lock. The same
// transform drives the oar blade, both palms and the water impact.
function paddle(compact,accent){
  const carved=townGeometry('V_Paddle');
  if(carved){
    const part=carved.clone(),colors=part.getAttribute('color'),ink=new T.Color(accent);
    for(let i=0;i<colors.count;i++){
      if(colors.getX(i)<.01&&colors.getY(i)>.22)colors.setXYZ(i,ink.r,ink.g,ink.b);
    }
    return part;
  }
  const p=paint(compact);
  function spindle(c,x,r,length){
    p.add(new T.CylinderGeometry(r,r,length,compact?7:10).rotateZ(PI/2),c,x);
  }
  spindle(brown,.187,.053,2.762);
  spindle(cedar,.463,.056,1.672);
  spindle(gold,-1.137,.068,.105);
  spindle(cream,-.772,.061,.524);
  spindle(teal,-.344,.06,.335);
  for(const x of [-1.064,-.48,-.154,.171,1.03])spindle(gold,x,.069,.065);
  spindle(navy,.01,.081,.235);
  // Broad blades, clipped shoulders, slim gold edges. Expose their
  // striped tops on the way back, feathering flat above the water.
  const shape=new T.Shape();
  for(const [i,[x,y]] of [[1.04,0],[1.34,-.207],[1.889,-.23],[1.982,-.134],
    [1.982,.135],[1.889,.23],[1.34,.207]].entries()){
    if(!i)shape.moveTo(x,y);else shape.lineTo(x,y);
  }
  shape.closePath();
  p.add(new T.ExtrudeGeometry(shape,{depth:.048,bevelEnabled:false}).translate(0,0,-.024),accent);
  p.box(gold,1.864,0,0,.064,.446,.064);
  p.box(cream,1.772,0,0,.099,.44,.064);
  p.box(gold,1.592,0,0,.025,.418,.053);
  p.oval(light,1.358,0,0,.298,.053,.043);
  return p.finish();
}

function oarsman(boat,s,compact,lit){
  const nari=s===1;
  // Private rigs include seated legs. They never inherit a pose from
  // whatever residents and travellers are doing outside the lagoon.
  const toon=color=>new T.MeshLambertMaterial({color,emissive:0x27151b});
  const {model,head,armL,armR,legL,legR}=createTraveler({
    compact,toon,outfit:{},resident:nari?{id:'nari',color:0xf6b45c,accent:0xffd79a}:null
  });
  head.material.emissive.setHex(0x6b4635);
  const size=nari?.82:1,scale=.713/size;
  model.scale.setScalar(scale);
  const chest=new T.Group();
  chest.position.set(s*.642,.522,-.005);boat.add(chest);
  for(const part of model.children.slice()){
    if(part===armL||part===armR)continue;
    if(part===legL||part===legR){
      part.position.multiplyScalar(scale);part.scale.multiplyScalar(scale);
      part.position.x+=chest.position.x;part.position.y=.563;part.position.z=.026;
      part.rotation.x=-1.20;boat.add(part);
    }else if(part.name==='Satchel'){
      // The traveller leaves the bag ashore. Keep it attached so teardown
      // disposes the buffer along with the rest of the wardrobe.
      part.visible=false;
    }
  }
  model.position.y=-.713*.858;
  chest.add(model);
  if(nari){
    const bouquet=paint(compact);
    bouquet.flower(cream,.472,.45,.605,.157);
    bouquet.flower(rose,.306,.48,.692,.101);
    head.add(new T.Mesh(bouquet.finish(),lit));
  }
  const oar=new T.Mesh(paddle(compact,nari?rose:jade),lit);
  oar.position.set(s*1.405,.753,.69);
  boat.add(oar);

  // A second joint lets the elbow bend out at the end of a pull. The stock
  // cuff and mitten remain on the shaft throughout the stroke.
  const sleeve=new T.SphereGeometry(1,compact?7:10,6);
  const coat=toon(nari?0xf6b45c:TRAVELER_COAT);
  const palm=new T.Vector3(0,-.683,.026).normalize(),target=palm.clone(),v=palm.clone();
  const down=new T.Vector3(0,-1,0),bend=new T.Vector3();
  const inverse=new T.Quaternion();
  const arms=[armL,armR].map(arm=>{
    const upper=new T.Mesh(sleeve,coat);
    model.add(upper);
    return {upper,arm,shoulder:arm.position.clone()};
  });
  return (time,dip,sweep,lean,dir,cheer)=>{
    chest.rotation.x=lean;
    chest.rotation.z=-.083*dir*dip;
    head.rotation.set(-.083-.56*lean-.14*cheer,-s*(.106+.053*cos(1.4*time))-.135*dir*dip,
      .046*sin(2.1*time+s)+s*cheer*.137);
    // Catch, drive, lift, feather. Rotation about Y swings the blade aft.
    oar.rotation.set(-(1-dip)*.48*s,(s<0?PI:0)-s*sweep,-.193-.283*dip,'YZX');
    oar.updateMatrix();inverse.copy(chest.quaternion).invert();
    for(let i=0;i<2;i++){
      const {arm,upper,shoulder}=arms[i],side=i?1:-1;
      target.set(-.748+s*side*.314,0,0).applyMatrix4(oar.matrix)
        .sub(chest.position).applyQuaternion(inverse).sub(model.position).divideScalar(scale);
      v.subVectors(target,shoulder);
      const d=v.length();
      v.normalize();
      bend.set(.66*side,-1,-.41);
      bend.addScaledVector(v,-bend.dot(v)).normalize();
      const height=Math.sqrt(Math.max(0,(.45*size)**2-(.5*d)**2));
      arm.position.lerpVectors(shoulder,target,.5).addScaledVector(bend,height);
      upper.position.lerpVectors(shoulder,arm.position,.5);
      v.subVectors(arm.position,shoulder);
      upper.scale.set(.186*size,v.length()*.5+.137*size,.186*size);
      upper.quaternion.setFromUnitVectors(down,v.normalize());
      v.subVectors(target,arm.position);
      arm.scale.y=v.length()/.683;
      arm.quaternion.setFromUnitVectors(palm,v.normalize());
    }
  };
}

export function makeSkiff(parent,compact){
  const boat=new T.Group(),lit=new T.MeshLambertMaterial({vertexColors:true,emissive:0x22131a});
  const {hull,glass}=skiff(compact);
  boat.add(new T.Mesh(hull,lit),new T.Mesh(glass,new T.MeshBasicMaterial({vertexColors:true})));
  const badge=townGeometry('V_Rosette');
  if(badge){
    const enamel=new T.Mesh(badge.clone(),lit);
    enamel.position.set(0,.41,1.832);boat.add(enamel);
  }
  const left=oarsman(boat,-1,compact,lit),right=oarsman(boat,1,compact,lit);
  parent.add(boat);
  return {boat,left,right};
}
