// One local volume follows the visitor. Its seeds stay in world coordinates:
// walking, looking around and changing detail never restart the falling drops.
export function weatherCount(kind,compact,reduced,scale){
  if(reduced||(kind!=='rain'&&kind!=='snow')) return 0;
  const limit=kind==='rain'?(compact?820:1820):(compact?608:1350);
  return Math.round(limit*Math.max(0,Math.min(1,scale)));
}

const fallVertex=`
  attribute vec4 seed;
  uniform vec2 focus;
  uniform float seconds;
  uniform bool snow;
  varying vec2 uvw;
  varying float opacity;
  void main(){
    #ifdef COMPACT_FALL
      float width=snow?23.:24.;
    #else
      float width=snow?32.:30.;
    #endif
    float speed=snow?mix(.85,2.1,seed.w):mix(10.,14.,seed.w);
    float y=fract(seed.z-seconds*speed/13.)*13.;
    vec2 drift=vec2(1.83,-.64)*seconds;
    if(snow) drift=drift*.24+vec2(sin(seconds*1.2+seed.z*30.),cos(seconds*.89+seed.x*43.))*.66;
    vec2 local=mod(seed.xy*width+drift-focus+width*.5,width)-width*.5;
    vec4 v=viewMatrix*vec4(local.x+focus.x,y,local.y+focus.y,1.);
    float distanceFade=1.-smoothstep(width*.33,width*.5,length(local));
    float fade=distanceFade*smoothstep(.85,3.,-v.z)*smoothstep(.0,.44,y)*(1.-smoothstep(11.,13.,y));
    // Keep the face legible and leave the space below the canopy dry.
    fade*=mix(smoothstep(.77,1.37,length(local)),1.,smoothstep(2.8,3.34,y));
    uvw=position.xy;
    if(snow){
      float size=mix(.022,.086,seed.w*seed.w);
      v.xy+=uvw*(size+max(.0,-v.z)*.00083);
      opacity=fade*(.69+.28*sin(seconds*1.38+seed.y*43.));
    }else{
      vec2 slope=(viewMatrix*vec4(-1.83/speed,1.,.64/speed,0.)).xy;
      v.xy+=slope*uvw.y*mix(.12,.29,seed.w)+vec2(uvw.x*(.006-v.z*.00124),0.);
      opacity=fade*mix(.34,.69,seed.w);
    }
    gl_Position=projectionMatrix*v;
  }`;
const fallFragment=`
  uniform bool snow;
  varying vec2 uvw;
  varying float opacity;
  void main(){
    float a;
    if(snow){
      float r=length(uvw);
      float glint=1.-smoothstep(.0,.061,abs(uvw.x*uvw.y));
      a=(1.-smoothstep(.25,.98,r))*(.74+.26*glint);
    }else{
      a=(1.-smoothstep(.08,.98,abs(uvw.x)))*(1.-smoothstep(.12,1.,abs(uvw.y+.22)));
    }
    gl_FragColor=vec4(snow?vec3(.95,.98,1.):vec3(.66,.88,1.),opacity*a);
    #include <colorspace_fragment>
  }`;

// The same batch draws rain rings on the ground and broken amber reflections
// below nearby streetlights. No reflection camera, depth copy or new texture.
const groundVertex=`
  attribute vec4 seed;
  uniform vec2 focus;
  uniform float seconds;
  uniform float glow;
  varying vec2 uvw;
  varying float opacity;
  varying float phase;
  void main(){
    uvw=position.xy;
    vec2 xz;
    if(seed.w<0.){
      phase=-1.;
      vec2 toward=cameraPosition.xz-seed.xy;
      float d=length(toward);
      toward/=max(.001,d);
      float extent=min(4.5,d*.74);
      xz=seed.xy+toward*((uvw.y+1.)*.5*extent)+vec2(-toward.y,toward.x)*uvw.x*.75;
      opacity=glow*(1.-smoothstep(15.,24.,d))*smoothstep(1.,4.,d);
    }else{
      float age=seconds*(.89+seed.w*.72)+seed.z;
      phase=fract(age);
      vec2 local=mod(seed.xy*20.+floor(age)*vec2(7.31,12.54)-focus+10.,20.)-10.;
      xz=local+focus+uvw*mix(.045,.34,phase);
      opacity=(1.-smoothstep(6.,10.,length(local)))*(1.-phase)*.56;
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(xz.x,.034,xz.y,1.);
  }`;
