// Painted sky and distant valley. No texture fetches, clocks, extra lights or animation loop.
export const skyFragment = /* glsl */ `
uniform vec3 top, mid, bot;
uniform vec4 sunArc;
uniform float afterglow;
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
  // The horizon facing the sun stays apricot while the opposite sky
  // cools to plum. Keep the high bank of cloud rose-lit underneath.
  float west=sun*sun;
  float belt=smoothstep(.04,.17,h)*(1.-smoothstep(.19,.42,h));
  sky=mix(sky,mix(top,mid,.4),afterglow*(1.-west)*belt*.39);
  sky=mix(sky,bot,afterglow*west*belt*.47);
  // A distant deck of broken high cloud, beyond the drifting low puffs.
  if(h>.03){
    vec2 p=ray.xz*(1.28/(h+.055));
    mat2 turn=mat2(1.67,1.18,-1.18,1.67);
    float n=.55*cloudNoise(p)+.28*cloudNoise(turn*p)+.17*cloudNoise(turn*turn*p);
    float cloud=smoothstep(.55,.68,n)*smoothstep(.03,.15,h);
    vec3 mist=mix(mid,bot,.58)+vec3(.53,.51,.46)*sunArc.w;
    float rim=1.-smoothstep(.56,.71,n);
    vec3 peach=mix(mid,bot,.28+.58*west);
    mist=mix(mist,mix(mix(top,peach,.50),peach+vec3(.32,.20,.09),rim),afterglow);
    sky=mix(sky,mist,cloud*(.18+.76*sunArc.w));
  }
  gl_FragColor=vec4(sky+glow*mix(vec3(1.,.76,.42),vec3(.94,.48,.19),afterglow),1.);
}`;

