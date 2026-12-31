// Three winter views. The caller owns the clock, camera, night state and sky
// preset. Only the active view animates. No extra texture, light or render pass.
const {cos,sin,PI,max,min}=Math;
function ramp(a,b,t){
  const f=max(0,min(1,(t-a)/(b-a)));
  return f*f*(3-2*f);
}
const phase=t=>max(0,min(1,Number.isFinite(t)?t:0));

// The first light rises in the same direction as the town's 06:00 sun.
const east=-1.35;
export function yearShot(mode,progress,tree,portrait=false,out={eye:[],look:[]}){
  const {eye,look}=out;
  const t=ramp(0,1,phase(progress));
  if(mode==='dawn'){
    // Follow the chimneys from above to the notch in the eastern ridge.
    eye[0]=32-13*t;eye[1]=23-4*t;eye[2]=11+2*t;
    look[0]=eye[0]-55;look[1]=eye[1]-7+6*t;look[2]=eye[2]-13.1;
  }else if(mode==='tree'){
    const trunk=tree?.group?.position;
    const a=-.15+.31*t,r=(portrait?54:46)-3*t;
    look[0]=trunk?.x??15;look[1]=18.6+2*t;look[2]=trunk?.z??48;
    eye[0]=look[0]+sin(a)*r;eye[1]=9+13*t;eye[2]=look[2]-cos(a)*r;
  }else{
    // Start inside the garland arch, then rise with the lanterns before
    // pulling past it. Let the tree enter the narrower portrait view.
    const t0=phase(progress),lift=ramp(.12,.95,t0);
    // Clear both the crown and the roof stars while the first sky digits
    // form, then drift back down to the lanterns as they pass the roofs.
    const letters=ramp(.23,.397,t0)*(1-ramp(.53,.81,t0));
    const a=.33-(portrait?.51:.22)*t+.11*letters,r=11+(portrait?11:6)*t;
    eye[0]=sin(a)*r;eye[1]=3.8+10*lift;eye[2]=-cos(a)*r;
    look[0]=0;look[1]=4.1+14*lift+r*.29*letters;look[2]=0;
  }
  return out;
}

