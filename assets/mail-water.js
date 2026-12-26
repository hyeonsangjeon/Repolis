import * as T from 'three';
import {assembly} from './plaza.js?v=4';
import {couriers,lanes} from './mail-route.js?v=1';

// One reusable, half-resolution reflection. The quays don't move. Project the
// same captured world plane while the camera follows a letter or looks up.
// Refresh at the end of a camera move, never run a second per-frame renderer.
export function mailWater({scene,compact}){
  const target=new T.WebGLRenderTarget(compact?512:1024,compact?384:640,{stencilBuffer:false});
  const mirror=new T.PerspectiveCamera(94,target.width/target.height,.12,180);
  const u={map:{value:target.texture},project:{value:new T.Matrix4()},time:{value:0},
    paper:{value:new T.Vector3(0,-50,0)},accent:{value:new T.Color()}};
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader:`
    varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:`
    varying vec3 world;
    uniform mat4 project;
    uniform sampler2D map;
    uniform vec3 paper,accent;
    uniform float time;
    float ripple(float x,float z,float t){
      return sin(z*12.+sin(x*3.+t)*1.1+t)+.55*sin(z*31.+x*4.-t)+.29*sin(z*66.-x*6.+2.*t);
    }
    void main(){
      vec4 pos=project*vec4(world,1.);
      vec2 uv=pos.xy/max(pos.w,.01)*.5+.5;
      vec2 p=world.xz;
      float t=time*1.5;
      float h=ripple(p.x,p.y,t);
      float r=ripple(-p.x*1.71,p.y*.72,-t*.67);
      vec2 d=vec2(.003*(h+r),.011*h+.003*r);
      vec3 lights=texture2D(map,clamp(uv+d,.003,.997)).rgb;
      vec2 border=min(uv,1.-uv);
      float edge=smoothstep(.0,.065,min(border.x,border.y))*smoothstep(.1,2.,pos.w);
      vec3 tint=mix(vec3(.013,.108,.158),vec3(.042,.053,.152),smoothstep(0.,19.,-p.y));
      vec3 col=tint*(.76+.062*h+.064*r)+lights*vec3(.81,.81,.98)*edge;
      float glint=smoothstep(1.45,1.76,h)*smoothstep(.1,1.8,r);
      col+=glint*(.19+lights*1.3)*vec3(.63,.86,1.);
      float hull=length(p*vec2(.83,.41));
      col*=.62+.38*smoothstep(.68,1.46,hull);
      float foam=sin(31.*hull-t+h*.39);
      col+=vec3(.26,.83,.91)*smoothstep(.78,1.,foam)*(1.-smoothstep(1.04,1.59,hull))*.38;
      float wake=length(vec3(p-paper.xz, paper.y));
      col+=accent*exp(-wake*2.6)*(.73+.36*sin(wake*21.-t*3.+r*.5));
      col+=vec3(.1,.31,.3)*smoothstep(5.56,6.,abs(p.x))*(.47+.22*h);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  });
  const surface=new T.Mesh(new T.PlaneGeometry(16,96).rotateX(-Math.PI/2),mat);
  surface.position.z=-37;surface.name='Moonlit silk';scene.add(surface);
  function capture(renderer,pose,floating){
    const was=renderer.getRenderTarget();
    mirror.position.set(pose.x,-pose.y,pose.z);
    mirror.rotation.x=.3;
    mirror.updateMatrixWorld();
    u.project.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    surface.visible=floating.visible=false;
    try{
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror);
    }finally{surface.visible=floating.visible=true;renderer.setRenderTarget(was);}
  }
  return {capture,update(t,paper,color){
    u.time.value=t;
    if(paper){u.paper.value.copy(paper);u.accent.value.setHex(color);}
    else u.paper.value.y=-50;
  },dispose(){surface.removeFromParent();surface.geometry.dispose();mat.dispose();target.dispose();}};
}

