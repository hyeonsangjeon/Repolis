// Painted sky and distant valley. No texture fetches, clocks, extra lights or animation loop.
export const skyFragment = /* glsl */ `
uniform vec3 top, mid, bot;
uniform vec4 sunArc;
varying vec3 vP;
float hash(vec2 p) {
  vec3 p3=fract(p.xyx*vec3(.1031,.11369,.13787));
  p3+=dot(p3,p3.yzx+19.19);
  return fract((p3.x+p3.y)*p3.z);
}
float cloudNoise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
void main(){
  vec3 ray=normalize(vP);
  float h=max(ray.y,0.), sun=max(dot(sunArc.xyz,ray),0.);
  float glow=sunArc.w*(pow(sun,6.)*.32+pow(sun,52.)*.75);
  vec3 sky=mix(bot,mid,smoothstep(.0,.19,h));
  sky=mix(sky,top,smoothstep(.09,.59,h));
  // A distant deck of broken high cloud, beyond the drifting low puffs.
  if(h>.03){
    vec2 p=ray.xz*(1.28/(h+.055));
    mat2 turn=mat2(1.67,1.18,-1.18,1.67);
    float n=.55*cloudNoise(p)+.28*cloudNoise(turn*p)+.17*cloudNoise(turn*turn*p);
    float cloud=smoothstep(.55,.68,n)*smoothstep(.03,.15,h);
    vec3 mist=mix(mid,bot,.58)+vec3(.53,.51,.46)*sunArc.w;
    sky=mix(sky,mist,cloud*(.18+.76*sunArc.w));
  }
  gl_FragColor=vec4(sky+glow*vec3(1.,.76,.42),1.);
}`;

// Three folded, overlapping ridgelines in a single draw. Each repeats at 2π.
// The skirt extends below the ground to close the horizon even at walking height.
export function createValley(THREE, sky, compact, fog) {
  const positions=[], colors=[], tau=Math.PI*2, n=compact?144:288;
  function vertex(a,k,layer){
    const p=a+1.73*layer, u=k/3;
    const peak=1.0+.28*Math.sin(p*7)+.17*Math.cos(p*13)+.094*Math.sin(p*32)+.04*Math.cos(p*79);
    const r=252+layer*58+u*42+10*Math.sin(p*11+u);
    const y=u===0?-6:(26+layer*26)*peak*u*(1+.14*Math.sin(p*15+u*5));
    return [Math.cos(a)*r,y,Math.sin(a)*r];
  }
  const ab=new THREE.Vector3(), ac=new THREE.Vector3(), origin=new THREE.Vector3();
  function face(a,b,c,layer){
    // Split the rock into planes of light and shade, with a mistier base.
    origin.fromArray(a); ab.fromArray(b).sub(origin); ac.fromArray(c).sub(origin);
    const shade=ab.cross(ac).normalize().x*.13;
    for(const v of [a,b,c]){
      positions.push(...v);
      colors.push(layer,Math.max(0,v[1]/(26+layer*26)),shade);
    }
  }
  for(let layer=0;layer<3;layer++) for(let i=0;i<n;i++){
    const a=i/n*tau, b=(i+1)/n*tau;
    for(let k=0;k<3;k++){
      const l=vertex(a,k,layer), r=vertex(b,k,layer), t=vertex(a,k+1,layer), u=vertex(b,k+1,layer);
      face(l,r,t,layer); face(r,u,t,layer);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('ridge',new THREE.Float32BufferAttribute(colors,3));
  const material=new THREE.ShaderMaterial({side:THREE.DoubleSide,
    uniforms:{mist:sky.bot, skyTone:sky.mid, sunArc:sky.sunArc, fogTint:{value:fog}},
    vertexShader:`
      attribute vec3 ridge;
      uniform vec3 mist, skyTone, fogTint;
      uniform vec4 sunArc;
      varying vec3 tint;
      void main(){
        vec3 stone=mix(vec3(.036,.18,.156),vec3(.141,.245,.47),ridge.x*.5);
        stone+=ridge.z*vec3(.80,.68,.38);
        float cap=step(1.5,ridge.x)*smoothstep(.87,1.24,ridge.y+ridge.z);
        stone=mix(stone,vec3(.91,.905,1.),cap);
        float haze=.10+.19*ridge.x+.08*(1.-ridge.y);
        vec3 light=mix(mist,skyTone,.70);
        vec3 crag=mix(stone*mix(.070,1.,sunArc.w),light,haze);
        tint=mix(fogTint,crag,smoothstep(.0,.44,ridge.y));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:'varying vec3 tint; void main(){ gl_FragColor=vec4(tint,1.); }'});
  const valley=new THREE.Mesh(geometry,material);
  valley.name='Valley_Ridges';
  return valley;
}

// Small screen-space contact shadows, evaluated in the existing composite pass.
// Only the desktop WebGL2 path exposes the base pass depth attachment as a sampler.
export const contactShading = /* glsl */ `
uniform vec2 basePixel;
#ifdef TOWN_DEPTH
uniform sampler2D sceneDepth;
uniform mat4 inverseLens;
uniform bool shadeContacts;
vec3 viewPoint(vec2 uv){
  float z=texture2D(sceneDepth,uv).r;
  vec4 pos=inverseLens*vec4(uv*2.-1.,z*2.-1.,1.);
  return pos.xyz/pos.w;
}
float contactShadow(vec2 uv){
  vec3 p=viewPoint(uv);
  vec3 norm=cross(dFdx(p),dFdy(p));
  if(p.z < -64. || dot(norm,norm)<1.e-14) return 0.;
  norm=normalize(norm);
  vec2 extent=vec2(basePixel.x/basePixel.y,1.)*min(.052,.68/max(-p.z,1.));
  float amount=0.;
  vec2 axis=vec2(.94,.341);
  for(int i=0;i<12;i++){
    vec2 s=uv+axis*extent*(.14+.075*float(i));
    vec3 v=viewPoint(clamp(s,basePixel,1.-basePixel))-p;
    float d2=dot(v,v);
    amount+=max(0.,dot(norm,v)*inversesqrt(d2+.0001)-.095)*(1.-smoothstep(.04,.80,d2));
    axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
  }
  return min(.50,amount*.145)*(1.-smoothstep(32.,64.,-p.z));
}
#endif
vec3 townFinish(vec3 rgb,vec2 uv,sampler2D source){
  #ifdef TOWN_DEPTH
    if(shadeContacts){
      // Only soften high-contrast steps on the high-detail path. Keep the
      // compass lettering, small windows and sky free of a blanket blur.
      vec2 px=basePixel*.72;
      vec3 ax=texture2D(source,uv+vec2(px.x,0.)).rgb+texture2D(source,uv-vec2(px.x,0.)).rgb;
      vec3 ay=texture2D(source,uv+vec2(0.,px.y)).rgb+texture2D(source,uv-vec2(0.,px.y)).rgb;
      vec3 mean=(ax+ay)*.25;
      float edge=length(mean-rgb)/(.18+length(rgb));
      rgb=mix(rgb,mean,.46*smoothstep(.09,.5,edge));
      rgb*=1.-contactShadow(uv)*vec3(1.,.95,.8);
    }
  #endif
  vec2 edge=uv-.5;
  return rgb*(1.03-.42*dot(edge,edge));
}`;
