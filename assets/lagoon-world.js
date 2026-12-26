import * as T from 'three';
import {buildQuays} from './mail-quays.js?v=2';

// One stitched backdrop for every game. Keep the two quiz skies moonless:
// all celestial hints in those scenes belong to the playable illustration.
const domeVertex=`
  varying vec3 ray;
  void main(){
    ray=position;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position.z=gl_Position.w;
  }
`;
const domeFragment=`
  varying vec3 ray;
  uniform float time,night,festival;
  uniform vec3 nadir,zenith,mist;
  uniform sampler2D clouds;
  void main(){
    vec2 p=ray.xy/max(.22,-ray.z);
    float x=p.x,h=max(0.,p.y);
    vec3 color=mix(nadir,mist,smoothstep(.016,.29,h));
    color=mix(color,zenith,smoothstep(.20,.79,h));
    vec2 s=p-vec2(.178,.207);
    float d=length(s);
    // Soft-edged peach light under fine, drifting banks of cloud.
    float sun=1.-smoothstep(.25,.95,night);
    color+=sun*vec3(.43,.18,.075)*exp(-4.85*d);
    color+=vec3(.075,.022,.051)*exp(-6.*abs(h-.21-.061*sin(x*5.1)));
    if(h<.48){
      vec2 q=vec2(x*.11+time*.001,h*.53+.014*cos(8.*x));
      float f=texture2D(clouds,q).r*.57+texture2D(clouds,q*2.33).r*.27+texture2D(clouds,q*5.3).r*.16;
      float edge=f-.49-.26*abs(h-.19)+.052*sin(h*42.+x*2.);
      float density=smoothstep(-.029,.042,edge)*(1.-smoothstep(.17,.47,h));
      vec3 bank=mix(vec3(1.,.67,.56),vec3(.416,.32,.593),smoothstep(.12,.34,h));
      color=mix(color,bank,density*mix(.61,.19,night));
      color+=vec3(1.,.47,.21)*density*.43*exp(-14.*abs(edge))*(1.-night*.81);
    }
    color+=vec3(.19,.24,.22)*exp(-56.*abs(.051-d))*sun;
    color=mix(color,vec3(1.,.983,.76),(1.-smoothstep(.048,.051,d))*sun);
    if(night>.18){
      float arc=h-.4-.085*sin(x*5.+time*.094)-.043*sin(12.*x);
      float wisp=texture2D(clouds,vec2(.074*x,.01*arc+time*.002)).r;
      color+=mix(vec3(.02,.31,.32),vec3(.23,.02,.31),.5+.5*sin(x*7.+time*.14))*
        exp(min(0.,arc)*47.-max(0.,arc)*8.)*(.28+wisp)*night;
    }
    if(festival>.5){
      vec2 m=p-vec2(.121,.504);
      float r=length(m);
      float crescent=(1.-smoothstep(.045,.048,r))*smoothstep(.041,.044,length(m+vec2(.015,-.013)));
      color+=vec3(.57,.3,.108)*exp(-r*19.);
      color=mix(color,vec3(1.,.961,.702),crescent);
    }
    color+=(texture2D(clouds,gl_FragCoord.xy*.0078125).r-.5)*.012;
    gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(2.2)),1.);
    #include <colorspace_fragment>
  }
`;

