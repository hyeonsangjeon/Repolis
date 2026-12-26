// A view-locked sky painted in angular coordinates. The reflected camera sees
// the same moon, star field and stitches as the traveller on the mail boat.
const domeVertex = `
  varying vec3 ray;
  void main(){
    ray=position;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position.z=gl_Position.w;
  }
`;

const domeFragment = `
  varying vec3 ray;
  uniform vec2 moon;
  uniform sampler2D grain;
  uniform float time,reveal,letters,winter,trail;
  float ink(vec2 p){return texture2D(grain,p).r;}
  void main(){
    vec2 p=ray.xy/max(.20,-ray.z);
    float h=max(0.,p.y);
    vec3 rose=mix(vec3(1.,.65,.45),vec3(1.,.65,.64),winter);
    vec3 color=mix(rose,vec3(.57,.40,.71),smoothstep(-.02,.155,h));
    color=mix(color,vec3(.17,.21,.52),smoothstep(.06,.34,h));
    color=mix(color,vec3(.035,.06,.23),smoothstep(.24,.74,h));
    color+=vec3(.18,.086,.08)*exp(-2.3*abs(p.x)-5.*h);
    color-=reveal*vec3(.11,.066,.06)*smoothstep(.04,.32,h);

    // Overlapping folds of light and the fine rays along their lower edges.
    float x=p.x+sin(time*.083)*.039;
    float fold=.39+.125*sin(5.2*x+time*.14)+.048*sin(11.*x+.6);
    float arcs=h-fold;
    float r=ink(vec2(x*.94,.014*time+arcs*.063));
    float strand=ink(vec2(x*.18,.033*arcs-time*.007));
    float light=exp(-max(arcs,0.)*7.+min(arcs,0.)*52.);
    float colorShift=.5+.5*sin(x*8.+time*.08);
    vec3 veil=mix(vec3(.37,.16,.58),vec3(.02,.64,.57),colorShift);
    float gain=(.35+.2*letters+.32*reveal)*(1.-.76*reveal*exp(-26.*p.x*p.x));
    color+=veil*light*(.27+strand*.58+r*.27)*gain;
    color+=vec3(.02,.29,.48)*exp(-17.*abs(arcs-.10+.11*sin(5.*x)))*gain;

    // Two layers of salmon edges and violet shadows below the aurora.
    if(h<.30){
      vec2 q=vec2(p.x+time*.003,h+.012*sin(p.x*9.));
      float cloud=ink(q*vec2(.05,.19))*.60+ink(q*vec2(.11,.47))*.26+ink(q*vec2(.28,.73))*.14;
      cloud+=.14*sin(h*30.+sin(p.x*7.)*.6)-1.65*abs(h-.09);
      float band=smoothstep(.43,.55,cloud)*(1.-smoothstep(.14,.28,h));
      color=mix(color,mix(vec3(1.,.71,.61),vec3(.34,.25,.58),smoothstep(.01,.20,h)),.52*band);
      color+=vec3(.24,.115,.065)*band*exp(-21.*abs(cloud-.535));
    }

    // A warm crescent with a thin rim of earthshine.
    vec2 m=(p-moon)/.048;
    float d=length(m),shade=length(m-vec2(.42,.28));
    color+=vec3(.31,.19,.08)*(exp(-.79*d)+.41*exp(-2.1*abs(d-1.)));
    float edge=1.-smoothstep(.976,1.024,d);
    vec3 pearl=mix(vec3(1.,.72,.32),vec3(1.,1.,.95),.82+.43*m.y);
    vec3 face=mix(color,vec3(.27,.23,.47),.42)+.21*smoothstep(.83,1.,d);
    color=mix(color,mix(face,pearl,smoothstep(.919,.956,shade)),edge);

    // A short travelling brushstroke. Reduced motion never enters this path.
    if(trail>0.&&trail<1.){
      vec2 s=p-vec2(-.36+trail*.49,.327-trail*.19);
      float along=.92*s.x-.39*s.y;
      float crossTrack=.39*s.x+.92*s.y;
      float tail=exp(min(along,0.)*23.-max(along,0.)*530.-abs(crossTrack)*740.);
      color+=vec3(1.,.89,.60)*(tail+exp(-length(s)*205.))*sin(trail*3.14159);
    }

    // The palette above is display-referred. Linear targets (e.g. water) need
    // the same conversion as the rest of the scene before sampling it.
    color+=(ink(gl_FragCoord.xy/128.)-.5)*.011;
    gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(2.2)),1.);
    #include <colorspace_fragment>
  }
`;

