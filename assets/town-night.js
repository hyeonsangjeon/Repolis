// The disc, lamp glass and pools use the built-in sprite/mesh UVs. Sharing
// the existing light map keeps the compact renderer's texture budget intact.
export function createMoon(T, glow) {
  const material=new T.SpriteMaterial({map:glow,transparent:true,fog:false,depthWrite:false});
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=(vMapUv-.5)*7.5;
      float r=length(p);
      #if __VERSION__ >= 300
        float edge=max(.016,fwidth(r)*.64);
      #else
        float edge=.042;
      #endif
      float disk=1.-smoothstep(1.-edge,1.+edge,r);
      // Ochre maria and a little pearl light along the lower limb.
      float maria=1.-smoothstep(.19,.24,length(p-vec2(-.40,.34)));
      maria+=1.-smoothstep(.12,.16,length(p-vec2(-.19,.48)));
      maria+=1.-smoothstep(.07,.10,length(p-vec2(-.52,-.03)));
      maria+=1.-smoothstep(.13,.16,length(p-vec2(.30,-.43)));
      vec3 pearl=mix(vec3(1.,.75,.40),vec3(1.4,1.23,.9),.48+.45*p.y);
      pearl+=vec3(.5,.36,.17)*smoothstep(.79,.98,r);
      pearl-=vec3(.13,.14,.14)*min(1.,maria);
      float halo=pow(max(0.,1.-r/3.75),3.)+.31*exp(-abs(1.-r)*5.);
      diffuseColor.rgb=mix(vec3(.56,.67,1.),pearl,disk);
      diffuseColor.a*=mix(halo,1.,disk);
    `);
  };
  const moon=new T.Sprite(material);
  moon.name='ValleyMoon';
  moon.scale.set(99,99,1);
  moon.position.set(-150,150,-260);
  moon.visible=false;
  return moon;
}

// The lanterns wake up from the small lanes out to the last ring road.
// All are on at the fixed dusk stop. At sunrise they dim in reverse order.
export function lanternLevel(t,band){
  const start=band<0?.599:.625+band*.014;
  const u=Math.min(1,Math.max(0,((t<.5?1-t:t)-start)/.055));
  return u*u*(3-2*u);
}

export function lanternLight(T, glow) {
  const options={map:glow,transparent:true,opacity:0,depthWrite:false,fog:false,blending:T.AdditiveBlending};
  const halo=new T.SpriteMaterial(options);
  halo.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=2.*vMapUv-1.;
      float d=length(p);
      float aura=max(0.,1.-d);
      float core=1.-smoothstep(.04,.24,d);
      diffuseColor.rgb=mix(vec3(1.0,.36,.085),vec3(1.,.72,.29),core);
      diffuseColor.a*=aura*aura*(.62+.26*core);
    `);
  };
  const pool=new T.MeshBasicMaterial(options);
  pool.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=2.*vMapUv-1.;
      float d=length(p);
      // Six soft bars of shade cast by the hexagonal lantern frame.
      float rail=min(abs(p.x),abs(abs(p.x)*.5-abs(p.y)*.866));
      float light=.62+.38*smoothstep(0.,.016+.068*d,rail);
      diffuseColor.rgb=mix(vec3(.97,.49,.14),vec3(1.,.24,.045),d);
      diffuseColor.a*=light*(1.-smoothstep(.04,.96,d))*(1.-.67*d);
    `);
  };
  // A small fixed material palette keeps the original shader cache keys,
  // texture and disc geometry shared, without per-object render callbacks.
  const copy=material=>{
    const variant=material.clone();
    variant.onBeforeCompile=material.onBeforeCompile;
    return variant;
  };
  const rings=Array.from({length:6},(_,i)=>({
    halo:i?copy(halo):halo,pool:i?copy(pool):pool,
    bulb:new T.MeshBasicMaterial({color:0xffe6a8}),level:-1
  }));
  const alley=[],day=new T.Color(0xffe6a8),lit=new T.Color(0xffcf72);
  function fade(light,k,haloStrength,poolStrength){
    if(light.level===k) return;
    light.level=k;
    light.bulb.color.lerpColors(day,lit,k);
    light.halo.visible=light.pool.visible=k>0;
    light.halo.opacity=haloStrength*k;
    light.pool.opacity=poolStrength*k;
  }
  let lastAlley=-1;
  function setTime(t){
    const alleyLevel=lanternLevel(t,-1);
    if(lastAlley!==alleyLevel){
      for(const light of alley) fade(light,alleyLevel,.9,.4);
      lastAlley=alleyLevel;
    }
    for(let i=0;i<rings.length;i++) fade(rings[i],lanternLevel(t,i),.92,.44);
  }
  // Pages can serve an older index during rollout. Keep its one-pair API.
  return {halo,pool,rings,alley,setTime,disc:new T.CircleGeometry(5.05,28)};
}

// One dynamic point buffer for the whole garden. The visitor can brush past
// the motes without a point covering the lens or shining through a character.
export function createFireflies(T, seeds, compact) {
  const positions=new T.BufferAttribute(new Float32Array(3*seeds.length),3).setUsage(T.DynamicDrawUsage);
  const radiance=new T.BufferAttribute(new Float32Array(2*seeds.length),2).setUsage(T.DynamicDrawUsage);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',positions);
  geometry.setAttribute('radiance',radiance);
  geometry.setDrawRange(0,0);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{maxSize:{value:compact?15:24}},
    vertexShader:`
      attribute vec2 radiance;
      uniform float maxSize;
      varying vec2 light;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float d=-p.z;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((135.+radiance.y*88.)/max(.1,d),3.,maxSize);
        light=vec2(radiance.x,radiance.y*smoothstep(1.3,3.2,d)*(1.-smoothstep(40.,96.,d)));
      }`,
    fragmentShader:`
      varying vec2 light;
      void main(){
        float r=length(gl_PointCoord*2.-1.);
        float dotLight=1.-smoothstep(.08,.24,r);
        float haze=max(0.,1.-r);
        vec3 hue=mix(vec3(.44,1.,.37),vec3(1.,.66,.13),light.x);
        gl_FragColor=vec4(hue*(1.+.62*dotLight),light.y*(dotLight+.57*haze*haze));
      }`
  });
  const lights=new T.Points(geometry,material);
  lights.name='LanternGardenFireflies';
  lights.frustumCulled=false;
  lights.visible=false;
  function update(t) {
    let count=0;
    for(const f of seeds){
      if(!f.visible) break;
      const a=t*f.speed+f.phase;
      const pulse=.5+.5*Math.sin(t*f.blink+f.phase);
      positions.setXYZ(count,f.x+Math.cos(a)*f.radius,f.y+.33*Math.sin(1.7*a)+.11*Math.cos(.9*a),
        f.z+Math.sin(a*.72)*f.radius);
      radiance.setXY(count,f.gold,.12+.88*pulse*pulse);
      count++;
    }
    geometry.setDrawRange(0,count);
    positions.needsUpdate=radiance.needsUpdate=true;
  }
  return {lights,update};
}

// A single feathered ribbon replaces the string of overlapping meteor sprites.
// Both ends are in world space, so rotating the view never bends the trail.
export function createMeteor(T,wait) {
  const head=new T.Vector3(),velocity=new T.Vector3(),direction=new T.Vector3();
  const brightness={value:0};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{head:{value:head},direction:{value:direction},brightness},
    vertexShader:`
      uniform vec3 head,direction;
      varying vec2 path;
      void main(){
        path=vec2(uv.x*106.-94.,uv.y*18.-9.);
        vec3 v=mat3(modelViewMatrix)*direction;
        vec4 p=modelViewMatrix*vec4(head,1.);
        p.xyz+=v*path.x;
        p.xy+=vec2(-v.y,v.x)*path.y/max(.001,length(v.xy));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float brightness;
      varying vec2 path;
      void main(){
        float x=path.x,y=abs(path.y);
        float fall=smoothstep(-94.,0.,x)*(1.-smoothstep(-.2,2.,x));
        float trail=fall*fall*(.94*exp(-y*1.6)+.21*exp(-y*.42));
        float flare=pow(max(0.,1.-length(path)*.11),3.);
        float spark=1.-smoothstep(.27,1.85,length(path));
        vec3 c=vec3(.39,.65,1.)*trail+vec3(1.2,1.05,.66)*(flare+spark);
        gl_FragColor=vec4(c,brightness);
      }`
  });
  const streak=new T.Mesh(new T.PlaneGeometry(1,1),material);
  streak.name='ValleyShootingStar';
  streak.frustumCulled=false;
  streak.visible=false;
  let age=0,life=0;
  function launch(camera,azimuth) {
    camera.getWorldDirection(direction);
    const side=Math.random()<.5?-1:1;
    const az=azimuth??Math.atan2(direction.z,direction.x)-side*(.14+Math.random()*.29);
    const height=.36+Math.max(0,direction.y)*.65+Math.random()*.18;
    head.set(Math.cos(az),height,Math.sin(az)).normalize().multiplyScalar(322).add(camera.position);
    velocity.set(-Math.sin(az)*side,-.33-Math.random()*.21,Math.cos(az)*side).setLength(154);
    direction.copy(velocity).normalize();
    age=0; life=1.25+Math.random()*.45;
    brightness.value=0;
    streak.visible=true;
  }
  function update(dt,camera) {
    if(!streak.visible){
      wait-=dt;
      if(wait<=0) launch(camera);
      return;
    }
    age+=dt;
    if(age>=life){
      streak.visible=false;
      wait=7+Math.random()*8;
      return;
    }
    head.addScaledVector(velocity,dt);
    brightness.value=Math.sin(Math.PI*age/life);
  }
  return {streak,launch,update};
}

// A recurring little cluster over the bandstand and the observatory. All three
// tails share a draw. Anchor the radiant once per crossing, not to the HUD.
export function createStarShower(T){
  const geometry=new T.PlaneGeometry(1,1,1,1);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
    uniforms:{age:{value:0},bearing:{value:0},strength:{value:1}},
    vertexShader:`
      uniform float age,bearing;
      varying vec2 path;
      varying float opacity;
      void main(){
        float i=float(gl_InstanceID);
        float t=clamp((age-i*.54)*.49,0.,1.);
        opacity=sin(3.14159*t);
        float a=bearing+.17*(i-1.)-.24;
        vec3 start=vec3(sin(a),.61+.125*i,-cos(a));
        vec3 dir=normalize(vec3(cos(a),-.5-.076*i,sin(a)));
        path=vec2(uv.x*97.-87.,uv.y*17.-8.5);
        vec3 ray=normalize(start)*316.+dir*(159.*t+path.x);
        vec3 v=mat3(viewMatrix)*dir;
        vec3 p=mat3(viewMatrix)*ray;
        p.xy+=vec2(-v.y,v.x)*path.y/max(.01,length(v.xy));
        gl_Position=projectionMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 path;
      varying float opacity;
      uniform float strength;
      void main(){
        float fade=smoothstep(-87.,0.,path.x)*(1.-smoothstep(-.3,2.,path.x));
        float tail=fade*fade*(.92*exp(-1.55*abs(path.y))+.23*exp(-.37*abs(path.y)));
        float dotLight=pow(max(1.-length(path)*.117,0.),3.);
        gl_FragColor=vec4(vec3(.5,.72,1.)*tail+vec3(3.,1.8,.75)*dotLight,opacity*strength);
      }`
  });
  const mesh=new T.InstancedMesh(geometry,material,3),look=new T.Vector3();
  mesh.name='ValleyMeteorShower';mesh.visible=false;mesh.frustumCulled=false;
  let last=-1;
  function frame(camera,seconds,snow){
    const cycle=Math.floor(seconds/6.8),elapsed=seconds-cycle*6.8;
    if(!mesh.visible||cycle!==last){
      camera.getWorldDirection(look);
      material.uniforms.bearing.value=Math.atan2(look.x,-look.z);
      last=cycle;
    }
    mesh.visible=elapsed<=3.12;
    material.uniforms.age.value=elapsed;
    material.uniforms.strength.value=snow?.67:1;
  }
  return {mesh,frame,release(){mesh.dispose();material.dispose();geometry.dispose();}};
}
