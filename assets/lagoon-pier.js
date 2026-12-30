import * as T from 'three';
import {dockTraveler} from './lagoon-traveler.js?v=2';
import {assembly} from './plaza.js?v=5';
import {createScarfCat} from './scarf-cat.js?v=4';
import {buildRegatta} from './mail-regatta.js?v=1';
import {makeWhale,jewel} from './lagoon-whale.js?v=3';
import {songbird} from './lagoon-garden.js?v=4';
import {lilies,flowerbox,lamppost,lanterns,pierFish} from './lagoon-fish-models.js?v=3';

const {sin,cos,PI}=Math,tau=2*PI;
const smooth=(n,lo,hi)=>T.MathUtils.smoothstep(n,lo,hi);
function landing(compact){
  const b=assembly();
  const plank=(c,x,y,z,w,h,d)=>b.add(new T.BoxGeometry(w,h,d),c,x,y,z);
  const post=(c,x,y,z,r,h)=>b.add(new T.CylinderGeometry(r,r,h,compact?8:12),c,x,y,z);
  for(let j=0;j<7;j++){
    const z=j*.38;
    plank(j%2?0xeb965e:0xe38049,0,.351,z,3.84,.139,.37);
    plank(0xffbf74,0,.412,z-.176,3.84,.028,.01);
    for(const s of [-1,1])post(0x73332c,s*1.49,.426,z,.034,.016);
  }
  plank(0x572943,0,.211,1.15,3.62,.253,2.56);
  plank(0x154c54,0,.23,2.43,3.86,.275,.128);
  plank(0xffb854,0,.276,2.502,3.84,.019,.036);
  for(let j=-3;j<=3;j++)b.add(new T.OctahedronGeometry(.085),0xffd888,j*.439,.197,2.514);
  for(const x of [-1.767,1.767])for(const z of [0,2.318]){
    post(0x844430,x,.311,z,.163,.842);
    for(let j=0;j<3;j++)post(j===1?0xd47637:0xf5b867,x,.47+j*.044,z,.179,.055);
    post(0x135962,x,.683,z,.194,.161);post(0xffce77,x,.761,z,.203,.033);
  }
  return b.finish();
}