// Each stroke starts at a bright point. The gaps between vertices are filled
// with smaller sparks, like stitches along each courier’s thread.
const patterns={
  cat:[
    [-74,4, -75,78, -35,50, 0,54, 35,50, 75,78, 74,4, 79,-18,
      67,-45, 37,-63, 0,-69, -37,-63, -67,-45, -79,-18, -74,4],
    [-49,4, -38,12, -27,5], [27,5, 38,12, 49,4],
    [-16,-23, -9,-24, 0,-16, 9,-24, 16,-23], [0,-16, 0,-9],
    [-57,-15, -98,-7], [-55,-25, -98,-34], [57,-15, 98,-7], [55,-25, 98,-34]
  ],
  bird:[
    [-36,6, -52,37, -56,81, -24,63, -4,39, 10,15, 25,28, 43,36,
      59,33, 70,19, 93,11, 70,4, 55,-16, 27,-36, -1,-40, -28,-27,
      -83,-66, -68,-35, -100,-21, -36,6],
    [-48,32, -73,45, -60,16, -36,6],
    [-29,38, -15,14], [50,16], [85,8, 79,-19],
    [57,-24, 99,-15, 105,-43, 63,-52, 57,-24, 81,-35, 99,-15]
  ],
  flower:[]
};
const petals=patterns.flower;
function petal(angle,r){
  return [r*Math.sin(angle),22+r*Math.cos(angle)];
}
for(let i=0;i<6;i++){
  const a=i*Math.PI/3;
  petals.push([...petal(a-.44,18),...petal(a-.40,42),...petal(a-.24,59),...petal(a,66),
    ...petal(a+.24,59),...petal(a+.40,42),...petal(a+.44,18)]);
}
petals.push([0,22], [0,-44, -8,-67, 0,-91],
  [-8,-67, -31,-49, -58,-45, -43,-64, -24,-71, -8,-67],
  [-4,-79, 14,-60, 50,-52, 35,-71, 13,-81, -4,-79]);

const starsVertex = `
  attribute vec4 star;
  attribute vec2 corner;
  uniform float time,reveal;
  uniform vec2 moon;
  uniform vec3 wish;
  varying vec2 local;
  varying vec4 light;
  void main(){
    local=corner;
    float phase=star.w;
    bool chosen=false;
    float flicker=.73+.27*sin(time*(1.+star.z*.2)+star.z*24.);
    float scale=1.,alpha=flicker;
    if(phase>=0.){
      float appear=smoothstep(phase-.035,phase+.009,reveal);
      float flare=exp(-65.*abs(reveal-phase-.006));
      // One soft glimmer travels along the completed picture.
      flare+=.48*smoothstep(.91,1.,reveal)*exp(-24.*abs(mod(time*.13,1.6)-phase));
      if(wish.z>=0.){
        float gap=distance(position.xy,wish.xy);
        float elapsed=time-wish.z;
        chosen=gap<.0001&&star.y>1.;
        flare+=.84*exp(-64.*abs(gap-elapsed*.42));
      }
      scale=appear*(1.+flare*.73);
      alpha=appear*(.73+.27*flicker+flare);
    }else{
      alpha*=smoothstep(.046,.056,distance(moon,position.xy));
      alpha*=1.-.86*reveal*(1.-smoothstep(.17,.26,length(position.xy-vec2(0.,.349))));
    }
    light=vec4(chosen?3.:star.y,alpha,flicker,phase);
    vec3 p=position;
    p.xy+=corner*(chosen?.048+.012*exp(-6.*(time-wish.z)):star.x*scale);
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
    gl_Position.z=gl_Position.w;
  }
`;

