// The seventh point on the seal belongs to the house the visitor found.
// Models are shared between slots. Only the sleeve, note and glow move.
import * as T from 'three';
import { assembly } from './plaza.js?v=5';
import {friends} from './seventh-house.js?v=3';

const ink=0x173745,pine=0x09635e,green=0x27967d,gold=0xffbd49,cream=0xffefc2,
  ruby=0xcb2b39,berry=0x8c293a,snow=0xe4f6ff,tau=Math.PI*2;
const {sin,cos}=Math;
const {smoothstep}=T.MathUtils;

function kit(){
  const p=assembly();
  function rim(c,y,r,b,h,n=8){
    p.add(new T.CylinderGeometry(r,b,h,n).rotateY(Math.PI/n),c,0,y,0);
  }
  function block(c,x,y,z,w,h,d,turn=0){
    p.add(new T.BoxGeometry(w,h,d).rotateZ(turn),c,x,y,z);
  }
  function bud(c,x,y,z,w,h,d,turn=0){
    p.add(new T.IcosahedronGeometry(1).scale(w,h,d).rotateZ(turn),c,x,y,z);
  }
  function seal(x,y,z,r){
    const shape=new T.Shape();
    for(let i=0;i<14;i++){
      const a=i*tau/14,l=(i%2?.48:1)*r;
      if(i===0)shape.moveTo(0,r);
      else shape.lineTo(-l*sin(a),l*cos(a));
    }
    shape.closePath();
    p.add(new T.ShapeGeometry(shape),gold,x,y,z);
  }
  return {...p,rim,block,bud,seal};
}

function post(compact,winter){
  const {rim,bud,block,seal,finish}=kit();
  // An octagonal planter with a turned, enamelled post.
  rim(ink,.087,.39,.43,.166);
  rim(pine,.193,.403,.363,.126);
  rim(gold,.257,.41,.416,.037);
  if(winter)rim(snow,.288,.397,.416,.043);
  rim(pine,.569,.084,.167,.624);
  rim(gold,.404,.15,.164,.058);
  rim(ink,.841,.156,.093,.133);
  rim(gold,.889,.188,.194,.048);
  for(let k=0;k<10;k++){
    const a=tau*k/10,x=sin(a),z=cos(a);
    bud(k%2?green:pine,.271*x,.329,.271*z,.13,.113,.13);
    if(!compact&&winter&&k%3===1)bud(snow,.264*x,.416,.264*z,.127,.057,.126);
    if(k%2===0){
      bud(k%4?gold:ruby,.326*x,.409,.326*z,.066,.063,.067);
      if(!compact)bud(ruby,.239*x-.083*z,.431,.239*z+.083*x,.051,.053,.052);
    }
  }
  for(const s of [-1,1]){
    block(berry,s*.076,.601,.15,.098,.214,.03,s*.34);
    bud(ruby,s*.112,.754,.157,.124,.083,.064,s*.44);
  }
  bud(berry,0,.742,.219,.088,.09,.033);
  seal(0,.744,.255,.077);
  // A flared six-pane lantern. Offset the ribs so the flame reads from the path.
  rim(pine,.968,.298,.162,.113,6);
  rim(ink,1.034,.312,.31,.045,6);
  rim(gold,1.066,.321,.318,.033,6);
  for(let i=0;i<6;i++){
    const a=tau*(i+.5)/6;
    block(ink,.297*sin(a),1.32,.297*cos(a),.036,.502,.036);
    if(!compact)bud(gold,.299*sin(a),1.131,.299*cos(a),.035,.046,.035);
  }
  rim(gold,1.573,.335,.325,.041,6);
  rim(ink,1.614,.392,.385,.056,6);
  rim(pine,1.718,.08,.388,.18,6);
  if(winter)rim(snow,1.759,.077,.275,.124,6);
  rim(gold,1.826,.084,.091,.06);
  bud(ruby,0,1.921,0,.081,.105,.081);
  return enamel(finish());
}

