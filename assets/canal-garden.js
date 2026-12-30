// Petite Venise. One run of masonry follows both sides of the actual river.
// All coordinates at a crossing are in the bridge frame (+Z is across).
import { workshop } from './fairground.js?v=2';
import { townGeometry } from './town-art.js?v=2';
const {sin,cos,PI}=Math;
const pine=0x145558,ink=0x17374b,brass=0xf6b548,oak=0x95502c,ivory=0xffedc6,hibiscus=0xd32946;
const petals=[0xff5573,0xffad34,0xf34448,0xffecce,0x8d77dd];

function flowerBox({put,stamp},x,z,index,compact){
  const side=Math.sign(x);
  const painted=stamp(townGeometry('V_Blossoms'),x,0,z,side*PI/2);
  put('box',oak,x,.47,z,.42,.25,1.21);
  put('box',pine,x+side*.17,.48,z,.13,.17,1.25);
  put('box',brass,x+side*.234,.58,z,.042,.044,1.29);
  for(let i=-2;i<=2;i++){
    const c=petals[(index+i+2)%5],h=.666+.052*sin(i*2+index);
    put('gem',i%2?0x3e9854:0x146151,x+side*.168,.597,z+i*.233,.216,.162,.207);
    if(!painted&&(!compact||i%2===0)){
      put('bead',c,x+side*.245,h,z+i*.232,.124,.117,.127);
      put('gem',0xffda68,x+side*.344,h+.041,z+i*.232,.047);
    }
    if(i===-1||i===1){
      for(let j=0;j<3;j++)put('gem',j===1?0x88bf43:0x2f8444,x+side*.29,.483-.127*j,z+i*(.34+j*.04),.05,.132,.089,0,.5*i);
    }
  }
}

// One shared leaf, hinged at the shore. The other half faces back across
// the channel. Keep the stairs, lanterns and stone piers on dry land.
const hinge=3.15;
function bridgeLeaf(kit,compact){
  const {put,stamp}=kit;
  put('box',oak,0,0,-hinge/2,2.19,.16,hinge-.01);
  for(let i=0;i<10;i++)put('box',i%2?0xc37b48:0xd99054,0,.09,-(i+.5)*.315,1.98,.04,.301);
  stamp(townGeometry('V_Parquet'));
  for(const side of [-1,1]){
    const x=side*1.066;
    put('box',ink,x,.017,-hinge/2,.139,.181,hinge-.01);
    put('box',brass,side*1.14,.062,-hinge/2,.019,.046,hinge-.01);
    put('box',oak,x,.513,-hinge/2,.145,.105,hinge-.01);
    for(let j=0;j<=4;j++){
      const z=-.12-j*.725;
      put('box',pine,x,.282,z,.094,.524,.11);
      if(j<4)for(const pitch of [-.47,.47])put('box',brass,x,.3,z-.36,.046,.056,.79,0,pitch);
    }
    for(let i=0;i<2;i++)flowerBox(kit,side*1.16,-.78-i*1.55,i+side+1,compact);
  }
}

function bridgeEnds({put,stamp}){
  const newel=townGeometry('V_Newel');
  for(const side of [-1,1]){
    const x=side*1.066;
    for(const k of [-1,1]){
      const z=k*3.5;
      if(side===1)put('box',oak,0,.7,z,2.18,.16,.7);
      if(side===1)put('box',0xd99054,0,.79,z,2.03,.04,.686);
      put('coin',brass,side*1.187,.722,k*hinge,.132,.086,.132,PI/2);
      put('box',0xa0826f,side*.84,.295,k*3.27,.66,.65,.94);
      put('box',0xe4bb89,side*.84,.528,k*3.27,.78,.133,1.03);
      if(stamp(newel,x,0,z)){
        put('taper',0x1ffd97e,x,2.034,z,.234,.532,.221);
        continue;
      }
      put('box',ink,x,1.187,z,.256,.856,.256);
      put('box',brass,x,1.48,z,.303,.081,.303);
      put('taper',0x1ffd97e,x,1.741,z,.166,.337,.166);
      put('cap',pine,x,2.012,z,.244,.218,.244);
      put('gem',brass,x,2.143,z,.072,.131,.072);
    }
  }
  // Gentle approach steps hide the exposed end grain of the old deck.
  for(const k of [-1,1])for(let i=0;i<4;i++){
    const h=(4-i)*.16,z=k*(3.984+i*.294);
    put('box',oak,0,h*.5,z,2.08,h,.30);
    put('box',0xd79a61,0,h,z,2.10,.048,.31);
  }
}

