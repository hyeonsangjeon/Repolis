// A conversation borrows the joints only while standing still. Keep walking,
// facing, nameplates and the visitor's speech bubble under the town's control.
const poses=new WeakMap();

function hold(part){
  if(!part?.rotation||!part.position)return null;
  const {x,y,z}=part.position,r=part.rotation;
  return {part,x,y,z,rx:r.x,ry:r.y,rz:r.z};
}
function release(saved){
  if(!saved)return;
  const {part,x,y,z,rx,ry,rz}=saved;
  part.position.set(x,y,z);
  part.rotation.set(rx,ry,rz);
}
function capture(g,vega,craft){
  const head=[];
  if(g._head)head.push(hold(g._head));
  if(vega){
    // The scholar's smile, spectacles and hat are siblings of the head.
    // Include the star on the hat, but leave the floating nameplate alone.
    for(const part of g.children||[]){
      if(part===g._head||!part.position)continue;
      const y=part.position.y;
      if((part.isMesh&&y>1.8)||(part.isSprite&&y>3&&y<3.4))head.push(hold(part));
    }
  }
  const prop=craft?.item&&!craft.item.visible&&craft.prop?hold(craft.item):null;
  if(prop){
    prop.geometry=prop.part.geometry;
    const {x,y,z}=prop.part.scale;
    prop.scale={x,y,z};
    prop.part.geometry=craft.prop;
  }
  const state={head,l:hold(g._armL),r:hold(g._armR),book:hold(g._tablet?.book),
    screen:hold(g._tablet?.screen),prop,job:g._jobProp?.visible,
    pitch:0,roll:0,lx:0,lz:0,rx:0,rz:0,lift:0};
  poses.set(g,state);
  return state;
}

export function resetTrioPose(group){
  const s=poses.get(group);
  if(!s)return;
  for(const part of s.head)release(part);
  release(s.l); release(s.r); release(s.book); release(s.screen);
  if(s.prop){
    release(s.prop);
    const item=s.prop.part;
    item.visible=false;
    item.geometry=s.prop.geometry;
    const {x,y,z}=s.prop.scale;
    item.scale.set(x,y,z);
  }
  if(group._jobProp)group._jobProp.visible=s.job;
  poses.delete(group);
}

function sleeve(saved,pitch,roll,vega){
  if(!saved)return;
  const {part,x,y,z}=saved;
  part.rotation.set(pitch,0,roll);
  if(!vega||part.name==='Sleeve')return;
  // Vega's capsule is centred on the bicep, unlike the residents' sleeves.
  const dy=.22*Math.cos(roll);
  part.position.set(x+.22*Math.sin(roll),y+.22-dy*Math.cos(pitch),z-dy*Math.sin(pitch));
}

export function poseTrio(group,id,action,age,dt,reduced,craft){
  if(!group)return;
  const vega=id==='vega',rin=id==='rin',s=poses.get(group)||capture(group,vega,craft);
  const t=reduced||!Number.isFinite(age)?0:Math.max(0,age);
  const blend=reduced?1:1-Math.exp(-11*Math.min(.1,Math.max(0,dt||0)));
  const beat=reduced?0:Math.sin(t*5.4+(rin?0:vega?2:1));
  const nod=Math.max(0,beat)**2;
  let pitch=.023+.075*nod,roll=rin ? .084 : vega ? 0 : -.077;
  let lx=-.09,lz=-.078,rx=-.09,rz=.078,lift=0;
  if(action==='record'||(vega&&action==='inspect')){
    // Rin sketches a short line across the page. Vega traces her tablet.
    const stroke=reduced?0:Math.sin(9*t)*Math.max(0,Math.cos(t*2.9));
    pitch=.28+.038*beat; roll=-.06; lift=1;
    lx=-1.29+.104*stroke; lz=.52+.132*stroke; rx=-1.19; rz=-.19;
  }else if(action==='garden'){
    pitch=.24+.075*nod; lift=1;
    lx=-1.09; lz=.36; rx=-1.23-.24*nod; rz=-.39;
  }else if(action==='visit'||action==='home'){
    // A quick greeting, or a longer wave as a friend heads home.
    const wave=Math.max(0,Math.min(1,(action==='home'?2.36:1.85)-t));
    lx=-.28-1.84*wave; lz=-.15-(.52+.23*Math.sin(t*8))*wave;
    pitch=-.04+.094*nod;
  }else if(action==='stars'){
    pitch=-.37+.025*beat; roll=.047;
    lx=-2.36+.073*beat; lz=-.39;
  }else if(action==='thanks'){
    pitch=.064+.35*(reduced ? .62 : Math.max(0,1-Math.abs(t-.57)/.56));
    lx=rx=-.58; lz=.51; rz=-.51;
  }else if(action==='inspect'){
    pitch=.203; roll=.117+.032*beat; lx=-1.04; lz=.16;
  }
  s.pitch+=(pitch-s.pitch)*blend; s.roll+=(roll-s.roll)*blend;
  s.lx+=(lx-s.lx)*blend; s.lz+=(lz-s.lz)*blend;
  s.rx+=(rx-s.rx)*blend; s.rz+=(rz-s.rz)*blend;
  s.lift+=(lift-s.lift)*blend;
  sleeve(s.l,s.lx,s.lz,vega); sleeve(s.r,s.rx,s.rz,vega);
  const sin=Math.sin(s.pitch),cos=Math.cos(s.pitch);
  for(const saved of s.head){
    if(!saved)continue;
    const {part,x,y,z,rx,ry,rz}=saved;
    if(vega){
      const dy=(part._baseY??y)-1.92;
      part.position.set(x,1.92+dy*cos-z*sin,dy*sin+z*cos);
      part.rotation.set(rx+s.pitch,ry,rz);
    }else part.rotation.set(s.pitch,ry,s.roll);
  }
  const q=s.lift;
  if(vega&&s.book&&s.screen){
    const book=s.book.part,screen=s.screen.part;
    book.position.set(.5-.347*q,1.18+.194*q,.3+.31*q);
    screen.position.set(book.position.x,book.position.y+.02,book.position.z+.06);
    book.rotation.z=screen.rotation.z=.1-.189*q;
  }
  if(group._jobProp)group._jobProp.visible=false;
  if(s.prop){
    const item=s.prop.part;
    item.visible=q>.03;
    item.position.set(0,.84+(rin ? .31 : .22)*q,.18+.36*q);
    item.rotation.set(rin?-.47:-.14,0,.041*beat);
    item.scale.setScalar(q);
  }
}