// Bake the broad facets once. At night the lamp's own reflected gold can
// still be seen on the cap and the ribbon, without a point light per post.
function enamel(geometry){
  const {normal,color}=geometry.attributes;
  for(let i=0;i<normal.count;i++){
    const shade=.72+.23*normal.getY(i)+.14*normal.getZ(i)-.18*normal.getX(i);
    color.setXYZ(i,shade*color.getX(i),shade*color.getY(i),shade*color.getZ(i));
  }
  return geometry;
}

function foldedGlass(){
  const panel=new T.CylinderGeometry(.277,.264,.469,6,4,true).rotateY(Math.PI/6);
  const rgb=[],tint=new T.Color();
  for(let i=0;i<panel.attributes.position.count;i++){
    const y=panel.attributes.position.getY(i);
    tint.setHex(Math.abs(y)>.19?0xff993b:y<-.09?0xffda7a:0xfffebc);
    rgb.push(tint.r,tint.g,tint.b);
  }
  panel.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  return panel;
}

function sleeve(){
  const {add,finish}=kit();
  add(new T.CylinderGeometry(.287,.287,.458,6,1,true).rotateY(Math.PI/6),0x174959,0,-.229);
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    function diamond(r,h,c,z){
      const g=new T.OctahedronGeometry(1).scale(r,h,.006).rotateY(a);
      add(g,c,sin(a)*z,-.229,cos(a)*z);
    }
    diamond(.106,.169,gold,.253);
    diamond(.082,.138,pine,.260);
    diamond(.043,.078,cream,.267);
  }
  return enamel(finish());
}

function envelope(){
  const {block,bud,seal,finish}=kit();
  block(berry,0,0,0,.617,.414,.065);
  block(gold,0,0,.012,.606,.405,.061);
  block(cream,0,0,.034,.55,.35,.025);
  for(const s of [-1,1]){
    block(0xc27745,s*.139,.096,.049,.32,.022,.008,s*.535);
    block(0xe4a35f,s*.155,-.098,.049,.29,.012,.009,-s*.525);
    block(gold,s*.39,.095,0,.222,.065,.027,s*.395);
    block(gold,s*.361,.004,0,.146,.045,.03,s*.321);
    // Little catchlights float with the letter. No extra particle pass.
    bud(cream,s*.518,s*.163,.02,.038,.093,.039);
    bud(gold,s*.518,s*.163,.02,.075,.032,.025);
  }
  bud(ruby,0,-.015,.06,.115,.117,.033);
  seal(0,-.016,.095,.1);
  // The address side is visible to someone coming back from the porch.
  block(cream,0,0,-.034,.563,.366,.017);
  block(berry,-.18,.087,-.048,.097,.119,.014);
  bud(gold,-.18,.087,-.059,.037,.048,.009);
  for(let i=0;i<3;i++)block(0x9f6b42,.058,.023-.052*i,-.048,.259-.037*i,.014,.01);
  return enamel(finish());
}

// A brass finial with enamel medallions. Each of the seven possible sets
// of supporters needs at most one shared, vertex-painted mesh. The quill,
// leaf and star are cut on both faces, visible from the street and porch.
function finial(ids){
  const {add,block,bud,finish}=kit();
  const colours={rin:0x10616b,nari:0x9c3724,vega:0x523889};
  block(gold,0,.09,0,.063,.33,.063);
  if(ids.length>1)block(gold,0,.20,0,(ids.length-1)*.49,.051,.051);
  ids.forEach((id,i)=>{
    const x=(i-(ids.length-1)/2)*.49,y=.30-Math.abs(x)*.18,c=colours[id];
    add(new T.CylinderGeometry(.237,.237,.064,16).rotateX(Math.PI/2),gold,x,y,0);
    add(new T.CylinderGeometry(.202,.202,.083,16).rotateX(Math.PI/2),c,x,y,0);
    bud(cream,x,y+.23,0,.042,.052,.042);
    const shape=new T.Shape();
    if(id==='rin'){
      shape.moveTo(-.11,-.144);
      shape.lineTo(-.06,-.052);
      shape.quadraticCurveTo(-.112,.092,.094,.157);
      shape.lineTo(.092,.078);shape.lineTo(.029,.035);shape.lineTo(.086,.048);
      shape.lineTo(.055,-.002);shape.lineTo(.001,-.025);shape.lineTo(.043,-.018);
      shape.quadraticCurveTo(.024,-.059,-.039,-.066);
      shape.lineTo(-.088,-.156);
    }else if(id==='nari'){
      shape.moveTo(-.148,-.109);
      shape.lineTo(-.106,-.077);
      shape.bezierCurveTo(-.161,.083,.03,.051,.117,.134);
      shape.bezierCurveTo(.154,.011,.084,-.137,-.08,-.098);
      shape.lineTo(-.125,-.131);
    }else{
      shape.moveTo(0,.174);
      for(let i=1;i<10;i++){
        const a=tau*i/10,r=i%2?.084:.174;
        shape.lineTo(-sin(a)*r,cos(a)*r);
      }
    }
    shape.closePath();
    for(const sign of [-1,1]){
      const face=new T.ShapeGeometry(shape,5);
      if(sign<0)face.rotateY(Math.PI);
      add(face,0xfff1a7,x,y,.045*sign);
      if(id==='rin')block(c,x-sign*.004,y+.006,.048*sign,.013,.191,.003,-.56*sign);
      if(id==='nari'){
        block(c,x-sign*.019,y-.018,.048*sign,.017,.211,.003,-.79*sign);
        block(c,x+sign*.004,y-.041,.048*sign,.094,.015,.003,-.07*sign);
        block(c,x-sign*.027,y+.005,.048*sign,.014,.055,.003,.06*sign);
      }
    }
  });
  return finish();
}

