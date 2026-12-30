// The same step-through bicycle hangs in the rack and carries the traveler.
// Frame coordinates face +Z. The hubs and crank all turn about local +X.
import { workshop } from './fairground.js?v=2';
import { townGeometry } from './town-art.js?v=2';

const {PI,sin,cos,atan2,hypot}=Math;
const paint=0x139994,deep=0x105758,night=0x183046,ivory=0xfff0ca,
  brass=0xfeb745,honey=0xd58b40,oak=0x7b412b,red=0xd73846,leaf=0x458b44;
const seat=[1.25,0],grip=[1.735,.62],crank=[.735,.24],radius=.15,wheelRadius=.495;
const rear=-.675,front=.985;

// workshop's cylinder axis starts along +Y, with ZXY Euler order.
function rod(put,color,r,x,y,z,u,v,w){
  const a=u-x,b=v-y,c=w-z;
  put('tube',color,(x+u)/2,(y+v)/2,(z+w)/2,r,hypot(a,b,c),r,atan2(-a,b),atan2(c,hypot(a,b)));
}

function blossoms(put,x,y,z,size,compact){
  const colors=[red,ivory,0xff774f,0xffc335,0xfe6395];
  for(let j=0;j<5;j++){
    const a=PI*.4*j,x1=x+size*.71*cos(a),z1=z+size*.62*sin(a);
    put('bead',j%2?leaf:0x236d4a,x1,y,z1,size*.52,size*.36,size*.56);
    put('bead',colors[j],x1,y+size*.31,z1,size*.35,size*.34,size*.35);
    if(!compact)put('gem',brass,x1,y+size*.59,z1,size*.139);
  }
  put('bead',0xffcf4d,x,y+size*.5,z,size*.39);
}

function wheel(put,compact){
  const count=compact?16:24,r=wheelRadius-.054;
  for(let i=0;i<count;i++){
    const a=i*2*PI/count;
    put('box',night,0,r*cos(a),r*sin(a),.109,.108,2*wheelRadius*Math.tan(PI/count),0,a);
    if(i%2===0&&i<count/2)put('box',0xbad2cc,0,0,0,.023,.807,.018,0,a);
  }
  put('ring',ivory,0,0,0,.395,.395,2.7,0,0,PI/2);
  put('tube',brass,0,0,0,.073,.256,.073,PI/2);
  // A pair of amber reflectors makes the slowest turns visible too.
  for(const s of [-1,1])put('box',0x1ffab29,0,s*.328,0,.066,.072,.049);
}

function pedals(put){
  put('tube',night,0,0,0,.048,.373,.048,PI/2);
  for(const side of [-1,1]){
    put('tube',brass,side*.179,.5*side*radius,0,.029,radius,.029);
    put('tube',night,side*.319,side*radius,0,.054,.327,.054,PI/2);
    put('tube',brass,side*.482,side*radius,0,.035,.018,.035,PI/2);
  }
}