const groundFragment=`
  uniform float seconds;
  varying vec2 uvw;
  varying float opacity;
  varying float phase;
  void main(){
    if(phase<0.){
      float wave=sin(uvw.y*74.+seconds*1.3)+.71*sin(uvw.y*39.-seconds*2.);
      float beam=1.-smoothstep(.01,.36+.08*wave,abs(uvw.x+.043*wave));
      float halo=.21*(1.-smoothstep(.06,1.,abs(uvw.x)));
      float a=(beam*(.31+.13*wave)+halo)*(1.-smoothstep(.04,1.,abs(uvw.y)));
      gl_FragColor=vec4(1.,.57,.14,a*opacity);
    }else{
      float a=1.-smoothstep(.015,.11+.11*(1.-phase),abs(length(uvw)-.79));
      gl_FragColor=vec4(.6,.86,1.,opacity*a);
    }
    #include <colorspace_fragment>
  }`;

function batch(THREE,seeds,uniforms,vertexShader,fragmentShader){
  const geometry=new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geometry.setIndex([0,1,2,0,2,3]);
  geometry.setAttribute('seed',new THREE.InstancedBufferAttribute(seeds,4));
  const material=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,toneMapped:false,forceSinglePass:true});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.frustumCulled=false;
  mesh.visible=false;
  return mesh;
}

// Preserve the existing toon shading, shadows, paving atlas and rim program.
// Both weather modes share a single shader variant, including after GL restore.
function finishPaving(mat,grass,amount,sky){
  const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey;
  mat.customProgramCacheKey=()=>key.call(mat)+'-weather';
  mat.onBeforeCompile=(shader,renderer)=>{
    compile.call(mat,shader,renderer);
    Object.assign(shader.uniforms,{weather:amount,skyTint:sky,lawn:{value:grass?1:0}});
    shader.vertexShader='varying vec2 townXZ;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n townXZ=(modelMatrix*vec4(transformed,1.)).xz;');
    shader.fragmentShader=`
      uniform vec2 weather;
      uniform vec3 skyTint;
      uniform float lawn;
      varying vec2 townXZ;
      float patchSeed(vec2 p){
        vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float patches(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(patchSeed(i),patchSeed(i+vec2(1.,0.)),f.x),
                   mix(patchSeed(i+vec2(0.,1.)),patchSeed(i+1.),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float water=0.;
      if(weather.x+weather.y>.0){
        float stone=dot(diffuseColor.rgb,vec3(.26,.57,.17));
        float n=patches(townXZ*.89)+.22*patches(townXZ*4.7);
        if(weather.x>.0){
          water=(1.-lawn)*smoothstep(.49,.71,n+.096-stone*.27);
          diffuseColor.rgb*=mix(vec3(.63,.71,.83),vec3(.35,.48,.66),water);
        }else{
          // Lavender hollows and warmer ridges. Snow lies thick on the
          // meadow; on swept streets leave the stone joints visible.
          float cover=mix(smoothstep(.44,1.,n+stone*.19),.96,lawn);
          // Long, wind-combed drifts between the houses. A softer blue
          // shadow and broken highlights separate the lawn from swept paths.
          float drift=patches(townXZ*vec2(.093,.192)+2.31);
          float ridge=smoothstep(.14,1.09,mix(n,.47*n+.62*drift,lawn));
          vec3 snowTint=mix(vec3(.54,.68,.87),vec3(1.,.962,.924),ridge);
          snowTint+=lawn*.051*smoothstep(.72,.92,drift)*vec3(.6,.86,1.);
          diffuseColor.rgb=mix(diffuseColor.rgb,snowTint*(.79+.34*stone),cover*mix(.75,.98,lawn));
        }
      }
    `).replace('#include <opaque_fragment>',`
      if(water>0.){
        float grazing=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);
        outgoingLight=mix(outgoingLight,skyTint,water*(.16+.48*grazing));
      }
      #include <opaque_fragment>
    `);
  };
  mat.needsUpdate=true;
  return ()=>{mat.onBeforeCompile=compile; mat.customProgramCacheKey=key; mat.needsUpdate=true;};
}