function basins({put},points,half,colliders){
  for(const end of [0,points.length-1]){
    const sign=end?-1:1,p=points[end],q=points[end+4*sign],dx=q.x-p.x,dz=q.z-p.z;
    const angle=Math.atan2(dx,dz),length=Math.hypot(dx,dz),radius=Math.hypot(half,length)+.26;
    const mouth=Math.atan2(half+.26,length),step=(PI-mouth)/16;
    for(let i=0;i<32;i++){
      const a=angle+mouth+step*(i+.5),x=p.x+sin(a)*radius,z=p.z+cos(a)*radius;
      put('box',i%2?0xbb8b72:0xd4a082,x,.216,z,radius*step+.052,.432,.611,0,0,a);
      put('box',i%3?0xffdfa8:0xeec293,x,.463,z,radius*step-.012,.103,.708,0,0,a);
      colliders.push({x,z,r:.42});
      if(i%4!==1)continue;
      const u=x-.83*sin(a),v=z-.83*cos(a);
      put('bead',0x328469,u,.09,v,.442,.028,.366);
      put('bead',0x76a05a,u-.347,.095,v+.156,.2,.036,.229);
      for(let j=0;j<6;j++){
        const b=j*PI/3;
        put('gem',i%8===1?0xfd8395:ivory,u+.099*sin(b),.165,v+.099*cos(b),.094,.125,.154,0,-.5,b);
      }
      put('bead',brass,u,.219,v,.088);
      for(let j=0;j<4;j++)put('gem',j%2?0x75a34c:0x306c4a,x+.456*sin(a)+.117*j,.303,z+.474*cos(a),.087,.31+.123*j,.098,(j-2)*.28);
    }
    for(let i=5;i<11;i+=2){
      const b=points[end+sign*i];
      for(const side of [1,-1])colliders.push({x:b.x-side*dz/length*(half+.3),z:b.z+side*dx/length*(half+.3),r:.96});
    }
  }
}

function towpath(kit,points,half,bridges,compact){
  const {put}=kit;
  const colors=[0xb5907f,0xc69d86,0xad8577,0xcda887,0xc29575];
  for(let i=4;i<points.length-5;i++){
    const p=points[i],q=points[i+1],dx=q.x-p.x,dz=q.z-p.z;
    const len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz),near=Math.min(...bridges.map(b=>Math.abs(i+.5-b)));
    for(const s of [-1,1]){
      const radius=half+.303,x=(p.x+q.x)/2-dz/len*radius*s,z=(p.z+q.z)/2+dx/len*radius*s;
      const h=near<2?.185:near<4?.321:.465;
      put('box',colors[(i+2*s+2)%5],x,h*.5,z,.585,h,len+.105,0,0,angle);
      put('box',i%3?0xefd2a6:0xe6c090,x,h,z,.685,.096,len-.015,0,0,angle);
      // Clumps of rushes by the mooring stones. Keep boat and bridge
      // approaches clear and vary their silhouettes on opposite banks.
      if(near>3&&(i+3*s)%13===0){
        const u=x+dz/len*s*.443,v=z-dx/len*s*.443;
        for(let j=-2;j<=2;j++){
          const a=j*1.26+i,h=.33+.26*(.5+.5*sin(a));
          put('gem',j%2?0x829d42:0x317855,u+.17*sin(a),.082+h*.42,v+.15*cos(a),.054,h*.64,.072,.25*sin(a),.21*cos(a));
        }
        if(!compact){
          put('box',0x54782f,u,.446,v,.038,.737,.038);
          put('bead',0xa76137,u,.845,v,.067,.17,.067);
        }
      }
      if(near<3||i%5!==1)continue;
      const u=x+dz/len*s*.548,v=z-dx/len*s*.548;
      // Water lilies over the dark lip, out of the centre of the channel.
      put('bead',0x297860,u,.083,v,.311,.026,.259);
      put('bead',0x5a995a,u+.27,.088,v+.21,.182,.024,.201);
      if(!compact)for(let j=0;j<5;j++){
        const a=j*PI*.4;
        put('gem',i%2?0xff6592:ivory,u+sin(a)*.084,.132,v+cos(a)*.084,.074,.075,.111,0,-.48,a);
      }
      put('gem',0xffcd3d,u,.169,v,.082);
    }
  }
}

