import {borrowVega} from './town-scholars.js?v=1';
import * as THREE from 'three';
import { assembly } from './plaza.js?v=5';
import { createTraveler } from './traveler.js?v=compass-v5';

const gold=0xffbf49, teal=0x157478, navy=0x153546, cream=0xffedbf, red=0xdb3c35;
const sin=Math.sin, cos=Math.cos, smooth=THREE.MathUtils.smoothstep;
const residents={
  rin: {id:'rin',color:0x62c07a,accent:0xa8e6b6},
  nari:{id:'nari',color:0xf6b45c,accent:0xffd79a}
};

// All pieces that turn together share a draw, including the small hand props.
function craft(){
  const p=assembly();
  function oval(c,x,y,z,w,h,d,a=0){
    p.add(new THREE.SphereGeometry(1,8,5).scale(w,h,d).rotateZ(a),c,x,y,z);
  }
  function box(c,x,y,z,w,h,d,a=0){
    p.add(new THREE.BoxGeometry(w,h,d).rotateZ(a),c,x,y,z);
  }
  function post(c,y,top,base,h,n=8){
    p.add(new THREE.CylinderGeometry(top,base,h,n),c,0,y,0);
  }
  function flower(x,y,z,r,c){
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      oval(c,x-sin(a)*r*.54,y+cos(a)*r*.54,z,r*.33,r*.54,r*.23,a);
    }
    oval(gold,x,y,z+.016,r*.37,r*.37,r*.3);
  }
  return {add:p.add,oval,box,post,flower,finish:p.finish};
}

function journal(){
  const p=craft();
  for(const s of [-1,1]){
    const x=s*.146;
    p.box(0x942c30,x,0,0,.292,.38,.055);
    p.box(gold,x,0,.028,.266,.351,.015);
    p.box(cream,x,0,.043,.25,.34,.024);
    for(let i=0;i<3;i++) p.box(0x9b6251,x,.088-i*.059,.057,i===2?.124:.184,.014,.007);
  }
  p.box(0x713627,0,0,0,.037,.384,.08);
  p.box(teal,.19,-.122,.065,.047,.214,.01);
  p.flower(-.085,-.108,.063,.051,red);
  return p;
}

function quill(){
  const p=craft();
  p.box(gold,0,0,0,.025,.41,.024);
  p.oval(0x175569,0,.215,0,.074,.205,.032);
  p.oval(0x81f6d1,-.034,.259,.012,.025,.152,.018);
  p.box(gold,0,.153,.029,.01,.256,.013);
  return p;
}

function bouquet(){
  const p=craft();
  p.box(0x257544,0,.083,0,.024,.417,.023);
  for(const s of [-1,1]){
    p.oval(0x55ab52,.085*s,.121,0,.044,.116,.04,-s*.85);
    p.flower(s*.124,.225,.02,.096,s<0?0xff9d31:cream);
  }
  p.flower(0,.316,.04,.143,red);
  p.box(0xe92736,0,.043,0,.064,.046,.043);
  return p;
}

// Three little deliveries. Each envelope is sealed in its lantern's colour.
function letters(){
  const p=craft();
  p.box(0x83442e,0,.182,0,1.21,.36,.48);
  p.box(0xcc7d41,0,.369,0,1.27,.075,.56);
  for(const s of [-1,1]) p.box(gold,.525*s,.18,.25,.06,.34,.033);
  [0x50da9e,0x6ba9ff,0xb990fc].forEach((c,i)=>{
    const x=(i-1)*.366;
    p.box(navy,x,.44,0,.22,.074,.21);
    p.box(c,x,.578,0,.168,.245,.164);
    p.add(new THREE.ConeGeometry(.178,.145,4).rotateY(Math.PI/4),navy,x,.754,0);
    p.oval(gold,x,.84,0,.035,.035,.035);
    p.box(cream,x,.237,.264,.3,.21,.031);
    for(const s of [-1,1]) p.box(0xca955c,x+.072*s,.293,.283,.178,.012,.01,s*.54);
    p.oval(c,x,.247,.296,.044,.044,.017);
  });
  return p;
}