function frame(put,compact){
  const [cy,cz]=crank;
  for(const z of [front,rear]){
    // Curved fenders just outside each tire.
    const count=compact?6:9;
    for(let j=0;j<count;j++){
      const a=((j+.5)/count-.5)*1.92+(z===front?-.16:.16);
      put('box',paint,0,wheelRadius+.552*cos(a),z+.552*sin(a),.167,.052,1.08/count,0,a);
    }
  }
  for(const s of [-1,1]){
    rod(put,paint,.037,.1*s,wheelRadius,rear,.078*s,1.046,.045);
    rod(put,deep,.039,.1*s,wheelRadius,rear,.092*s,cy,cz);
    rod(put,paint,.044,.104*s,wheelRadius,front,.052*s,1.152,.78);
    rod(put,night,.022,.123*s,wheelRadius,rear,.179*s,1.124,-.92);
  }
  rod(put,paint,.063,0,cy,cz,0,1.156,.007);
  rod(put,paint,.064,0,cy,cz,0,.822,.48);
  rod(put,paint,.064,0,.822,.48,0,1.252,.761);
  rod(put,deep,.061,0,1.11,.797,0,1.665,.692);
  rod(put,ivory,.041,0,.944,.456,0,1.291,.694);
  // Enclosed chain and a leather saddle, with space for the backpack.
  rod(put,brass,.072,.121,wheelRadius,rear,.121,cy,cz);
  put('tube',deep,.122,cy,cz,.149,.062,.149,PI/2);
  put('bead',oak,0,seat[0]-.081,0,.283,.092,.245);
  put('bead',0xad582a,0,seat[0]-.056,.131,.155,.065,.17);
  put('box',oak,0,1.119,-.784,.392,.066,.632);
  put('box',brass,0,1.103,-1.114,.277,.104,.045);
  put('bead',0x1e4242a,0,1.106,-1.155,.098,.066,.036);
  // Swept bars, thumb bell and a brass lamp.
  for(const s of [-1,1]){
    rod(put,brass,.041,0,1.653,.694,s*.411,grip[0],grip[1]);
    put('tube',oak,s*.521,grip[0],grip[1],.064,.247,.064,PI/2);
    put('tube',brass,s*.646,grip[0],grip[1],.068,.034,.068,PI/2);
  }
  put('bead',brass,-.316,1.789,.661,.077,.063,.077);
  rod(put,night,.026,0,1.233,.769,0,1.183,1.364);
  put('bead',brass,0,1.195,1.399,.123,.119,.109);
  put('bead',0x1fff4b3,0,1.199,1.493,.086,.084,.046);
  // Woven flower basket, little ribbon facing the road.
  put('taper',honey,0,1.415,1.149,.364,.4,.321);
  for(const y of [1.258,1.433,1.589]){
    const r=.306+(y-1.258)*.207;
    put('tube',y===1.433?oak:0xfbb863,0,y,1.149,r,.048,r*.91);
  }
  for(const s of [-1,1])put('bead',red,s*.082,1.422,1.461,.104,.068,.042,-s*.35);
  put('gem',brass,0,1.417,1.492,.052);
  blossoms(put,0,1.629,1.156,.33,compact);
}

// A double-sided enamel bike pictogram, drawn in relief so it stays legible
// from both directions without a canvas, texture or floating label.
function stand(put,compact){
  put('box',0x9a6753,0,.078,0,4.04,.156,1.88);
  for(let i=-3;i<=3;i++)put('box',i%2?0xdc9f64:0xe6b06f,0,.162,i*.266,4.02,.057,.25);
  for(const x of [-.486,1.06]){
    // Curved rack, tucked behind the frame.
    for(const s of [-1,1]){
      put('tube',deep,x+.24*s,.586,-.566,.051,.817,.051);
      put('tube',brass,x+.24*s,.248,-.566,.089,.136,.089);
      put('bead',deep,x+.24*s,.982,-.566,.059);
    }
    put('tube',deep,x,.981,-.566,.053,.487,.053,PI/2);
  }
  const x=-1.337,y=2.756,z=-.384;
  put('tube',deep,x,1.439,z,.103,2.595,.103);
  put('tube',brass,x,.64,z,.149,.83,.149);
  put('coin',night,x,y,z,.648,.215,.648,0,PI/2);
  for(const s of [-1,1]){
    const v=z+s*.158;
    put('coin',brass,x,y,z+s*.108,.613,.03,.613,0,PI/2);
    put('coin',deep,x,y,z+s*.126,.567,.025,.567,0,PI/2);
    for(const d of [-1,1]){
      put('coin',ivory,x+d*.277,y-.113,v,.18,.042,.18,0,PI/2);
      put('coin',deep,x+d*.277,y-.113,v+s*.019,.133,.028,.133,0,PI/2);
    }
    const line=(a,b,c,d)=>rod(put,ivory,.028,x+a,y+b,v+.054*s,x+c,y+d,v+.054*s);
    line(-.277,-.113,-.083,.128);line(-.277,-.113,.022,-.113);
    line(.022,-.113,-.122,.201);line(.022,-.113,.163,.123);
    line(-.082,.123,.163,.123);line(.277,-.113,.126,.225);
    line(.126,.225,.231,.26);line(-.206,.207,-.052,.207);
  }
  // A small sparrow sitting on the sign.
  put('bead',0xe89339,x,3.492,z,.194,.159,.159);
  put('bead',0xffd881,x+.085,3.605,z,.154,.146,.149);
  put('gem',0xff8133,x+.256,3.592,z,.094,.055,.059);
  put('gem',oak,x-.206,3.501,z,.17,.062,.085,-.347);
  for(const s of [-1,1]){
    put('bead',night,x+.137,3.626,z+.128*s,.027);
    put('bead',oak,x-.071,3.503,z+.133*s,.11,.066,.038,.31);
    const px=s<0?-1.515:1.628,pz=s<0?.337:-.506;
    put('taper',red,px,.44,pz,.322,.51,.322);
    put('tube',ivory,px,.666,pz,.338,.073,.338);
    blossoms(put,px,.763,pz,.304,compact);
  }
}

