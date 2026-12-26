// Paper lanterns rise from the quays of the night set. One
// instance batch folds the paper, one draws the light and the windblown foil.
// No textures or lights are added to either the town or the postcard renderer.
const {sin,cos,PI}=Math,turn=2*PI;
const silk=[0xee3457,0x11c8ac,0xff962f,0x9f77ff,0x169cea,0xff5d97];
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>{const s=clamp(n);return s*s*(3-2*s);};

function paperShape(T){
  const pos=[],colors=[],index=[],paint=new T.Color();
  const gold=0xffce66,sun=0xfff3ac,amber=0xff7a15,frame=0x701d3f;
  // The fourth channel is the amount of light passing through coloured silk.
  function facet(ink,stain,a,b,c,d){
    const i=pos.length/3;
    paint.setHex(ink);
    for(const p of d?[a,b,c,d]:[a,b,c]){
      pos.push(...p);
      colors.push(paint.r,paint.g,paint.b,stain);
    }
    index.push(i,i+1,i+2);
    if(d)index.push(i,i+2,i+3);
  }
  for(let i=0;i<6;i++){
    const a=(i-.5)*PI/3,b=a+PI/3;
    const L=(r,y)=>[sin(a)*r,y,cos(a)*r];
    const R=(r,y)=>[sin(b)*r,y,cos(b)*r];
    const mid=a+PI/6;
    const C=(r,y,x=0)=>[sin(mid)*r+cos(mid)*x,y,cos(mid)*r-sin(mid)*x];
    const band=(ink,stain,r,y,R2,Y)=>facet(ink,stain,L(r,y),R(r,y),R(R2,Y),L(R2,Y));
    // Creased crown, gilded eaves and a hot four-point cutout in each facet.
    facet(gold,0,L(.092,.485),R(.092,.485),[0,.63,0]);
    band(0x240326,i%2?.45:.92,.382,.336,.09,.488);
    band(gold,0,.387,.295,.382,.336);
    const top=C(.356,.301),bottom=C(.313,-.319),left=L(.455,.009),right=R(.455,.009);
    const center=C(.415,.018);
    facet(0x320218,.92,L(.387,.295),left,top);
    facet(0x360817,.68,right,R(.387,.295),top);
    facet(0x2a0820,.58,left,L(.323,-.315),bottom);
    facet(0x71091f,.88,R(.323,-.315),right,bottom);
    facet(amber,.24,top,right,center);
    facet(0xffb84b,.08,top,center,left);
    facet(0xffdd5f,0,bottom,left,center);
    facet(0xff9739,.13,bottom,center,right);
    // The core is a smaller, raised paper diamond.
    facet(sun,0,C(.401,.205),C(.439,.005,-.075),C(.396,-.212),C(.439,.005,.075));
    band(gold,0,.317,-.358,.323,-.315);
    band(0x340c26,i%2?.84:.52,.20,-.464,.317,-.358);
    band(frame,0,.202,-.51,.20,-.464);
    facet(sun,0,L(.202,-.51),R(.202,-.51),[0,-.527,0]);
  }
  // Ribbon streamers and one dangling lozenge.
  for(const s of [-1,1]){
    facet(0x540e23,.81,[s*.22,-.44,0],[s*.11,-.44,0],[s*.17,-.662,0],[s*.254,-.68,0]);
    facet(0x712519,.95,[s*.254,-.68,0],[s*.17,-.662,0],[s*.13,-.745,0],[s*.23,-.797,0]);
  }
  facet(gold,0,[-.016,-.52,0],[.016,-.52,0],[.016,-.73,0],[-.016,-.73,0]);
  facet(sun,0,[0,-.70,0],[.077,-.809,0],[0,-.957,0],[-.077,-.809,0]);
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('paint',new T.Float32BufferAttribute(colors,4));
  g.setIndex(index);
  return g;
}

const paperVertex=`
  attribute vec4 where,wind,paint;
  attribute vec3 dye;
  varying vec3 lit;
  void main(){
    vec3 v=position;
    v.x+=wind.w*max(0.,-v.y-.47);
    v.xz=mat2(wind.x,wind.y,-wind.y,wind.x)*v.xz;
    v.x-=wind.z*v.y;
    vec3 p=where.xyz+where.w*v;
    lit=paint.rgb+paint.a*dye;
    lit=mix(lit,vec3(.46,.17,.38),.34*smoothstep(14.,37.,-p.z));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    if(cameraPosition.y<0.)gl_Position=vec4(2.,2.,2.,1.);
  }
`;
const paperFragment=`
  varying vec3 lit;
  void main(){
    gl_FragColor=vec4(lit,1.);
    #include <colorspace_fragment>
  }
`;

const gleamVertex=`
  attribute vec4 where;
  attribute vec3 radiance;
  varying vec2 p;
  varying vec4 glow;
  void main(){
    vec4 view=modelViewMatrix*vec4(where.xyz,1.);
    view.xy+=abs(where.w)*position.xy;
    gl_Position=projectionMatrix*view;
    if(cameraPosition.y<0.)gl_Position=vec4(2.,2.,2.,1.);
    p=position.xy;
    glow=vec4(radiance,where.w);
  }
`;
const gleamFragment=`
  varying vec2 p;
  varying vec4 glow;
  void main(){
    vec2 a=abs(p);
    float r=max(0.,1.-length(p));
    float gleam=r*r*(.35+.57*r);
    if(glow.w>0.)gleam+=1.-smoothstep(.12,1.,max(a.x*1.36,a.y)+min(a.x,a.y)*1.8);
    gl_FragColor=vec4(glow.rgb,gleam);
    #include <colorspace_fragment>
  }
`;