// Small, faceted paper ornaments. Colours are in linear light so that the
// folding edges and centre seams remain legible against the night sky.
function paper(T,leaf){
  const positions=[],colors=[];
  function triangle(a,b,c,tone,brightness=1){
    positions.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(tone[0]*brightness,tone[1]*brightness,tone[2]*brightness);
  }
  const honey=[1.75,.71,.14],cream=[2.9,1.81,.7],ink=[.29,.057,.029],rose=[1.21,.163,.053];
  if(leaf){
    // A leaf folded along its vein. The two sides catch light differently.
    for(const s of [-1,1]){
      const a=[0,-.51,0],b=[.235*s,-.13,.08],c=[.195*s,.16,.12],d=[0,.6,.04],e=[0,-.09,.23];
      triangle(a,b,e,s===1?rose:honey);
      triangle(b,c,e,s===1?honey:cream);
      triangle(c,d,e,s===1?cream:honey);
      triangle(a,[s*.03,-.085,.238],e,cream);
      triangle(e,[s*.03,-.085,.238],d,cream);
    }
    triangle([0,-.48,0],[.028,-.45,.05],[.095,-.66,0],honey);
  }else{
    // Eight luminous paper panels, a dark collar trimmed with gilded
    // brass, a four-pointed cutout and a short, split silk tassel.
    const rim=(i,r,y)=>[r*cos(i*PI/4),y,r*sin(i*PI/4)];
    const bands=[
      [-.54,.129,ink],[-.49,.205,honey],[-.45,.24,ink],[-.4,.25,rose],
      [-.30,.34,honey],[-.1,.36,cream],[.125,.385,[1.88,1.05,.34]],[.38,.373,honey],[.43,.39,ink],
      [.47,.395,honey],[.51,.36,ink],[.55,0,rose]
    ];
    for(let i=0;i<8;i++){
      const light=.82+.16*sin(2.36*i);
      for(let j=1;j<bands.length;j++){
        const [lo,r]=bands[j-1],[hi,w,c]=bands[j];
        const a=rim(i,r,lo),b=rim(i+1,r,lo),d=rim(i,w,hi);
        triangle(a,b,d,c,light);
        if(w>0)triangle(b,rim(i+1,w,hi),d,c,light);
      }
      const at=(u,y,r=.36)=>[r*cos((i+.5)*PI/4)-u*sin((i+.5)*PI/4),y,r*sin((i+.5)*PI/4)+u*cos((i+.5)*PI/4)];
      triangle(at(-.148,-.28,.32),at(-.147,.38),at(-.132,.38),rose,.58);
      if(i%2===0){
        for(const side of [-1,1]){
          triangle(at(0,.27),at(side*.035,.074),at(0,-.124),rose);
          triangle(at(0,.11),at(side*.105,.074),at(0,.038),rose);
        }
      }
    }
    for(const s of [-1,1]){
      triangle([0,-.51,0],[.06*s,-.62,0],[0,-.68,0],honey);
      triangle([0,-.62,0],[s*.018,-.894,.05],[s*.078,-.839,0],rose);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return geo;
}

function ornaments(T,root,leaf,n){
  const body=new T.InstancedMesh(paper(T,leaf),new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false
  }),n);
  body.name=leaf?'Archive · gilded leaves':'Lanterns · folded paper';
  const glow=new T.InstancedMesh(new T.PlaneGeometry(),new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexColors:false,
    vertexShader:`
      varying vec2 v;
      varying vec3 light;
      void main(){
        v=uv*2.-1.;
        light=instanceColor;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      varying vec3 light;
      void main(){
        float d=max(0.,1.-length(v));
        float core=d*d*d;
        float spikes=max(0.,1.-abs(v.x*v.y)*135.)*core;
        gl_FragColor=vec4(light*(.34*core+spikes*.60),1.);
      }`
  }),n*(leaf?6:2));
  glow.name=leaf?'Archive · starlight':'Lanterns · sparks';
  glow.renderOrder=3;
  body.frustumCulled=glow.frustumCulled=false;
  root.add(body,glow);
  const pose=new T.Object3D(),ink=new T.Color();
  function start(){body.count=glow.count=0;}
  function put(x,y,z,s,rx,ry,rz,red,green,blue){
    pose.position.set(x,y,z);pose.scale.setScalar(s);pose.rotation.set(rx,ry,rz);pose.updateMatrix();
    body.setMatrixAt(body.count,pose.matrix);
    body.setColorAt(body.count++,ink.setRGB(red,green,blue));
  }
  function flash(camera,x,y,z,size,gain){
    pose.position.set(x,y,z);pose.scale.setScalar(size);pose.quaternion.copy(camera.quaternion);pose.updateMatrix();
    glow.setMatrixAt(glow.count,pose.matrix);
    glow.setColorAt(glow.count++,ink.setRGB(1.65*gain,.71*gain,.23*gain));
  }
  function flush(){
    for(const o of [body,glow]){
      o.visible=o.count>0;
      if(!o.visible)continue;
      o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true;
    }
  }
  return {start,put,flash,flush};
}