// The walkable disk ends at 215. Put both folds of pasture outside the
// boundary, with a second, staggered line of firs behind the roof silhouettes.
// Negative layers in the ridge buffer use y for value and z for snow cover.
// These share the mountains' single opaque pass, without shadow casters.
export function appendFoothills(positions,colors,compact){
  const {sin,cos,PI}=Math,tau=PI*2, sections=compact?112:192;
  let seed=54733;
  const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function tri(a,b,c,ink,value,cap=0){
    positions.push(...a,...b,...c);
    for(let n=0;n<3;n++)colors.push(ink,value,cap);
  }
  function panel(a,b,c,d,ink,value,cap){
    tri(a,b,c,ink,value,cap);tri(a,c,d,ink,value,cap);
  }
  function contour(a,r){
    if(r===218)return -1;
    const roll=4.2+1.5*cos(7*a)+1.85*sin(12*a)+1.07*cos(a*19);
    return (r-222)*.19+roll*sin((r-222)*.109)+.7*sin(a*21);
  }
  const point=(a,r,y=contour(a,r))=>[cos(a)*r,y,sin(a)*r];
  const radii=[218,227,235,244,253,264];
  for(let i=0;i<sections;i++){
    const a=tau*i/sections,b=tau*(i+1)/sections;
    for(let j=1;j<radii.length;j++){
      const r=radii[j-1],s=radii[j];
      panel(point(a,r),point(b,r),point(b,s),point(a,s),-1,.78+.13*cos(a*11+j)+sample()*.08,.92);
    }
  }
  // A ring of hamlets. Turn the cottages in pairs to show the shaded
  // return wall. Snow settles on the roofs; the shutters keep their colour.
  const villages=11, spacing=tau/villages;
  for(let village=0;village<villages;village++){
    for(let j=-1;j<=(compact?1:2);j++){
      const a=village*spacing+.035+j*.037,r=234+sample()*6,y=contour(a,r);
      const tower=j===0,mill=tower&&village%3===1;
      const w=tower?1.83:2.31+sample()*.66,h=tower?6.82:3.06+sample()*1.43;
      const turn=(j%2?1:-1)*(.31+sample()*.36),c=cos(a+turn),s=sin(a+turn);
      const at=(x,v,z)=>[cos(a)*r+c*z-s*x,y+v,sin(a)*r+s*z+c*x];
      const wall=[-3,-6,-7,-3][(village+j+3)%4],tile=tower?-9:j===1?-8:-4;
      const rise=tower?(mill?2.29:3.32):1.52+sample()*1.46;
      const peak=h+rise,over=w+.36;
      function face(x0,y0,x1,y1,ink,value,z=-2.09){
        panel(at(x0,y0,z),at(x1,y0,z),at(x1,y1,z),at(x0,y1,z),ink,value);
      }
      face(-w,-3,w,h,wall,.94,-2);
      for(const side of [-1,1]){
        const x=side*w;
        panel(at(x,-3,-2),at(x,-3,2),at(x,h,2),at(x,h,-2),wall,.63);
        face(x,-2,side*(w-.19),h,-10,.86);
        if(tower&&!mill){
          tri(at(side*over,h,-2.35),at(side*over,h,2.35),at(0,peak,0),tile,.54,.23);
          tri(at(-over,h,2.35*side),at(over,h,2.35*side),at(0,peak,0),tile,.92,.21);
        }else{
          const edge=side*over;
          panel(at(edge,h,-2.43),at(edge,h,2.43),at(0,peak,2.43),at(0,peak,-2.43),tile,side<0?.64:1,.28);
          // Raised bargeboards cut a dark line against a pale gable.
          panel(at(edge,h,-2.44),at(edge,h+.17,-2.44),at(0,peak+.17,-2.44),at(0,peak,-2.44),-10,.94);
        }
        const u=x*.56,v=tower?2.21:h-1.72;
        face(u-.52,v-.14,u+.52,v+1.15,-9,.67);
        face(u-.27,v,u+.27,v+.96,-5,1,-2.13);
        if(!compact||side*turn>0){
          face(u-.28,v+.49,u+.28,v+.57,-10,.88,-2.15);
          const k=side*(w+.03);
          panel(at(k,v,-.73),at(k,v,.13),at(k,v+.88,.13),at(k,v+.88,-.73),-5,.75);
        }
      }
      face(-w,h-.25,w,h,-10,.91,-2.12);
      face(-.48,-1.5,.48,1.94,-10,1.44);
      if(!tower||mill){
        tri(at(-w,h,-2),at(w,h,-2),at(0,peak,-2),wall,1.12);
        face(-.24,h+.32,.24,h+.87,-5,1);
      }
      if(!tower){
        // A brick chimney with a slate cap, projecting sill and porch.
        const u=w*.42,top=peak+.54;
        face(u,h+.21,u+.62,top,-4,.82,-.71);
        panel(at(u+.62,h+.21,-.71),at(u+.62,h+.21,.02),at(u+.62,top,.02),at(u+.62,top,-.71),-4,.41);
        face(u-.12,top-.18,u+.74,top+.09,-10,.96,-.73);
        if(!compact){
          face(-w,h-1.97,w,h-1.79,-10,1.13,-2.16);
          const k=Math.min(h-1.76,1.92);
          panel(at(-.84,k,-2),at(.84,k,-2),at(.84,k-.28,-2.88),at(-.84,k-.28,-2.88),-8,.97,.18);
        }
      }else if(mill){
        for(let k=0;k<4;k++){
          const b=.45+k*PI/2;
          const blade=(u,v,z=-2.68)=>at(u*cos(b)-v*sin(b),h-1.21+u*sin(b)+v*cos(b),z);
          panel(blade(0,0),blade(.17,0),blade(.83,3.98),blade(0,3.98),-10,1.13);
          panel(blade(.12,.92,-2.73),blade(.32,.92,-2.73),blade(.72,3.85,-2.73),blade(.12,3.85,-2.73),-3,1.53);
        }
      }else{
        const dial=h-1.46;
        for(let k=0;k<8;k++){
          const a=k*PI/4,b=a+PI/4;
          tri(at(0,dial,-2.14),at(.9*cos(a),dial+.9*sin(a),-2.14),at(.9*cos(b),dial+.9*sin(b),-2.14),-3,1.58);
        }
        face(-.078,dial,.078,dial+.71,-10,1,-2.16);
        face(-.57,dial-.078,.078,dial+.078,-10,1,-2.16);
      }
    }
  }

  // Paint snow into the crest vertices, never over the entire crown.
  // Overlapping skirts, needle spires and coppiced trees share one pass.
  function groveTree(a,r,h,kind){
    const [x,y,z]=point(a,r),rot=sample()*tau,light=.72+.44*sample();
    const round=kind===0,spire=kind===1;
    const n=compact?4:5,tiers=compact?2:3;
    const lean=.068*h*cos(rot);
    if(round||spire||!compact){
      const stem=(w,v)=>[x+w*sin(a),y+v,z-w*cos(a)];
      panel(stem(-.045*h,-.93),stem(.045*h,-.93),stem(.025*h,h*.67),stem(-.025*h,h*.67),-10,.72);
    }
    // The round crowns face the valley, with a raised centre that keeps
    // them legible at oblique angles. Scallop the edge against the sky.
    if(round){
      const rim=u=>{
        const d=h*(.38+.059*cos(3*u+rot)+.04*sin(5*u+rot));
        return [x+sin(a)*cos(u)*d,y+h*.63+sin(u)*d*.9,z-cos(a)*cos(u)*d];
      };
      const hub=[x-.32*h*cos(a),y+.51*h,z-.32*h*sin(a)];
      for(let k=0;k<2*n;k++){
        const u=k*PI/n,b=(k+1)*PI/n;
        positions.push(...hub,...rim(u),...rim(b));
        const l=.5+.42*sin(u),m=.5+.42*sin(b);
        colors.push(-11,light*.81,.04,-11,light*(.5+l),l*l,-11,light*(.5+m),m*m);
      }
      return;
    }
    for(let j=0;j<(spire?1:tiers);j++){
      const f=j/(tiers-1);
      const w=h*(spire?.148:.355-.182*f);
      const bottom=y+(spire?.39:.126+.428*f)*h-(compact&&!spire?.84:0);
      const top=[x+lean*(.52+f*.48),y+h*(spire?1:.56+f*.44),z];
      const skirt=u=>{
        const d=w*(1+.135*cos(u*3+rot));
        return [x+cos(u)*d,bottom+.066*h*sin(3*u+rot+j),z+sin(u)*d];
      };
      for(let k=0;k<n;k++){
        const u=rot+(k+j*.46)*tau/n;
        const l=skirt(u),b=skirt(u+tau/n),ink=spire?-9:-2;
        const v=light*(.92+.23*sin(u*2)+.28*f);
        positions.push(...l,...b,...top);
        colors.push(ink,v*.73,0,ink,v*.96,.026,ink,v*1.29,spire?.16:.18+.43*f*f);
        if(spire)tri(l,b,[x,y+h*.21,z],ink,v*.58);
      }
    }
  }
  // A low staggered orchard and split rails tie the houses to the slope.
  // Leave gaps before the front doors so each settlement reads as a group.
  for(let j=0;j<villages;j++){
    for(let k=0;k<(compact?3:4);k++){
      const a=j*spacing+.035+(k-1.5)*.037+.003*sin(k*21+j*3);
      const r=229+1.7*cos(a*4+k*1.8);
      const h=k%2?3.5:5.91;
      groveTree(a,r,h,k%2?0:1);
      groveTree(a+.006,r-1.62,1.36+(j+k)%3*.25,0);
      const rail=(x,y)=>point(a+x/r,r-1.12,contour(a+x/r,r-1.12)+y);
      for(const x of [-2,0,2]){
        panel(rail(x-.106,-.7),rail(x+.106,-.7),rail(x+.106,1.15),rail(x-.106,1.15),-10,1.68);
      }
      panel(rail(-2,.68),rail(2,.68),rail(2,.89),rail(-2,.89),-10,1.26);
      if(!compact)panel(rail(-2,.19),rail(2,.19),rail(2,.38),rail(-2,.38),-10,1.22);
    }
  }
  // Stagger tree families and leave open gaps in front of the cottages.
  // The isolated sequence does not consume the town's placement RNG.
  const woods=compact?70:74;
  for(let i=0;i<woods;i++){
    const center=(i+sample())*tau/woods;
    for(let j=0;j<(compact?3:6);j++){
      const a=center+(sample()-.5)*.114,r=240+sample()*17;
      const kind=(i*3+j)%7;
      groveTree(a,r,4+sample()*(kind===0?4.4:11.7),kind);
    }
  }
  for(let i=0;i<(compact?42:86);i++){
    const a=sample()*tau;
    const offset=(a-.035)/spacing;
    if(Math.abs(offset-Math.round(offset))<.125)continue;
    const r=224+sample()*6,h=4.7+sample()*4.12;
    groveTree(a,r,h,i%5);
    groveTree(a+.016,r+.4,h*.68,(i+2)%5);
    if(!compact)groveTree(a-.014,r+1.5,h*.53,i%3);
  }
}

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
  appendFoothills(positions,colors,compact);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('ridge',new THREE.Float32BufferAttribute(colors,3));
  const material=new THREE.ShaderMaterial({side:THREE.DoubleSide,
    uniforms:{snow:{value:0},meadow:{value:new THREE.Color()},mist:sky.bot, skyTone:sky.mid, sunArc:sky.sunArc, afterglow:sky.afterglow||{value:0}, fogTint:{value:fog}},
    vertexShader:`
      attribute vec3 ridge;
      uniform vec3 mist, skyTone, fogTint, meadow;
      uniform float snow;
      uniform vec4 sunArc;
      uniform float afterglow;
      varying vec3 tint;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        if(ridge.x<0.){
          vec3 paint=meadow;
          if(ridge.x < -1.5) paint=vec3(.025,.163,.133);
          if(ridge.x < -2.5) paint=vec3(.91,.67,.42);
          if(ridge.x < -3.5) paint=vec3(.54,.099,.047);
          if(ridge.x < -5.5) paint=vec3(.86,.385,.192);
          if(ridge.x < -6.5) paint=vec3(.43,.702,.612);
          if(ridge.x < -7.5) paint=vec3(.023,.254,.244);
          if(ridge.x < -8.5) paint=vec3(.027,.096,.143);
          if(ridge.x < -9.5) paint=vec3(.16,.051,.046);
          if(ridge.x < -10.5) paint=meadow*vec3(.58,.78,.54)+vec3(.018,.032,.011);
          paint=mix(paint,vec3(.78,.872,1.),ridge.z*snow)*ridge.y;
          float haze=.066+.60*smoothstep(36.,251.,distance(position,cameraPosition));
          float day=smoothstep(.015,.64,sunArc.w);
          paint*=mix(vec3(.078,.124,.269),vec3(1.),day);
          paint=mix(paint,paint*vec3(1.5,.78,.54)+vec3(.064,.022,.039),afterglow);
          if(ridge.x == -5.) paint=mix(vec3(2.31,1.23,.29),vec3(.19,.43,.51),smoothstep(.08,.5,sunArc.w));
          tint=mix(paint,fogTint,haze);
          return;
        }
        vec3 stone=mix(vec3(.036,.18,.156),vec3(.141,.245,.47),ridge.x*.5);
        stone+=ridge.z*vec3(.80,.68,.38);
        float cap=step(1.5,ridge.x)*smoothstep(.87,1.24,ridge.y+ridge.z);
        stone=mix(stone,vec3(.91,.905,1.),cap);
        float haze=.10+.19*ridge.x+.08*(1.-ridge.y);
        vec3 light=mix(mist,skyTone,.70);
        vec3 crag=mix(stone*mix(.070,1.,sunArc.w),light,haze);
        // Last light grazes exposed rock above the cooler valley floor.
        float sunward=max(0.,dot(normalize(position.xz),sunArc.xz));
        float edge=smoothstep(.63,1.21,ridge.y+ridge.z);
        vec3 copper=mix(vec3(.14,.072,.20),light+mist*.12,sunward*(.32+.56*edge));
        crag=mix(crag,copper,afterglow*(.46+.23*edge));
        tint=mix(fogTint,crag,smoothstep(.0,.44,ridge.y));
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
uniform bool shadeContacts, smoothEdges;
uniform float surfaceDetail;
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
    if(smoothEdges){
      // Only soften high-contrast steps on the high-detail path. Keep the
      // compass lettering, small windows and sky free of a blanket blur.
      vec2 px=basePixel*.72;
      vec3 ax=texture2D(source,uv+vec2(px.x,0.)).rgb+texture2D(source,uv-vec2(px.x,0.)).rgb;
      vec3 ay=texture2D(source,uv+vec2(0.,px.y)).rgb+texture2D(source,uv-vec2(0.,px.y)).rgb;
      vec3 mean=(ax+ay)*.25;
      float edge=length(mean-rgb)/(.18+length(rgb));
      // Reuse the same samples for gentle local contrast on tiles and wood.
      // Fade it out before the edge filter takes over at silhouettes.
      float detail=surfaceDetail*(1.-smoothstep(.04,.09,edge));
      rgb=max(vec3(0.),mix(rgb,mean,.46*smoothstep(.09,.5,edge)-detail));
    }
    if(shadeContacts) rgb*=1.-contactShadow(uv)*vec3(1.,.95,.8);
  #endif
  vec2 edge=uv-.5;
  return rgb*(1.03-.42*dot(edge,edge));
}`;
