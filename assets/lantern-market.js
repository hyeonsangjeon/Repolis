import * as T from 'three';
import {assembly} from './plaza.js?v=5';
import {makeWhale} from './lagoon-whale.js?v=3';
import {createScarfCat} from './scarf-cat.js?v=4';
import {banks,carousel,florist,garland,paper,stalls,workshop} from './lantern-crafts.js?v=2';
import {pattern} from './lantern-protocol.js?v=1';

const {sin,cos,PI}=Math,tau=2*PI;
const {clamp,lerp,smoothstep}=T.MathUtils;
const countOf=n=>Number.isInteger(n)?clamp(n,0,7):0;
const ids=[0,1,2,3,4,5,6];
const litIndices=(n,book)=>Array.isArray(book?.lit)?ids.filter(i=>book.lit.includes(i)):ids.slice(0,countOf(n));

// The seven signal lamps and the little procession use vertex colours.
// No render targets, dynamic lights or canvas textures are created.
function lanternMesh(){
  const b=assembly();
  b.add(new T.CylinderGeometry(.64,.94,.78,7),0xffffff,0,.39);
  b.add(new T.CylinderGeometry(.94,.64,.78,7),0xffecd1,0,-.39);
  for(const side of [-1,1])
    b.add(new T.CylinderGeometry(.71,.71,.156,7),0x543457,0,side*.836);
  b.add(new T.OctahedronGeometry(.182).scale(.9,2.45,.9),0xffebae,0,-1.42);
  return b.finish();
}

function lights(parent,capacity){
  const lamps=new T.InstancedMesh(lanternMesh(),new T.MeshBasicMaterial({vertexColors:true}),capacity);
  lamps.name='Lantern relay · silk';lamps.frustumCulled=false;
  lamps.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const mist=new T.BufferGeometry();
  const xyz=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
  const radius=new T.BufferAttribute(new Float32Array(capacity),1).setUsage(T.DynamicDrawUsage);
  const shade=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
  mist.setAttribute('position',xyz);mist.setAttribute('size',radius);mist.setAttribute('tint',shade);
  const specks=new T.Points(mist,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute float size;
      attribute vec3 tint;
      varying vec3 color;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        color=tint;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(2200.*size/max(.2,-p.z),1.,150.);
      }`,
    fragmentShader:`
      varying vec3 color;
      void main(){
        vec2 q=abs(gl_PointCoord*2.-1.);
        float w=max(0.,1.-length(q));
        float star=exp(-6.*(q.x*.62+q.y*.42+9.*q.x*q.y));
        gl_FragColor=vec4(color+.17,.44*w*w+star);
        #include <colorspace_fragment>
      }`
  }));
  specks.frustumCulled=false;specks.name='Lantern relay · aureoles';
  parent.add(lamps,specks);
  const m=new T.Matrix4(),c=new T.Color();
  let n=0;
  function light(x,y,z,s,color,dim=false){
    m.makeScale(s,s,s);m.setPosition(x,y,z);
    c.setHex(color);
    lamps.setMatrixAt(n,m);lamps.setColorAt(n,c);
    xyz.setXYZ(n,x,y,z+s);radius.setX(n,dim?0:s);
    shade.setXYZ(n,c.r,c.g,c.b);
    n++;
  }
  function commit(){
    lamps.count=n;mist.setDrawRange(0,n);
    lamps.instanceMatrix.needsUpdate=true;
    if(lamps.instanceColor)lamps.instanceColor.needsUpdate=true;
    xyz.needsUpdate=radius.needsUpdate=shade.needsUpdate=true;
    n=0;
  }
  return {light,commit};
}

// A feathered sweep of candlelight in the mist. Its world-space height
// tapers toward the lamp, with no additional light or shadow pass.
function beacon(){
  const geometry=new T.PlaneGeometry(1,1).translate(.5,0,0);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*(.49+2.8*p.getX(i)));
  const beam=new T.Mesh(geometry,new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      void main(){
        float glow=(1.-smoothstep(.0,1.,v.x))*(1.-smoothstep(.0,.5,abs(v.y-.5)));
        gl_FragColor=vec4(1.,.85,.43,.32*glow);
      }`
  }));
  beam.material.forceSinglePass=true;
  beam.position.set(-3.782,9.524,-18.48);beam.scale.x=14;
  return beam;
}

