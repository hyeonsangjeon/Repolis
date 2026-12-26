// A folded-paper keepsake between the three friends. A release *clue* in
// a delivery letter is not a new release. Match the actual dated garden
// event against the same public house the walk was planned for.
function occasion(plan,house){
  if(!house || house.private || house.archived || house._ruin ||
    !plan?.repo || plan.repo!==house.repo || plan.kind!==plan.theme)return null;
  const {kind,sourceDay}=plan;
  if(!['first','thanks','release'].includes(kind)||!house._gardenNews?.[kind])return null;
  const stamp=kind==='release'?house.release_date:house.garden?.[kind];
  if(!stamp||stamp!==sourceDay)return null;
  if(kind==='release'&&!house.release_tag)return null;
  if(kind==='first'&&!(house.stars>0))return null;
  return kind;
}

const quiet=Object.freeze({tick(){},gesture(){},dispose(){}});
const honey=0xffb22e,lemon=0xffe664,ivory=0xfff5b2;
const rose=0xf43d5e,petal=0xff9a9c,berry=0x9b1b49,mint=0x63d7a2,teal=0x147168;
const {sin,cos,PI}=Math;

// One opaque vertex-colour batch, no lights, textures, frame callbacks or
// independent clock. Each part has a fixed span in the same position buffer.
function cutPaper(THREE,kind,count){
  const xyz=[],rgb=[],pieces=[],ink=new THREE.Color();
  function part(){
    const span={start:xyz.length,end:xyz.length};
    pieces.push(span);
  }
  function face(color,a,b,c,d){
    ink.setHex(color);
    for(const p of (d?[a,b,c,a,c,d]:[a,b,c])){
      xyz.push(p[0],p[1],p[2]||0);
      rgb.push(ink.r,ink.g,ink.b);
    }
    pieces[pieces.length-1].end=xyz.length;
  }
  function leaf(x,y,z,dx,dy,w,lit,shade){
    const end=[x+dx,y+dy,z],start=[x,y,z],u=x+dx*.48,v=y+dy*.48;
    face(lit,start,[u-dy*w,v+dx*w,z-.06],end);
    face(shade,end,[u+dy*w,v-dx*w,z-.06],start);
  }
  function star(radius,z){
    const point=(i,r)=>[sin(i*PI/5)*r,cos(i*PI/5)*r,z];
    for(let i=0;i<10;i+=2){
      const tip=point(i,radius),center=[0,0,z+.14];
      face(ivory,center,tip,point(i-1,radius*.5));
      face(honey,center,point(i+1,radius*.5),tip);
    }
  }
  part();
  if(kind==='first'){
    // One star, with an amber edge and a sharply folded centre.
    star(.67,0);
    star(.56,.12);
    for(const s of [-1,1])leaf(0,-.59,.15,s*.47,.09,.24,mint,teal);
  }else if(kind==='thanks'){
    // A heart cupped in two sprays of leaves.
    for(const s of [-1,1]){
      const rim=[[0,.29],[s*.2,.47],[s*.44,.41],[s*.55,.2],[s*.49,-.03],[0,-.5]];
      for(let i=0;i<rim.length-1;i++)face(
        [petal,petal,rose,s<0?rose:berry,s<0?rose:berry][i],
        [0,.08,.17],rim[i],rim[i+1]);
      leaf(0,-.57,.04,s*.44,.14,.28,mint,teal);
      leaf(s*.37,-.46,.05,s*.28,.31,.27,mint,teal);
      leaf(s*.61,-.23,.06,s*.12,.33,.28,lemon,honey);
    }
  }else{
    const strip=(x,y,w,h,z,c)=>face(c,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]);
    strip(-.46,-.52,.92,.56,0,teal);
    strip(-.4,-.46,.8,.44,.01,mint);
    strip(-.1,-.52,.2,.56,.02,honey);
    strip(-.065,-.52,.13,.56,.03,lemon);
    part();
    strip(-.54,-.03,1.08,.2,.05,berry);
    strip(-.54,.02,1.08,.15,.06,rose);
    strip(-.09,-.03,.18,.2,.07,honey);
    for(const s of [-1,1]){
      const a=[0,.18,.1],b=[s*.31,.51,.05],c=[s*.46,.4,.05],d=[s*.39,.18,.05];
      face(petal,a,b,c);
      face(rose,a,c,d);
      face(berry,a,[s*.31,.27,.11],[s*.35,.21,.11]);
    }
    leaf(-.14,.18,.18,.28,0,.45,lemon,honey);
  }
  for(let i=0;i<count;i++){
    part();
    if(kind==='first'){
      leaf(0,-.13,0,0,.26,.18,ivory,lemon);
      leaf(-.09,0,.01,.18,0,.16,ivory,honey);
    }else if(kind==='thanks'){
      leaf(0,-.1,0,0,.2,.34,i%3?petal:ivory,i%3?rose:honey);
    }else{
      const c=[lemon,rose,mint,ivory][i%4];
      face(c,[-.047,-.092],[.047,-.092],[.047,.092],[-.047,.092]);
    }
  }
  const source=new Float32Array(xyz),position=new THREE.BufferAttribute(source.slice(),3);
  position.setUsage(THREE.DynamicDrawUsage);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',position);
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),2.5);
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='trio-celebration-'+kind;
  function place(index,x,y,z,angle,size){
    const {start,end}=pieces[index],u=cos(angle)*size,v=sin(angle)*size,dst=position.array;
    for(let j=start;j<end;j+=3){
      dst[j]=x+u*source[j]-v*source[j+1];
      dst[j+1]=y+v*source[j]+u*source[j+1];
      dst[j+2]=z+source[j+2]*size;
    }
  }
  return {mesh,place,position};
}

