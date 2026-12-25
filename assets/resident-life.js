// _atHome is a routing mode. A resident can wander around Starlight Row
// after getting home, but crossing its boundary doesn't light their house.
export const PORCH_REACH=1.1;
export function inHomeRange(distance,homeRoutine){
  return distance<=(homeRoutine?22:PORCH_REACH);
}

export function atCottage(live,previous){
  if(!live?._atHome||live._meeting||live._commute||!live.house) return false;
  const p=live.group.position;
  const dx=p.x-live.home.x,dz=p.z-live.home.z;
  // Hysteresis includes the owner's porch stool, with room to tend the pots.
  const r=previous?7:PORCH_REACH;
  return dx*dx+dz*dz<=r*r;
}

function brighten(t){
  const k=Math.min(1,Math.max(0,t/.68));
  return k*k*(3-2*k);
}

// The reading lamp, kitchen and finally the little round attic window.
// Quantize to keep colour-buffer writes bounded, including on 120 Hz displays.
export function cottageLightStep(home,night,occupied,dt,reduced){
  const goal=occupied?2.4:0;
  home.occupied=occupied;
  if(!night||reduced)home.lampTime=goal;
  else home.lampTime+=Math.sign(goal-home.lampTime)*Math.min(Math.abs(goal-home.lampTime),dt*(occupied?1:1.65));
  const tick=night?Math.round(home.lampTime*16):-1;
  if(tick===home.lampTick)return false;
  home.lampTick=tick;
  home.reading=night?brighten(tick/16):0;
  home.kitchen=night?brighten(tick/16-.72):0;
  home.attic=night?brighten(tick/16-1.54):0;
  return true;
}

// Pleats are six shaded strips. Each half draws back toward its jamb, in
// front of the glass and behind the mullions. One mesh for the whole row.
function makeCurtains(T,front){
  const g=new T.PlaneGeometry(1,1,6,1),pos=g.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const fold=i%7,shade=(fold%2?.54:1)*(i<7?.82:1);
    colors.push(shade,shade,shade);
    if(i>=7&&fold%2)pos.setY(i,pos.getY(i)+.038);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const cloth=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true}),front.count*2);
  cloth.visible=false;
  const frame=new T.Matrix4(),local=new T.Matrix4(),color=new T.Color();
  front.parent.add(cloth);
  function pull(i,level){
    front.getMatrixAt(i,frame);
    const width=.385-.297*level;
    color.setRGB(.022+.761*level,.031+.318*level,.094+.078*level);
    for(let side=0;side<2;side++){
      local.makeScale(width,.891,1);
      local.setPosition((side?1:-1)*(.384-width/2),0,.009);
      local.premultiply(frame);
      cloth.setMatrixAt(2*i+side,local);
      cloth.setColorAt(2*i+side,color);
    }
    cloth.instanceMatrix.needsUpdate=cloth.instanceColor.needsUpdate=true;
  }
  return {cloth,pull};
}

// Use existing instance colours and the contiguous attic vertices in the
// shared lantern batch. No timers, render targets, per-frame material clones,
// additional lights, or texture uploads for the window sequence.
export function cottageLights(T,homes,front,side,transoms,halos,lamps){
  const {cloth,pull}=makeCurtains(T,front);
  const color=new T.Color(),led=lamps.geometry.attributes.color,original=led.array.slice();
  for(let i=0;i<halos.count;i++)halos.setColorAt(i,color);
  for(const home of homes){ home.lampTime=0; home.lampTick=null; }
  function pane(mesh,i,night,level){
    if(night) color.setRGB(.027+.973*level,.082+.918*level,.29+.71*level);
    else color.setRGB(1,1,1);
    mesh.setColorAt(i,color); mesh.instanceColor.needsUpdate=true;
  }
  function update(night,dt,reduced){
    cloth.visible=night;
    for(const home of homes){
      const occupied=atCottage(home.res._live,home.occupied);
      if(!cottageLightStep(home,night,occupied,dt,reduced))continue;
      const {index:i,reading,kitchen,attic,glassStart,glassEnd,haloStart,haloEnd}=home;
      if(night){ pull(i*2,reading); pull(i*2+1,kitchen); }
      pane(front,i*2,night,reading); pane(front,i*2+1,night,kitchen);
      pane(transoms,i,night,reading);
      pane(side,i*3,night,kitchen); pane(side,i*3+1,night,reading); pane(side,i*3+2,night,attic);
      color.setScalar(night?attic:1);
      for(let k=haloStart;k<haloEnd;k++)halos.setColorAt(k,color);
      if(haloStart!==haloEnd)halos.instanceColor.needsUpdate=true;
      for(let j=glassStart;j<glassEnd;j+=3){
        led.array[j]=night?Math.round(original[j]*(.028+.972*attic)):original[j];
        led.array[j+1]=night?Math.round(original[j+1]*(.086+.914*attic)):original[j+1];
        led.array[j+2]=night?Math.round(original[j+2]*(.43+.57*attic)):original[j+2];
      }
      led.needsUpdate=true;
      home.glow.material.opacity=night?.045+.175*reading:0;
    }
  }
  return update;
}