function memories({T,tree,camera,compact},group){
  const living=tree?.runtime?.nodes?.['living-system'];
  const tips=[];
  if(living){
    living.updateWorldMatrix(true,false);
    for(const branch of Object.values(tree.runtime.colliders||{})){
      const tip=branch.points?.at(-1);
      if(tip&&tip[1]>6)tips.push(new T.Vector3().fromArray(tip).applyMatrix4(living.matrixWorld));
    }
  }
  const trunk=tree?.group?.position||new T.Vector3(15,0,48);
  const cap=compact?40:96,fx=ornaments(T,group,true,cap);
  return (t,count)=>{
    const n=min(cap,max(0,count));
    fx.start();
    for(let i=0;i<n;i++){
      const tip=tips[i%tips.length];
      const a=i*2.39996,age=ramp(0,.57,t-i/max(1,n)*.36);
      if(age<=0)continue;
      const cx=tip?tip.x-trunk.x:sin(a)*13,cz=tip?tip.z-trunk.z:cos(a)*7;
      const y1=(tip?.y??25)+3.6*sin(7.1*i);
      const branch=ramp(.22,.955,age),tail=1-branch;
      const spiral=age*9.4+(i%2)*PI+3.05*t;
      const x=trunk.x+branch*(cx+2.48*cos(a))+tail*7.2*cos(spiral)+.45*sin(t*11+a);
      const z=trunk.z+branch*(cz+2.38*sin(a)-5.2)+tail*7.2*sin(spiral);
      const y=1.3+age*(y1-1.3)+.39*cos(a+8*t);
      const scale=(1.31+.55*cos(a*3)**2)*ramp(0,.115,age);
      const luster=.67+.38*sin(i*6.92+16*t);
      fx.put(x,y,z,scale,.24*cos(t*6+i),PI+.64*sin(t*9+i),.8*sin(t*7+a),1,luster,.58);
      fx.flash(camera,x,y,z,scale*(2.9+1.5*luster),luster*.69);
      for(let k=1;k<=5;k++){
        const lag=.12*k,drift=.26*sin(i+k+7*t);
        fx.flash(camera,x+tail*7.2*(cos(spiral-lag)-cos(spiral))+drift,
          y-4.15*lag,z+tail*7.2*(sin(spiral-lag)-sin(spiral)),scale*(.78-lag),.89-.48*lag);
      }
    }
    fx.flush();
  };
}