const starsFragment = `
  varying vec2 local;
  varying vec4 light;
  uniform vec3 thread;
  void main(){
    float d=length(local);
    float a=0.;
    vec3 tint=vec3(1.,.80,.40);
    if(light.x>2.5){
      float angle=abs(mod(atan(local.x,local.y+.00001)+.6283185,1.256637)-.6283185);
      float edge=d*(cos(angle)+2.72*sin(angle));
      a=1.-smoothstep(.4,.47,edge)+.64*exp(-d*4.4)+.34*(1.-smoothstep(.012,.047,abs(d-.51)));
      tint=mix(vec3(1.,.64,.12),vec3(1.,.96,.56),1.-smoothstep(.04,.19,d));
    }else if(light.x<1.){
      tint=light.w>=0.?thread:light.x<.5?vec3(.80,.91,1.):tint;
      a=1.-smoothstep(.13,.82,d);
    }else{
      vec2 q=abs(local);
      float crossRay=max(q.x*.89,q.y)+min(q.x,q.y)*5.;
      float lens=exp(-d*4.)*(1.-smoothstep(.7,1.,d));
      a=(1.-smoothstep(.055,.18,d))+.68*lens+.88*(1.-smoothstep(.09,.83,crossRay))*light.z;
      if(light.w>=0.)tint=thread;
      else if(light.x<1.5)tint=vec3(.61,.85,1.);
      tint=mix(tint,vec3(1.),1.-smoothstep(.015,.105,d));
    }
    gl_FragColor=vec4(tint*tint,clamp(a*light.y,0.,1.));
    #include <colorspace_fragment>
  }
`;

