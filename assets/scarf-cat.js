import * as THREE from 'three';
import { assembly } from './plaza.js?v=5';
import { animalParts, together } from './town-fauna.js?v=1';

const ginger=0xffaa42, cinnamon=0xc75826, cream=0xffefd0, ink=0x301c2a;
const red=0xf62b27, ruby=0xb71726, gold=0xffbf37;

function originalCat(compact,napping){
  const n=compact?8:12;
  const body=assembly(), face=assembly(), ears=assembly(), tail=assembly();
  const forelegs=napping?assembly():body;
  function oval(part,tint,x,y,z,rx,ry,rz,roll=0,yaw=0,count=n){
    const shape=new THREE.SphereGeometry(1,count,Math.max(4,Math.round(count*.58)));
    shape.scale(rx,ry,rz).rotateZ(roll).rotateY(yaw);
    part.add(shape,tint,x,y,z);
  }
  function curve(part,tint,radius,points,steps=6,sides=4){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    part.add(new THREE.TubeGeometry(path,steps,radius,sides),tint);
  }
  // Tapered stripes follow the head ellipsoid right over the crown, so the
  // cat still reads as a tabby from behind and from the overhead town view.
  function stripe(offset,width,from,to,roll=0){
    const patch=new THREE.PlaneGeometry(2,1,2,roll?6:14);
    const p=patch.attributes.position;
    for(let i=0;i<p.count;i++){
      const t=.5-p.getY(i),a=from+(to-from)*t;
      const x=offset+p.getX(i)*width*Math.pow(Math.sin(Math.PI*t),.44);
      const r=Math.sqrt(1-x*x);
      p.setXYZ(i,x,r*Math.cos(a),r*Math.sin(a));
    }
    patch.rotateZ(roll).scale(.414,.317,.335);
    patch.computeVertexNormals();
    face.add(patch,cinnamon);
  }
  // Haunches tucked behind two little white socks and a cream bib.
  oval(body,ginger,0,.32,-.065,.263,.31,.294);
  oval(body,cream,0,.335,.105,.211,.245,.152);
  for(const s of [-1,1]){
    oval(body,ginger,.21*s,.188,-.112,.145,.185,.199);
    oval(body,cream,.255*s,.063,.035,.108,.063,.118);
    oval(forelegs,ginger,.115*s,.302,.143,.094,.222,.106,-s*.066);
    oval(forelegs,cream,.107*s,.109,.177,.089,.108,.101);
    oval(forelegs,cream,.107*s,.067,.231,.098,.067,.113);
  }

  // Tucked scarf, loose ends and a brass bell.
  oval(body,ruby,.267,.38,-.135,.074,.253,.058,.58,.18);
  oval(body,red,.305,.424,.004,.087,.241,.053,.72,.15);
  oval(body,ruby,0,.543,.014,.326,.093,.31,.1);
  oval(body,red,0,.572,.019,.34,.097,.321,-.095);
  oval(body,red,.283,.537,.144,.104,.094,.115);
  oval(body,gold,0,.454,.295,.068,.068,.065);
  oval(body,0xe9941d,0,.451,.295,.072,.012,.068,0,0,8);
  oval(body,0x813819,0,.436,.357,.013,.014,.007,0,0,6);
  oval(body,0xfff1ac,-.026,.48,.35,.014,.012,.009,0,0,6);

  // Broad cheeks, pointed ears with salmon linings, and the three tabby marks.
  oval(face,ginger,0,0,0,.409,.313,.33,0,0,compact?14:22);
  oval(face,cream,0,-.125,.206,.257,.166,.132,0,0,compact?10:16);
  for(const s of [-1,1]){
    const ear=(r,h)=>new THREE.CylinderGeometry(.018,r,h,n).scale(1,1,.72).rotateZ(-s*.29);
    ears.add(ear(.163,.312),ginger,s*.282,.105,0);
    ears.add(ear(.111,.221),0xff8677,s*.281,.103,.053);
    oval(face,cream,s*.064,-.084,.304,.091,.072,.052);
    stripe(0,.071,-.62,.71,-s*Math.PI/2);
    stripe(-s*.206,.058,-.7,.60,-s*Math.PI/2);
    for(const sign of [-1,1]){
      const x=.322*s, y=-.104+sign*.029;
      curve(face,0x643332,.006,[[x,y,.18],[.406*s,y+.014*sign,.176],[.498*s,y+.031*sign,.151]],3);
    }
    curve(face,ink,.008,[[0,-.087,.355],[.033*s,-.109,.354],[.065*s,-.102,.353]],4);
  }
  stripe(0,.118,-1.44,1.27);
  for(const s of [-1,1]) stripe(.245*s,.082,-1.17,1.08);
  oval(face,0xa23b3e,0,-.065,.35,.038,.026,.019,0,0,8);

  // The closed-eye arcs live beneath the open eyes. Both expressions use the
  // same index buffer, with the two pupils and glints at the very end.
  for(const s of [-1,1]){
    curve(face,ink,.011,[[.105*s,-.003,.323],[.161*s,.021,.31],[.21*s,-.006,.29]]);
  }
  let openCount=0;
  for(const s of [-1,1]){
    const eye=new THREE.SphereGeometry(1,n,6).scale(.062,.077,.026).rotateY(.34*s);
    const glint=new THREE.SphereGeometry(1,6,4).scale(.019,.022,.01);
    openCount+=eye.index.count+glint.index.count;
    face.add(eye,ink,s*.161,.01,.311);
    face.add(glint,0xffffff,s*.161-.016,.04,.335+.006*s);
  }
  // The striped tail curls up at the side. Its pivot stays buried in the haunch.
  const steps=compact?16:24;
  curve(tail,ginger,.079,[[0,0,0],[.24,-.05,.016],[.437,-.021,.101],
    [.544,.143,.149],[.522,.312,.145],[.403,.362,.178]],steps,n);
  oval(tail,cream,.403,.362,.178,.08,.079,.079,0,0,compact?6:8);
  const striped=tail.finish();
  const tint=new THREE.Color(),colors=striped.attributes.color;
  for(let ring=0;ring<=steps;ring++){
    const t=ring/steps;
    const band=(t>.27&&t<.4)||(t>.565&&t<.71);
    tint.setHex(t>.86?cream:band?cinnamon:ginger);
    for(let j=0;j<=n;j++) colors.setXYZ(ring*(n+1)+j,tint.r,tint.g,tint.b);
  }
  let jaw;
  if(napping){
    jaw=assembly();
    oval(jaw,0x561e2d,0,0,0,.083,.093,.019);
    oval(jaw,0xff8493,0,-.044,.012,.055,.031,.011);
  }
  return [body.finish(),face.finish(),ears.finish(),striped,openCount,napping?forelegs.finish():null,jaw?.finish()];
}

