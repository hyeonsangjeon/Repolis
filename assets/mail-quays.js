// The towpath, houses and bridge form one vertex-painted set. The little
// haloes are a second batch, shared by the direct view and its reflection.
const {sin,cos,PI}=Math, tau=2*PI;
const ink=0x241b39, plum=0x482740, bronze=0xa45235, gold=0xffb443,
  butter=0xffe885, pearl=0xfffae3, fir=0x16364a, jade=0x23685f;
const fronts=[
  // Limewash, shutters, awning, tile
  [0xe87563,0x196477,0xbc2f4d,0x8a3751],[0xe3b264,0xb43e43,0x167c7f,0x384267],
  [0x72babc,0x2c4c67,0xd54752,0x8c3a51],[0xe1a081,0x27756a,0xb84435,0x3b4272],
  [0xb691bc,0x733153,0xd76846,0x30546b],[0xa5c2a3,0x316776,0x9a3457,0x743655]
];
const flowers=[0xff5861,0xffb69e,0xff637f,0xffbb56,0xf32e67];
const glass=[0xffc552,0xffe595,0xf19a53,0x665080,0xffce85];
const trim=[0xd58169,0xfcc27c,0x9e838d,0xd59c88];

function workshop(T,root,uniforms){
  const p=[],rgb=[],marks=[],faces=[],sprites=[],tints=[],quads=[],sizes=[],color=new T.Color();
  const identity=(x,y,z)=>[x,y,z];
  let world=identity;
  function frame(local=identity){world=local;}
  function vertex(c,v,light,mark){
    color.setHex(c);
    p.push(...world(...v));
    rgb.push(color.r*light,color.g*light,color.b*light);marks.push(mark);
  }
  // Quads shade from the lower (a,b) edge to the upper (c,d) edge.
  function face(color,a,b,c,d,low=1,high=low,mark=0){
    const i=marks.length;
    vertex(color,a,low,mark);vertex(color,b,low,mark);vertex(color,c,high,mark);
    faces.push(i,i+1,i+2);
    if(d){vertex(color,d,high,mark);faces.push(i,i+2,i+3);}
  }
  function panel(c,x,y,z,w,h,low=1,high=low,mark=0){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;
    face(c,[l,b,z],[r,b,z],[r,t,z],[l,t,z],low,high,mark);
  }
  function beam(c,x,y,X,Y,z,w,shade=1){
    const a=(X-x)*.5*w/Math.hypot(Y-y,X-x),b=(Y-y)*.5*w/Math.hypot(Y-y,X-x);
    face(c,[x+b,y-a,z],[X+b,Y-a,z],[X-b,Y+a,z],[x-b,y+a,z],shade);
  }
  function box(c,x,y,z,w,h,depth,shade=1){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+depth/2,k=z-depth/2;
    panel(c,x,y,f,w,h,shade*.72,shade);
    face(c,[l,b,k],[r,b,k],[r,t,k],[l,t,k],shade*.52,shade*.75);
    for(const a of [l,r])face(c,[a,b,f],[a,b,k],[a,t,k],[a,t,f],shade*.42,shade*.66);
    face(c,[l,t,f],[r,t,f],[r,t,k],[l,t,k],shade*1.2);
    face(c,[l,b,f],[r,b,f],[r,b,k],[l,b,k],shade*.33);
  }
  function disk(c,x,y,z,r,n=10,inner=r,mark=0){
    const first=marks.length;
    vertex(c,[x,y,z],1,mark);
    for(let i=0;i<n;i++){
      const a=tau*i/n,d=i%2?inner:r;
      vertex(c,[x+sin(a)*d,y+cos(a)*d,z],.82,mark);
      faces.push(first,first+i+1,first+(i+1)%n+1);
    }
  }
  function bud(c,x,y,z,r,h=r){
    const top=[x,y+h,z],bottom=[x,y-h,z],a=[x+r,y,z],b=[x,y,z+r],d=[x-r,y,z];
    face(c,a,b,top,null,.94,1.26);face(c,b,d,top,null,.56,1);
    face(c,a,b,bottom,null,.9,.41);face(c,b,d,bottom,null,.58,.18);
  }
  function glow(c,x,y,z,w,h=w,mark=0){
    const i=sprites.length/3,point=world(x,y,z);
    color.setHex(c);
    for(const side of [-1,1])for(const up of [-1,1]){
      sprites.push(...point);tints.push(color.r,color.g,color.b,mark);
      sizes.push(side*w,up*h);
    }
    quads.push(i,i+2,i+3,i,i+3,i+1);
  }
  function finish(){
    const geometry=new T.BufferGeometry(),material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geometry.setAttribute('wick',new T.Int8BufferAttribute(marks,1));
    geometry.setIndex(faces);
    material.customProgramCacheKey=()=>'letter-quays-v1';
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms);
      shader.vertexShader='uniform vec3 stations; uniform float wickTime; attribute float wick;\n'+
        shader.vertexShader.replace('#include <color_vertex>',`
          #include <color_vertex>
          if(wick<0.)vColor.rgb*=1.+.052*sin(wickTime+floor(position.z)*2.+floor(position.x));
          if(wick==0.)vColor.rgb*=mix(vec3(.92,.71,.68),vec3(.54,.5,.78),
            smoothstep(1.7,6.8,position.y));
          if(wick>0.) {
            float on=wick<1.5?stations.x:wick<2.5?stations.y:stations.z;
            vColor.rgb=mix(vColor.rgb*.42, vColor.rgb*1.33+vec3(.15,.09,.06),on);
          }
        `);
    };
    const mesh=new T.Mesh(geometry,material);
    mesh.name='Petite Venise · lamplit quays';root.add(mesh);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(sprites,3));
    g.setAttribute('tint',new T.Float32BufferAttribute(tints,4));
    g.setAttribute('halfSize',new T.Float32BufferAttribute(sizes,2));
    g.setIndex(quads);
    const haze=new T.ShaderMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,uniforms,
      vertexShader:`
        uniform vec3 stations;
        uniform float wickTime;
        attribute vec4 tint;
        attribute vec2 halfSize;
        varying vec2 st;
        varying vec4 vTint;
        void main(){
          vec4 eye=modelViewMatrix*vec4(position,1.);
          st=sign(halfSize);
          float level=.32+.05*sin(wickTime*1.4+position.x*.67+position.z);
          float lit=tint.a<1.5?stations.x:tint.a<2.5?stations.y:stations.z;
          if(tint.w>0.)level=.17+.51*lit;
          vTint=vec4(tint.rgb,level*smoothstep(-69.,-9.,eye.z));
          eye.xy+=halfSize*(tint.w>0.?(.75+.5*lit):1.);
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`
        varying vec2 st;
        varying vec4 vTint;
        void main(){
          float t=max(0.,1.-length(st));
          gl_FragColor=vec4(vTint.rgb,vTint.a*t*t*(.65+.6*t*t));
          #include <colorspace_fragment>
        }`
    });
    haze.forceSinglePass=true;
    const bloom=new T.Mesh(g,haze);
    bloom.name='Petite Venise · candlelight';bloom.frustumCulled=false;root.add(bloom);
    // The shader hook retains the uniforms. Don't keep the staging arrays
    // reachable through that closure once the typed buffers are installed.
    for(const data of [p,rgb,marks,faces,sprites,tints,quads,sizes])data.length=0;
  }
  return {frame,face,panel,beam,box,disk,bud,glow,finish};
}

function posies(b,x,y,z,w,index,count){
  const {box,bud,disk}=b;
  box(bronze,x,y,z,w,.165,.21);
  box(gold,x,y+.075,z,w+.045,.035,.235,.72);
  const r=w/count;
  for(let i=0;i<count;i++){
    const u=x+r*(i+.5)-w/2,v=y+.145+.065*sin(i*3.9+index);
    bud(i%2?jade:0x459256,u,v,z+.054,.78*r,.18);
    if(count>=5&&i%2===0){
      disk(flowers[(i*3+index)%5],u+.044,v+.101,z+.221,.125,10,.075);
      disk(butter,u+.044,v+.101,z+.227,.041,5);
      bud(jade,u-.068,v-.017,z+.193,.105,.15);
    }else bud(flowers[(i*3+index)%5],u+.044,v+.067,z+.166,.55*r,.091);
  }
}

function windowFrame(b,x,y,z,paint,index,detailed){
  const {panel,face,glow,beam,disk}=b,c=glass[index%glass.length];
  panel(ink,x,y,z,1.05,1.45);
  panel(0xa45438,x,y,z+.015,.915,1.34);
  panel(c,x,y,z+.027,.84,1.22,.66,1.35,-1);
  if(detailed&&index%2===0){
    // Parted curtains in just a few of the upper windows.
    for(const s of [-1,1]){
      const a=x+s*.42,u=x+s*.329;
      face(0xffac70,[a,y-.035,z+.033],[u,y-.035,z+.033],[x+s*.068,y+.61,z+.033],[a,y+.61,z+.033],.58,1.25);
      face(0xff9463,[a,y-.6,z+.033],[x+s*.185,y-.6,z+.033],[u,y-.04,z+.033],[a,y-.04,z+.033],.91,.47);
      panel(bronze,x+s*.348,y-.042,z+.035,.136,.06);
    }
  }else if(detailed&&c!==glass[3]){
    // A sleeping cat on the sill, just behind the mullions.
    disk(ink,x+.21,y-.461,z+.031,.18,8);
    disk(ink,x+.184,y-.218,z+.032,.139,8);
    for(const s of [-1,1])face(ink,[x+.181,y-.141,z+.033],[x+.18+s*.119,y-.181,z+.033],
      [x+.18+s*.117,y-.018,z+.033]);
  }
  panel(plum,x,y+.14,z+.048,.95,.055);
  panel(plum,x,y,z+.048,.056,1.22);
  if(detailed)panel(bronze,x,y-.34,z+.05,.94,.04);
  if(c!==glass[3])glow(0xff9c31,x,y,z+.18,1.27,1.23);
  for(const s of [-1,1]){
    const u=x+s*.74;
    panel(paint,u,y,z+.06,.36,1.36,.58,1);
    for(const v of [-.44,.44])panel(ink,u,y+v,z+.068,.345,.065);
    if(detailed)beam(0xe09b58,u-s*.13,y-.39,u+s*.13,y+.39,z+.072,.042);
  }
  if(detailed||index%3===1)posies(b,x,y-.687,z+.14,1.18,index,5);
  else b.box(bronze,x,y-.75,z+.065,1.23,.125,.22);
}

function shop(b,w,s,index,detailed){
  const {box,panel,face,glow,disk}=b,x=-w*.279,side=w*.15,d=w*.513;
  panel(ink,x,1.19,.043,1.29,2.38);
  panel(s[1],x,1.14,.055,1.079,2.28);
  panel(plum,x,.51,.065,.847,.653);
  panel(s[1],x,.51,.077,.739,.559);
  panel(butter,x,1.58,.065,.78,.87,.55,1.4,-1);
  panel(plum,x,1.58,.068,.783,.046);
  panel(plum,x,1.58,.071,.054,.88);
  disk(gold,x-.4,.935,.1,.06,6);
  box(trim[2],x,.078,.24,1.53,.156,.496);
  box(plum,side,1.26,.07,d,1.735,.253);
  panel(0xffb15a,side,1.261,.201,d-.139,1.548,.31,1.24,-1);
  if(detailed){
    panel(plum,side,.887,.216,d-.114,.076);
    for(let i=-1;i<=1;i++){
      const u=side+.657*i;
      if(index%2===1){
        const h=.268+i*.08;
        panel(plum,u,1.869-h*.5,.208,.023,h);
        disk(0x713d32,u,1.823-h,.211,.134,8);
        disk(pearl,u,1.776-h,.216,.107,8);
        panel(0x814238,u,1.035,.213,.509,.218);
        panel(0xe87f59,u,1.121,.214,.552,.056);
      }else{
        // Books, spines and gilded labels on the bookseller's counter.
        for(let k=0;k<4;k++){
          const v=u+(k-1.5)*.127,h=.241+.166*(1+sin(i*7+k*4.1));
          panel([plum,jade,bronze,ink][k],v,.924+h*.5,.21,.117,h);
          panel(gold,v,.993,.215,.094,.033);
        }
      }
    }
  }
  for(let i=-1;i<=1;i++)panel(bronze,side+i*d*.244,1.28,.235,.067,1.57);
  panel(bronze,side,1.68,.237,d-.14,.054);
  box(bronze,side,.46,.147,d+.092,.145,.36);
  glow(0xffad52,side,1.46,.4,d*.84,1.42);
  if(detailed)posies(b,side,.602,.29,d-.03,index,10);
  const n=detailed?9:7;
  for(let j=0;j<n;j++){
    const u=side+((j+.5)/n-.5)*(d+.28),r=(d+.28)/n/2,c=j%2?0xffdab1:s[2];
    face(c,[u-r,2.073,.818],[u+r,2.073,.818],[u+r,2.47,.02],[u-r,2.47,.02],.87,.56);
    panel(c,u,1.999,.818,2*r,.15,.77,.97);
    face(c,[u-r,1.925,.818],[u+r,1.925,.818],[u,1.825,.818],null,.77,.59);
  }
}

function house(b,side,center,index,winter,compact){
  const {frame,panel,face,box,beam,disk}=b;
  const style=fronts[(index+(side>0?2:0))%fronts.length],w=5.1;
  const detailed=center>-17&&center<6&&(!compact||center<0&&center>-13),u=7.44+.144*sin(index*3.7);
  const local=(x,y,z)=>[side*(u-x*.17-z),.84+y,center-x];
  const floors=[2,1,2,2,1,2,1,2,2,1][(index+(side>0?1:0))%10];
  const eave=2.62+2.31*floors,peak=eave+2.64+.34*sin(index+side);
  // Faces turn slightly into the bend, so the ends of shuttered houses
  // are also visible. Each end has a smaller window facing downstream.
  const half=w/2;
  frame((x,y,z)=>local(-half-z,y,-x));
  panel(style[0],2.05,eave/2,0,4.1,eave,.52,.31);
  for(let j=0;j<floors;j++){
    panel(plum,2.05,2.6+j*2.31,.012,4.1,.16);
  }
  panel(plum,.14,eave*.5,.02,.23,eave);
  frame(local);
  panel(style[0],0,eave*.5,0,w,eave,.92,.49);
  face(style[0],[-half,eave,0],[half,eave,0],[0,peak,0],null,.68,.35);
  for(const s of [-1,1]){
    panel(plum,s*(half-.092),eave*.5,.022,.18,eave);
    panel(bronze,s*(half-.092),eave*.5,.026,.042,eave,.48);
    for(let j=0;j<floors;j++){
      const h=2.64+j*2.31;
      beam(plum,s*.08,h+.19,s*(half-.153),h+1.99,.023,.125);
      beam(plum,s*.106,h+1.99,s*(half-.153),h+.01,.024,.125);
      if(center<-22){
        panel(ink,s*1.201,h+1.177,.035,1.05,1.45);
        panel(glass[(index+s+j)%5],s*1.201,h+1.177,.051,.804,1.215,.43,1.28,-1);
      }else windowFrame(b,s*1.201,h+1.177,.035,style[1],index+(s+1)+j,detailed);
    }
    const end=s*(half+.128);
    face(style[3],[end,eave-.172,-4.1],[end,eave-.172,.379],
      [0,peak+.061,.379],[0,peak+.061,-4.1],.41,.79);
    if(detailed)for(let j=1;j<7;j++){
      const f=j/7,x=end*f,y=peak+.075-(peak-eave+.233)*f;
      face(plum,[x,y,-4.1],[x,y,.38],[x-s*.052,y+.075,.38],[x-s*.052,y+.075,-4.1]);
    }
    beam(plum,0,peak,end,eave-.177,.387,.238);
    beam(winter?0xbab4dd:bronze,0,peak+.09,end,eave-.087,.399,.107);
    beam(ink,0,eave+.083,s*half*.45,eave+(peak-eave)*.53,.026,.125);
  }
  for(let j=0;j<=floors;j++){
    const h=2.62+j*2.31;
    box(ink,0,h,.103,w,.172,.25);
    panel(bronze,0,h+.036,.232,w,.044);
    if(detailed)for(const i of [-2,-1,0,1,2]){
      box(plum,i*1.121,h-.088,.123,.172,.24,.257);
      panel(gold,i*1.121,h-.088,.256,.064,.084,.75);
      if(winter)box(0xf2e8ec,i*1.121,h+.111,.176,.61+.38*cos(i*4+index),.077,.101);
    }
  }
  panel(ink,0,eave/2,.027,.151,eave);
  if(center<-22)panel(0xf0a54c,0,1.26,.034,2.64,1.5,.35,1.13,-1);
  else shop(b,w,style,index+(side>0?1:0),detailed);
  if(index%3===1){
    panel(ink,0,eave+.991,.047,.972,1.44);
    panel(butter,0,eave+.991,.052,.785,1.23,.51,1.13,-1);
    panel(ink,0,eave+1.026,.073,.805,.063);
    panel(ink,0,eave+.991,.074,.071,1.235);
    box(bronze,0,eave+.311,.128,1.142,.116,.276);
  }else{
    disk(plum,0,eave+.99,.047,.497,12);
    disk(index%3?butter:0xf99459,0,eave+.99,.054,.398,12);
    panel(ink,0,eave+.99,.073,.801,.063);
    panel(ink,0,eave+.99,.074,.064,.8);
  }
  b.glow(gold,0,eave+.99,.142,1.05);
  box(style[3],0,peak+.038,-1.83,.244,.174,4.53);
  box(plum,-1.21,peak-.54,-1.1,.533,2.07,.584);
  box(bronze,-1.21,peak+.477,-1.1,.661,.187,.729);
  if(winter)box(0xbdbbe1,-1.21,peak+.594,-1.1,.646,.09,.729);
  frame();
}

// Brass streetlamps stand on the quay and on the bridge piers.
function streetlight(b,x,y,z,h,scale=1){
  const {box,glow,bud}=b,v=y+h;
  box(ink,x,y+h/2,z,.094*scale,h,.094*scale);
  box(ink,x,y+.17,z,.254*scale,.34,.254*scale);
  box(gold,x,y+.35,z,.239*scale,.046,.239*scale);
  box(ink,x,v-.307*scale,z,.439*scale,.116*scale,.439*scale);
  box(butter,x,v,z,.349*scale,.561*scale,.349*scale,1.38);
  for(const i of [-1,1])for(const j of [-1,1])
    box(ink,x+i*.186*scale,v,z+j*.186*scale,.036*scale,.59*scale,.036*scale);
  box(gold,x,v+.293*scale,z,.448*scale,.055*scale,.448*scale);
  box(fir,x,v+.361*scale,z,.52*scale,.098*scale,.52*scale);
  bud(fir,x,v+.395*scale,z,.33*scale,.243*scale);
  bud(gold,x,v+.671*scale,z,.074*scale,.101*scale);
  for(const side of [-1,1])glow(0xff942d,x+side*.253*scale,v,z+.227*scale,1.32*scale);
}

function pine(b,x,h,winter,compact){
  const {box,face,bud}=b,n=compact?6:9;
  box(plum,x,1.25,-.52,.172,.86,.172);
  for(let k=0;k<3;k++){
    const y=1.238+h*.281*k,w=.64-.124*k,top=[x,y+h*.46,-.52];
    const point=(j,r,e)=>[x+cos(tau*j/n)*w*r,y+h*e,-.52+sin(tau*j/n)*w*r];
    for(let i=0;i<n;i++){
      const a=point(i,1,0),d=point(i+1,1,0),shade=i%2?.51:.8;
      face(k===0?fir:jade,a,d,top,null,shade,shade*1.7);
      if(winter){
        const left=point(i,.715,.196),right=point(i+1,.715,.196),mid=point(i+.5,.761,.126);
        face(0xd4d6ff,left,mid,right,null,shade,shade*1.36);
        face(0xe3dcfd,left,right,top,null,shade*1.25,shade*1.72);
      }
      if(!compact&&i%2===1)bud(i%3?0xf04751:butter,...point(i,.904,.096),.069);
    }
  }
}

function towpath(b,side,winter,compact){
  const {box,panel,frame}=b;
  frame((x,y,z)=>[side*(6-z),y,-x]);
  box(ink,16,.255,-2.01,58,1.135,4);
  const step=compact?1.7:1.13;
  for(let i=-8;i<(compact?27:39);i++){
    const u=i*step;
    for(let j=0;j<2;j++)panel(trim[(i*3+j+12)%4],u+.5*j*step,.156+j*.347,.013,step-.019,.322,.2,.42);
    box(winter?0xb9b6dc:0xf2b07b,u,.745,-.81,step-.018,.181,1.87,.69);
  }
  // The little steps to the letter-box reach right down into the water.
  for(let j=0;j<4;j++){
    const h=.165+j*.169;
    box(0x90616c,9,h/2-.019,.985-j*.27,2.11,h+.038,.27);
    box(winter?0xdcd8ef:0xe3a07e,9,h,.995-j*.27,2.135,.036,.283);
  }
  for(const j of [-2.44,1.68,5.67,7.51,10.47,13.73,17.37,20.58,23.36,30.4]){
    box(ink,j,.59,.101,.213,1.36,.249);
    box(bronze,j,1.234,.101,.242,.071,.261);
    box(winter?0xc6bdd7:gold,j,1.303,.101,.238,.054,.254);
    for(let k=0;k<2;k++)box(gold,j,.91+k*.08,.101,.223,.045,.258,.69);
  }
  for(const j of [-3.38,0,3.5,6.62,11.66,12.97,15.91,18.79,24.58]){
    box(fir,j,.917,-.036,1.42,.216,.427);
    posies(b,j,1.09,.031,1.41,j<6?3:1,compact?4:7);
  }
  for(const j of [-1.71,2.13,6.21,12.31,18.19,27.85,32.43])streetlight(b,j,.822,-.23,2.15,.91);
  for(const j of [4.84,14.53,19.61,25.57])pine(b,j,2.56+.45*sin(j*side),winter,compact);
  frame();
}

// Elliptical ashlar arch, with actual depth inside the opening. The steps
// and the railing follow the gentler upper curve rather than the arch.
function bridge(b,winter,compact){
  const {frame,box,face,beam,glow,bud,disk}=b;
  frame((x,y,z)=>[x,y,z-22]);
  const arch=x=>.083+2.352*Math.sqrt(Math.max(0,1-x*x/22.09));
  const walk=x=>2.893-.018*x*x;
  const n=compact?22:34;
  for(let i=0;i<n;i++){
    const a=PI*(i/n-.5),c=PI*((i+1)/n-.5),x=4.7*sin(a),u=4.7*sin(c);
    const y=arch(x),v=arch(u),z=1.194;
    face(0x724359,[x,y,z],[u,v,z],[u,walk(u),z],[x,walk(x),z],.58,1.17);
    face(ink,[x,y,z],[u,v,z],[u,v,-z],[x,y,-z],1.27,.51);
    const p=5.03*sin(a),q=5.03*sin(c),h=.083+2.648*cos(a),l=.083+2.648*cos(c);
    face(trim[(i+1)%4],[x,y,z+.056],[u,v,z+.056],[q,l,z+.056],[p,h,z+.056],.46,.89);
    beam(bronze,p,h,q,l,z+.081,.068);
    if(i%3===1&&Math.abs(x)>.72){
      box(bronze,x,y-.019,z+.024,.062,.083,.069);
      disk(butter,x,y-.091,z+.026,.053,8);
      glow(gold,x,y-.091,z+.119,.41);
    }
  }
  for(const s of [-1,1]){
    box(0x77546b,s*5.57,.93,0,1.742,2.47,2.36);
    for(let k=0;k<5;k++)box(trim[k%4],s*5.566,.263+k*.423,.62,1.616,.389,1.191,.49);
    streetlight(b,s*5.25,walk(5.25),1.09,1.71,.854);
    box(ink,5.9*s,4.735,1.129,.135,5.28,.135);
    bud(gold,5.9*s,7.489,1.129,.082,.163);
  }
  for(let j=-9;j<9;j++){
    const x=j*.683,u=x+.683,y=walk(x),v=walk(u);
    face(0xb28378,[x,y,1.242],[u,v,1.242],[u,v,-1.242],[x,y,-1.242]);
    beam(0xb77659,x,y-.074,u,v-.074,1.276,.124);
    beam(winter?0xdfccee:0xfdb76d,x,y,u,v,1.286,.067);
    if(j===-1||j===0)continue;
    beam(ink,x,y+.62,u,v+.62,1.152,.077);
    beam(gold,x,y+.654,u,v+.654,1.175,.034);
    box(ink,x,y+.285,1.094,.064,.57,.065);
    for(const s of [-1,1])beam(bronze,x+.216,y+.31,x+.405,y+.31+s*.232,1.161,.036);
    if(j%2===0&&Math.abs(j)>0&&Math.abs(j)<8)posies(b,x+.3,y+.209,1.338,1.07,j+9,compact?3:6);
  }
  box(ink,-.683,walk(-.683)+.285,1.094,.064,.57,.065);
  // A festoon drapes from the high end posts. The little lamps hang
  // from brass drops, so none intersect the bridge's central letter-box.
  for(const s of [-1,1]){
    const drop=x=>6.235+1.06*(x/5.9)**2;
    for(let j=0;j<12;j++){
      const x=j*5.9/12,v=drop(x),u=(j+1)*5.9/12;
      beam(ink,s*x,v,s*u,drop(u),1.13,.033);
      if(!j)continue;
      const y=v-(j%3===0?.231:.123);
      beam(bronze,s*x,v,s*x,y,1.13,.025);
      const c=[butter,0xff974b,0xff7363,pearl][j%4];
      bud(c,s*x,y,1.13,j%3===0?.102:.075,j%3===0?.145:.087);
      glow(gold,s*x,y,1.27,j%3===0?.613:.438);
    }
  }
  frame();
}

// The three dispatch lanterns have different cut-outs, so colour is never
// the only clue. Their coordinates are shared with the courier's flight.
function beacon(b,index){
  const {frame,panel,box,face,beam,disk,glow}=b;
  const mid=index===1,scale=mid?1.27:1,mark=index+1;
  const c=[0xff536b,0xffb438,0x4cd9ff][index];
  frame((x,y,z)=>[4.7*(index-1)+x*scale,(mid?3.6:2)+y*scale,(mid?-22:-9)+z*scale]);
  if(!mid){
    box(fir,0,-1.392,0,.238,1.62,.238);
    box(bronze,0,-.663,0,.491,.174,.429);
    box(gold,0,-.759,0,.347,.053,.323);
    for(const h of [-.931,-1.357])box(gold,0,h,0,.277,.055,.284);
    for(const i of [-1,1]){
      box(bronze,i*.237,-1.61,0,.161,1.108,.191);
      box(gold,i*.237,-1.108,0,.181,.084,.209);
      beam(ink,0,-.697,i*.235,-1.14,.012,.091);
    }
  }
  box(ink,0,0,0,.793,1.085,.677);
  box(fir,0,.586,0,1.163,.074,.948);
  for(const s of [-1,1]){
    box(bronze,0,s*.502,0,.931,.139,.819);
    box(gold,0,s*.575,0,.989,.046,.897);
    box(gold,s*.393,0,.351,.061,.98,.059);
    face(c,[s*.406,-.441,-.25],[s*.406,-.441,.276],[s*.406,.439,.276],[s*.406,.439,-.25],.78,1,mark);
    face(jade,[s*.583,.612,-.481],[s*.583,.612,.481],[0,.918,0],null,.55,.98);
    face(fir,[-.583,.612,s*.481],[.583,.612,s*.481],[0,.918,0],null,.68,1.21);
    face(bronze,[s*.596,.612,.487],[s*.552,.612,.487],[0,.923,.037],[0,.928,0]);
    for(const j of [-1,1])disk(gold,j*.357,s*.502,.419,.034,7);
  }
  panel(c,0,0,.354,.678,.862,.8,1.33,mark);
  for(const s of [-1,1]){
    disk(pearl,0,.374*s,.374,.034,4);
    for(const j of [-1,1])panel(gold,j*.187,s*.374,.374,.219,.018);
  }
  if(index===0){
    panel(ink,0,0,.366,.59,.407);
    panel(pearl,0,0,.372,.545,.352);
    for(const s of [-1,1])beam(plum,s*.283,.178,0,-.051,.389,.044);
  }else if(mid){
    for(const dark of [true,false])for(let k=0;k<5;k++)
      disk(dark?ink:pearl,.179*sin(k*tau/5),.179*cos(k*tau/5),dark?.366:.371,dark?.166:.119,7);
    disk(bronze,0,0,.383,.115,8);
  }else{
    disk(ink,0,0,.366,.385,10,.194);
    disk(pearl,0,0,.372,.322,10,.134);
  }
  disk(gold,0,.978,0,.107,8,.089);
  glow(c,0,0,.482,1.943,1.895,mark);
  frame();
}

// The clock is intentionally static. Its little hands point at the hour
// of the story, independent of the player's actual wall clock.
function skyline(b,winter,spread=1){
  const {frame,face,box,panel,disk,glow,beam}=b;
  // Layered contours stay low enough for all three sky drawings.
  for(const z of [-72,-63]){
    const ridge=x=>z===-72?11.2+1.64*cos(.42*x+.66)+.42*sin(2.18*x):
      8.42+1.55*sin(.296*x)+.315*sin(x*1.61);
    for(let x=-20;x<20;x++){
      const u=x+1;
      face(z===-72?0x422669:0x281e49,[x,0,z],[u,0,z],[u,ridge(u),z],[x,ridge(x),z]);
    }
  }
  for(let j=-5;j<=5;j++){
    const x=j*4.37,z=-55-5*cos(j),y=5.94+1.28*sin(j*1.971);
    panel(0x31284d,x,y/2,z,4.4,y);
    face(0x211b46,[x-2.3,y,z],[x+2.3,y,z],[x,y+2.07,z],null,.75,1.25);
    for(const s of [-1,1])panel(j%3?0xffcd6a:0xd59582,x+s*.86,y-1.11,z+.12,.579,.899);
  }
  // Looking below the bridge, the canal ends at a far row of storefronts.
  for(let i=-3;i<=3;i++){
    const x=i*2.02,z=-39.71-.061*cos(i*3),y=3.72+.49*sin(i*2);
    panel(i%2?0x453351:0x674364,x,y/2,z,2.03,y);
    face(ink,[x-1.055,y,z],[x+1.055,y,z],[x,y+1.68,z],null,.82,1.19);
    for(const s of [-1,1]){
      panel(0xffc57c,x+s*.418,1.22,z+.082,.563,.931,.63,1.62,-1);
      panel(plum,x+s*.418,1.261,z+.122,.058,.985);
    }
    glow(gold,x,1.22,z+.21,1.74);
  }
  for(const [x,z,s] of [[-5.32,-39,1],[7.78,-45,.812]]){
    frame((u,v,d)=>[x+u*s/spread,-.53+v*s,z+d*s]);
    box(0xc28567,0,4.19,0,2.46,8.8,2.42,.66);
    panel(0xe8ae6f,0,7.19,1.217,2.15,2.46,.55,.91);
    for(const y of [5.832,8.512,10.237]){
      box(ink,0,y,0,2.86,.169,2.86);
      box(bronze,0,y+.102,0,2.71,.09,2.71);
    }
    box(0x743850,0,9.35,0,2.05,1.68,2.017);
    for(const s of [-1,1])for(let i=-1;i<=1;i++){
      panel(butter,i*.54,9.285,s*1.012,.323,.975);
      panel(plum,i*.54,9.302,s*1.019,.067,.981);
    }
    disk(ink,0,7.189,1.234,.987,24);
    disk(gold,0,7.189,1.241,.883,24);
    disk(butter,0,7.189,1.253,.788,24);
    for(let i=0;i<12;i++)disk(plum,.637*sin(i*PI/6),7.189+.637*cos(i*PI/6),1.268,.061,4);
    beam(ink,-.514,7.19,0,7.19,1.274,.102);
    beam(ink,0,7.19,.319,7.616,1.274,.099);
    glow(gold,0,7.19,1.287,1.64);
    face(0x243059,[1.544,10.323,1.533],[-1.544,10.323,1.533],[0,12.793,0],null,.47,1.51);
    for(const i of [-1,1]){
      face(0x191941,[1.544*i,10.323,1.533],[1.544*i,10.323,-1.533],[0,12.793,0],null,.47,1.52);
      beam(winter?0xb6aacd:bronze,i*1.539,10.365,0,12.826,1.543,.09);
    }
    panel(bronze,0,12.91,0,.072,.67);
    disk(butter,0,13.251,0,.329,10,.138);
    glow(0xffaf56,0,13.251,.021,1.04);
  }
  frame();
}

export function buildQuays(THREE,{scene,compact,reduced,winter,lagoon=false}){
  const root=new THREE.Group();
  root.name=lagoon?'Petite Venise · lagoon':'Petite Venise · evening post';
  const stations=new THREE.Vector3(),wickTime={value:0};
  const b=workshop(THREE,root,{stations:{value:stations},wickTime});
  // The games open onto a basin twice the width of the mail route. Move
  // whole streets (not individual facades), keeping one pair of draw calls.
  function place(dx,sx,dz){
    return {...b,frame(local=(x,y,z)=>[x,y,z]){
      b.frame((...v)=>{const [x,y,z]=local(...v);return [dx+x*sx,y,z+dz];});
    }};
  }
  for(const s of [-1,1]){
    const bank=lagoon?place(s*6,1,0):b;
    for(let i=-2;i<(compact?7:9);i++)house(bank,s,-1.73-i*5.103,i<0?i+6:i,winter,compact);
    towpath(bank,s,winter,compact);
  }
  bridge(lagoon?place(0,2,-16):b,winter,compact);
  if(!lagoon)for(let i=0;i<3;i++)beacon(b,i);
  const far=lagoon?place(0,1.6,-10):b;
  far.frame();skyline(far,winter,lagoon?1.6:1);b.finish();scene.add(root);
  return {
    root,
    update(time,litMask){
      stations.set(litMask&1,(litMask>>1)&1,(litMask>>2)&1);
      wickTime.value=reduced?0:time;
    },
    dispose(){
      root.removeFromParent();
      for(const part of root.children){part.geometry.dispose();part.material.dispose();}
      root.clear();
    }
  };
}
