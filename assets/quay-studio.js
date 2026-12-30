import { workshop } from './fairground.js?v=2';
import { townGeometry } from './town-art.js?v=1';

const {sin,cos,PI}=Math;
const vermilion=0xd93348,lemon=0xffcb4d,ivory=0xfff3d8,teal=0x156b71,blue=0x344874,
  indigo=0x232549,ink=0x211c2a,walnut=0x733b28,ochre=0xc67832,peach=0xffba83;

// Everything but the painting arm shares one batch. The canvas is a tiny
// relief of three houses and their reflections, no downloaded image.
function easel({put,stamp}){
  const x=-.559;
  for(const s of [-1,1])put('box',walnut,x+s*.263,.774,.099,.072,1.552,.061,s*.153);
  put('box',ochre,x,.752,-.129,.077,1.56,.07,0,.214);
  put('box',ochre,x,.995,.117,.079,1.527,.081);
  put('box',walnut,x,.677,.183,1.224,.09,.221);
  put('box',ivory,x,1.131,.171,1.117,.832,.069);
  put('box',0x8bdacb,x,1.131,.209,1.064,.78,.009);
  put('box',0x3387a3,x,.872,.218,1.061,.231,.006);
  put('coin',lemon,x+.352,1.394,.227,.082,.014,.082,0,PI/2);
  put('box',ivory,x-.291,1.412,.221,.257,.041,.004);
  put('box',ivory,x-.216,1.437,.225,.149,.025,.004);
  if(!stamp(townGeometry('V_Canvas'),x))for(let i=0;i<3;i++){
    const u=x-.309+.256*i,h=i===1?.33:.204,c=[0xfe8370,lemon,ivory][i];
    put('box',c,u,.981+h/2,.225,.213,h,.008);
    put('box',indigo,u,.993+h,.232,.246,.049,.006);
    put('box',vermilion,u,1.043+h,.225,.17,.17,.009,PI/4);
    for(const s of [-1,1]){
      put('box',teal,u+.05*s,.978+h*.62,.239,.042,.061,.005);
      put('box',c,u+.032*s,.946,.232,.095,.019,.006);
    }
    put('box',c,u-.023,.912,.231,.162,.021,.005);
    put('box',ivory,u+.027,.847,.231,.127,.014,.005);
  }
  put('box',ochre,x,1.578,.178,.212,.11,.139);
  put('bead',lemon,x,1.583,.248,.026);
  put('tube',teal,-.947,.173,.477,.11,.289,.11);
  for(let i=-1;i<2;i++){
    put('tube',ochre,-.947+.064*i,.364,.477,.014,.329,.014,-i*.233);
    put('bead',[teal,lemon,vermilion][i+1],-.947+.101*i,.514,.477,.021,.062,.021,-i*.233);
  }
}

function painter(kit,parent,material){
  const {put,batch}=kit,x=.483;
  for(const s of [-1,1]){
    put('tube',indigo,x+.131*s,.248,0,.111,.391,.111);
    put('oval',walnut,x+.14*s,.122,.041,.131,.091,.182);
    put('tube',ivory,x+.131*s,.231,0,.116,.046,.116);
  }
  put('taper',blue,x,.62,0,.229,.561,.209,PI);
  put('box',ivory,x,.604,.225,.341,.405,.045);
  for(const s of [-1,1])put('box',ivory,x+.124*s,.842,.197,.059,.199,.047);
  for(let i=0;i<7;i++)put('bead',[vermilion,teal,lemon][i%3],x+.121*sin(i*4),.485+.089*(i%3),.251,.024,.034,.012,i);
  put('oval',lemon,x,.905,0,.272,.09,.254);
  put('box',lemon,x+.231,.813,-.055,.154,.201,.064,.475);
  put('oval',blue,x+.26,.727,0,.122,.212,.119,.34);
  put('oval',peach,x+.296,.611,.162,.096);
  put('oval',ochre,x+.274,.614,.299,.254,.043,.178,.271,.55);
  for(let i=0;i<5;i++){
    const a=i*PI/4;
    put('bead',[teal,blue,vermilion,ivory,lemon][i],x+.243+.178*cos(a),.642+.049*cos(a)+.062*sin(a),.299+.106*sin(a),.043,.029,.051,.271,.55);
  }
  put('oval',walnut,x,1.257,-.079,.407,.389,.379);
  put('oval',peach,x-.034,1.201,.044,.377,.342,.351);
  for(const s of [-1,1]){
    put('oval',peach,x+.333*s,1.178,.079,.068,.083,.079);
    const u=x-.108+s*.134,z=s>0?.389:.325;
    put('oval',ink,u,1.203,z,.038,.051,.032);
    put('bead',ivory,u-.008,1.222,z+.027,.011);
    put('oval',0xf07b68,u+s*.02,1.136,z-.018,.051,.027,.022);
    put('box',walnut,u,1.291,z-.015,.082,.021,.021,s*-.109);
    for(let i=0;i<3;i++)put('oval',walnut,x+.331*s,1.348-.129*i,.163,.073,.113,.094,s*.24);
    put('bead',vermilion,x+.349*s,.979,.143,.056);
    put('box',walnut,x-.098+.022*s,1.073,.367,.053,.017,.017,.459*s);
  }
  for(let i=0;i<5;i++)put('oval',walnut,x-.289+i*.128,1.477,.281-.042*(i-2)**2,.118,.132,.105,-.35);
  if(!kit.stamp(townGeometry('V_Beret'),x)){
    put('oval',teal,x+.025,1.539,0,.449,.149,.433,.119);
    put('oval',0x1e8287,x+.054,1.618,0,.443,.145,.426,.132);
    put('tube',teal,x+.077,1.779,0,.042,.067,.042,-.18);
    put('gem',lemon,x+.272,1.594,.384,.071,.084,.029,.211);
  }
  batch(parent,'QuayPainter',material,true);

  put('oval',blue,-.096,-.044,.041,.184,.127,.107,.277);
  put('oval',ivory,-.211,-.061,.139,.074,.094,.091);
  put('oval',peach,-.268,-.035,.188,.087);
  put('tube',walnut,-.31,.038,.211,.019,.441,.019,.464);
  put('tube',lemon,-.405,.213,.211,.025,.106,.025,.464);
  put('oval',vermilion,-.447,.288,.211,.031,.067,.032,.464);
  batch(parent,'Brushstroke',material);
  const arm=parent.children.at(-1);
  arm.position.set(x-.176,.815,.058);
  return arm;
}