function keepsake(choice,winter){
  const p=craft();
  p.post(navy,.065,.245,.303,.12);
  p.post(teal,.338,.089,.152,.439);
  p.post(gold,.508,.159,.16,.066);
  if(choice==='garden'){
    p.post(navy,.591,.257,.164,.13,6);
    p.post(gold,.663,.235,.245,.053,6);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      p.box(navy,sin(a)*.202,.862,cos(a)*.202,.03,.402,.03);
    }
    p.post(gold,1.067,.267,.267,.05,6);
    p.post(teal,1.175,.055,.298,.172,6);
    if(winter) p.post(0xe5faff,1.201,.062,.278,.154,6);
    p.oval(gold,0,1.301,0,.055,.065,.055);
    for(let i=0;i<9;i++){
      const a=i*2.399;
      p.oval(i%2?0x24785b:0x35966e,.27*cos(a),.139,.25*sin(a),.117,.22,.107,-cos(a)*.69);
    }
    for(const s of [-1,0,1]) p.flower(.247*s,.274-.087*Math.abs(s),.287,.133,s?red:cream);
  }else if(choice==='record'){
    p.box(0x94472c,0,.589,0,.888,.11,.53);
  }else{
    p.box(0x9e5638,0,.786,0,.98,.571,.15);
    p.box(gold,0,.786,.075,.927,.512,.023);
    p.box(teal,0,.786,.09,.898,.471,.025);
    p.box(cream,.085,.795,.112,.428,.064,.027);
    for(const s of [-1,1]) p.box(cream,.232,.795+s*.066,.113,.2,.055,.03,.742*-s);
    p.flower(-.26,.786,.115,.114,red);
    p.box(winter?0xf0faff:0xaf6344,0,1.078,0,1.03,.051,.181);
  }
  return p;
}

// The plaza scholar is made of separate lenses, glints, robe and hat meshes.
// Batch those rigid details at their real pivots. Keep the original untouched.
function scholar(source,mesh,lit,ink){
  const body=new THREE.Group(),head=new THREE.Group();
  const coat=assembly(),hat=assembly(),face=assembly();
  head.position.y=1.88;
  body.add(head);
  const joints={};
  for(const part of source.children){
    const {x,y}=part.position;
    if(part.isSprite){
      const clone=part.clone();
      if(y>2){ clone.position.y-=head.position.y; head.add(clone); }
      else body.add(clone);
      continue;
    }
    if(!part.isMesh) continue;
    const arm=part===source._armL||part===source._armR;
    const leg=!!part.getObjectByName('ScholarBoot');
    if(arm||leg){
      const pivot=new THREE.Group(),limb=part.clone(),height=arm?.22:.23;
      pivot.position.copy(part.position);
      pivot.position.y+=height;
      limb.position.set(0,-height,0);
      limb.rotation.set(0,0,0);
      pivot.add(limb);
      body.add(pivot);
      joints[(arm?'arm':'leg')+(x<0?'L':'R')]=pivot;
      continue;
    }
    const matrix=new THREE.Matrix4().compose(part.position,part.quaternion,part.scale);
    const geo=part.geometry.clone().applyMatrix4(matrix);
    if(y>1.8) geo.translate(0,-head.position.y,0);
    const partSet=y>1.8?(part.material.isMeshBasicMaterial?face:hat):coat;
    partSet.add(geo,part.material.color.getHex());
  }
  // Give the scholar's blank tablet a gold compass on a blue binding.
  const cover=craft();
  cover.box(navy,0,0,0,.393,.485,.013);
  cover.box(gold,-.154,0,.01,.022,.483,.008);
  cover.box(gold,.018,0,.012,.166,.166,.012,Math.PI/4);
  cover.box(0x175aa5,.018,0,.019,.129,.129,.009,Math.PI/4);
  cover.oval(cream,.018,0,.026,.018,.152,.008,.3);
  cover.oval(cream,.018,0,.026,.097,.018,.01,.3);
  const tablet=mesh(body,cover,lit);
  tablet.position.set(.501,1.212,.383);
  tablet.rotation.set(-.5,0,.1);
  mesh(body,coat,lit);
  mesh(head,hat,lit);
  mesh(head,face,ink);
  body.scale.setScalar(.915);
  return {body,head,...joints};
}

