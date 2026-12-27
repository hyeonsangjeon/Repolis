import * as T from 'three';
import {assembly} from './plaza.js?v=4';

const {sin,cos,PI,sqrt}=Math,tau=2*PI;
const gold=0xffb53c,cream=0xfff5ca,navy=0x133a6c,ink=0x241736;
const blue=0x2198cf;
const oval=(w,h,d,n=14)=>new T.SphereGeometry(1,n,Math.round(n*.68)).scale(w,h,d);
function stroke(b,color,r,points){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  b.add(new T.TubeGeometry(curve,14,r,6),color);
}

export function jewel(radius=1){
  const star=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*tau/10,r=radius*(i%2?.52:1);
    star[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r);
  }
  star.closePath();
  return new T.ExtrudeGeometry(star,{depth:radius*.169,bevelSize:radius*.096,bevelThickness:radius*.082,bevelSegments:2});
}

// Sweep a tapered spine into the raised tail stock. The underside is pale
// all the way to the flukes, even when the calf swims over the rooftops.
function tailStock(){
  const path=new T.CatmullRomCurve3([
    [0,0,0],[.91,-.055,-.55],[1.38,-.145,-.87],[1.912,.017,-1.04],
    [2.217,.449,-1.11],[2.37,.881,-1.152]
  ].map(v=>new T.Vector3(...v)));
  const body=new T.TubeGeometry(path,24,1,16);
  const p=body.attributes.position,center=new T.Vector3(),v=new T.Vector3();
  for(let k=0;k<=24;k++){
    const u=k/24,r=.139+.93*(1-u)**1.71;
    path.getPointAt(u,center);
    for(let j=0;j<=16;j++){
      const i=k*17+j;
      v.fromBufferAttribute(p,i).sub(center).multiplyScalar(r).add(center);
      p.setXYZ(i,v.x,v.y,v.z);
    }
  }
  body.computeVertexNormals();
  return body;
}
function eye(){
  const b=assembly();
  b.add(oval(.126,.165,.092),ink);
  b.add(oval(.043,.052,.026,10),0xfffff5,-.028,.062,.085);
  b.add(oval(.021,.024,.019,8),0x93efff,.05,-.05,.079);
  return b.finish();
}
function head(compact,award){
  const b=assembly(),width=1.385,height=1.092,depth=1.333;
  const z=(x,y)=>depth*sqrt(Math.max(0,1-(x/width)**2-(y/height)**2));
  const face=oval(width,height,depth,compact?36:56);
  const count=face.attributes.position.count;
  b.add(face,blue);
  const tail=tailStock(),end=count+tail.attributes.position.count;
  b.add(tail,blue);
  // Smiling mouth follows the round face instead of intersecting the cheeks.
  const smile=[];
  for(let i=-5;i<=5;i++){
    const x=.052*i,y=-.263+.085*(i/5)**2;
    smile.push([x,y,z(x,y)+.006]);
  }
  stroke(b,ink,.023,smile);
  for(const s of [-1,1]){
    b.add(oval(.024,.024,.024,8),ink,...smile[s<0?0:10]);
    b.add(oval(.159,.076,.032).rotateZ(.135*s).rotateY(.652*s),0xff8586,.793*s,-.205,z(.793,-.205));
    for(const [x,y,r] of [[.95,.222,.032],[.827,.247,.042],[.924,.329,.051],[1.129,.112,.022]]){
      b.add(oval(r,r,r*.481,8).rotateY(s*.785),0x8ce5fa,x*s,y,z(x,y));
    }
  }
  // A short constellation freckled above the eye and across the back.
  for(const [x,y,r] of [[-.8,.514,.084],[-.613,.666,.039],[-.501,.532,.026],[.871,.558,.131],[1.046,.391,.05],[1.25,.177,.076]]){
    const yaw=Math.sign(x)*.761;
    b.add(new T.OctahedronGeometry(r).scale(.57,1.56,.29).rotateX(-.53).rotateY(yaw),cream,x,y,z(x,y));
    b.add(new T.OctahedronGeometry(r).scale(1.26,.47,.29).rotateX(-.53).rotateY(yaw),cream,x,y,z(x,y));
  }
  // Tilted little captain's hat with a brass star pin.
  const hat=new T.Matrix4().makeRotationZ(.293);
  hat.setPosition(-.364,1.017,.164);
  const place=(g,c,y=0,z=0)=>b.add(g.translate(0,y,z).applyMatrix4(hat),c);
  place(new T.CylinderGeometry(.455,.438,.076,24),navy,0,.044);
  place(new T.CylinderGeometry(.459,.459,.019,24),gold,-.023,.044);
  place(new T.CylinderGeometry(.302,.367,.192,24),navy,.113);
  place(new T.CylinderGeometry(.358,.366,.04,24),gold,.081);
  const silk=award==='challenge'?0xff555a:gold;
  place(oval(.456,.175,.434,20),award?silk:cream,.263,-.034);
  place(oval(.128,.128,.044),navy,.19,.363);
  place(jewel(.095),gold,.194,.399);
  if(award){
    // Sew the three-win crown into the whale's skin batch.
    place(new T.CylinderGeometry(.35,.388,.118,24),silk,.37);
    place(new T.CylinderGeometry(.394,.396,.034,24),cream,.322);
    for(let i=-1;i<=1;i++){
      const cap=new T.ConeGeometry(.152,i?.38:.52,8).rotateZ(-i*.31);
      place(cap.translate(.256*i,0,0),silk,i?.543:.622,.156);
      place(oval(.05,.05,.05,8).translate(.315*i,0,0),cream,i?.727:.88,.156);
    }
    place(jewel(.079),award==='challenge'?gold:0xee3052,.49,.289);
  }
  const geometry=b.finish();
  // Paint the underside, foam line and blue back on the same skin. No image
  // textures, extra transparent shells or per-frame vertex updates.
  const {position,color}=geometry.attributes,shade=new T.Color(),light=new T.Color(0x4ad2eb),dusk=new T.Color(0x2356aa);
  const collar=new T.Color(0x9ff6ec),chin=new T.Color(0xfff9d9);
  for(let i=0;i<end;i++){
    const y=position.getY(i),x=position.getX(i);
    const boundary=y+.34-.142*(x/width)**2;
    shade.copy(light).lerp(dusk,Math.min(1,Math.max(0,y+.26)));
    shade.lerp(collar,1-T.MathUtils.smoothstep(boundary,.013,.114));
    shade.lerp(chin,1-T.MathUtils.smoothstep(boundary,-.018,.027));
    color.setXYZ(i,shade.r,shade.g,shade.b);
  }
  return geometry;
}
function flukes(){
  const b=assembly();
  for(const s of [-1,1]){
    const a=s<0?.767:.61;
    b.add(oval(.548,.231,.111,18).rotateZ(a*s),0x288fc9,s*.323,.263,0);
    b.add(oval(.394,.125,.091,16).rotateZ(a*s),0x5dd2e6,s*.339,.208,.049);
    b.add(oval(.135,.039,.03,10).rotateZ(a*s),cream,s*.446,.373,.104);
  }
  return b.finish();
}
function flipper(){
  const b=assembly();
  b.add(oval(.565,.179,.22,18),0x1e8ec8);
  b.add(oval(.436,.082,.184,16),0x8ee5e0,.027,-.077,.036);
  for(let i=0;i<3;i++)b.add(oval(.046,.027,.027,7),cream,i*.117+.026,.062,.191-.018*i);
  return b.finish();
}