function glints(T){
  const vertices=[],stars=[],corners=[],indices=[];
  function put(x,y,size,hue,seed,start=-1){
    const n=vertices.length/3;
    for(let k=0;k<4;k++){
      vertices.push(x,y,-1);
      stars.push(size,hue,seed,start);
    }
    corners.push(-1,-1,1,-1,1,1,-1,1);
    indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  function finish(){
    const geometry=new T.BufferGeometry();
    for(const [name,list,width] of [['position',vertices,3],['corner',corners,2],['star',stars,4]]){
      geometry.setAttribute(name,new T.Float32BufferAttribute(list,width));
    }
    geometry.setIndex(indices);
    return geometry;
  }
  return {put,finish,count:()=>indices.length};
}

function drawPattern(batch,strokes){
  let length=0;
  const marks=[],seen=new Set();
  for(const row of strokes)for(let i=0;i<row.length;i+=2){
    const x=row[i],y=row[i+1];
    if(i){
      const ax=row[i-2],ay=row[i-1],steps=Math.round(Math.hypot(x-ax,y-ay)/2.32);
      for(let j=1;j<steps;j++){
        const t=j/steps;
        marks.push([ax+(x-ax)*t,ay+(y-ay)*t,.00254,.8,length++]);
      }
    }
    const key=Math.round(x)+','+Math.round(y);
    if(!seen.has(key)){
      const radius=row.length===2?.027:row.length>=10?.019:.011;
      marks.push([x,y,radius,2,length++]);seen.add(key);
    }
  }
  // Wait for the pan up from the wharf before stitching the upper points.
  for(const [x,y,r,hue,n] of marks)batch.put(x*.00192,.349+y*.00192,r,hue,n*.38%1,.32+.62*n/length);
  return marks.filter(m=>m[3]===2).map(([x,y])=>({x:x*.00192,y:.349+y*.00192}));
}

export function buildMailSky(T,{scene,compact,reduced,winter}){
  let seed=15027;
  function random(){
    seed=Math.imul(1664525,seed)+1013904223|0;
    return (seed>>>0)/4294967296;
  }
  const grain=new T.DataTexture(new Uint8Array(128*128*4),128,128);
  for(let i=0;i<grain.image.data.length;i+=4)grain.image.data[i]=Math.floor(random()*256);
  grain.minFilter=grain.magFilter=T.LinearFilter;
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.needsUpdate=true;
  const root=new T.Group();
  root.name='MailSky';
  scene.add(root);
  const uniforms={
    wish:{value:new T.Vector3(0,0,-1)},
    moon:{value:new T.Vector2(.092,.235)},grain:{value:grain},reveal:{value:0},
    time:{value:0},letters:{value:0},winter:{value:winter?1:0},trail:{value:0},thread:{value:new T.Vector3()}
  };
  const domeMaterial=new T.ShaderMaterial({
    uniforms,vertexShader:domeVertex,fragmentShader:domeFragment,side:T.BackSide,depthWrite:false,fog:false
  });
  const starMaterial=new T.ShaderMaterial({
    uniforms,vertexShader:starsVertex,fragmentShader:starsFragment,
    depthWrite:false,fog:false,transparent:true,blending:T.AdditiveBlending
  });
  function mesh(geometry,material,order){
    const item=new T.Mesh(geometry,material);
    item.frustumCulled=false;
    item.renderOrder=order;
    root.add(item);
    return item;
  }
  const dome=mesh(new T.BoxGeometry(2,2,2),domeMaterial,1500);
  const field=glints(T);
  for(let i=0;i<(compact?940:1950);i++){
    const x=(random()-.5)*(compact?1.94:2.86),y=.075+random()*.91;
    const size=random(),warm=random()>.56;
    const ray=size>.955;
    field.put(x,y,ray?.009+.017*random():.001+.0026*size,ray?(warm?2:1):(warm?.8:0),random());
  }
  const background=mesh(field.finish(),starMaterial,-1500);
  const paths=glints(T),ranges=new Map(),pins=new Map();
  for(const [id,strokes] of Object.entries(patterns)){
    const first=paths.count();
    pins.set(id,drawPattern(paths,strokes));
    ranges.set(id,[first,paths.count()-first]);
  }
  const figure=mesh(paths.finish(),starMaterial,-1499);
  figure.visible=false;
  function update(time,litMask,progress,pattern){
    const t=reduced?0:time;
    const f=Math.min(1,Math.max(0,progress||0));
    const lift=Math.min(1,f*2.4),ease=lift*lift*(3-2*lift);
    uniforms.time.value=t;
    uniforms.reveal.value=f;
    uniforms.letters.value=((litMask&1)+(litMask>>1&1)+(litMask>>2&1))/3;
    uniforms.moon.value.set(.092+.128*ease,.235+.245*ease);
    uniforms.trail.value=f?0:Math.min(1,Math.max(0,(t%12.5-3.1)*.82));
    const range=ranges.get(pattern);
    figure.visible=!!range&&f>.285;
    if(figure.visible){
      const tint=uniforms.thread.value;
      if(pattern==='bird')tint.set(1,.54,.49);
      else if(pattern==='flower')tint.set(1,.78,.21);
      else tint.set(.48,.87,1);
      figure.geometry.setDrawRange(range[0],range[1]);
    }
  }
  function dispose(){
    root.removeFromParent();
    for(const item of [dome,background,figure])item.geometry.dispose();
    domeMaterial.dispose();starMaterial.dispose();grain.dispose();
  }
  function choose(point){
    if(!point)uniforms.wish.value.z=-1;
    else uniforms.wish.value.set(point.x,point.y,reduced?0:uniforms.time.value);
  }
  return {root,update,dispose,pins,choose};
}