// Additive embroidered stars on the surface, in the water jet, and around
// the flying whale. A single point buffer, reused even on rapid taps.
function fireflies(group,compact){
  const count=compact?78:144;
  const geo=new T.BufferGeometry();
  const where=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const radii=new T.BufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',where);geo.setAttribute('radius',radii);
  const mesh=new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float radius;
      varying float alpha;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=min(72.,radius*9./max(.1,-v.z));
        alpha=min(radius*.19,1.);
      }
    `,fragmentShader:`
      varying float alpha;
      void main(){
        vec2 d=abs(gl_PointCoord*2.-1.);
        float s=max(0.,1.-length(d)),core=exp(-5.8*(d.x*.32+d.y*.21+9.*d.x*d.y));
        gl_FragColor=vec4(mix(vec3(1.,.55,.15),vec3(1.,.96,.72),s),alpha*(s*s*.89+core));
      }
    `
  }));
  mesh.frustumCulled=false;group.add(mesh);
  function update(t,flight,pet,y,portrait){
    const width=portrait?2.42:5.91;
    for(let i=0;i<count;i++){
      const seed=i*43.56,a=seed+t*.46,p=(i*.51166+t*.16)%1;
      const size=(i%7?17:44)*sin(p*PI)**2;
      if(i<count*.57){
        where.setXYZ(i,width*sin(a*.76),.09+.053*cos(seed*2)+flight*(.33+4.01*p),-.36+3.72*cos(seed*.529)+.15*sin(t));
        radii.setX(i,size*.62);
      }else{
        const arc=p*5.42+t*.42+seed;
        const range=1.16+1.95*p;
        where.setXYZ(i,-.18+cos(arc)*range,y+.32+1.43*sin(arc)+p,-.43+sin(seed)*1.17);
        radii.setX(i,size*Math.min(1,pet+flight));
      }
    }
    where.needsUpdate=true;radii.needsUpdate=true;
  }
  return update;
}

function foam(group){
  const b=assembly();
  for(const r of [1.48,1.66,1.83]){
    const g=new T.TorusGeometry(r,.018,4,60).scale(1.14,.846,1).rotateX(PI/2);
    b.add(g,r===1.48?0xffeaca:0x64cfe4);
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    b.add(new T.IcosahedronGeometry(.022+.027*(1+sin(i*5.47))),0xf5efca,1.656*sin(a),.018,1.282*cos(a));
  }
  const mesh=new T.Mesh(b.finish(),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false}));
  mesh.position.set(-.26,.034,0);group.add(mesh);
  return mesh;
}

// Stagger the little school between the whale and the game controls.
// Project the lanes onto the canal so even in portrait each fish meets
// the surface. All six wakes share a single dynamic line buffer.
function visitors(group,caught,lit){
  if(!caught.length)return;
  const fish=caught.map(id=>{
    const body=new T.Mesh(pierFish(id),lit);
    group.add(body);return body;
  });
  const foam=new T.BufferGeometry(),pos=new T.Vector3();
  const segments=18,points=new T.BufferAttribute(new Float32Array(6*segments*fish.length),3);
  foam.setAttribute('position',points.setUsage(T.DynamicDrawUsage));
  const wake=new T.LineSegments(foam,new T.LineBasicMaterial({color:0xfff7df,transparent:true,opacity:.68,depthWrite:false}));
  wake.frustumCulled=false;group.add(wake);
  return (camera,t,joy,portrait,festival)=>{
    const ratio=camera.aspect,wide=ratio>1.97;
    camera.updateMatrixWorld();
    let k=0;
    for(let i=0;i<fish.length;i++){
      const body=fish[i],lane=i>>1,side=i%2?1:-1;
      const a=i*2.73+t*1.37;
      let x=portrait?.157+.314*lane:.102+.187*lane;
      let y=(portrait?.67:.705)+(lane%2?.034:0);
      let offset=0;
      if(wide){
        x=.789+.06*lane;y=.848+.052*lane;
      }else if(festival&&portrait){
        x=.137+.25*lane;y=.764-.042*(lane%2);
      }else if(festival){
        x=.084+.157*lane;y=.737+.023*(lane%2);
        offset=.133;
      }
      pos.set(offset+side*(x+.025*sin(a)),1-2*y+.017*cos(a*.84),.25).unproject(camera).sub(camera.position);
      pos.multiplyScalar(-camera.position.y/pos.y).add(camera.position);
      const size=(camera.position.z-pos.z)*Math.min(.036,ratio*(festival?.061:.071));
      const leap=joy*(1.17+.65*sin(a*3.5));
      body.position.set(pos.x,size*(.174+.068*sin(a*2)+leap),pos.z);
      body.scale.set(side*size,size,size);
      body.rotation.set(-.193,side*(.263+.229*cos(a*2.51)),side*(.048*cos(a)-.318*joy));
      const ripple=size*(1.13+leap*.551+.131*sin(a*2));
      for(let j=0;j<segments;j++)for(let n=0;n<2;n++){
        const theta=(j+n*.74)*tau/segments;
        points.setXYZ(k++,pos.x+cos(theta)*ripple*1.48,.011,pos.z+sin(theta)*ripple*.78);
      }
    }
    points.needsUpdate=true;
  };
}

export function pier({camera,group,traveler,compact,reduced,festival=false,stamps=0,caught=[],hat=''}){
  const lit=new T.MeshLambertMaterial({vertexColors:true,emissive:0x1c0e24,fog:false});
  const enamel=new T.MeshBasicMaterial({vertexColors:true,fog:false});
  function mesh(g,x,y,z,size=1,parent=group,m=lit){
    const obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.scale.setScalar(size);parent.add(obj);return obj;
  }
  const dock=new T.Group();group.add(dock);
  mesh(landing(compact),0,0,0,1,dock);
  mesh(flowerbox(),.149,.43,2.04,.831,dock);
  mesh(lamppost(),-1.46,.43,1.871,.81,dock,enamel);
  const {player,left,head}=dockTraveler(traveler,lit,enamel);
  player.position.set(-.526,.426,.907);player.rotation.y=.78;player.scale.setScalar(.81);dock.add(player);
  const cat=createScarfCat(compact,color=>new T.MeshLambertMaterial({color,emissive:0x1a0d1e}));
  cat.group.position.set(.73,.428,1.103);cat.group.rotation.y=.711;cat.group.scale.setScalar(.925);dock.add(cat.group);
  const pads=lilies(),candles=lanterns();
  const garlands=[[-2.41,-.9,.748],[2.186,-1.856,.738],[3.776,1.844,1.52],[-3.502,2.81,1.19],[5.072,-4.52,.93],[-5.619,-8.767,1.55],[.43,-7.72,1.288]];
  for(const [x,z,s] of garlands)mesh(pads,x,0,z,s);
  const votives=[[-1.85,-2.152,.69],[2.79,1.95,.694],[5.544,-.57,.773],[-6.131,1.99,.81],[4.47,-8.7,.66]];
  for(const [x,z,s] of votives)mesh(candles,x,.022,z,s,group,enamel);
  const whale=makeWhale(group,compact,reduced,hat),rings=foam(group);
  const friend=songbird(0,compact,lit);
  whale.root.add(friend.root);friend.root.scale.setScalar(.514);
  const particles=fireflies(group,compact),school=visitors(group,caught,lit);
  const star=jewel(.205),shine=new T.MeshBasicMaterial({color:0xffdb65});
  const charms=Array.from({length:5},()=>mesh(star,0,0,0,1,group,shine));
  const lanternsAbove=festival?buildRegatta(T,{scene:group,compact,reduced}):null;
  let time=0,age=0,petTime=4,flight=0;
  function tick(dt){
    const sparkling=petTime<2.32*.85;
    age+=dt;
    if(!reduced)time+=dt;
    petTime+=dt;
    return sparkling!==(petTime<2.32*.85);
  }
  function draw(){
    const portrait=camera.aspect<.89;
    flight=festival?reduced?1:smooth(age,0,3.12):0;
    const push=Math.min(1,petTime/2.32);
    const joy=reduced?0:sin(push*PI);
    const sparkle=reduced&&push<.85?1:joy;
    const float=reduced?0:sin(time*1.76);
    const distance=portrait?Math.max(10.6,7.12/camera.aspect):camera.aspect>1.97?7.4:8.64;
    const fov=portrait?54:50;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
    const rise=portrait?2.29*(1-flight):0;
    camera.position.set(.019*sin(.41*time),2.01+.54*flight+rise,distance);
    camera.rotation.x=-(1.08+rise)/distance+flight*(.093+1.195/distance);
    const y=.62+.068*float+joy*.382+flight*(2.77+.235*float);
    whale.root.position.set(-.32+.18*flight,y,.217);
    whale.root.rotation.set(-.127*flight-.084*joy+.03*float,-.264+.078*sin(time*.668),.052*float+.174*joy);
    whale.pose(time,push,flight>.5);
    friend.root.position.set(.354,1.268+joy*.883+.041*float,.046);
    friend.flap(time,joy>.1);friend.root.rotation.y=.21+.22*sin(time);
    rings.material.opacity=(1-.64*flight)*(.51+.098*float);rings.scale.setScalar(1+.056*float+.53*joy);
    dock.position.set(portrait?-2.98:-4.35,0,portrait?-7.85:-1.23);dock.scale.setScalar(portrait?1.02:.949);
    dock.rotation.y=.529;
    head.rotation.set(.014*cos(time)-.252*flight,.14*sin(time),-.053*cos(1.61*time));
    left.rotation.z=-.146-joy*(1.76+.26*sin(8.15*time));
    cat.pose(time,.21+.71*flight,joy,reduced);
    school?.(camera,time,joy,portrait,festival);
    for(let i=0;i<5;i++){
      const c=charms[i],a=(i-2)*.51;
      c.visible=i<stamps||sparkle>.08;
      const size=festival?1.04:stamps>i?.75:sparkle*.63;
      c.position.set(sin(a)*(2.26+.25*joy),y+1.216+cos(a)*1.126+joy*.19+.086*sin(time+i),-.674);
      c.rotation.set(0,sin(time+i)*.51,-a*.33);
      c.scale.setScalar(size);
    }
    particles(time,flight,sparkle,y,portrait);lanternsAbove?.update(time);
  }
  return {tick,draw,pet(){petTime=0;},get ready(){return flight===1;}};
}