export function makeWhale(parent,compact,reduced,award=''){
  const root=new T.Group();
  root.name='Starwhale';
  const skin=new T.MeshLambertMaterial({vertexColors:true,emissive:0x111e2f,fog:false});
  const enamel=new T.MeshBasicMaterial({vertexColors:true,fog:false});
  const body=new T.Mesh(head(compact,award),skin),tail=new T.Mesh(flukes(),skin);
  tail.position.set(2.362,.819,-1.132);tail.rotation.z=-.374;
  root.add(body,tail);parent.add(root);
  const eyes=eye(),wings=flipper();
  const sides=[-1,1].map(s=>{
    const pupil=new T.Mesh(eyes,enamel);
    pupil.position.set(s*.561,.025,1.198);pupil.rotation.y=s*.491;
    const fin=new T.Mesh(wings,skin);fin.scale.x=s;
    root.add(pupil,fin);return {pupil,fin,s};
  });
  function pose(t,pet,soaring){
    const still=reduced?0:sin(t*1.74);
    const pulse=reduced?0:sin(pet*PI);
    tail.rotation.z=-.34+.199*still+.16*pulse;
    tail.rotation.x=-.07+.114*still;
    for(const {pupil,fin,s} of sides){
      const v=(t+.45)%4.81;
      const blink=reduced?0:Math.max(0,1-Math.abs(v-2.44)*9);
      pupil.scale.y=1-.935*Math.max(blink,pulse*pulse);
      const a=-.42+.181*still+.65*pulse+(soaring?.22:0);
      fin.position.set(s*(1.089+.425*cos(a)),-.232+.425*sin(a),.312);
      fin.rotation.z=s*a;
    }
  }
  return {root,pose};
}