function paintedCat(napping){
  const pieces=animalParts('Cat',['Body','Paws','Face','Eyes','Ears','Tail','Yawn']);
  if(!pieces)return null;
  const [body,paws,face,eyes,ears,tail,jaw]=pieces;
  // The atelier moves its paws independently. Each room owns the cat buffers
  // it releases on exit, and each cat has its own blink range.
  return [napping?body.clone():together(THREE,body,paws),together(THREE,face,eyes),
    ears.clone(),tail.clone(),eyes.index.count,napping?paws.clone():null,napping?jaw.clone():null];
}

// Seated, facing local +Z. The outdoor cat keeps its four rigid parts.
// Only the napping cat needs independent forelegs and a yawning mouth.
export function createScarfCat(compact, toon, napping=false){
  const group=new THREE.Group();
  group.name='ScarfCat';
  const coat=toon(0xffffff);
  coat.vertexColors=true;
  const [body,face,ears,tail,openCount,forelegs,jaw]=paintedCat(napping)??originalCat(compact,napping);
  function joint(part,name,parent,x,y,z){
    const mesh=new THREE.Mesh(part,coat);
    mesh.name=name;
    mesh.position.set(x,y,z);
    mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }

  const torso=joint(body,'Scarf',group,0,0,0);
  const head=joint(face,'Tabby',group,0,.91,.07);
  const earPair=joint(ears,'Ears',head,0,.18,0);
  const full=head.geometry.index.count;

  const plume=joint(tail,'Tail',group,.127,.158,-.268);
  // Time in seconds. Attention and the petting envelope are both in [0,1].
  function pose(time,attention,pet,reduced,sleep=0){
    const t=reduced?0:time;
    const breathe=Math.sin(t*2.37), rub=pet*Math.sin(t*6);
    const blink=t%4.81>4.68;
    torso.scale.y=1-sleep*(.15+.022*breathe);
    head.position.set(0,.91+.008*breathe-.027*pet-sleep*(.232+.013*breathe),.07+sleep*.152);
    head.rotation.set(-.36*attention+.23*pet,.075*Math.sin(t*.92)+.114*rub,.07*Math.sin(t*1.42)+.13*rub);
    head.rotation.x+=sleep*.38;
    head.rotation.z+=sleep*.22;
    head.geometry.setDrawRange(0,blink||sleep>.38||pet>.28?full-openCount:full);
    earPair.rotation.x=.085*attention-.51*pet+.19*Math.pow(Math.max(0,Math.sin(t*3.41)),24);
    plume.rotation.y=.195*Math.sin(2*t)+.115*rub;
    earPair.rotation.x-=sleep*.26;
    plume.rotation.y*=1-.87*sleep;
    plume.rotation.z=.062*Math.sin(t*1.53)-.25*sleep;
  }
  pose(0,0,0,true);
  let nap;
  if(napping){
    const paws=joint(forelegs,'Forelegs',group,0,.067,.231);
    // Pivot at the little white socks so they stay on the seat as they reach.
    paws.geometry.translate(0,-.067,-.231);
    const mouth=joint(jaw,'Yawn',head,0,-.157,.339);
    nap=napPose(torso,paws,head,mouth,earPair,plume,full,openCount);
    nap(0);
  }
  function dispose(){
    group.traverse(mesh=>{ if(mesh.isMesh) mesh.geometry.dispose(); });
    coat.dispose(); // The gradient map belongs to the town.
  }
  return {group,pose,nap,dispose};
}