function mallard(put,young,compact){
  const light=young?0xffcd40:0xfff3d9,head=young?0xffcb37:0x177a62;
  put('oval',light,0,.152,-.029,.326,.246,.438);
  put('bead',young?0xff9d22:0x875036,0,.19,.167,.274,.221,.23);
  put('bead',light,0,.345,.17,.2,.102,.19);
  put('oval',head,0,.509,.187,.252,.241,.242);
  put('bead',0xff891c,0,.458,.428,.147,.055,.136);
  put('gem',young?light:ink,0,.239,-.384,.14,.101,.19,0,.32);
  for(const side of [-1,1]){
    put('bead',young?0xffe383:0x546881,side*.258,.198,-.061,.098,.143,.298,0,.14);
    put('bead',0x241922,side*.15,.533,.376,.04,.053,.043);
    if(!compact)put('gem',0xffffff,side*.144,.556,.411,.014);
  }
  if(young)put('gem',0xffb125,0,.74,.122,.059,.099,.1,0,.44);
}

// The four birds follow the same long, narrow ellipse with a phase delay.
// The centre lane remains free for both directions of the ferry.
export function duckPose(t,i,out){
  const a=t*.23-i*1.12,s=sin(a),c=cos(a);
  out.across=1.79+.61*c;
  out.along=4.925+2.157*s;
  // Approximate this bend of the Catmull-Rom centre line and its tangent.
  const z=out.along;
  out.x=out.across-(.055-.0025*z)*z*z;
  out.yaw=Math.atan2(-.61*s-(.11*z-.0075*z*z)*2.157*c,2.157*c);
  out.bob=.009*sin(3*t+i);
  return out;
}

export function bridgeAngle(distance){
  const f=Math.min(1,Math.max(0,(8.8-distance)/6.1));
  return 1.26*f*f*(3-2*f);
}

// Slide along the inside of each rail. Only engage from the walkway,
// so passing along a bank never pulls a pedestrian onto the steps.
export function guideBridgeStep(pos,oldX,oldZ,spans){
  for(const {group,c,s} of spans){
    const {x,z}=group.position;
    const reach=Math.abs((pos.x-x)*s+(pos.z-z)*c);
    if(reach>4.6||Math.abs((oldX-x)*c-(oldZ-z)*s)>1.01)continue;
    const offset=(pos.x-x)*c-(pos.z-z)*s;
    const limit=.47+Math.max(0,reach-3.7)*.58;
    const correction=Math.min(limit,Math.max(-limit,offset))-offset;
    pos.x+=c*correction;pos.z-=s*correction;
    return;
  }
}

export function createCanalGarden(T,{scene,points,half,bridges,colliders=[],compact,stone,time,reduced}){
  const kit=workshop(T,compact),crossings=[];
  basins(kit,points,half,colliders);
  towpath(kit,points,half,bridges,compact);
  kit.batch(scene,'CanalLimestone',stone);
  const origin=points[bridges[1]],brood=new T.Group();
  brood.position.copy(origin); scene.add(brood);
  const birds=[],wake=[];
  for(let i=0;i<4;i++){
    if(i<2){
      if(!kit.stamp(townGeometry(i?'V_Duckling':'V_Mallard')))mallard(kit.put,i>0,compact);
      kit.batch(brood,i?'Duckling':'Mallard',stone);
    }else brood.add(birds[1].clone());
    const duck=brood.children[i];
    duck.scale.setScalar(i===0?1:.59-i*.038);
    duck.receiveShadow=false;
    birds.push(duck);wake.push(new T.Vector2());
  }
  const pose={};
  function update(camera,ferry){
    for(const {group,left,right} of crossings){
      const angle=ferry?bridgeAngle(group.position.distanceTo(ferry)):0;
      if(left.rotation.x!==angle)left.rotation.x=right.rotation.x=angle;
    }
    const active=camera.position.distanceToSquared(origin)<(compact?45:64)**2;
    if(!active){
      if(brood.visible)for(const centre of wake)centre.set(0,0);
      brood.visible=false;
      return;
    }
    brood.visible=true;
    for(let i=0;i<birds.length;i++){
      const d=duckPose(reduced?1:time.value,i,pose);
      birds[i].position.set(d.x,.084+d.bob,d.along);
      birds[i].rotation.y=d.yaw;
      wake[i].set(origin.x+d.x,origin.z+d.along);
    }
  }
  function dress(group){
    if(!crossings.length){
      bridgeEnds(kit);kit.batch(group,'CanalPiers',stone,true);
      bridgeLeaf(kit,compact);kit.batch(group,'CanalFlowerBridge',stone);
      kit.dispose();
    }else group.add(crossings[0].ends.clone(),crossings[0].left.clone());
    const [ends,left]=group.children,right=left.clone();
    left.position.set(0,.7,hinge);
    right.position.set(0,.7,-hinge);
    // Put yaw outside the hinge rotation.
    right.rotation.order='YXZ';right.rotation.y=PI;
    group.add(right);
    crossings.push({group,ends,left,right,c:cos(group.rotation.y),s:sin(group.rotation.y)});
  }
  function deckHeight({x,z}){
    for(const {group,c,s} of crossings){
      const dx=x-group.position.x,dz=z-group.position.z;
      const width=Math.abs(c*dx-s*dz),reach=Math.abs(s*dx+c*dz);
      if(width<1.39&&reach<5.065)return .81*Math.min(1,(5.065-reach)/1.215,(1.39-width)/.38);
    }
    return 0;
  }
  function inChannel(x,z){
    return points.some((p,i)=>(p.x-x)**2+(p.z-z)**2<(i===0||i===points.length-1?6.35:half+1.25)**2);
  }
  const guideStep=(p,x,z)=>guideBridgeStep(p,x,z,crossings);
  return {points,update,dress,wake,inChannel,deckHeight,guideStep};
}