// A pleated paper hull, a gold sail and a wax seal. A pale and a warm side
// on every fold keep the silhouette legible on the reflected windows.
function paperGeometry(){
  const b=assembly();
  function fold(color,...verts){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));g.computeVertexNormals();b.add(g,color);
  }
  const top=[0,.65,0],bow=[0,.35,-.8],stern=[0,.35,.8];
  for(const s of [-1,1]){
    const keel=[s*.14,.015,0],a=[s*.18,.04,-.48],c=[s*.18,.04,.48],d=[s*.275,.25,0];
    fold(0xfff1cb,bow,d,a);fold(0xffd598,d,stern,c);fold(0xffeff1,a,d,c);
    fold(0xffab5d,a,keel,c);fold(0xffd38c,a,top,keel);fold(0xfff3c2,keel,top,c);
    b.add(new T.CylinderGeometry(.085,.085,.044,10).rotateZ(Math.PI/2),0xac3540,.277*s,.165,0);
    b.add(new T.OctahedronGeometry(.049),0xffd466,.297*s,.165,0);
  }
  return b.finish();
}
function sparkTexture(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
  for(const [at,a] of [[0,1],[.1,.9],[.21,.44],[.48,.15],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,64,64);
  return new T.CanvasTexture(canvas);
}
export function floatingLights({scene,winter,compact,reduced}){
  const root=new T.Group();scene.add(root);
  const paper=new T.Mesh(paperGeometry(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const glow=sparkTexture();
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,blending:T.AdditiveBlending}));
  halo.position.y=.5;halo.scale.setScalar(1.85);paper.add(halo);
  const spark=new T.Mesh(new T.OctahedronGeometry(.085),new T.MeshBasicMaterial({color:0xfff1c5}));
  spark.scale.y=1.56;spark.position.y=.78;paper.add(spark);
  root.add(paper);
  let seed=815;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const floats=assembly(),sources=[];
  for(let i=0;i<(compact?19:34);i++){
    const side=i%2?-1:1;
    const x=(2.15+rand()*3.25)*side,z=3-rand()*24;
    if(Math.abs(x)>3&&z<-4.2&&z>-10.4)continue;
    if(lanes.some(l=>l.some(([a,b])=>Math.hypot(x-a,z-b)<1)))continue;
    let close=false;
    for(let j=0;j<sources.length;j+=3){
      if(Math.hypot(x-sources[j],z-sources[j+2])<1.05)close=true;
    }
    if(close)continue;
    const s=.6+rand()*.62;
    floats.add(new T.CylinderGeometry(.285*s,.18*s,.096,8),0xb64a30,x,.057,z);
    floats.add(new T.CylinderGeometry(.15*s,.124*s,.24*s,6),0xffe894,x,.114*s+.11,z);
    floats.add(new T.CylinderGeometry(.155*s,.155*s,.025,6),0xff924f,x,.228*s+.11,z);
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3, dx=Math.sin(a)*s,dz=Math.cos(a)*s;
      floats.add(new T.OctahedronGeometry(1).scale(.09*s,.047,.125*s).rotateX(-.53).rotateY(a),
        i%3===0?0xf79b93:0xffc678,x+dx*.228,.126,z+dz*.228);
    }
    sources.push(x,.28,z);
  }
  const lanterns=new T.Mesh(floats.finish(),new T.MeshBasicMaterial({vertexColors:true}));
  root.add(lanterns);
  const points=(positions,size,color,opacity)=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    const cloud=new T.Points(geo,new T.PointsMaterial({map:glow,color,size,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
    root.add(cloud);return cloud;
  };
  const gleam=points(sources,1.95,0xff984e,.94);
  const dust=[],count=compact?62:144;
  for(let i=0;i<count;i++)dust.push((rand()-.5)*16,rand()*10,.7-rand()*25);
  const motes=points(dust,winter?.163:.15,winter?0xe0faff:0xffcd62,.92);
  motes.frustumCulled=false;
  const coords=motes.geometry.attributes.position;
  const paths=lanes.map(l=>new T.CatmullRomCurve3(l.map(([x,z])=>new T.Vector3(x,.046,z))));
  const trail=points(new Float32Array((compact?25:48)*3),.225,0xffdb75,.94);
  const tail=trail.geometry.attributes.position,at=new T.Vector3(),dir=new T.Vector3();
  trail.frustumCulled=false;
  function update(t,game){
    if(!reduced){
      lanterns.position.y=gleam.position.y=.018*Math.sin(t*1.4);
      for(let i=0;i<count;i++){
        coords.setX(i,dust[i*3]+.42*Math.sin(t*.6+i));
        coords.setY(i,(dust[i*3+1]+(winter?-1:1)*(t*(.29+i%7*.052)%10)+10)%10);
      }
      coords.needsUpdate=true;
    }
    const n=game.index;
    paper.visible=trail.visible=n>=0;
    if(n<0)return null;
    const path=paths[n],color=couriers[n].tint;
    const p=game.progress*.25;
    path.getPoint(p,paper.position);path.getTangent(p,dir);
    paper.rotation.y=Math.atan2(dir.x,dir.z);
    paper.rotation.z=reduced?0:.054*Math.sin(t*3.15);
    paper.position.y+=reduced?0:.024*Math.sin(t*3.91);
    halo.material.color.setHex(color);
    trail.material.color.setHex(color);
    for(let i=0;i<tail.count;i++){
      const f=i/tail.count;
      path.getPoint(p*(1-f),at);
      tail.setXYZ(i,at.x+.038*Math.sin(t+i*3),.062+.038*Math.sin(2*t+i),at.z);
    }
    tail.needsUpdate=true;trail.visible=p>.001;
    return paper.position;
  }
  return {root,update,dispose(){
    root.removeFromParent();
    root.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.dispose();});
    glow.dispose();
  }};
}