function flue(winter){
  // Copper stove pipe on the back slope of Rin's and Nari's roofs.
  const {rim,finish}=kit();
  rim(0x915439,.746,.168,.186,1.49);
  rim(gold,1.192,.19,.194,.047);
  rim(ink,1.415,.189,.198,.139);
  rim(0xd47d41,1.557,.075,.26,.156);
  if(winter)rim(snow,1.611,.072,.191,.101);
  return enamel(finish());
}

function petShape(id){
  // Cat at the study window, songbird on the greenhouse sill. The owners
  // are still present in town, so don't draw a second resident indoors.
  const {bud,block,finish}=kit(),c=0x362332;
  if(id==='rin'){
    bud(c,0,.113,0,.098,.139,.001);
    bud(c,.017,.278,0,.124,.104,.001);
    for(const s of [-1,1]){
      bud(c,.017+s*.077,.348,0,.044,.081,.001,s*-.43);
      bud(cream,.021+s*.044,.29,.001,.012,.021,.0005);
    }
    for(let i=0;i<8;i++){
      const a=i*.387;
      bud(c,-.07-.09*sin(a),.124-.073*cos(a),0,.024,.024,.001);
    }
  }else{
    bud(c,0,.127,0,.114,.099,.001,-.36);
    bud(c,-.073,.208,0,.073,.069,.001);
    bud(c,-.147,.202,0,.063,.019,.001,.05);
    bud(cream,-.086,.225,.001,.012,.014,.0005);
    block(c,.122,.134,0,.203,.044,.001,.287);
    for(const x of [-.044,.007])block(c,x,.035,0,.015,.072,.001);
  }
  return finish();
}

function atHome(home,x,y,z){
  const a=home.rot;
  return new T.Vector3(home.x+x*cos(a)+z*sin(a),y,home.z-x*sin(a)+z*cos(a));
}

