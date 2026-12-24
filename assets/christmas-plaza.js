import * as THREE from 'three';
import { Plant } from './village-garden.js?v=grove-v2';
import { snowFriend, wrappedGift } from './christmas-crafts.js?v=1';

const {cos,sin,PI}=Math,TAU=2*PI;
const paint=(hex,gain=1)=>new THREE.Color(hex).multiplyScalar(gain);
const brass=paint(0xbf7930),gold=paint(0xffb43c,3.6),pearl=paint(0xffde85,7);
const red=paint(0xd90e23,2.6),wine=paint(0x9c092a),silk=paint(0xff4437,2.3);

// Folded velvet streamers below the knot on each lantern.
function bow(p,x,y,z,yaw,s=1){
  const point=(u,v,w,c)=>p.point(x+s*(u*cos(yaw)+w*sin(yaw)),y+s*v,z+s*(w*cos(yaw)-u*sin(yaw)),c);
  for(const side of [-1,1]){
    const k=point(0,0,.1,red);
    point(.36*side,.24,.04,red);
    point(.54*side,.18,.14,silk);
    point(.56*side,-.095,.17,red);
    point(.4*side,-.16,.07,wine);
    point(.34*side,.014,.21,silk);
    for(let i=0;i<5;i++)p.indices.push(k+5,k+i,k+(i+1)%5);
    const j=point(0,0,0,wine);
    point(.16*side,-.033,.11,silk);
    point(.39*side,-.52,.12,red);
    point(.228*side,-.46,.115,red);
    point(.155*side,-.612,.06,wine);
    p.indices.push(j,j+1,j+3,j+1,j+2,j+3,j,j+3,j+4);
  }
  p.rings(6,[[x,y-.14*s,z,.045*s,.045*s,wine],[x,y,z,.155*s,.17*s,red],[x,y+.139*s,z,.076*s,.08*s,silk]]);
}

// These ribbons travel with the existing instanced firs down every avenue.
function trimFir(p){
  for(let i=0;i<3;i++){
    const a=i*TAU/3;
    bow(p,.57*sin(a),3.61,.57*cos(a),a,.52);
  }
}

function dressLanterns(p,lamps,bulb){
  // The six plaza lanterns are already in angular order. Keep the lowest
  // pendant comfortably above the traveler's beret and the rose arches.
  const ring=lamps.map(l=>l.position).filter(v=>v.length()<12);
  for(const [i,start] of ring.entries()){
    const {x,z}=start,end=ring[(i+1)%ring.length],dx=end.x-x,dz=end.z-z;
    const top=6.9;
    p.rings(6,[[x,3.7,z,.044,.044,brass],[x,top,z,.032,.032,gold],
      [x,top+.11,z,.099,.099,pearl],[x,top+.29,z,.006,.006,gold]]);
    bow(p,x,top,z,Math.atan2(-x,-z));
    let last;
    for(let j=0;j<=32;j++){
      const t=j/32,u=x+dx*t,v=z+dz*t,y=top-5.7*t*(1-t);
      const k=p.point(u,y,v,brass);
      p.point(u,y+.039,v,gold);
      if(j)p.indices.push(last,k,k+1,last,k+1,last+1);
      last=k;
      if(j%2||!j||j===32)continue;
      const star=j===8||j===16||j===24;
      const h=y-(star?(j===16?.84:.73):.075);
      p.rings(3,[[u,h,v,.016,.016,gold],[u,y,v,.015,.015,brass]]);
      const tint=star?0xffbb36:[0xffcf69,0xff4741,0xffb645,0x52e7bd][(j/2)%4];
      bulb(u,h,v,star?(j===16?1.24:.89):.55,tint,star?1:0,i*3+j*.35);
    }
  }
}