export function buildRegatta(T,{scene,reduced,compact}){
  const root=new T.Group();root.name='Starlight Post · lantern regatta';
  const floats=[];
  let seed=45283;
  function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296;}
  // Each pair shares a flight time; offset the opposite bank. The two inner
  // streams lift beyond the traced stars, then curl away from the crescent.
  const inner=-6.8;
  function lane(x,z,base,rise,size,phase,rounds,color){
    for(const s of [-1,1]){
      const angle=rand()*turn;
      floats.push({s,x,z,base,rise,size:size*(.88+.24*rand()),phase:(phase+(s>0?.19:0))%1,
        rounds,angle,color:silk[(color+(s>0?2:0))%silk.length]});
    }
  }
  lane(4.56,4.41,1.46,5.73,.65,.51,3,0);
  lane(4.01,1.80,1.58,7.34,.58,.12,2,1);
  if(!compact)lane(4.86,2.60,1.5,6.56,.47,.85,2,3);
  lane(4.34,-.32,1.42,9.2,.82,.71,2,2);
  lane(4.35,-2.62,1.82,11.09,.66,.30,2,4);
  if(!compact)lane(4.9,-4.8,1.68,12.3,.76,.64,3,1);
  lane(4.25,inner,3.18,12.0,.86,.13,2,0);
  lane(4.31,inner,3.18,12.0,.63,.40,2,2);
  lane(4.39,inner,3.18,12.0,1.03,.66,2,4);
  lane(4.27,inner,3.18,12.0,.79,.91,2,5);
  const distant=compact?5:8;
  for(let k=0;k<distant;k++){
    lane(.91+rand()*3.08,-15-rand()*5,3.28,3.47,.29+rand()*.27,k/distant,2,k);
  }

  function batch(geometry,count,vertexShader,fragmentShader,additive){
    geometry.instanceCount=count;
    const material=new T.ShaderMaterial({vertexShader,fragmentShader,transparent:additive,
      blending:additive?T.AdditiveBlending:T.NormalBlending,depthWrite:!additive,side:additive?T.FrontSide:T.DoubleSide});
    const mesh=new T.Mesh(geometry,material);
    mesh.frustumCulled=false;
    root.add(mesh);
    return (name,n,dynamic=true)=>{
      const attr=new T.InstancedBufferAttribute(new Float32Array(count*n),n);
      if(dynamic)attr.setUsage(T.DynamicDrawUsage);
      geometry.setAttribute(name,attr);return attr;
    };
  }
  const paper=batch(paperShape(T),floats.length,paperVertex,paperFragment,false);
  const where=paper('where',4),wind=paper('wind',4),dye=paper('dye',3,false);
  const quad=new T.InstancedBufferGeometry();
  quad.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0],3));
  quad.setIndex([0,1,2,0,2,3]);
  const flecks=compact?2:4;
  const haze=batch(quad,floats.length*(flecks+1),gleamVertex,gleamFragment,true);
  const glow=haze('where',4),tint=haze('radiance',3,false);
  const color=new T.Color();
  for(let i=0;i<floats.length;i++){
    color.setHex(floats[i].color);dye.setXYZ(i,color.r,color.g,color.b);
    tint.setXYZ(i,.72+.18*color.r,.12+.14*color.g,.024+.13*color.b);
    for(let j=1;j<=flecks;j++)tint.setXYZ(i+j*floats.length,1,.54+.26*rand(),.18);
  }

  function update(seconds){
    const t=reduced?0:seconds%36/36;
    for(let i=0;i<floats.length;i++){
      const {x,z,base,rise,size,s,phase,angle,rounds}=floats[i];
      const a=t*turn+angle,u=(phase+t*rounds)%1;
      const y=base+rise*u+.054*sin(7*a);
      const near=z>-10;
      const drift=z===inner ? .12*sin(6*a)+.07*sin(9*a) : .43*sin(a*3)+.13*sin(a*9);
      const curl=s>0&&near&&z<0 ? 1.62*smooth((u-.38)/.18) : 0;
      const X=s*(x+drift+curl);
      const scale=size*smooth(u/.10)*smooth((1-u)/.13);
      const yaw=.23*sin(5*a)+.19*cos(3*a);
      where.setXYZW(i,X,y,z,scale);
      wind.setXYZW(i,cos(yaw),sin(yaw),.087*sin(8*a),.32*sin(10*a));
      glow.setXYZW(i,X,y,z+scale*.49,-scale*(1.17+.09*sin(11*a)));
      for(let j=1;j<=flecks;j++){
        const k=i+j*floats.length;
        const p=(u*4+j*.267)%1;
        const q=a*6+j*9.3;
        const r=scale*(near?.149:.179)*sin(p*PI)*(.75+.25*sin(19*a+j));
        glow.setXYZW(k,X+.63*sin(q+p*2.),y-scale*(.66+p*2.25),z+.4*cos(q),r);
      }
    }
    where.needsUpdate=wind.needsUpdate=glow.needsUpdate=true;
  }
  function dispose(){
    root.removeFromParent();
    for(const part of root.children){part.geometry.dispose();part.material.dispose();}
    root.clear();
  }
  update(0);scene.add(root);
  return {root,update,dispose};
}