export function createSeventhLights({scene,compact=false,reduced=false,glow,winter=false}){
  const root=new T.Group(),resources=new Set(),slots=[],hearths=[];
  const crests=new Map();
  root.name='SeventhHouseLights';
  scene.add(root);
  const own=obj=>{resources.add(obj);return obj;};
  const paint=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  const paper=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  const dark=new T.Color(0x345269),lit=new T.Color(0xffe19f),ivory=new T.Color(0xfffaff);
  const shadeColor=new T.Color(0xc1beda),dayColor=new T.Color(0xffffff);
  let frame,glass,shutter,letter,disc,pipe,pets,smoke,time=0,closed=false;

  function slot(){
    // Lazily allocated. Reusing a place or switching destinations doesn't
    // allocate or dispose GPU objects after the three slots have been made.
    frame??=own(post(compact,winter));
    glass??=own(foldedGlass());
    shutter??=own(sleeve());
    letter??=own(envelope());
    const g=new T.Group();
    const body=new T.Mesh(frame,paint);
    const pane=new T.Mesh(glass,own(new T.MeshBasicMaterial({toneMapped:false,vertexColors:true})));
    pane.position.y=1.318;
    const shade=new T.Mesh(shutter,own(new T.MeshBasicMaterial({toneMapped:false,vertexColors:true})));
    shade.position.y=1.551;
    const note=new T.Mesh(letter,paper);
    g.add(body,pane,shade,note);
    let halo,pool;
    if(glow){
      const options={map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending};
      halo=new T.Sprite(own(new T.SpriteMaterial({...options,color:0xffb64c})));
      halo.position.y=1.326;
      g.add(halo);
      disc??=own(new T.CircleGeometry(1.38,14).rotateX(-Math.PI/2));
      pool=new T.Mesh(disc,own(new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false})));
      pool.position.y=.084;
      g.add(pool);
    }
    root.add(g);
    const entry={g,pane,shade,note,halo,pool,phase:slots.length*1.7};
    slots.push(entry);
    return entry;
  }
  function setPlaces(places){
    if(closed)return;
    for(const s of slots)s.g.visible=false;
    const next=places.slice(0,3);
    for(const p of next){
      if(p?.key==null||!Number.isFinite(p.x)||!Number.isFinite(p.z))continue;
      let s=slots.find(row=>row.key===p.key);
      if(s?.g.visible)continue;
      s??=slots.find(row=>!row.g.visible&&!next.some(p=>p?.key===row.key))||slot();
      if(s.key!==p.key)s.level=p.lit?1:0;
      s.key=p.key;s.g.visible=true;
      s.g.position.set(p.x,0,p.z);s.g.rotation.y=Number.isFinite(p.yaw)?p.yaw:0;
      s.active=!!p.active;
      s.lit=!!p.lit;
      if(s.lit&&friends.includes(p.friend)){
        const ids=p.homeward==='flower'?['rin','nari']:p.homeward==='star'?['rin','vega']:
          p.votes?friends.filter((_,i)=>p.votes[i]===p.kind):[p.friend];
        const key=ids.join();
        if(!crests.has(key))crests.set(key,own(finial(ids)));
        if(!s.crest){
          s.crest=new T.Mesh(crests.get(key),paper);
          s.crest.name='SeventhSeals';
          s.crest.position.y=1.93;
          s.g.add(s.crest);
        }
        s.crest.geometry=crests.get(key);
        s.crest.userData.supporters=ids;
      }
      s.shade.material.color.setHex(p.friend==='rin'?0xa8ffe4:p.friend==='nari'?0xffc991:p.friend==='vega'?0xc2b0ff:0xffffff);
      lantern(s,0,0,false);
    }
  }
  function lantern(s,dt,d2,night){
    const t=reduced?0:time+s.phase;
    s.level=reduced?Number(s.lit):s.lit?Math.min(1,s.level+1.36*dt):Math.max(0,s.level-2*dt);
    const k=smoothstep(s.level,0,1),f=1-smoothstep(d2,31**2,52**2);
    s.shade.scale.y=1-.965*k;
    s.shade.visible=k<1;
    s.pane.visible=k>0;
    s.pane.material.color.copy(dark).lerp(lit,k).lerp(ivory,k*(.63+.21*sin(t*4.8)));
    if(s.crest){
      s.crest.visible=s.lit&&k>0&&!s.active;
      s.crest.scale.setScalar(k);
    }
    s.note.visible=s.active;
    if(s.active){
      s.note.position.y=2.425+sin(t*2.35)*.081;
      s.note.rotation.set(-.18,sin(t*1.81)*.201,.095+sin(t*2)*.086);
      s.note.scale.setScalar(1+(1-f)*.32);
    }
    if(!s.halo)return;
    const strength=f*k*(night?1:.58);
    s.halo.visible=strength>.002;
    s.halo.scale.setScalar(2.56+.111*sin(t*3.53));
    s.halo.material.opacity=.81*strength;
    s.pool.visible=f>0;
    s.pool.material.color.setHex(0x281f31).lerp(s.pane.material.color,k);
    s.pool.material.opacity=f*(.58-.17*k);
  }
  const puffs=compact?4:9;
  function setHearths(homes){
    if(closed)return;
    for(const h of hearths){if(h.chimney)root.remove(h.chimney,h.pet);}
    hearths.length=0;
    if(smoke)smoke.visible=false;
    for(const home of homes){
      const {id,style,index,details,rot}=home;
      const featured=id==='rin'||id==='nari';
      if(!featured&&!details?.chimney)continue;
      const h=.94+index%3*.035,top=3.2*h;
      let chimney,pet,outlet;
      if(featured){
        pipe??=own(flue(winter));
        pets??={rin:own(petShape('rin')),nari:own(petShape('nari'))};
        chimney=new T.Mesh(pipe,paint);
        chimney.position.copy(atHome(home,-1.45,top+(style==='gable'?1.065:.722),-.63));
        outlet=chimney.position.clone();outlet.y+=1.645;
        chimney.rotation.y=rot;
        // The screen sits between the actual pane and the moving curtains.
        pet=new T.Mesh(pets[id],paper);
        pet.position.copy(atHome(home,-1.441,2.35*h-.327,(style==='hex'?2.184:2.1)+.066));
        pet.rotation.y=rot;
        pet.visible=false;
        root.add(chimney,pet);
      }else outlet=atHome(home,-1.35,top+2.414,-.7);
      hearths.push({home,chimney,pet,outlet});
      if(hearths.length===6)break;
    }
    if(glow&&!reduced&&!smoke&&hearths.length){
      const plume=own(new T.BufferGeometry());
      const points=new T.BufferAttribute(new Float32Array(puffs*6*3),3);
      const colors=new T.BufferAttribute(new Float32Array(puffs*6*4),4);
      plume.setAttribute('position',points.setUsage(T.DynamicDrawUsage));
      plume.setAttribute('color',colors.setUsage(T.DynamicDrawUsage));
      const mist=own(new T.PointsMaterial({map:glow,vertexColors:true,transparent:true,depthWrite:false,size:2.49}));
      smoke=new T.Points(plume,mist);
      smoke.frustumCulled=false;
      smoke.visible=false;
      root.add(smoke);
    }
  }
  function tick(dt,player,night){
    if(closed)return;
    if(!reduced)time+=dt;
    paint.color.lerp(night?shadeColor:dayColor,reduced?1:Math.min(1,dt*4));
    for(const s of slots){
      if(!s.g.visible)continue;
      const d2=(player.x-s.g.position.x)**2+(player.z-s.g.position.z)**2;
      lantern(s,dt,d2,night);
    }
    let count=0;
    for(const {home,pet,outlet} of hearths){
      const d2=(player.x-outlet.x)**2+(player.z-outlet.z)**2;
      const t=time+home.index*1.73;
      if(pet){
        pet.visible=night&&home.occupied&&home.kitchen>.78;
        if(pet.visible&&!reduced)pet.rotation.z=.076*sin(t*2.71)+.094*sin(t*.86);
      }
      if(!smoke||!home.occupied||d2>=47**2)continue;
      // Fixed-size reusable wisps. They thin away before the distant cutoff.
      const strength=1-smoothstep(d2,26**2,47**2);
      for(let i=0;i<puffs;i++){
        const age=(t*.246+i/puffs)%1;
        const alpha=strength*(.49-.31*age)*sin(Math.PI*age)**.53;
        const {position,color}=smoke.geometry.attributes;
        position.setXYZ(count,outlet.x+age*(.57+sin(t*1.72-age*8.7)*.263),
          outlet.y+age*1.79,outlet.z+age*(.143+.173*sin(t*.84-age*6)));
        color.setXYZW(count++,1,.94,.91,alpha);
      }
    }
    if(smoke){
      smoke.visible=count>0;
      if(count){
        smoke.geometry.setDrawRange(0,count);
        const {position,color}=smoke.geometry.attributes;
        position.needsUpdate=color.needsUpdate=true;
      }
    }
  }
  function dispose(){
    if(closed)return;
    closed=true;
    root.removeFromParent();root.clear();
    slots.length=hearths.length=0;crests.clear();
    for(const resource of resources)resource.dispose();
    resources.clear();
  }
  return {setPlaces,setHearths,tick,dispose};
}