function paintSky(scene,time,night,compact){
  const pixels=new Uint8Array(128*128);
  let seed=73;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(let i=0;i<pixels.length;i++)pixels[i]=rand()*256;
  const grain=new T.DataTexture(pixels,128,128,T.RedFormat);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.magFilter=grain.minFilter=T.LinearFilter;
  grain.needsUpdate=true;
  const nadir=new T.Vector3(),zenith=new T.Vector3(),mist=new T.Vector3(),festival={value:0};
  const dome=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
    uniforms:{time,night,festival,nadir:{value:nadir},zenith:{value:zenith},mist:{value:mist},clouds:{value:grain}},
    side:T.BackSide,depthWrite:false,vertexShader:domeVertex,fragmentShader:domeFragment
  }));
  dome.frustumCulled=false;dome.renderOrder=-5;
  const positions=[];
  for(let i=0;i<(compact?460:980);i++)positions.push(rand()*3.3-1.65,.09+rand()*1.21,-1);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  const stars=new T.Points(geometry,new T.ShaderMaterial({
    uniforms:{time,night},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float night,time;
      varying float gain;
      void main(){
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
        float twinkle=.67+.33*sin(time*1.54+position.x*120.);
        gain=(.13+.87*night)*twinkle*smoothstep(.11,.27,position.y);
        gl_PointSize=2.+2.3*twinkle+5.*step(.978,fract(position.x*315.));
      }
    `,fragmentShader:`
      varying float gain;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float light=max(0.,1.-length(p));
        gl_FragColor=vec4(1.,.93,.73,light*light*gain);
      }
    `
  }));
  stars.frustumCulled=false;scene.add(dome,stars);
  return {
    tint(n,prize){
      festival.value=prize?1:0;
      nadir.set(1,.685,.426).lerp(new T.Vector3(.97,.53,.57),n);
      mist.set(.879,.516,.608).lerp(new T.Vector3(.177,.208,.48),n);
      zenith.set(.118,.365,.691).lerp(new T.Vector3(.022,.039,.157),n);
    },
    dispose(){grain.dispose();dome.geometry.dispose();dome.material.dispose();geometry.dispose();stars.material.dispose();}
  };
}

function water(scene,time,night,compact){
  const target=new T.WebGLRenderTarget(compact?512:1024,compact?320:640,{stencilBuffer:false});
  const mirror=new T.PerspectiveCamera(101,target.width/target.height,.08,220);
  const project=new T.Matrix4();
  const material=new T.ShaderMaterial({
    uniforms:{time,night,project:{value:project},reflected:{value:target.texture}},
    vertexShader:`
      varying vec3 point;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }
    `,fragmentShader:`
      varying vec3 point;
      uniform mat4 project;
      uniform sampler2D reflected;
      uniform float time,night;
      float chop(vec2 p,float t){
        return sin(10.*p.y+sin(p.x*2.41+t)+t)+.64*sin(p.y*21.-t+p.x*2.)+.3*sin(p.y*41.+1.9*t-p.x*5.);
      }
      void main(){
        vec4 v=project*vec4(point,1.);
        vec2 uv=.5+.5*v.xy/max(.01,v.w);
        vec2 edge=min(uv,1.-uv);
        float fade=smoothstep(.0,.056,min(edge.x,edge.y))*smoothstep(.23,2.1,v.w);
        vec2 p=point.xz;
        float a=chop(p,time*1.17),b=chop(vec2(-p.x*1.36,p.y*.68),-time*.91);
        vec3 mirror=texture2D(reflected,clamp(uv+vec2(.003*(a+b),.009*a+.004*b),.002,.998)).rgb;
        float farBank=smoothstep(1.,32.,-p.y);
        vec3 pool=mix(vec3(.014,.216,.26),vec3(.012,.046,.134),night);
        pool=mix(pool,vec3(.064,.047,.153),farBank*.72);
        vec3 col=pool*(.91+.056*a+.083*b)+mirror*vec3(.83,.85,.95)*fade;
        float spark=smoothstep(1.31,1.83,a)*smoothstep(.1,1.76,b);
        col+=spark*vec3(.63,.86,.97)*(.34+mirror*1.64);
        float slice=abs(p.x-.178*max(.1,cameraPosition.z-p.y)+.26*b);
        col+=vec3(1.,.56,.26)*smoothstep(1.,1.64,a)*exp(-slice*.78)*(.65+.41*b)*(1.-night);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `
  });
  const plane=new T.Mesh(new T.PlaneGeometry(84,168).rotateX(-Math.PI/2),material);
  plane.position.z=-18;scene.add(plane);
  return {
    capture(renderer,camera,group){
      // A single reflection per setting. The mobile render loop never draws
      // two scenes or bakes a moving boat or a fish into the static reflection.
      const before=renderer.getRenderTarget();
      mirror.position.copy(camera.position);
      mirror.position.y=-Math.max(.74,camera.position.y);
      mirror.rotation.x=.39;
      mirror.updateMatrixWorld();project.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
      const shown=group.visible;
      plane.visible=group.visible=false;
      try{renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror);}
      finally{plane.visible=true;group.visible=shown;renderer.setRenderTarget(before);}
    },
    dispose(){target.dispose();material.dispose();plane.geometry.dispose();}
  };
}

export function lagoonWorld(api){
  const {renderer,compact,reduced}=api;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.08,220);
  scene.name='Petite Venise · Lagoon';
  const sun=new T.DirectionalLight(0xffc592,2);
  sun.position.set(-6,9,4);
  const ambient=new T.HemisphereLight(0xffe5f2,0x9080b7,1.6);
  scene.add(ambient,sun);
  const time={value:0},night={value:0};
  const sky=paintSky(scene,time,night,compact);
  const quays=buildQuays(T,{...api,scene,lagoon:true});
  const pond=water(scene,time,night,compact);
  let capture=true;
  function resize(){
    const ratio=innerWidth/Math.max(1,innerHeight);
    if(camera.aspect!==ratio){
      camera.aspect=ratio;camera.updateProjectionMatrix();capture=true;
    }
  }
  function set(id){
    camera.position.set(0,2.24,9);camera.rotation.set(-.11,0,0);
    camera.fov=52;camera.updateProjectionMatrix();resize();
    const n=night.value=({row:.09,bird:.18,fish:.76,hub:.32})[id]??1;
    sky.tint(n,id==='festival');
    ambient.groundColor.setHex(id==='festival'?0xffdabc:0x9080b7);
    scene.fog=new T.FogExp2(new T.Color(0xe98885).lerp(new T.Color(0x54447c),n),.0168);
    capture=true;
  }
  function draw(dt,group){
    if(!reduced)time.value+=dt;
    quays.update(time.value,7);
    const tone=renderer.toneMapping,shadow=renderer.shadowMap.needsUpdate;
    try{
      renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.needsUpdate=false;
      if(capture){pond.capture(renderer,camera,group);capture=false;}
      renderer.info.reset();renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera);
    }finally{
      renderer.shadowMap.needsUpdate=shadow;renderer.toneMapping=tone;
    }
  }
  return {scene,camera,resize,set,draw,dispose(){sky.dispose();pond.dispose();quays.dispose();scene.clear();}};
}