export function createTownBicycles(T,{scene,material,compact,stations}){
  const {put,stamp,batch,dispose}=workshop(T,compact);
  const pose={seat,grip,crank,radius,wheelRadius};
  const bike=new T.Group();
  bike.name='TownBicycle';
  const model=townGeometry('T_Bike'),tire=townGeometry('T_Wheel'),gear=townGeometry('T_Crank');
  function fit(geometry,fallback,name){
    if(geometry){
      const part=new T.Mesh(geometry,material);
      part.name=name;part.receiveShadow=true;
      bike.add(part);
    }else{
      fallback(put,compact);batch(bike,name,material);
    }
  }
  fit(model,frame,'BicycleFrame');
  fit(tire,wheel,'BicycleWheel');
  const back=bike.children[1],ahead=back.clone();
  back.position.set(0,wheelRadius,rear);
  ahead.position.set(0,wheelRadius,front);
  bike.add(ahead);
  fit(gear,pedals,'BicycleCrank');
  const drive=bike.children[3];
  drive.position.set(0,...crank);

  // Bake the parked bike and rack into a single shared mesh. Compose the
  // quarter-turn before stamping so every location culls independently.
  if(stations.length){
    stand(put,compact);
    const mount=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),PI/2);
    const q=new T.Quaternion(),e=new T.Euler();
    function parked(shape,color,x,y,z,w,h=w,d=w,roll=0,pitch=0,yaw=0){
      q.setFromEuler(e.set(pitch,yaw,roll,'ZXY')).premultiply(mount);
      e.setFromQuaternion(q,'ZXY');
      put(shape,color,.098+z,.191+y,.145-x,w,h,d,e.z,e.x,e.y);
    }
    const at=(dy,dz)=>(shape,tint,x,y,z,...rest)=>parked(shape,tint,x,y+dy,z+dz,...rest);
    const mountPart=(g,y,z)=>stamp(g,.098+z,.191+y,.145,PI/2);
    if(!mountPart(model,0,0))frame(parked,compact);
    for(const z of [rear,front]){
      if(!mountPart(tire,wheelRadius,z))wheel(at(wheelRadius,z),compact);
    }
    if(!mountPart(gear,...crank))pedals(at(...crank));
    const holder=new T.Group();
    batch(holder,'BicycleStation',material,true);
    const template=holder.children[0];
    for(const {x,z,yaw} of stations){
      const rack=template.clone();
      rack.position.set(x,0,z);
      rack.rotation.y=yaw;
      scene.add(rack);
    }
  }
  dispose();
  function update(angle){
    back.rotation.x=ahead.rotation.x=drive.rotation.x=angle;
  }
  return {bike,pose,update};
}