// A breath, two sleepy blinks, a wide yawn and a stretch into the cushion.
// Each joint has an absolute pose, so leaving the room never accumulates drift.
function napPose(torso,paws,head,mouth,ears,tail,full,openCount){
  const smooth=THREE.MathUtils.smoothstep;
  return time=>{
    const t=time%23, breath=Math.sin(t*Math.PI*2*8/23);
    const wake=smooth(t,5,6.46)-smooth(t,10.8,13.1);
    const yawn=smooth(t,6.88,7.99)-smooth(t,8.24,9.07);
    const reach=smooth(t,8.35,9.54)-smooth(t,9.82,11.2);
    const alert=wake>.62&&yawn<.17&&reach<.26&&!(t>6.53&&t<6.76)&&!(t>11.4&&t<11.61);
    const flick=smooth(t,4.64,4.77)-smooth(t,4.77,5.09);
    torso.scale.y=.93+.07*wake+.048*yawn-.19*reach+.015*breath;
    paws.position.set(0,.067+.018*yawn,.231+.257*reach);
    paws.scale.y=1+.21*reach;
    paws.rotation.x=-.58*reach;
    head.position.set(0,.823+.088*wake+.055*yawn-.239*reach+.009*breath,.136-.067*wake+.185*reach);
    head.rotation.set(.205-.261*wake-.415*yawn+.341*reach,.16*wake,.107-.15*wake+.057*yawn);
    head.geometry.setDrawRange(0,alert?full:full-openCount);
    mouth.visible=yawn>.025;
    mouth.scale.set(.74+.26*yawn,yawn,1);
    mouth.position.y=-.112-.045*yawn;
    ears.rotation.x=-.31+.36*wake-.24*reach+.29*flick;
    tail.rotation.y=.14+.34*wake+.28*Math.sin(t*3.4)*wake;
    tail.rotation.z=-.26+.33*wake+.028*breath;
  };
}