// The bulbs, star lanterns and fountain sparks share one transparent draw.
// Phase lives in the instance data. No per-frame buffers or additional lights.
function illumination(seeds,compact,reduced){
  const geo=new THREE.InstancedBufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geo.setIndex([0,1,2,0,2,3]);
  const fixed=seeds.length/9;
  const sparks=reduced?0:compact?34:48;
  for(let i=0;i<sparks;i++){
    const a=i*2.39996,d=1.45+1.14*cos(i*3.47);
    seeds.push(cos(a)*d,0,sin(a)*d,.165+.066*cos(i*1.23),1,.57,.13,3,i);
  }
  const buffer=new THREE.InstancedInterleavedBuffer(new Float32Array(seeds),9);
  geo.setAttribute('anchor',new THREE.InterleavedBufferAttribute(buffer,4,0));
  geo.setAttribute('tint',new THREE.InterleavedBufferAttribute(buffer,3,4));
  geo.setAttribute('kindPhase',new THREE.InterleavedBufferAttribute(buffer,2,7));
  geo.instanceCount=fixed+sparks;
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,3.5,0),19);
  const seconds={value:0},count={value:sparks};
  const mat=new THREE.ShaderMaterial({
    uniforms:{seconds,count},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute vec4 anchor;
      attribute vec3 tint;
      attribute vec2 kindPhase;
      uniform float seconds, count;
      varying vec2 uvw;
      varying vec3 lightColor;
      varying float shape;
      void main(){
        shape=kindPhase.x;
        float phase=kindPhase.y;
        vec3 pos=anchor.xyz;
        float pulse=.8+.2*sin(seconds*2.1-phase);
        vec3 hue=tint;
        float size=anchor.w;
        if(shape>2.5){
          float t=fract(phase*.478+seconds*(.111+.023*cos(phase)));
          pos.y=.9+4.4*t;
          pos.xz+=.41*vec2(sin(t*5.+phase),cos(t*5.+phase));
          pulse*=smoothstep(.0,.22,t)*(1.-smoothstep(.55,1.,t));
          // Once in a while the rising sparks meet in a heart over the water.
          // Use the active count so even the lean tier traces the whole outline.
          float beat=mod(seconds,15.);
          float wish=smoothstep(2.,3.85,beat)*(1.-smoothstep(6.,8.4,beat));
          float a=phase*6.283185/max(count,1.);
          a+=.13*sin(2.*a);
          float s=sin(a), x=1.24*s*s*s;
          float y=.077*(13.*cos(a)-5.*cos(2.*a)-2.*cos(3.*a)-cos(4.*a));
          vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
          vec3 heart=vec3(0.,4.+.09*sin(seconds*2.)+y,0.)+right*x;
          pos=mix(pos,heart,wish);
          pulse=mix(pulse,.77+.18*sin(phase+seconds*3.),wish);
          hue=mix(hue,vec3(1.,.19,.09),wish);
          size=mix(size,.27,wish);
        }
        vec4 view=modelViewMatrix*vec4(pos,1.);
        float fade=smoothstep(5.4,7.5,-view.z)*(1.-smoothstep(35.,65.,-view.z));
        lightColor=hue*pulse*fade;
        uvw=position.xy;
        view.xy+=uvw*size*(.82+.21*pulse);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 uvw;
      varying vec3 lightColor;
      varying float shape;
      void main(){
        float r=length(uvw);
        float halo=max(0.,1.-r);
        float core=1.-smoothstep(.103,.16,r);
        if(shape>.5&&shape<1.5){
          // Fold five identical points toward +Y, then cut their straight edges.
          float a=abs(mod(atan(uvw.x,uvw.y)+.628319,1.256637)-.628319);
          float side=r*(cos(a)+2.698*sin(a));
          core=1.-smoothstep(.292,.334,side);
        }else if(shape>1.5){
          core=(1.-smoothstep(.0,.048,abs(uvw.x*uvw.y)))*halo;
        }
        vec3 light=lightColor*(core*3.2+.59*halo*halo*halo);
        gl_FragColor=vec4(light,1.);
      }`
  });
  const mesh=new THREE.Mesh(geo,mat);
  mesh.name='ChristmasStarlight';
  return {mesh,update(dt,scale){
    if(reduced)return;
    seconds.value+=dt;
    count.value=Math.max(24,Math.round(sparks*scale));
    geo.instanceCount=fixed+count.value;
  }};
}

export function createChristmasPlaza({lamps,orchard,material,compact,reduced}){
  const group=new THREE.Group(),p=new Plant(),seeds=[];
  group.name='ChristmasPlaza';
  function bulb(x,y,z,r,hex,kind,phase){
    const c=paint(hex);
    seeds.push(x,y,z,r,c.r,c.g,c.b,kind,phase);
  }
  dressLanterns(p,lamps,bulb);
  snowFriend(p,11.87,2.48,-2.4,1.12,compact);
  wrappedGift(p,10.99,2.83,-1.81,.71,0);
  wrappedGift(p,11.12,1.98,-2.42,.435,2);
  // Parcels rest on the verges at the three existing firs nearest the fountain.
  const tree=new THREE.Matrix4();
  for(let n=0;n<orchard.count;n++){
    orchard.getMatrixAt(n,tree);
    const e=tree.elements,x=e[12],z=e[14],scale=e[5];
    if(x*x+z*z>18*18)continue;
    const yaw=Math.atan2(-x,-z);
    for(const [i,offset] of [-.58,.03,.66].entries()){
      const a=yaw+offset;
      wrappedGift(p,x+1.68*sin(a),z+1.68*cos(a),a+.34,[.79,.87,.66][i],i);
    }
    bulb(x,4.56*scale,z,1.78,0xffbc4b,2,1);
    for(let j=0;j<(compact?30:45);j++){
      const tier=j%5,a=j*2.4,h=.2+.091*sin(a*4+tier),d=(1.46-.205*tier)*(1.126-.68*h)*scale;
      bulb(x+cos(a)*d,(.71+tier*.652+h)*scale,z+sin(a)*d,.49,
        [0xffb034,0xff3725,0xffce66,0x60f3c3][j%4],0,j*1.61);
    }
  }
  // The orbit camera can pass directly through a lamp extension or wire.
  // Feather the near edge in screen space without making the crafts translucent.
  const velvet=material.clone();
  velvet.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      float coverage=smoothstep(5.4,7.5,1./gl_FragCoord.w);
      if(coverage<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
    `);
  };
  const crafts=new THREE.Mesh(p.finish(),velvet);
  crafts.name='ChristmasCrafts';
  crafts.receiveShadow=true;
  const lights=illumination(seeds,compact,reduced);
  group.add(crafts,lights.mesh);
  return {group,trimFir,update:lights.update,releaseGpu(){
    crafts.geometry.dispose();
    velvet.dispose();
    lights.mesh.geometry.dispose();
    lights.mesh.material.dispose();
  }};
}