// Local idle poses. A visitor greeting, conversation, scripted scene,
// walk, stretch or shared activity always owns the joints first.
const crafts={
  rin:'read', nari:'tend', jun:'mend', tae:'count', sol:'study',
  mira:'paint', kai:'navigate', noa:'stargaze', auri:'ledger'
};
export function residentPastime(live,time){
  if(live._meeting||live._commute||live._rt||live._joinWalk||live._stroll||live._joy||
    live._gt>0||live._stretch>0||time<live._speechLockUntil||time<live._facePeerUntil||
    live._restMate||live.bub.speaking)return null;
  if(live._rest?.phase==='sit'&&live._rest.seat._readingGarden)return 'read';
  if(live._dayStop==='lunch')return 'lunch';
  if(live._dayStop==='market'||live._dayStop==='visit')return 'basket';
  return Object.hasOwn(crafts,live.res.id)?crafts[live.res.id]:null;
}

// Paint a single low-poly mesh per prop. Every actor can borrow the same
// book geometry when seated in the reading garden.
function craftMeshes(T){
  const cube=new T.BoxGeometry(),round=new T.SphereGeometry(.5,8,5);
  const material=new T.MeshBasicMaterial({vertexColors:true});
  const color=new T.Color(),point=new T.Vector3(),euler=new T.Euler();
  const paper=0xffe6a5,gold=0xe8ab41,pine=0x197568,ink=0x283645,brown=0x723826,red=0xb94236;
  const cache=new Map();
  function geometry(name){
    if(cache.has(name))return cache.get(name);
    const p=[],c=[],indices=[];
    function part(paint,x,y,z,w,h,d,tilt=0,yaw=0,shape=cube){
      const base=p.length/3,{position,normal}=shape.attributes;
      color.setHex(paint); euler.set(0,yaw,tilt);
      for(let i=0;i<position.count;i++){
        point.fromBufferAttribute(position,i); point.set(point.x*w,point.y*h,point.z*d).applyEuler(euler);
        p.push(x+point.x,y+point.y,z+point.z);
        const k=.79+.16*normal.getY(i)+.07*normal.getZ(i);
        c.push(color.r*k,color.g*k,color.b*k);
      }
      for(const i of shape.index.array)indices.push(base+i);
    }
    if(name==='lunch'){
      // A sesame roll, a curl of lettuce and tomato slices.
      part(0xe79a4f,0,-.113,0,.596,.156,.407,0,0,round);
      part(0xffda71,0,-.043,0,.542,.086,.361,.08);
      for(let i=-1;i<=1;i++){
        part(0x7cc83f,i*.186,-.019,.03,.265,.098,.441,.16*i,0,round);
        part(0xed5338,i*.147,.033,.026,.258,.059,.395,0,0,round);
      }
      part(0xffb04e,0,.122,0,.638,.228,.422,0,0,round);
      for(let i=-1;i<=1;i++)part(paper,.148*i,.213,.081,.062,.028,.029,-.364,0,round);
    }else if(name==='basket'){
      part(0xc88242,0,-.108,0,.716,.362,.437);
      for(const x of [-.287,-.145,0,.145,.287])part(gold,x,-.113,.219,.067,.343,.024);
      part(brown,0,-.246,0,.745,.041,.484);
      part(brown,0,.034,0,.766,.068,.484);
      for(let i=-1;i<=1;i++){
        part(i?red:0xf9b640,i*.156,.071,.099,.164,.157,.177,0,0,round);
        part(0x79ad43,i*.156,.165,.105,.114,.053,.08,.46,0,round);
      }
      part(0xffb454,-.207,.174,-.066,.191,.607,.17,.452,0,round);
      part(paper,-.262,.293,.005,.114,.036,.037,.161);
      part(paper,-.226,.222,.009,.114,.036,.037,.161);
      for(let i=-1;i<=1;i++)part(0x399857,.172+.089*i,.145,-.086,.122,.267,.11,-.465*i,0,round);
    }else if(name==='read'||name==='ledger'){
      const binding=name==='ledger'?brown:pine;
      for(const s of [-1,1]){
        part(binding,s*.179,0,0,.372,.426,.052,0,s*.333);
        part(paper,s*.167,.009,-.054,.337,.386,.079,0,s*.333);
        part(gold,s*.187,.151,.027,.325,.018,.016,0,s*.333);
        part(gold,s*.187,-.154,.027,.325,.018,.016,0,s*.333);
      }
      part(brown,0,0,.052,.045,.43,.086);
      part(red,-.091,-.219,-.035,.05,.126,.029);
      part(gold,.166,0,.059,.092,.092,.014,.785);
    }else if(name==='tend'){
      part(0xbd523a,0,-.036,0,.306,.246,.252);
      part(0xe97d46,0,.071,0,.366,.063,.282);
      part(pine,0,.157,0,.029,.192,.025);
      for(const s of [-1,1])part(0x6ca154,s*.082,.171,0,.209,.089,.094,s*.58,0,round);
      for(let j=0;j<5;j++)part(0xff8b88,.063*Math.sin(j*1.257),.327+.063*Math.cos(j*1.257),0,.13,.13,.093,0,0,round);
      part(paper,0,.322,.048,.093,.093,.072,0,0,round);
    }else if(name==='tug'){
      // Jun's red harbour tug sits in the supporting hand while the other
      // hand taps the brass cleat on the bow.
      part(ink,0,0,0,.381,.106,.173);
      part(red,0,.045,0,.413,.041,.19);
      part(paper,-.061,.124,0,.167,.118,.143);
      part(ink,-.061,.134,.076,.106,.049,.014);
      part(red,-.061,.192,0,.192,.037,.156);
      part(gold,.144,.084,0,.055,.062,.07);
    }else if(name==='mend'){
      part(brown,0,.078,0,.073,.463,.076);
      part(ink,0,.289,0,.341,.126,.148); part(gold,-.141,.29,0,.067,.151,.173);
      part(0xc3d5d7,.139,.29,0,.081,.132,.14);
    }else if(name==='count'){
      part(brown,0,0,0,.581,.376,.078); part(ink,0,0,.041,.515,.316,.014);
      for(let i=-1;i<=1;i++){
        part(paper,0,i*.093,.049,.507,.015,.015);
        for(let j=0;j<4;j++)part(i?gold:red,j*.084-.196+(j>i+1?.117:0),i*.093,.054,.071,.083,.053);
      }
    }else if(name==='study'){
      part(0x5a97dc,0,.072,0,.35,.361,.35,0,0,round);
      part(0xc7fff6,-.065,.149,.138,.088,.068,.052,0,0,round);
      part(gold,0,-.115,0,.351,.084,.32);
    }else if(name==='paint'){
      part(0xe7b072,0,0,0,.544,.364,.071,-.22,0,round);
      for(let j=0;j<4;j++)part([red,paper,pine,0x4985bd][j],-.155+j*.098,.058-.01*j,.033,.085,.084,.035,0,0,round);
    }else if(name==='navigate'){
      part(brown,0,0,0,.455,.455,.165,0,0,round);
      part(paper,0,0,.045,.361,.36,.132,0,0,round);
      part(red,0,0,.114,.044,.287,.033,-.66);
      part(ink,0,0,.124,.071,.071,.035,.785);
    }else if(name==='stargaze'){
      part(ink,0,0,0,.169,.169,.559); part(gold,0,0,.204,.23,.228,.21);
      part(0x8de0f4,0,0,.314,.178,.178,.036,0,0,round);
      part(gold,0,0,-.194,.183,.188,.046);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setIndex(indices); cache.set(name,g); return g;
  }
  function mount(live){
    const action=Object.hasOwn(crafts,live.res.id)?crafts[live.res.id]:'read';
    const item=new T.Mesh(geometry(action),material);
    item.name='Pastime'; item.visible=false; live.group.add(item);
    live._craft={item,action:null,elapsed:0,prop:geometry(action),book:geometry('read'),
      lunch:geometry('lunch'),basket:geometry('basket')};
    if(action==='mend'){
      const boat=new T.Mesh(geometry('tug'),material);
      boat.visible=false; live.group.add(boat); live._craft.boat=boat;
    }
  }
  return {mount,finish(){cube.dispose();round.dispose();}};
}

export function preparePastimes(T,cast){
  const props=craftMeshes(T);
  for(const live of cast)props.mount(live);
  props.finish();
}

export function clearPastime(live){
  const craft=live._craft;
  if(!craft)return;
  if(craft.pending)craft.elapsed=0;
  craft.pending=true;
  if(!craft.action)return;
  const g=live.group;
  g._armL.rotation.x=craft.lx; g._armL.rotation.z=craft.lz;
  g._armR.rotation.x=craft.rx; g._armR.rotation.z=craft.rz;
  g._head.rotation.x=craft.tilt; g._head.rotation.y=craft.turn;
  if(g._jobProp)g._jobProp.visible=craft.hadProp;
  if(craft.boat)craft.boat.visible=false;
  craft.item.visible=false; craft.action=null;
}

// Secondary motion is layered over the existing seat or standing pose.
// A single mesh follows the wrists. No scene objects are created in update.
export function posePastime(live,time,dt,observer,compact){
  const craft=live._craft,g=live.group,action=residentPastime(live,time);
  if(!craft||!action)return;
  const dx=observer.x-g.position.x,dz=observer.z-g.position.z;
  if(dx*dx+dz*dz>(compact?20*20:32*32))return;
  craft.pending=false; craft.elapsed+=dt;
  const t=craft.elapsed%9.5,amount=Math.min(1,(t-.16)*2.5,(6.8-t)*2.5);
  if(amount<=0)return;
  const {item}=craft,l=g._armL.rotation,r=g._armR.rotation,h=g._head.rotation;
  craft.action=action; craft.lx=l.x; craft.lz=l.z; craft.rx=r.x; craft.rz=r.z; craft.tilt=h.x; craft.turn=h.y;
  if(g._jobProp){ craft.hadProp=g._jobProp.visible; g._jobProp.visible=false; }
  const sway=Math.sin(t*2.16),tap=.5+.5*Math.sin(5.2*t),q=amount*amount*(3-2*amount);
  let x=0,y=1.157,z=.531,pitch=-.27,yaw=0,roll=0,lift=1.27,reach=1.29,inward=.183,tilt=.235;
  if(action==='lunch'){
    const bite=Math.max(0,Math.sin(t*2.36))**2;
    y=1.148+.489*bite;z=.563+.154*bite;pitch=-.091+.18*bite;
    lift=reach=1.308+.564*bite;inward=.396;tilt=.186-.083*bite+.046*tap;
  }else if(action==='basket'){
    const offer=.5+.5*sway;
    y=1.013+.076*offer;z=.55+.082*offer;pitch=-.081;
    lift=reach=1.066+.146*offer;inward=.142;tilt=.072+.127*tap;
  }else if(action==='read'||action==='ledger'){
    const page=Math.max(0,Math.sin(t*2.4))**8;
    y+=.026*sway; pitch=-.467+.061*sway; roll=page*.098; yaw=.075*sway;
    reach+=.173*page; tilt+=.04*sway;
  }else if(action==='tend'){
    y=1.08+.041*sway; lift=1.12; reach=1.2+.336*tap; inward=.345; roll=-.146+.082*tap;
  }else if(action==='mend'){
    x=.317-.088*tap; y=1.344-.081*tap; roll=.358+1.213*tap; pitch=.075;
    lift=.995; reach=1.586-.116*tap; inward=.304;
    craft.boat.visible=true; craft.boat.scale.setScalar(q);
    craft.boat.position.set(-.204*q,.87+.132*q,.139+.378*q);
  }else if(action==='count'||action==='paint'){
    roll=.086*sway; pitch=-.386; reach=1.242+.152*tap; inward=.284+.097*tap; x=-.061;
  }else if(action==='study'){
    y+=.086*sway; inward=.382; lift+=.117*sway; reach=lift; tilt=.18-.066*sway;
  }else if(action==='navigate'){
    roll=.28*sway; pitch=-.63; inward=.332; yaw=.251*sway;
  }else if(action==='stargaze'){
    x=.129; y=2.078; z=.72; pitch=-.204-.071*sway; yaw=.116*sway; tilt=pitch;
    lift=2.067; reach=2.461; inward=.457;
  }
  l.x-=lift*q; r.x-=reach*q; l.z+=inward*q; r.z-=inward*q; h.x+=q*tilt; h.y+=q*yaw;
  item.geometry=action==='read'?craft.book:action==='lunch'||action==='basket'?craft[action]:craft.prop;
  item.position.set(x*q,.824+(y-.824)*q,.177+(z-.177)*q);
  item.rotation.set(pitch*q,yaw*q,roll*q); item.scale.setScalar(q); item.visible=true;
}

// Vega's tablet already has two meshes. Keep its standing pose intact
// whenever she returns from the square or the visitor opens a conversation.
export function consultTablet(g,t,blocked,night=false){
  const tablet=g._tablet;
  if(blocked&&!tablet.raised)return;
  const {book,screen}=tablet;
  const q=blocked?0:Math.max(0,Math.sin(t*.74))**2;
  // Vega lowers the chart between taps, following a star with one hand.
  const gaze=night&&!blocked?Math.max(0,-Math.sin(t*.74))**2:0;
  tablet.raised=q>0||gaze>0;
  g._head.rotation.x=-.324*gaze;
  g._head.rotation.y=.217*gaze*Math.sin(.94*t);
  const tap=.5+.5*Math.sin(t*6);
  book.position.set(.5-.347*q,1.18+.194*q,.3+.31*q);
  screen.position.copy(book.position); screen.position.y+=.02; screen.position.z+=.06;
  book.rotation.z=screen.rotation.z=.1-.189*q;
  g._armL.rotation.x=-(.923+.237*tap)*q-2.38*gaze;
  g._armR.rotation.x=-1.08*q;
}