export function createTrioCelebration({THREE,scene,plan,house,center,compact,reduced}){
  const kind=occasion(plan,house);
  if(!kind)return quiet;
  const count=compact||reduced?8:16;
  const {mesh,place,position}=cutPaper(THREE,kind,count);
  const gift=kind==='release',star=kind==='first';
  let index=-1,time=0,beat=0,ended=false,painted=false;
  mesh.position.set(center.x,2.85,center.z);
  scene.add(mesh);
  function tick(dt,turn,camera){
    if(ended)return;
    if(turn!==index){index=turn;beat=0;}
    // A static unfolded keepsake for reduced motion. It still faces the viewer.
    mesh.quaternion.copy(camera.quaternion);
    if(reduced&&painted)return;
    painted=true;
    time+=dt;beat+=dt;
    const t=reduced?0:time;
    const finale=reduced||index>=2;
    const open=reduced?1:finale?Math.min(1,beat*2.5):0;
    const burst=finale&&!reduced?Math.sin(Math.min(1,beat/1.6)*PI):0;
    const show=reduced?1:Math.min(1,time*2.4)*(finale?Math.max(0,Math.min(1,(4.5-beat)*2)):1);
    mesh.scale.setScalar(show);
    const lift=.09*sin(t*2)+.14*burst;
    place(0,0,lift,0,.055*sin(t*1.5),1+.11*burst);
    if(gift)place(1,-.19*open,lift+.4*open+.13*burst,.03,.055*sin(t*1.5)+.29*open,1);
    for(let i=0;i<count;i++){
      const phase=i*2*PI/count,angle=phase+t*(star?.38:.18);
      const radius=.92+.17*sin(phase*3+t)+.57*burst;
      const x=sin(angle)*radius,y=cos(angle)*radius;
      const scale=.75+.24*sin(t*3+phase*4);
      place(i+(gift?2:1),x,y+lift,.33*sin(phase*2+t),star?.15*sin(phase+t):phase+t*1.6,scale);
    }
    position.needsUpdate=true;
  }
  return {tick,
    gesture(){
      // All three friends join the last line, even when a different friend led.
      if(!ended&&index===2)return star?'stars':gift?'visit':'thanks';
    },
    dispose(){
      if(ended)return;
      ended=true;
      scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();
    }};
}