// A thin veil on every pane, including the lower-detail facades. No changes
// to a repository's stored window choices, materials, glow or LOD flags.
function litPanes({T,buildings},group){
  let n=0;
  for(const b of buildings)n+=b._windows?.length||0;
  const progress={value:0};
  if(n){
    const panes=new T.InstancedMesh(new T.PlaneGeometry(),new T.ShaderMaterial({
      uniforms:{progress},transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 windowUV;varying float power;
        uniform float progress;
        void main(){
          vec4 center=instanceMatrix[3];
          float delay=1./3.+.045*min(1.,length(center.xz)/165.)+.009*sin(center.x+center.y*4.);
          vec4 eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
          power=smoothstep(delay,delay+.048,progress)*(1.-smoothstep(95.,192.,-eye.z));
          windowUV=uv;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`
        varying vec2 windowUV;varying float power;
        void main(){
          vec2 v=abs(windowUV-vec2(.5,.59));
          float bar=smoothstep(.018,.043,min(v.x,v.y));
          float border=smoothstep(.39,.49,max(abs(windowUV.x-.5),abs(windowUV.y-.5)));
          vec3 pane=mix(vec3(1.,.4,.084),vec3(1.9,1.15,.37),windowUV.y);
          gl_FragColor=vec4(pane,power*bar*(1.-border)*.79);
        }`
    }),n);
    const pose=new T.Object3D();
    let i=0;
    for(const b of buildings){
      if(!b._group||!b._windows)continue;
      b._group.updateWorldMatrix(true,false);
      for(const w of b._windows){
        pose.position.copy(w.position);pose.position.z+=.018;
        pose.scale.set(w.geometry.parameters.width*w.scale.x,w.geometry.parameters.height*w.scale.y,1);
        pose.updateMatrix();pose.matrix.premultiply(b._group.matrixWorld);panes.setMatrixAt(i++,pose.matrix);
      }
    }
    panes.count=i;panes.name='Lanterns · a light in each window';group.add(panes);
  }
  return progress;
}

function parade(args,group){
  const {T,camera,compact}=args;
  const cap=compact?26:46,fx=ornaments(T,group,false,cap);
  const panes=litPanes(args,group);
  return (t,count,clock)=>{
    panes.value=clock;
    fx.start();
    for(let i=0;i<cap;i++){
      // The stream from the northern street remains visible on narrow
      // displays. The rest of the procession encircles the fountain.
      const street=compact&&i%3===1,near=compact&&i%6===0;
      const a=street?.98+i*.038:near?-1.98+i*.033:.44+i*2.39996,w=i/cap;
      const lift=ramp(1/3+w*.19,.92+w*.19,t);
      const join=ramp(0,.4,t);
      const flicker=.88+.13*cos(a*2+41*t)+.11*sin(i+32*t);
      const spread=4.5+3.5*sin(i*2.7)**2+(w**1.8)*(32-18*join)+lift*(2.8+3*w);
      // Two outward currents keep the centre open for the encore.
      const breeze=ramp(.66,.8,t)*(sin(a)<-.98?3.2:street?3.6:0)-ramp(.61,.76,t)*(cos(a)<-.86?3.6:0);
      const x=breeze+cos(a)*spread+sin(11*t+i*.75)*(.28+lift*.63)+(near?-1.2:1.92)*lift;
      const z=sin(a)*spread+.64*cos(10*t+i)+3.8*lift;
      const y=1.6+.72*cos(i)**2+.48*sin(i+8*t)+lift*(18+10*cos(a)**2)+4*w*join+(street?1.6+3*sin(i)**2+lift*(5+6*sin(i*.69)**2):0);
      const away=Math.hypot(camera.position.x-x,camera.position.y-y,camera.position.z-z);
      const size=(.62+.4*cos(a*2)**2)*ramp(1.8,5.4,away)*ramp(w*.075,w*.075+.038,t);
      if(size<.01)continue;
      fx.put(x,y,z,size,.089*cos(19*t+i),.65*t+i,.137*sin(11*t+i),
        1,i%4===2?.26:flicker,i%4===2?.32:flicker);
      fx.flash(camera,x,y,z,3.6*size,flicker*.71);
      fx.flash(camera,x+.15*cos(a+17*t),y-size*(.82+(t*12+i*.6)%1.7),z+.14*sin(a+17*t),.49*size,flicker*.82);
    }
    fx.flush();
  };
}

// One animated mesh for the whole flock. The two wings fold independently
// of the body, so the birds can bank and glide through the opening light.
function flock(T,group,compact){
  const n=compact?5:9,geo=new T.BufferGeometry();
  const points=new T.BufferAttribute(new Float32Array(n*8*9),3);
  geo.setAttribute('position',points);
  const birds=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x523249,side:T.DoubleSide,fog:false}));
  birds.name='Dawn · swallows';birds.frustumCulled=false;group.add(birds);
  return t=>{
    let j=0;
    for(let i=0;i<n;i++){
      const side=i%2===0?1:-1;
      const x=-84+(2.9*i+1.9)*side+5*sin(t*4+i);
      const y=29+6.5*t+sin(6*t+.9*i)*1.2+i*.51;
      const z=54-142*t+i*2.36+2.5*cos(i);
      const flap=sin(t*95+1.15*i)*(.46+.36*sin(t*13+2*i))+.16;
      const roll=.37*cos(i+8*t);
      points.setXYZ(j++,x,y,z-.74);points.setXYZ(j++,x-.15,y,z+.07);points.setXYZ(j++,x+.15,y,z+.07);
      points.setXYZ(j++,x,y,z-.3);points.setXYZ(j++,x-.21,y,z+.76);points.setXYZ(j++,x+.21,y,z+.76);
      for(const s of [-1,1]){
        const angle=flap+s*roll;
        const ex=x+s*.72*cos(angle),ey=y+.72*sin(angle);
        const tip=x+s*1.55*cos(angle),ty=y+1.55*sin(angle)-.19;
        points.setXYZ(j++,x,y,z-.45);points.setXYZ(j++,ex,ey,z-.38);points.setXYZ(j++,x,y,z+.33);
        points.setXYZ(j++,x,y,z+.33);points.setXYZ(j++,ex,ey,z-.38);points.setXYZ(j++,ex,ey,z+.11);
        points.setXYZ(j++,ex,ey,z-.38);points.setXYZ(j++,tip,ty,z+.45);points.setXYZ(j++,ex,ey,z+.11);
      }
    }
    points.needsUpdate=true;
  };
}