// Folded coloured paper: two fan-shaped flanks, two folded triangular
// pockets and a raised central ridge. Vertex colours keep the folds legible.
function paperBoat(T,parent,color){
  const p=[],c=[],tint=new T.Color();
  function fold(paint,a,b,d){
    tint.setHex(paint);
    p.push(...a,...b,...d);
    for(let j=0;j<3;j++)c.push(tint.r,tint.g,tint.b);
  }
  for(const s of [-1,1]){
    const peak=[0,.417,0],a=[-.302,0,s*.114],b=[.302,0,s*.114];
    const l=[-.563,.282,0],r=[.563,.282,0],m=[0,.113,s*.191];
    fold(s<0?ivory:0xffdb99,peak,a,b);
    fold(color,a,b,m);fold(ivory,l,a,m);fold(0xffdeaf,r,b,m);
    fold(color,l,m,[0,.149,s*.186]);fold(color,r,m,[0,.149,s*.186]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  const mesh=new T.Mesh(g,parent.material);
  mesh.name='PaperBoat';parent.group.add(mesh);
  return mesh;
}

// Short continuous drift on the actual centreline. Keep outside the ferry
// hull's swept area and away from ducklings, bridges and landing basins.
export function paperBoatPose(points,index,side,time,out){
  const phase=time*.228+index,t=index+4.1*sin(phase),i=Math.floor(t);
  const a=points[i],b=points[i+1],dx=b.x-a.x,dz=b.z-a.z;
  const n=side*(1.85+.11*cos(phase*2.6))/Math.hypot(dx,dz);
  out.x=a.x+dx*(t-i)-dz*n;
  out.z=a.z+dz*(t-i)+dx*n;
  out.y=.047+.012*sin(time*2.71+index);
  out.yaw=Math.atan2(-dz,dx)+.113*sin(phase*3.23);
  out.pitch=.057*sin(phase*6);
  out.roll=.051*sin(phase*5);
  return out;
}

export function createQuayStudio(T,{parent,compact,points,material,colliders}){
  const artist=new T.Group();
  artist.position.set(-125.68,.034,61.87);
  artist.rotation.y=1.29;
  parent.add(artist);
  colliders.push({x:artist.position.x,z:artist.position.z,r:1.024});
  const kit=workshop(T,compact);
  easel(kit);
  const arm=painter(kit,artist,material);
  kit.dispose();

  const paper={group:parent,material:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})};
  const boats=[14,61,100,142].map((index,i)=>{
    const boat=paperBoat(T,paper,[vermilion,blue,teal,vermilion][i]);
    boat.scale.setScalar(i%2?.762:.913);
    return {boat,index,side:i%2?1:-1};
  });
  const pose={};
  function update(camera,time,paused){
    const eye=camera.position;
    const range=eye.distanceToSquared(artist.position);
    artist.visible=!paused&&range>1.84&&range<(compact?28:44)**2;
    if(artist.visible)arm.rotation.z=.178*sin(time*1.38)+.064*sin(time*5.49);
    for(const {boat,index,side} of boats){
      boat.visible=!paused&&eye.distanceToSquared(points[index])<(compact?27:42)**2;
      if(!boat.visible)continue;
      paperBoatPose(points,index,side,time,pose);
      boat.position.set(pose.x,pose.y,pose.z);
      boat.rotation.set(pose.pitch,pose.yaw,pose.roll,'YXZ');
    }
  }
  return {update,release(){paper.material.dispose();}};
}