// No reflected scene or texture. Sheared streaks pick up the sky and break
// around each duck's animated position. Darken under the three bridges.
export const canalFragment=/* glsl */ `
uniform float uTime,uNight;
uniform vec3 uSky;
uniform vec2 wake[4];
varying vec2 vUv,vW;
varying vec3 vLeft,vRight;
void main(){
  float t=uTime;
  float gap=abs(vUv.y-.5)*2.;
  float edge=smoothstep(.27,1.,gap);
  float span=abs(vUv.x-.5);
  float shade=1.-smoothstep(.005,.022,min(span,abs(span-.23125)));
  vec2 p=vW;
  float a=sin(p.y*6.1-p.x*1.12+t*1.55);
  float b=sin(p.x*6.6+p.y*3.7-t*1.27);
  float bands=sin(p.y*18.+t*1.6+a*1.5+p.x*.97);
  float flecks=smoothstep(1.55,1.95,bands+.51*a+.49*b);
  vec3 shallow=mix(vec3(.077,.59,.54),vec3(.029,.116,.176),uNight);
  vec3 deep=mix(vec3(.019,.228,.32),vec3(.012,.046,.108),uNight);
  vec3 water=mix(deep,shallow,edge*.64+.07*(a+b));
  water=mix(water,uSky,.16+.045*bands);
  // A distorted upside-down roofline with pairs of shuttered windows. The
  // colour and the gaps between rows come from the actual occupied lots.
  vec3 plaster=vUv.y<.5?vLeft:vRight;
  float g=fract((p.y-.17*p.x+.159*a+.127*bands)*.19);
  float roof=.14+.71*abs(g-.5);
  float reflected=gap+.047*b+.039*bands;
  float weight=smoothstep(roof,roof+.16,reflected)*smoothstep(.01,.38,plaster.r);
  float light=1.-smoothstep(.047,.105,abs(abs(g-.5)-.218));
  light*=smoothstep(-.22,.39,sin(reflected*24.+1.47));
  vec3 facade=plaster*mix(vec3(.72,.78,.91),vec3(.108,.142,.246),uNight);
  facade+=vec3(1.,.538,.156)*light*(.357+1.31*uNight);
  water=mix(water,facade,weight*(.353+.152*bands+.076*a));
  water*=1.-.39*shade-.29*smoothstep(.88,1.,gap);
  vec3 pearl=mix(vec3(.78,1.,.941),vec3(.31,.54,.83),uNight);
  water+=pearl*flecks*.39;
  float lantern=exp(-abs(span-.011)*195.)*smoothstep(.4,1.,gap+.055*bands);
  water+=vec3(1.,.47,.08)*lantern*(.11+.82*uNight)*(.62+.38*bands);
  if(span<.067){
    for(int i=0;i<4;i++){
      float r=length((vW-wake[i])*(i==0?1.:1.6));
      float ring=.43+.29*fract(t*.59+float(i)*.17);
      water*=.68+.32*smoothstep(.2,.48,r);
      water+=pearl*(1.-smoothstep(.008,.041,abs(r-ring)))*(.72-ring)*smoothstep(.43,.5,ring);
    }
  }
  gl_FragColor=vec4(water,.944);
}`;