function dawn({T,scene,sky,sunSky,sun,hemi,compact},group){
  // The depth-tested sun really passes behind the procedural mountain ridge.
  // The existing sun and all shared light colours go back exactly as we found them.
  const disc=new T.Mesh(new T.PlaneGeometry(198,198),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv*2.-1.;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 v;
      void main(){
        float r=length(v);
        float face=1.-smoothstep(.245,.253,r);
        float aura=pow(max(0.,1.-r),3.);
        vec3 honey=mix(vec3(3.6,1.39,.33),vec3(4.6,3.9,1.65),smoothstep(-.25,.14,v.y));
        gl_FragColor=vec4(mix(vec3(2.45,.77,.2),honey,face),mix(aura,1.,face));
      }`
  }));
  disc.name='Dawn · first sun';group.add(disc);
  const fly=flock(T,group,compact);
  const paints=[
    [sky.top.value,0x363073,0x6382d0],[sky.mid.value,0xad447d,0xfe8262],
    [sky.bot.value,0xff8967,0xffbd87],[scene.fog.color,0x844781,0xffb096],
    [hemi.color,0xdec8fe,0xffeee7],[hemi.groundColor,0xd28392,0xffc5a4],
    [sun.color,0xff7d48,0xffd291]
  ].map(([target,a,b])=>({target,from:new T.Color(a),to:new T.Color(b),saved:target.clone()}));
  let saved;
  function frame(t){
    if(!saved){
      saved={visible:sunSky.visible,arc:sky.sunArc.value.clone(),glow:sky.afterglow.value,
        sun:sun.intensity,hemi:hemi.intensity};
      for(const p of paints)p.saved.copy(p.target);
    }
    const light=ramp(.02,1,t);
    for(const p of paints)p.target.lerpColors(p.from,p.to,light);
    sunSky.visible=false;
    const height=33+99*ramp(0,1,t);
    disc.position.set(435*sin(east),height,-435*cos(east));
    const f=1/disc.position.length();
    sky.sunArc.value.set(disc.position.x*f,height*f,disc.position.z*f,.17+.57*light);
    sky.afterglow.value=.94-.38*light;
    hemi.intensity=.89+light*.79;
    sun.intensity=.52+light*1.75;
    fly(t);
  }
  frame.restore=()=>{
    if(!saved)return;
    for(const p of paints)p.target.copy(p.saved);
    sky.sunArc.value.copy(saved.arc);sky.afterglow.value=saved.glow;
    sun.intensity=saved.sun;hemi.intensity=saved.hemi;sunSky.visible=saved.visible;
    saved=null;
  };
  return frame;
}

// Lazy, scene-owned GPU resources. Hidden groups remain reachable for the
// town's context-loss traversal. No detached prototypes or shared materials.
export function createYearSky(args){
  const {T,scene,reduced}=args,views=new Map();
  let active=null,disposed=false;
  function stop(){
    if(!active)return;
    active.frame.restore?.();
    active.group.visible=false;
    active=null;
  }
  function update({mode,progress,count=27}){
    if(disposed)return;
    if(mode!==active?.mode){
      stop();
      const init=mode==='tree'?memories:mode==='lanterns'?parade:mode==='dawn'?dawn:null;
      if(!init)return;
      if(!views.has(mode)){
        const group=new T.Group();
        group.name='First New Year · '+mode;
        const frame=init(args,group);
        views.set(mode,{mode,group,frame});
        scene.add(group);
      }
      active=views.get(mode);active.group.visible=true;
    }
    const clock=phase(progress);
    active?.frame(reduced?.64:clock,Number.isFinite(count)?Math.floor(count):0,clock);
  }
  function dispose(){
    stop();
    for(const {group} of views.values()){
      group.removeFromParent();
      for(const o of group.children){
        if(o.isInstancedMesh)o.dispose();
        o.geometry.dispose();o.material.dispose();
      }
      group.clear();
    }
    views.clear();disposed=true;
  }
  function debug(){
    const objects=active?.group.children||[];
    return {mode:active?.mode||null,views:views.size,disposed,batches:objects.filter(o=>o.visible).length,
      ornaments:objects[0]?.isInstancedMesh?objects[0].count:0,windows:objects[2]?.count||0};
  }
  return {update,stop,dispose,debug};
}