// The moving skiff cannot be part of the cached quay reflection. Anchor
// its waterline with two gently broken arcs of foam and a soft shadow.
function waterline(){
  const geometry=new T.PlaneGeometry(5.9,2.65).rotateX(-PI/2);
  const time={value:0};
  const wake=new T.Mesh(geometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float time;
      varying vec2 v;
      void main(){
        float edge=length(v)+.014*sin(v.x*24.+3.*time)*sin(v.y*17.-time);
        float shade=.77*(1.-smoothstep(.44,.756,edge));
        float gap=.5+.5*cos(v.y*5.+5.*v.x+sin(time));
        float ring=smoothstep(.84,1.,cos((edge-.6)*36.-sin(time)));
        float foam=smoothstep(.54,.593,edge)*(1.-smoothstep(.64,.861,edge))*ring*gap;
        gl_FragColor=vec4(mix(vec3(.021,.102,.22),vec3(1.,.93,.85),foam),max(shade,.68*foam));
      }`
  }));
  wake.name='Lantern market · lapping water';
  return {wake,time};
}

// Only the parade needs a second, higher trail. Position and animate the
// distant stars in the vertex shader, leaving the CPU-side buffer untouched.
function starTrail(compact){
  const geo=new T.BufferGeometry(),seeds=[];
  const n=compact?64:164;
  for(let i=0;i<n;i++)seeds.push(i/n,sin(i*7.94),cos(i*1.729));
  geo.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
  const time={value:0};
  const mesh=new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time},
    vertexShader:`
      uniform float time;
      varying float intensity;
      void main(){
        float u=fract(position.x+.089*time);
        float side=sign(position.y);
        vec3 p=vec3(side*(2.24+u*(4.52+2.23*position.z)),1.8+11.41*u+1.124*position.y,-6.+4.*position.z);
        p.x+=1.261*cos(6.28*u+position.y);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        intensity=sin(u*3.14159)*(.59+.41*sin(time*2.2+position.z*48.));
        gl_PointSize=clamp(404.*intensity/max(1.,-eye.z),1.,44.);
      }`,
    fragmentShader:`
      varying float intensity;
      void main(){
        vec2 p=abs(gl_PointCoord*2.-1.);
        float sparkle=exp(-6.*(p.x*.47+p.y*.246+7.*p.x*p.y));
        float glow=max(0.,1.-length(p));
        gl_FragColor=vec4(1.,.879,.524,intensity*(sparkle+.57*glow*glow));
      }`
  }));
  mesh.name='Lantern relay · trailing starlight';mesh.frustumCulled=false;
  return {mesh,time};
}

function release(group){
  const owned=new Set();
  group.removeFromParent();
  group.traverse(o=>{
    if(o.isInstancedMesh)owned.add(o);
    if(o.geometry)owned.add(o.geometry);
    if(o.material)owned.add(o.material);
  });
  group.clear();for(const asset of owned)asset.dispose();
}

// For portrait, the camera looks along a deeper stretch of the channel.
// On a phone each stop can be visited up close without moving the HUD.
const views={
  // eye xyz, aim xyz, horizontal half width, extra distance in portrait
  market:[0,2.48,10.412,0,2.286,-2,9.17,3.29],
  bakery:[-2.125,2.303,4.649,-4.523,1.923,-1.865,4.392,1.71],
  carousel:[3.13,2.625,5.71,4.63,2.111,-1.901,5.162,1.71],
  boat:[0,1.566,6.244,0,1.179,1,3.497,1.71],
  tower:[.217,7.657,-7.23,-3.782,5.4,-18.48,13.896,0],
  stalls:[0,2.205,-17.726,0,2.276,-24.39,5.61,1.244],
  parade:[0,3.004,9.771,0,3.652,-2,9.762,3.29]
};

export function lanternMarket({scene,camera,group,compact=false,reduced=false,lit=0,hat=''}){
  // Only scenery that never moves is allowed into lagoon-world's single
  // reflection capture. The caller's normal disposeGroup owns the actors.
  const setting=banks(compact);scene.add(setting);
  const ride=carousel(compact),boat=florist(compact),beam=beacon(),water=waterline();
  const cat=createScarfCat(compact,()=>new T.MeshLambertMaterial({vertexColors:true}));
  cat.group.position.set(0,.677,-.104);cat.group.scale.setScalar(1.203);boat.add(cat.group);
  ride.position.set(4.611,0,-1.92);
  group.add(boat,ride,beam,water.wake);
  const swarm=compact?42:112;
  const {light,commit}=lights(group,swarm+8);
  const eye=new T.Vector3(),aim=new T.Vector3();
  let current='market',elapsed=0,time=0,count=countOf(lit),dirty=true;
  let whale=null,stars=null;
  let shops=null,signature='',opened=[],featured=null,arc=0;
  const from=views.market.slice(),pose=views.market.slice();
  function setLit(n,book){
    const active=litIndices(n,book);
    const local=ids.map(i=>active.includes(i)&&pattern(book?.local?.[i],i)?book.local[i]:null);
    const latest=book?.last;
    const center=active.includes(latest)&&local[latest]?latest:active[0]??null;
    // Opening and closing the album can re-read the same book each time.
    // Rebuild only if a stall, an embroidery or the featured house changed.
    const key=JSON.stringify([active,local,center]);
    if(key===signature)return;
    const next=stalls(compact,active,local,center??0);
    if(shops)release(shops.root);
    shops=next;group.add(shops.root);
    signature=key;opened=active;featured=center;count=active.length;
    beam.visible=count>0;beam.scale.x=6.3+count*1.1;dirty=true;
  }
  function focus(spot){
    if(!Object.hasOwn(views,spot))return;
    if(spot==='parade'&&!whale){
      whale=makeWhale(group,compact,reduced,hat);
      stars=starTrail(compact);group.add(stars.mesh);
    }
    if(spot===current&&spot!=='parade')return;
    for(let i=0;i<pose.length;i++)from[i]=pose[i];
    arc=(spot==='stalls'&&current==='tower'||spot==='tower'&&current==='stalls')?2.36:0;
    current=spot;elapsed=0;dirty=true;
  }
  function tick(dt){
    if(!reduced){time+=dt;elapsed+=dt;}
    const redraw=dirty;dirty=false;
    return redraw;
  }
  function draw(){
    if(!shops)setLit(count);
    const target=views[current],mix=reduced?1:smoothstep(elapsed,0,.844);
    for(let i=0;i<pose.length;i++)pose[i]=lerp(from[i],target[i],mix);
    eye.fromArray(pose);aim.fromArray(pose,3);
    const thin=1-smoothstep(camera.aspect,.45,1.045);
    eye.z+=thin*pose[7];
    eye.y+=arc*sin(PI*mix);
    const min=44+24*(1-smoothstep(eye.z,-7.23,-1))*smoothstep(eye.z,-17,-9);
    const fov=clamp(2*Math.atan(pose[6]/(eye.distanceTo(aim)*camera.aspect))*180/PI,min,76);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
    camera.position.copy(eye);camera.lookAt(aim);
    const parade=current==='parade';
    beam.rotation.y=-.456+.314*cos(time*.654);
    ride.rotation.y=time*.363+.147;
    const close=current==='boat';
    boat.position.set((close?.132:.45)*sin(time*.376),.057+.029*sin(time*1.863),1.32+.103*cos(time*.762));
    boat.rotation.set(.024*sin(time*1.437),.114*cos(time*.46),.024*sin(time*1.742));
    water.wake.position.set(boat.position.x,.012,boat.position.z);
    water.wake.rotation.y=boat.rotation.y;water.time.value=time;
    cat.pose(time,close?.25:.14,0,reduced);
    if(whale)whale.root.visible=stars.mesh.visible=parade;
    if(parade){
      const t=reduced?6:elapsed,k=smoothstep(t,0,2.65);
      stars.time.value=time;
      whale.root.position.set((1-.72*thin)*(.591*sin(t*.621)-.16),1.489+3.372*k+.24*sin(t*1.61),-4.836+3.75*k);
      whale.root.rotation.set(-.163+.042*cos(t),-.219+.123*sin(t*.84),.073*sin(t));
      whale.root.scale.setScalar((1.195-.28*thin)*(.69+.31*k));
      whale.pose(time,0,true);
    }
    // The front seven keep their place as each delivery relights one more.
    for(let i=0;i<7;i++){
      const a=i-3,s=.123+.014*sin(i*3.34);
      light(a*1.579,.202+.04*sin(i*1.72+time),2.976-.18*a*a,s,
        opened.includes(i)?paper[i]:0x513452,!opened.includes(i));
    }
    // Bring the constellation close enough to read above the awnings as
    // the boat moves into the far end of the channel.
    const approach=1-smoothstep(eye.z,-16,-8),wide=smoothstep(camera.aspect,1.78,2.13);
    const {stars:chart,path}=shops,scale=lerp(2.288,.956-.37*wide,approach);
    const p=chart.position;
    p.set(lerp(3.134,.13,approach),lerp(15.068,4.466-.499*wide,approach),lerp(-33.76,-25.582,approach));
    chart.scale.setScalar(scale);
    const f=time*.784%Math.max(1,count),j=Math.floor(f);
    if(j+1<count&&!reduced){
      const a=path[j],b=path[j+1];
      light(p.x+scale*lerp(a[0],b[0],f-j),p.y+scale*lerp(a[1],b[1],f-j),p.z+.083,.053*scale,0xfff1b5);
    }
    const n=parade?swarm:(compact?18:32)+count;
    for(let i=0;i<n;i++){
      const a=i*2.419+time*.071;
      const phase=(i*.618034+time*.061)%1;
      if(parade){
        const span=2.189+4.814*(1-thin*.68);
        const x=(i%2?1:-1)*span*(.316+.714*phase)+.634*sin(a);
        light(x,.12+10.41*phase,-1.73-17.92*(.531+.469*cos(a)),(.091+.072*sin(a+1)**2)*sin(phase*PI)**.454,paper[i%7]);
      }else{
        const z=-2.018-19.621*(i%11)/11;
        light(sin(a)*2.134,.184+.043*sin(time*2+i),z,.103+.035*cos(i),paper[i%7]);
      }
    }
    commit();
  }
  return {focus,tick,draw,setLit,
    get ready(){return reduced||elapsed>=(current==='parade'?2.65:.844);},
    status:()=>({spot:current,lit:count,parade:current==='parade',stalls:opened.slice(),featured}),
    dispose(){release(setting);}};
}


// All new pilings stand in the water, outside the ferry and walking paths.
// Keep the opening high even when the bridge raises its leaves.
function mooring(compact,curve){
  const yard=workshop(compact);
  const signals=[];
  for(const station of [.457,.543]){
    const p=curve.getPointAt(station),v=curve.getTangentAt(station);
    const yaw=Math.atan2(-v.x,-v.z);
    yard.place(p.x,0,p.z,yaw);
    for(const s of [-1,1]){
      const x=s*2.516;
      yard.post(0x713333,x,2.821,0,.069,5.681,.123);
      yard.post(0x095661,x,.678,0,.18,1.266,.197);
      for(const y of [.914,1.064,1.236,5.394,5.57])
        yard.post(0xffbd5d,x,y,0,y>5?.119:.193,.061);
      yard.bud(0xffe869,x,5.795,0,.118,.241,.118,true);
    }
    garland(yard,-2.516,2.516,5.453,0,.493,8,.145);
    for(let i=-3;i<=3;i++){
      const x=i*.629,high=4.96+.493*(i/4)**2;
      yard.stick(0x9c5629,.017,[x,high,0],[x,high-.829,0]);
      signals.push({x:p.x+x*cos(yaw),y:high-1.043,z:p.z-x*sin(yaw)});
    }
  }
  const root=yard.finish('Lantern relay · arrival at the flower bridge');
  const row=lights(root,signals.length);
  function setLit(active){
    for(let i=0;i<signals.length;i++){
      const {x,y,z}=signals[i],k=i%7,on=active.includes(k);
      row.light(x,y,z,.235,on?paper[k]:0x603d6b,!on);
    }
    row.commit();
  }
  return {root,setLit};
}

// A soft arc to clear the taller repository houses, then a low circle above
// the fountain. Lanterns sample the same route a few beats behind the whale.
function procession(scene,origin,compact,reduced,hat){
  const root=new T.Group();root.name='Lantern relay · homecoming';
  const whale=makeWhale(root,compact,reduced,hat);
  const n=compact?36:86,{light,commit}=lights(root,n);
  const pos=new T.Vector3(),arrival=15.4;
  let clock=0,stillSet=false;
  scene.add(root);
  const time=()=>reduced?23.48:clock;
  const climb=t=>smoothstep(t,1.7,5.65)*(1-smoothstep(t,12.2,arrival));
  function route(out,t){
    if(t<=0)return out.set(origin.x,6.256,origin.z);
    if(t<arrival){
      const f=smoothstep(t,2.48,arrival);
      return out.set(lerp(origin.x,-5.45,f),6.256+climb(t)*22.23,lerp(origin.z,-2.8,f)-6.3*sin(f*tau));
    }
    const a=tau*smoothstep(t,arrival,24.75),r=1-smoothstep(t,19.8,24.45);
    return out.set(-5.45*r*cos(a),6.256+.52*sin(2*a)+12*smoothstep(t,24,27),-2.8*r+4.26*sin(a));
  }
  // Follow the same clock as the lanterns, including on a resized or paused
  // view. The caller owns the camera orientation and scenic-mode restore.
  function frameParade(camera,focus){
    const t=time(),height=climb(t),plaza=smoothstep(t,11.6,arrival);
    const mobile=1-smoothstep(camera.aspect,.49,1.245);
    const angle=.137+.981*height+plaza*.327*sin((t-arrival)*.46);
    const distance=(12.57+4.6*height+mobile*(4.56+10.6*height+1.56*plaza))*clamp(.46/camera.aspect,1,1.24);
    route(focus,t);
    // A tall viewport has less negative space around the whale's fins.
    const centre=(.49-.44*mobile)*plaza,lift=smoothstep(t,24,27);
    focus.x=focus.x*(1-centre)+.67*mobile*plaza;
    focus.z*=1-centre;
    focus.y=6.256-.79-1.33*plaza+height*22.56+7*lift;
    camera.position.set(focus.x+distance*sin(angle),
      focus.y+3.86+height*distance*.271-(1.81-2.44*mobile)*plaza-3.8*lift,
      focus.z+distance*cos(angle));
    return true;
  }
  function update(dt,camera){
    clock+=dt;
    const t=time(),k=1-smoothstep(t,24,26.76);
    if(clock>=27)return false;
    const body=whale.root;
    if(stillSet){
      body.visible=camera.position.distanceToSquared(body.position)>16;
      return true;
    }
    route(body.position,t);
    body.position.y+=.21*sin(t*2.2);
    body.rotation.set(-.11+.106*cos(t*1.15),.256+1.395*climb(t)+.497*sin(tau*smoothstep(t,arrival,24.75)),.146*sin(t*.98));
    body.scale.setScalar(k*(1.28+1.65*climb(t)));
    whale.pose(t,0,true);
    // Fade away as the procession departs. Avoid drawing inside a free
    // camera that has been tilted straight up at the plaza.
    body.visible=camera.position.distanceToSquared(body.position)>16&&k>.002;
    const atPlaza=smoothstep(t,13,arrival);
    for(let i=0;i<n;i++){
      const phase=i/n,u=t-4.21*phase-.26-.78*atPlaza;
      route(pos,u);
      const a=i*2.4+u*.913;
      light(pos.x+1.62*cos(a),pos.y+1.33*sin(a)-1.7*atPlaza,pos.z+1.316*sin(a*.93),
        (.146+.107*cos(a)**2)*(1-.51*phase)*k*smoothstep(u,0,.54),paper[i%7]);
    }
    commit();stillSet=reduced;
    return true;
  }
  return {root,update,frameParade,dispose:()=>release(root)};
}

export function lanternTown({scene,curve,compact=false,reduced=false,lit=0}){
  const origin=curve.getPointAt(.5);
  const moor=mooring(compact,curve);
  let count=countOf(lit),flight=null;
  moor.setLit(litIndices(count));moor.root.visible=false;scene.add(moor.root);
  function end(){flight?.dispose();flight=null;}
  function parade(hat=''){
    if(count!==7)return;
    end();flight=procession(scene,origin,compact,reduced,hat);
  }
  function setLit(n,book){
    const active=litIndices(n,book);
    count=active.length;moor.setLit(active);
    if(count<7)end();
  }
  function update(camera,dt,hidden=false){
    moor.root.visible=!hidden&&count>0&&camera.position.distanceToSquared(origin)<(compact?60:85)**2;
    if(flight){
      flight.root.visible=!hidden;
      if(!hidden&&!flight.update(Math.min(dt,.1),camera))end();
    }
  }
  return {parade,stopParade:end,setLit,update,frameParade:(camera,focus)=>flight?.frameParade(camera,focus)??false,
    status:()=>({lit:count,parade:!!flight,bridge:moor.root.visible}),
    dispose(){end();release(moor.root);}};
}