// Only the outdoor cat's seated body is rigid. A matching walking body lets
// the four socks swing independently while keeping the original face and tail.
function trotRig(parent,mesh,lit){
  const p=craft(),foot=craft(),ginger=0xffaa42;
  p.oval(ginger,0,.489,0,.262,.249,.461);
  p.oval(cream,0,.406,.217,.199,.167,.218);
  p.oval(0xe8212d,0,.639,.25,.299,.111,.252);
  p.oval(0xbd1929,.23,.49,.135,.068,.196,.094,.47);
  p.oval(gold,0,.556,.463,.061,.061,.059);
  for(const z of [-.264,-.13,.004]) p.oval(0xcf5c27,0,.667,z,.176,.055,.043);
  const back=mesh(parent,p,lit);
  foot.oval(ginger,0,-.122,0,.088,.202,.104);
  foot.oval(cream,0,-.31,.036,.093,.093,.108);
  const sock=mesh(back,foot,lit),paws=[];
  for(const s of [-1,1]) for(const t of [-1,1]){
    const paw=paws.length?sock.clone():sock;
    paw.position.set(.137*s,.414,.251*t);
    if(paws.length) back.add(paw);
    paws.push(paw);
  }
  return {back,paws};
}

function path(out,u){
  out.x=-2.65+1.84*u+.31*sin(Math.PI*u);
  out.z=1.95-1.02*u+.182*sin(2*Math.PI*u);
  return out;
}

function tracks(){
  const p=assembly(),v={};
  for(let i=1;i<=8;i++){
    path(v,i/9);
    const x=v.x+(i%2?.041:-.041),z=v.z+(i%2?.064:-.064);
    for(const [dx,dz,r] of [[0,0,.045],[.009,-.068,.019],[.053,-.043,.02],[.069,.004,.018]]){
      p.add(new THREE.CircleGeometry(r,7).rotateX(-Math.PI/2),0x507193,x+dx,.048,z+dz);
    }
  }
  return p;
}

// A pair of small potted firs flank the doorway. Snow stays on the upper
// branches and the lanterns sit below it. Two draws with no light sources.
function winterGarden(mesh,parent,lit,ink,compact){
  const bed=craft(),lamps=craft();
  for(const side of [-1,1]){
    const x=3.135*side,z=-1.26,scale=side<0?1:.806;
    bed.oval(0xb3d7f7,x,.067,z,.947,.151,.62);
    bed.oval(0xe1efff,x+.11*side,.078,z+.28,.527,.163,.42);
    bed.add(new THREE.CylinderGeometry(.376,.286,.446,9),0x8c4334,x,.29,z);
    bed.add(new THREE.CylinderGeometry(.407,.411,.071,9),gold,x,.47,z);
    for(let layer=0;layer<3;layer++){
      const r=(.737-.134*layer)*scale,h=(.86-.059*layer)*scale;
      const y=.443+layer*.431*scale;
      bed.add(new THREE.CylinderGeometry(.047,r,h,9),layer%2?0x14624f:0x1c7962,x,y+.5*h,z);
      bed.add(new THREE.CylinderGeometry(.017,.864*r,.847*h,9),0xeaf6ff,x,y+.659*h,z);
      const n=compact?3:5;
      for(let i=0;i<n;i++){
        const a=(i-(n-1)*.5)*2.68/n;
        const px=x+sin(a)*r*.92,pz=z+cos(a)*r*.92;
        const py=y+.091*h;
        if(i%2===layer%2) lamps.oval(0xffe998,px,py,pz,.037,.051,.037);
        else bed.oval(red,px,py,pz,.069,.069,.069);
      }
    }
    for(const s of [-1,1]){
      bed.oval(0x0b5a51,x+s*.187,.256,z+.392,.17,.077,.079,s*.42);
      bed.oval(red,x+.105*s,.265,z+.44,.06,.063,.072);
    }
    bed.oval(red,x,.218,z+.44,.06,.063,.072);
  }
  mesh(parent,bed,lit);
  mesh(parent,lamps,ink);
}