// Snow catches on the upward-facing parts of the crowns. Reuse vertex
// colors so tree silhouettes, foreground clearance and batching all survive.
function dustTree(mat,amount){
  const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey;
  mat.customProgramCacheKey=()=>key.call(mat)+'-snow';
  mat.onBeforeCompile=(shader,renderer)=>{
    compile.call(mat,shader,renderer);
    shader.uniforms.weather=amount;
    const paint='varying vec4 leafPaint;\n';
    shader.vertexShader=paint+'uniform vec2 weather;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      float crown=smoothstep(.91,1.64,position.y);
      float foliate=1.-smoothstep(.36,.63,color.r-color.g);
      leafPaint.xyz=(position+.27*position.yzx)*vec3(3.2,4.7,3.2)+.2*normal;
      leafPaint.w=weather.y*crown*foliate*smoothstep(.04,.8,normal.y);
    `);
    shader.fragmentShader=paint+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      // Slanted brush marks follow the mesh in a breeze. A broken edge
      // in the snow reveals little pockets of shade along each fold.
      vec3 fleck=abs(fract(leafPaint.xyz)-.5);
      float stroke=1.-smoothstep(.24,.44,fleck.x+fleck.y+fleck.z);
      float frostCap=leafPaint.w*(.74+.62*fleck.x+.53*fleck.z);
      vec3 cap=mix(vec3(.39,.62,.74),vec3(.94,.994,1.),smoothstep(.36,.89,frostCap));
      diffuseColor.rgb=mix(diffuseColor.rgb,cap,smoothstep(.29,.39,frostCap));
      diffuseColor.rgb+=stroke*vec3(.065,.067,.028)*(1.-.58*frostCap);
    `);
  };
  mat.needsUpdate=true;
  return ()=>{mat.onBeforeCompile=compile; mat.customProgramCacheKey=key; mat.needsUpdate=true;};
}

export function createTownWeather(THREE,{compact,reduced,ground,plaza,paving,trees,surfaces,lamps,sky}){
  const group=new THREE.Group();
  group.name='TownWeather';
  const amount={value:new THREE.Vector2()};
  const restore=[finishPaving(ground,true,amount,sky),finishPaving(plaza,false,amount,sky)];
  for(const mat of paving) restore.push(finishPaving(mat,false,amount,sky));
  for(const mat of Object.values(trees)) restore.push(dustTree(mat,amount));
  const roofs=[];
  for(const mat of surfaces) if(mat.map?.userData.kind==='roof') roofs.push([mat,mat.color.clone()]);
  const frost=new THREE.Color(0xd3e3ee);
  const uniforms={seconds:{value:0},focus:{value:new THREE.Vector2()},snow:{value:false},glow:{value:0}};
  const rings=compact?24:62;
  let fall,splashes;
  if(!reduced){
    let state=0x36aa2e;
    function seeds(count,offset=0){
      const data=new Float32Array(4*(count+offset));
      for(let i=offset*4;i<data.length;i++){
        state=(Math.imul(state,1664525)+1013904223)>>>0;
        data[i]=state/4294967296;
      }
      return data;
    }
    fall=batch(THREE,seeds(weatherCount('rain',compact,false,1)),uniforms,fallVertex,fallFragment);
    if(compact) fall.material.defines.COMPACT_FALL=1;
    const data=seeds(rings,lamps.length);
    lamps.forEach(({position},i)=>data.set([position.x,position.z,0,-1],4*i));
    splashes=batch(THREE,data,uniforms,groundVertex,groundFragment);
    splashes.renderOrder=1;
    fall.renderOrder=2;
    group.add(fall,splashes);
  }
  function set(kind){
    amount.value.set(kind==='rain'?1:0,kind==='snow'?1:0);
    for(const [mat,base] of roofs) mat.color.copy(base).lerp(frost,kind==='snow'?.61:0);
    uniforms.snow.value=kind==='snow';
    group.visible=kind!=='clear'&&!reduced;
    if(fall) fall.visible=group.visible;
    if(splashes) splashes.visible=kind==='rain';
  }
  function update(dt,position,kind,scale,night){
    if(!group.visible) return;
    uniforms.seconds.value+=dt;
    uniforms.focus.value.set(position.x,position.z);
    uniforms.glow.value=night?1:.16;
    fall.geometry.instanceCount=weatherCount(kind,compact,reduced,scale);
    splashes.geometry.instanceCount=lamps.length+Math.round(rings*scale);
  }
  function releaseGpu(){
    // The map and tree materials now hold the additional weather programs.
    // Dispose their GL bindings on context loss while retaining the CPU data.
    for(const mat of paving) mat.dispose();
    for(const mat of Object.values(trees)) mat.dispose();
    ground.dispose(); plaza.dispose();
    releaseBatches();
  }
  function releaseBatches(){
    for(const mesh of group.children){ mesh.geometry.dispose(); mesh.material.dispose(); }
  }
  function dispose(){
    set('clear');
    for(const reset of restore) reset();
    group.removeFromParent();
    releaseBatches();
  }
  return {group,set,update,releaseGpu,dispose,get particles(){return group.visible?fall.geometry.instanceCount:0;}};
}