// Stage owns only its new geometry and materials. Cloned joints, the shared
// gradient and the glow atlas stay owned by the town. No per-frame allocations,
// timers, scene lights or textures. Only the stage uses the warm toon variant.
function palette(toon,glow){
  const resources=new Set();
  function own(item){ resources.add(item); return item; }
  const lit=own(toon(0xffffff)),ink=own(new THREE.MeshBasicMaterial({vertexColors:true}));
  lit.vertexColors=true;
  // A warm bounce on the camera side keeps faces readable under dark eaves
  // without adding a light to every outdoor shader. Daylight still wins.
  const rim=lit.onBeforeCompile,baseKey=lit.customProgramCacheKey();
  lit.onBeforeCompile=(shader,renderer)=>{
    rim.call(lit,shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float bounce = max(0.0, dot(normalize(normal), vec3(-.44, .12, .89)));
      vec3 lamp = vec3(.18, .14, .13) + vec3(.61, .42, .245) * bounce;
      outgoingLight = max(outgoingLight, diffuseColor.rgb * lamp);
      #include <opaque_fragment>`);
  };
  lit.customProgramCacheKey=()=>baseKey+'-starless-v1';
  function mesh(parent,parts,material=lit){
    const obj=new THREE.Mesh(own(parts.finish()),material);
    parent.add(obj);
    return obj;
  }
  const disk=own(new THREE.CircleGeometry(1,18));
  const shadow=own(new THREE.MeshBasicMaterial({map:glow,color:0x251f35,transparent:true,opacity:.68,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  function contact(parent,size){
    const floor=new THREE.Mesh(disk,shadow);
    floor.rotation.x=-Math.PI/2;
    floor.position.y=.045;
    floor.scale.set(size,size*.79,1);
    parent.add(floor);
  }
  function dispose(){
    for(const resource of resources) resource.dispose();
    resources.clear();
  }
  return {lit,ink,disk,glow,mesh,contact,own,dispose};
}

function porch(anchor,yaw){
  const group=new THREE.Group();
  group.position.set(anchor.x,anchor.y||0,anchor.z);
  group.rotation.y=yaw;
  return group;
}

function giftShelf(group,{contact}){
  const shelf=new THREE.Group();
  shelf.position.set(.833,0,1.037);
  shelf.rotation.y=-.16;
  group.add(shelf);
  contact(shelf,.91);
  return shelf;
}

const choices=['garden','record','sign'];
function gift(shelf,choice,winter,{mesh,own,ink,disk,glow}){
  const item=mesh(shelf,keepsake(choice,winter));
  item.name='Starless-'+choice;
  if(choice==='record'){
    const album=mesh(item,journal());
    album.scale.setScalar(1.24);
    album.rotation.x=-.92;
    album.position.set(0,.805,.033);
  }
  if(choice==='garden'){
    const glass=craft();
    glass.post(0xffefaa,.857,.192,.177,.395,6);
    mesh(item,glass,ink);
    const halo=new THREE.Sprite(own(new THREE.SpriteMaterial({map:glow,color:0xffad52,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));
    halo.position.set(0,.866,.052);
    halo.scale.setScalar(1.48);
    const pool=new THREE.Mesh(disk,own(new THREE.MeshBasicMaterial({map:glow,color:0xff8e39,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false})));
    pool.rotation.x=-Math.PI/2;
    pool.position.y=.067;
    pool.scale.setScalar(1.82);
    item.add(halo,pool);
    return {item,halo,pool};
  }
  return {item};
}

// Only the saved gift survives in town. It needs no tick, camera or resident.
export function createStarlessKeepsake({scene,anchor,yaw=0,toon,glow,winter=false,choice}){
  if(!choices.includes(choice)) return null;
  const group=porch(anchor,yaw),paint=palette(toon,glow);
  group.name='StarlessKeepsake';
  gift(giftShelf(group,paint),choice,winter,paint);
  scene.add(group);
  return {group,dispose(){ group.removeFromParent(); group.clear(); paint.dispose(); }};
}

// Project the town's existing room art onto the first pair of panes. The
// episode never marks a repo visited or changes a pane's actual light state.
function lightWindows(group,house,roomMap,{own,glow},compact){
  if(!roomMap||!house?._windows?.length||!house._group) return;
  group.updateMatrix();
  house._group.updateMatrix();
  const local=group.matrix.clone().invert().multiply(house._group.matrix);
  const light=own(new THREE.MeshBasicMaterial({map:roomMap,transparent:true,depthWrite:false,color:0xffead1,opacity:.94}));
  const haze=compact?null:own(new THREE.SpriteMaterial({map:glow,color:0xffbc54,opacity:.29,
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
  for(const pane of house._windows.slice(0,2)){
    const layer=new THREE.Mesh(pane.geometry,light);
    layer.position.copy(pane.position);
    layer.position.z+=.012;
    layer.scale.copy(pane.scale);
    layer.applyMatrix4(local);
    layer.renderOrder=2;
    group.add(layer);
    if(haze){
      const lamp=new THREE.Sprite(haze);
      lamp.position.z=.04;
      lamp.scale.setScalar(2.1);
      lamp.renderOrder=3;
      layer.add(lamp);
    }
  }
}

// The garden layout is different on each visit. Clear the camera corridor
// from just behind the actors to the gate, then restore it exactly on exit.
function clearPorch(scene,group,house){
  const lot=house?._body?.parent,hidden=[],lowered=[];
  if(!lot||!house._group) return ()=>{};
  group.updateMatrix();
  house._group.updateMatrix();
  // The full-detail lot can be detached when we start from the plaza.
  // Its positions are still relative to the house's stable root.
  const fromTown=group.matrix.clone().invert();
  const fromLot=fromTown.clone().multiply(house._group.matrix);
  const p=new THREE.Vector3();
  const inView=()=>Math.abs(p.x)<3.25&&p.z> -1.36&&p.z<4.18&&p.y<1.65;
  function hide(node){ hidden.push(node); node.visible=false; }
  for(const child of lot.children){
    if(!child.visible||child.userData.buildingLodActive) continue;
    p.copy(child.position).applyMatrix4(fromLot);
    if(!inView()) continue;
    const shape=child.geometry?.type;
    if(shape==='SphereGeometry'||shape==='CylinderGeometry'||shape==='BufferGeometry'||
        (child.isGroup&&child.position.y===0)) hide(child);
  }
  for(const pet of (house._lodPrototype?.active||lot).children){
    if(!pet.isGroup||!pet.visible||!Number.isFinite(pet.userData.ph)) continue;
    p.copy(pet.position).applyMatrix4(fromLot);
    if(inView()) hide(pet);
  }
  // Some trunks, crowns and lavender are separate world-space instance
  // batches. Move only the intersecting instances below the paving. Retain
  // their original attribute values and never touch a neighbouring parcel.
  for(const batch of scene.children){
    if(!batch.isInstancedMesh||!batch.visible||!/^StaticInstances_(yard-|lavender-clump-)/.test(batch.name)) continue;
    const attr=batch.instanceMatrix,m=attr.array,indices=[];
    for(let i=0;i<batch.count;i++){
      const start=i*16+12;
      p.fromArray(m,start).applyMatrix4(fromTown);
      if(!inView()) continue;
      indices.push([start+1,m[start+1]]);
      m[start+1]=-10;
    }
    if(indices.length){ attr.needsUpdate=true; lowered.push({attr,indices}); }
  }
  return ()=>{
    for(const o of hidden) o.visible=true;
    for(const {attr,indices} of lowered){
      for(const [index,y] of indices) attr.array[index]=y;
      attr.needsUpdate=true;
    }
    hidden.length=lowered.length=0;
  };
}

export function createStarlessScene({scene,anchor,yaw=0,actors,toon,glow,compact=false,reduced=false,winter=false,memory=null,house=null,roomMap=null}){
  const group=porch(anchor,yaw),focus=new THREE.Vector3();
  group.name='StarlessHouse';
  const paint=palette(toon,glow);
  const {mesh,lit,ink,contact,own}=paint;
  lightWindows(group,house,roomMap,paint,compact);
  function resident(id){
    const body=new THREE.Group(),source=actors[id];
    if(id==='vega'){
      borrowVega(body,source,lit,ink);
    }else if(source?.isGroup&&source.getObjectByName('Face')){
      // Exclude nameplates, personal bubbles, job badges and weather props.
      for(const part of source.children) if(['Coat','Face','Sleeve','Boot'].includes(part.name)) body.add(part.clone());
    }else{
      // Lower tiers may not have instantiated every resident in this town.
      const rig=createTraveler({toon,compact,resident:residents[id]});
      rig.model.traverse(o=>{ if(o.isMesh){ own(o.geometry); own(o.material); } });
      body.add(...rig.model.children.slice());
    }
    body.traverse(o=>{ if(o.material?.isMeshToonMaterial&&o.material.vertexColors) o.material=lit; });
    const [armL,armR]=body.children.filter(o=>o.name==='Sleeve');
    const [legL,legR]=body.children.filter(o=>o.name==='Boot');
    for(const o of [armL,armR,legL,legR,body.getObjectByName('Face')]) o.rotation.set(0,0,0);
    // Pitch the upper arm before turning the wrist toward the notebook.
    armL.rotation.order=armR.rotation.order='YXZ';
    return {body,head:body.getObjectByName('Face'),armL,armR,legL,legR};
  }
  function actor(id,x,z,angle){
    const rig=id==='vega'&&actors.vega._head?.name!=='Face'?scholar(actors.vega,mesh,lit,ink):resident(id);
    const base=new THREE.Group();
    base.name='Starless-'+id;
    base.position.set(x,0,z);
    rig.body.rotation.y=angle;
    base.add(rig.body);
    contact(base,.89);
    group.add(base);
    return {...rig,id,x,z,angle,base,tx:x,tz:z,stride:0};
  }
  const rin=actor('rin',0,-.47,-.26),nari=actor('nari',-1.87,-.14,.51),vega=actor('vega',1.83,-.22,-.53);
  const cast=[nari,rin,vega];
  const book=mesh(rin.body,journal()),pen=mesh(rin.body,quill()),flowers=mesh(nari.body,bouquet());
  const pin=craft();
  pin.flower(.46,.503,.525,.121,cream);
  mesh(nari.head,pin);

  const cat=actors.cat.clone();
  cat.visible=true;
  cat.traverse(o=>{ if(o.isMesh) o.material=lit; });
  cat.scale.setScalar(.86);
  const catHead=cat.getObjectByName('Tabby'),ears=cat.getObjectByName('Ears');
  const tail=cat.getObjectByName('Tail'),torso=cat.getObjectByName('Scarf');
  const walk=trotRig(cat,mesh,lit);
  const pads=winter&&!compact&&!reduced?mesh(group,tracks(),own(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.7,depthWrite:false}))):null;
  contact(cat,.625);
  group.add(cat);
  if(winter) winterGarden(mesh,group,lit,ink,compact);

  const display=giftShelf(group,paint);
  const mail=mesh(display,letters());
  const gifts={};
  for(const choice of choices) gifts[choice]=gift(display,choice,winter,paint);
  const {halo,pool}=gifts.garden;
  const activeHalo=new THREE.Sprite(own(new THREE.SpriteMaterial({map:glow,color:0xffde88,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.35})));
  group.add(activeHalo);
  const breath=winter&&!compact&&!reduced?new THREE.Sprite(own(new THREE.SpriteMaterial({
    map:glow,color:0xd4eaff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false
  }))):null;
  const restorePorch=clearPorch(scene,group,house);
  let stage='trail',speaker=null,action='',elapsed=0,beat=0,disposed=false;
  const trailTime=2.75;
  const choiceBefore=typeof memory==='string'?memory:memory?.choice;
  function setStage(next,detail={}){
    if(disposed) return;
    stage=next;
    beat=0;
    speaker=next==='turn'?cast.find(a=>a.id===detail.speaker):null;
    action=detail.action||'';
    const item=next==='end'?detail.choice:choiceBefore;
    mail.visible=next==='letters'||next==='choice';
    for(const key of choices) gifts[key].item.visible=!mail.visible&&item===key;
    display.visible=mail.visible||choices.includes(item);
    activeHalo.visible=!!speaker&&!compact;
    if(breath){
      breath.removeFromParent();
      if(speaker) speaker.head.add(breath);
    }
    for(const a of cast){
      a.tx=a.x; a.tz=a.z;
      if(a!==speaker) continue;
      if(action==='inspect'){ a.tz-=.414; a.tx-=Math.sign(a.x)*.222; }
      if(action==='visit'){ a.tx+=a.x===0?-.31:-Math.sign(a.x)*.35; a.tz+=.16; }
      if(action==='garden') a.tz+=.525;
      if(action==='home'){ a.tx+=a.x<0?-.31:.32; a.tz-=.34; }
      if(action==='record') a.tz+=.32;
    }
    update(0);
  }
  function pose(a,t,blend,dt){
    const talking=a===speaker;
    const nod=sin(t*5.4)*.046;
    const {base,body,head,armL,armR,legL,legR}=a;
    const dx=a.tx-base.position.x,dz=a.tz-base.position.z,dist=Math.hypot(dx,dz);
    const stride=dist>0?Math.min(1,dt*1.55/dist):1;
    base.position.x+=dx*(reduced?1:stride);
    base.position.z+=dz*(reduced?1:stride);
    a.stride+=dist*stride*7.5;
    const gait=reduced?0:sin(a.stride)*smooth(dist,0,.19);
    const listen=speaker&&!talking?Math.sign(speaker.x-a.x):0;
    const gardening=talking&&action==='garden',recording=talking&&action==='record';
    const look=talking&&!reduced?smooth(beat,0,.36)*(1-smooth(beat,.78,1.53)):0;
    const inspect=action==='inspect'?look:0;
    const farewell=action==='home'?look:0;
    const visit=action==='visit'?look:0;
    const toward=a.x<0?1:-1;
    const bow=gardening?.173:-.037*inspect;
    const follow=stage==='trail'?-.3:stage==='end'?.29:0;
    const lean=talking?.52:1;
    const yaw=a.angle*lean+listen*.222+follow+toward*(1.22*inspect+.384*visit-.769*farewell);
    const gaze=listen*.353+follow*.4+toward*(.388*inspect+.247*visit);
    body.rotation.y+=(yaw-body.rotation.y)*blend;
    body.rotation.x+=(bow-body.rotation.x)*blend;
    body.position.y=Math.abs(gait)*.043+sin(t*2.2)*.006;
    head.rotation.y+=(gaze-head.rotation.y)*blend;
    const tilt=gardening||recording?.174:stage==='trail'||stage==='letters'?.102:-.053;
    head.rotation.x+=(tilt-.238*inspect+nod*(talking?1:.4)-head.rotation.x)*blend;
    head.rotation.z+=((talking?.058:-.016)+.021*sin(t*1.73)-head.rotation.z)*blend;
    legL.rotation.x=gait*.345;
    legR.rotation.x=-legL.rotation.x;
    const wave=talking&&!gardening&&!recording,writing=a===rin&&recording;
    const lift=wave?-1.48+.229*sin(3.92*t)-.536*farewell:writing?-1.585:gardening?-.93:-.16;
    armL.rotation.x+=(lift+gait*.132-armL.rotation.x)*blend;
    armL.rotation.z+=((wave?-.66+.165*sin(t*4.48):writing?0:-.12)-armL.rotation.z)*blend;
    if(a===vega) return;
    armR.rotation.x+=((gardening?-.97:talking?-1.335:-1.059)-armR.rotation.x)*blend;
    armR.rotation.y+=((a===rin?(writing?-.51:-.265):.14)-armR.rotation.y)*blend;
    const prop=a===rin?book:flowers;
    prop.position.set(0,-.528,.043).applyQuaternion(armR.quaternion).add(armR.position);
    prop.position.z+=.094;
    prop.rotation.set(a===rin?-.681:-.051,0,a===rin?-.12:.15+.107*sin(t*1.98));
    if(a!==rin) return;
    armL.rotation.y+=((writing?.744+.068*sin(t*8):0)-armL.rotation.y)*blend;
    pen.position.set(0,-.559,.028).applyQuaternion(armL.quaternion).add(armL.position);
    pen.rotation.set(writing?-.54:0,writing?-.54:0,writing?.92:.586,'YXZ');
  }

  function update(dt){
    if(disposed) return;
    dt=Math.min(Math.max(dt,0),.1);
    elapsed+=dt; beat+=dt;
    const t=reduced?0:elapsed;
    const blend=reduced?1:1-Math.exp(-dt*7.55);
    const u=reduced||stage!=='trail'?1:smooth(elapsed,0,2.24);
    path(cat.position,u);
    const gait=20*u, trot=!reduced&&u<1;
    // The source yaw can exceed PI/2. A cloned Euler may include PI rolls.
    const angle=Math.atan2(1.84+.31*Math.PI*cos(Math.PI*u),-1.02+.364*Math.PI*cos(Math.PI*2*u));
    cat.rotation.set(0,angle-(angle+.146)*smooth(u,.793,1),0);
    torso.visible=!trot;
    walk.back.visible=trot;
    if(trot){
      walk.back.position.y=Math.abs(sin(gait))*.053;
      for(let i=0;i<4;i++) walk.paws[i].rotation.x=(i===0||i===3?1:-1)*.61*sin(gait);
    }
    const settle=1-smooth(u,.815,1);
    catHead.position.set(0,.91+.009*sin(t*2.1)-.068*settle,.07+.245*settle);
    catHead.rotation.set(-.184+.064*sin(2.39*t),.167*sin(1.9*t),.106*sin(1.43*t));
    ears.rotation.x=.212*Math.pow(Math.max(0,sin(t*2.81)),18);
    tail.position.set(.127,.158+.298*settle,-.268-.155*settle);
    tail.rotation.set(0,.24*sin(2*t)+.589*settle,.115*sin(1.67*t)+.8*settle);
    if(pads) pads.geometry.setDrawRange(0,Math.floor(u*8)*pads.geometry.index.count/8);
    pose(nari,t,blend,dt);pose(rin,t,blend,dt);pose(vega,t,blend,dt);
    const reveal=reduced||stage==='trail'||stage==='turn'||stage==='choice'?1:smooth(beat,0,.588);
    display.scale.setScalar(Math.max(reveal,.001));
    halo.scale.setScalar(1.48+.044*sin(t*3.68));
    pool.material.opacity=.55+.012*sin(t*3.68);
    if(speaker){
      activeHalo.position.copy(speaker.base.position);
      activeHalo.position.y=1.85;
      activeHalo.position.z-=.647;
      activeHalo.scale.setScalar(2.84);
      if(breath){
        const puff=(beat%3.54)/1.39;
        breath.visible=puff<1;
        if(breath.visible){
          const side=speaker===vega?-1:1;
          breath.position.set(side*(.09+.68*puff),(speaker===vega?.021:-.21)+.43*puff*puff,.621+.38*puff);
          breath.scale.setScalar(.19+.69*puff);
          breath.material.opacity=.237*sin(Math.PI*puff);
        }
      }
    }
    focus.set(speaker?speaker.base.position.x*.125:0,1,0);
    focus.applyQuaternion(group.quaternion).add(group.position);
  }
  function dispose(){
    if(disposed) return;
    disposed=true;
    group.removeFromParent();
    restorePorch();
    paint.dispose();
    group.clear();
  }
  scene.add(group);
  setStage('trail');
  return {group,setStage,update,dispose,get trailDone(){ return reduced||elapsed>=trailTime; },get focus(){ return focus; }};
}
