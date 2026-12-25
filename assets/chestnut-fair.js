// A clearing outside the last house ring. The visitor's own weekend determines
// which stall opens. The concert follows the town clock (also in a film).
import {workshop} from './fairground.js?v=1';
const {sin,cos,PI,hypot}=Math;
export const BANDSTAND=Object.freeze({x:98,z:173,yaw:Math.atan2(-98,-173)});
export function fairPoint(x,z){
  const {x:cx,z:cz,yaw}=BANDSTAND;
  return {x:cx+cos(yaw)*x+sin(yaw)*z,z:cz-sin(yaw)*x+cos(yaw)*z};
}
const hasConcert=time=>time>=.625||time<.16;
const hasShower=time=>time>=.84||time<.16;
export function fairProgram(weekday,time){
  const market=weekday===0||weekday===6;
  return {market,concert:hasConcert(time),shower:hasShower(time)};
}
const flowers={
  spring:[0xff7485,0xffb1bf,0xfff8ed],summer:[0xf4a51c,0xffdc46,0xfff8bb],
  autumn:[0xb92636,0xf85a16,0xffa82a],winter:[0xdd2745,0xffedc9,0xfda2a3]
};
const pine=0x0a514b,jade=0x118780,navy=0x1d3752,jam=0xbe2834,cherry=0xe23739,
  butter=0xffdfa3,cream=0xfff0d5,gold=0xf5ab35,bronze=0xc87829,wood=0x703622,
  oak=0xbb693a,ink=0x301c24,lamp=0x1ffcf58,white=0x1fff3c5;
export function createChestnutFair(T,{scene,compact,reduced,material,colliders,weekday,glow}){
  // Tint the timber and players as a group for warm local stage lighting.
  // The shader stays shared with the town. No point light or shadow pass.
  const stone=material;
  material=stone.clone();material.onBeforeCompile=stone.onBeforeCompile;
  material.customProgramCacheKey=stone.customProgramCacheKey;
  const root=new T.Group(),kit=workshop(T,compact),{put}=kit,bulbs=[];
  root.name='ChestnutBandstand';root.position.set(BANDSTAND.x,0,BANDSTAND.z);root.rotation.y=BANDSTAND.yaw;
  scene.add(root);
  function batch(name,x=0,y=0,z=0,parent=root){
    kit.batch(parent,name,material);
    const m=parent.children.at(-1);m.position.set(x,y,z);return m;
  }
  function lantern(x,y,z,r=.093){
    put('bead',white,x,y,z,r,r*1.28,r);bulbs.push([x,y,z,r]);
  }
  function block(x,z,r){colliders.push({...fairPoint(x,z),r});}
  function star(x,y,z,r,c){
    for(let j=0;j<5;j++){
      const a=j*PI*.4;
      put('gem',c,x+sin(a)*r*.42,y+cos(a)*r*.42,z,r*.355,r*.62,r*.18,-a);
    }
  }
  // Gilded proscenium, a pleated velvet shell and pendant bulbs.
  block(0,0,3.26);
  for(const [y,r,h,c] of [[.1,3.9,.2,bronze],[.22,3.72,.16,butter],[.39,3.55,.24,pine],[.53,3.61,.08,gold],[.59,3.56,.08,oak],[.65,2.67,.055,gold],[.68,2.56,.03,jam]])
    put('coin',c,0,y,0,r,h,r*.84);
  for(let j=-12;j<=12;j++){
    const a=j*.134;
    put('tube',j%2?pine:0x106664,2.96*sin(a),2.62,-2.34*cos(a),.252,4.18,.273);
    const y=3.98-.105*(j*j%8);
    put('tube',gold,2.74*sin(a),(4.68+y)/2,-2*cos(a),.013,4.68-y,.013);
    if(j%2===0)star(2.74*sin(a),y,-2*cos(a),.147,lamp);
  }
  for(const side of [-1,1]){
    const x=side*2.93;
    put('tube',wood,x,2.61,.96,.16,4.2,.16);
    for(const y of [.72,1,3.67,4.38])put('tube',gold,x,y,.96,.238,.132,.238);
    put('oval',jam,x-side*.07,3.5,.79,.44,1.33,.36,-side*.19);
    put('cap',cherry,x,1.48,.9,.465,1.67,.346);
    put('tube',gold,x,2.33,.96,.264,.195,.264);
    put('bead',lamp,x,2.22,1.28,.125,.173,.125);
    for(let i=0;i<4;i++)put('box',i%2?butter:gold,x+side*i*.13,4.21+i*.092,1,.17,.19,.43);
  }
  put('coin',wood,0,4.52,0,3.72,.2,3.07);
  put('coin',gold,0,4.68,0,3.85,.139,3.13);
  const canopy=new T.CylinderGeometry(.58,3.98,1.74,34,1,true,PI/34);
  const roof=canopy.toNonIndexed();canopy.dispose();
  const stripes=new Float32Array(roof.attributes.position.count*3),paint=new T.Color();
  for(let i=0;i<34;i++){
    paint.setHex(i%2?0xffedd1:0xca2634);
    for(let j=0;j<6;j++)paint.toArray(stripes,(6*i+j)*3);
  }
  roof.setAttribute('color',new T.BufferAttribute(stripes,3));
  const silk=new T.Mesh(roof,material);silk.scale.z=.817;silk.position.y=5.57;
  root.add(silk);
  for(let j=0;j<34;j++){
    const a=2*PI*j/34,x=sin(a),z=cos(a),paint=j%2?cherry:cream;
    put('oval',paint,x*3.76,4.64,z*3.065,.384,.31,.26,0,0,a);

    if(z>0){
      const y=4.31-.28*sin(j*PI/4)**2;
      put('tube',bronze,x*3.66,(4.66+y)/2,z*2.99,.016,4.66-y,.016);
      lantern(x*3.66,y,z*2.99,.082);
    }
  }
  put('coin',gold,0,6.35,0,.71,.15,.61);
  put('oval',bronze,0,6.55,0,.5,.28,.48);
  put('tube',gold,0,6.9,0,.06,.98,.06);
  star(0,7.32,0,.55,lamp);
  for(const [r,c,z] of [[.74,bronze,3.1],[.673,butter,3.17],[.6,pine,3.22]])
    put('coin',c,0,4.94,z,r,.074,r,0,PI/2);
  for(const x of [-.19,.19]){
    put('oval',lamp,x-.056,4.73+x*.19,3.3,.137,.096,.068,.42);
    put('box',gold,x+.025,4.986+x*.19,3.3,.064,.55,.053);
  }
  put('box',gold,.028,5.23,3.3,.435,.12,.078,.19);
  for(let j=0;j<10;j++){
    const z=3.65+j*.914;
    for(const k of [-1,0,1])put('box',k===0?0xdd9860:0xe6b977,k*1.07,.024,z,1.046,.053,.89);
    if(j%2===0)put('box',cream,0,.057,z,.32,.021,.32,0,0,PI/4);
  }
  // Each stall's frames, cloth and stock are a single static mesh.
  for(const side of [-1,1]){
    const x=side*5.64,z=2.85,paint=side===1?0x337eb8:jade;
    block(x,z,1.52);
    put('box',wood,x,.55,z,3.13,1.04,1.4);
    put('box',oak,x,1.08,z,3.38,.132,1.6);
    put('box',paint,x,.63,z+.701,3.1,.62,.039);
    for(const k of [-1,0,1])star(x+k*.91,.64,z+.74,.203,butter);
    put('box',oak,x,1.94,z-.57,2.99,.106,.486);
    for(const k of [-1,1]){
      put('tube',wood,x+k*1.47,1.93,z,.082,2.72,.082);
      put('bead',gold,x+k*1.47,3.34,z,.156);
      put('tube',wood,x+k*1.47,2.27,z-.63,.06,1.65,.06);
      lantern(x+k*1.37,2.34,z+.72,.132);
    }
    for(let i=-4;i<=4;i++){
      const c=i%2?cream:paint;
      put('box',c,x+i*.377,2.99,z,.376,.14,2.34,0,.318);
      put('oval',c,x+i*.377,2.64,z+1.09,.193,.204,.11);
    }
    for(let i=-3;i<=3;i++){
      const c=[cherry,butter,navy,gold,pine][(i+5)%5];
      put('taper',c,x+i*.366,2.132,z-.49,.132,.27,.132);
      put('bead',0x4a9546,x+i*.366,2.305,z-.49,.168,.117,.17);
    }
    for(const k of [-1,1]){
      put('taper',oak,side*4.34+k*.404,.33,5.38,.465,.653,.465);
      put('tube',wood,side*4.34+k*.404,.531,5.38,.465,.088,.465);
    }
  }
  // Lamps along the walk. Their light is batched, without a dynamic light.
  for(const side of [-1,1]){
    for(const z of [6.2,10.7]){
      const x=side*(z>8?5.69:3.28);
      put('tube',pine,x,1.21,z,.057,2.46,.057);
      put('tube',gold,x,.17,z,.166,.34,.166);
      put('tube',bronze,x,2.31,z,.24,.107,.24);
      lantern(x,2.58,z,.236);
      put('cap',pine,x,2.95,z,.378,.318,.378);
      put('bead',gold,x,3.17,z,.096);
      block(x,z,.236);
    }
    for(let j=0;j<11;j++){
      const x=side*(2.94+j*.462),y=4.42-.16*j-.52*sin(j*.314),z=.89+j*.18;
      put('box',wood,x,y,z,.534,.031,.038,side*(-.16-.164*cos(j*.314))/.479,0,-side*.37);
      if(j%2)put('cap',j%4===1?butter:cherry,x,y-.202,z,.143,.445,.04,PI);
      else lantern(x,y-.1,z);
    }
    put('tube',wood,7.58*side,1.44,2.73,.064,2.89,.064);
  }
  batch('Summerhouse');
  // Two sets of stock, swapped at local midnight, share the same counter.
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++){
      const x=5.64*side+i*.52;
      put('taper',i%2?0xf8c373:0xd55328,x,1.34,3.09,.234,.38,.234);
      for(let j=-1;j<=1;j++){
        put('bead',0x358348,x+j*.086,1.55,3.09,.116,.23,.082,-j*.62);
        put('bead',i%2?0xff7e94:0xffbb30,x+j*.143,1.76-.097*j*j,3.12,.118);
      }
    }
  }
  const nursery=batch('WeekdayNursery');
  for(let i=0;i<9;i++){
    const x=-6.74+i*.269,h=.462+(i*7%5)*.091;
    put('box',[jam,pine,0x4383b8,bronze][i%4],x,1.15+h/2,3.02,.231,h,.64);
    for(const y of [1.26,1.04+h])put('box',butter,x,y,3.349,.19,.032,.02);
  }
  for(const [x,c] of [[4.8,jam],[5.67,jade],[6.45,navy]]){
    put('box',c,x,1.42,3,.63,.38,.46);
    put('box',gold,x-.16,1.71,3,.31,.23,.43);
    put('tube',ink,x+.18,1.78,3,.059,.32,.059);
    for(const k of [-1,1])put('tube',wood,x+k*.21,1.297,3.232,.153,.11,.153,0,PI/2);
  }
  const toys=batch('WeekendBooksAndToys');
  // Use pure channel markers only while batching petals, then keep a compact
  // list of affected vertices. The four flower palettes reuse one buffer.
  const markers=[0xff0000,0x00ff00,0x0000ff],groups=[[],[],[]];
  function flower(x,y,z,r,k){
    put('bead',0x18794c,x,y,z,r*1.27,r*.81,r*1.19);
    for(let j=0;j<5;j++){
      const a=j*PI*.4;
      put('bead',markers[k],x+r*.59*sin(a),y+r*(.83+.39*cos(a)),z+r*(.45-.42*cos(a)),r*.42,r*.399,r*.448);
    }
    put('bead',0xffb32d,x,y+r*.88,z+r*.56,r*.326);
  }
  for(let side of [-1,1]){
    for(let i=0;i<7;i++)flower(side*(4.38+.75*sin(i*4)),.75,5.37+.25*cos(i*4),.238+(i%2)*.058,i%3);
    for(let i=0;i<(compact?10:21);i++){
      const a=i*2.4,r=Math.sqrt(i)*.423;
      flower(side*(4.89+sin(a)*r),.185,8.83+cos(a)*r,.29+.06*(i%3),i%3);
    }
    for(let i=0;i<7;i++)flower(side*(2.3+i*.33),.14,2.28-.28*i,.264,i%3);
  }
  // Two flower crests frame the market. The winter camellias and summer
  // sunflowers share the garden palette and draw with the flower beds.
  for(const side of [-1,1]){
    const x=5.64*side;
    put('tube',bronze,x,3.35,3.07,.043,.95,.043);
    for(let j=0;j<9;j++){
      const a=j*2*PI/9;
      put('bead',markers[j%2],x+.27*sin(a),3.81+.27*cos(a),3.13,.112,.199,.066,-a);
    }
    put('bead',0x74391b,x,3.81,3.18,.192,.192,.086);
    star(x,3.81,3.26,.133,lamp);
  }
  const beds=batch('FlowerFestival').geometry.attributes.color;
  for(let i=0;i<beds.count;i++){
    if(beds.getX(i)===1)groups[0].push(i);
    if(beds.getY(i)===1)groups[1].push(i);
    if(beds.getZ(i)===1)groups[2].push(i);
  }
  const accents=groups.map(ids=>Uint32Array.from(ids));
  groups.length=0;
  const pigment=new T.Color();
  let season;
  function plant(next){
    if(season===next)return;
    season=next;
    const palette=flowers[next]||flowers.spring;
    for(let i=0;i<3;i++){
      pigment.setHex(palette[i]);
      for(const vertex of accents[i])beds.setXYZ(vertex,pigment.r,pigment.g,pigment.b);
    }
    beds.needsUpdate=true;
  }
  // The two musicians pivot at the feet. Bellows, paws, bow and songbird
  // have their own pivots; all buttons, pleats, whiskers etc. move with them.
  const fur=0xb9602b,bun=0xffe7c8;
  function player(rabbit){
    const coat=rabbit?jade:navy,skin=rabbit?bun:fur;
    for(const k of [-1,1]){
      put('oval',wood,k*.243,.147,.076,.215,.153,.26);
      if(rabbit){
        put('oval',bun,k*.315,1.976,0,.183,.566,.194,-k*.198);
        put('oval',0xff9d95,k*.333,2.012,.099,.109,.397,.11,-k*.198);
      }else{
        put('oval',fur,k*.437,1.744,.01,.228,.228,.163);
        put('oval',0xffaa75,k*.437,1.753,.097,.156,.15,.091);
      }
    }
    put('oval',coat,0,.638,0,.516,.608,.39);
    put('oval',skin,0,1.385,0,.656,.554,.534);
    put('oval',rabbit?cream:0xffc278,0,1.243,.408,.263,.17,.179);
    put('oval',ink,0,1.297,.579,.086,.057,.046);
    for(const k of [-1,1]){
      put('oval',ink,k*.242,1.433,.486,.051,.072,.049);
      put('bead',white,k*.242+.013,1.46,.532,.019);
      put('oval',0xfb8165,k*.379,1.298,.411,.104,.055,.049,0,0,k*.57);
      put('oval',rabbit?gold:cherry,k*.115,1.011,.46,.146,.111,.08,-k*.35);
    }
    put('bead',gold,0,1.011,.523,.071);
    if(!rabbit){
      put('oval',jam,0,1.854,.085,.451,.159,.48,-.11);
      put('bead',gold,-.05,2.037,.065,.081);
    }else{
      star(-.45,1.788,.292,.143,lamp);
      // Carved maple cello, scroll, bridge and strings.
      for(const [y,r] of [[.362,.342],[.749,.271]]){
        put('oval',wood,-.097,y,.53,r,r*.95,.144);
        put('oval',0xdc6326,-.097,y,.586,r*.932,r*.91,.133);
      }
      put('box',wood,-.382,1.084,.575,.108,1.052,.15,.598);
      put('oval',oak,-.68,1.533,.59,.097,.122,.089,.598);
      put('box',cream,-.097,.389,.722,.221,.068,.042);
      put('gem',ink,-.097,.226,.708,.083,.16,.036);
      for(const k of [-1,1]){
        put('tube',butter,-.097+k*.031,.589,.745,.008,.389,.008);
        put('tube',butter,-.367+k*.028,1.128,.676,.008,.937,.008,.598);
        put('bead',ink,-.634+k*.109,1.46+k*.048,.59,.056);
        put('oval',ink,-.097+k*.163,.493,.688,.019,.067,.024,k*.27);
      }
      put('oval',bun,-.429,1.087,.679,.144,.114,.117);
    }
    return batch(rabbit?'CloverCellist':'ChestnutAccordionist',rabbit?.94:-.98,.7,1.046);
  }
  const bear=player(false),bunny=player(true);
  put('box',ink,0,0,0,.61,.478,.357);
  for(let i=-3;i<=3;i++)put('box',i%2?jam:cherry,i*.086,0,.02,.045,.508,.401);
  const folds=batch('Bellows',0,.621,.583,bear);
  const paws=[];
  for(const side of [-1,1]){
    put('box',jam,0,0,0,.237,.563,.46);
    for(let i=-2;i<=2;i++){
      if(side===1)put('bead',butter,0,i*.09,.256,.032);
      else{
        put('box',cream,0,i*.097,.24,.203,.086,.027);
        if(i%2)put('box',navy,-.045,i*.097+.035,.261,.111,.047,.023);
      }
    }
    put('oval',fur,side*.176,.048,0,.157,.154,.175);
    paws.push(batch('AccordionPaw',0,.621,.583,bear));
  }
  put('box',oak,0,.057,0,1.31,.034,.047);
  put('box',butter,0,-.017,0,1.31,.016,.022);
  put('oval',bun,.599,.068,0,.122,.117,.111);
  const bow=batch('Bow',.03,.684,.836,bunny);bow.rotation.z=.215;
  put('oval',0x2771a8,0,.21,0,.274,.239,.24);
  put('oval',cream,0,.173,.061,.22,.19,.196);
  put('oval',0x4198bf,0,.399,.031,.27,.228,.241);
  put('cap',gold,0,.359,.282,.082,.191,.097,0,PI/2);
  for(let k of [-1,1]){
    put('oval',ink,k*.127,.425,.232,.025,.037,.033);
    put('oval',0x145080,k*.229,.191,0,.097,.12,.211);
  }
  const singer=batch('Bluebird',0,.703,2.042);
  for(let i=-1;i<=1;i++){
    put('bead',lamp,i*.359,.088+i*.124,0,.101,.074,.067);
    put('tube',butter,i*.359+.08,.259+i*.124,0,.023,.35,.022);
    put('bead',gold,i*.359+.122,.405+i*.124,0,.078,.046,.051,-.494);
  }
  const aria=batch('EveningAria',0,2.85,1.69);
  kit.dispose();
  const lightMat=new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xff9b36});
  const lights=new T.InstancedMesh(new T.PlaneGeometry(),lightMat,bulbs.length);
  lights.name='Footlights';lights.frustumCulled=false;
  const instance=new T.Object3D();
  for(const [i,[x,y,z,r]] of bulbs.entries()){
    instance.position.set(x,y,z+.082);instance.scale.setScalar(15*r);instance.updateMatrix();
    lights.setMatrixAt(i,instance.matrix);
  }
  root.add(lights);
  let program=update(weekday,.5),localDay=weekday;
  function update(day,time){
    const current=fairProgram(day,time);
    nursery.visible=!current.market;toys.visible=current.market;
    aria.visible=lights.visible=current.concert;
    return current;
  }
  let checkAt=20;
  function frame(camera,t,time,visitor){
    const dx=camera.position.x-BANDSTAND.x,dz=camera.position.z-BANDSTAND.z,d=dx*dx+dz*dz;
    root.visible=d<(compact?48*48:86*86);

    if(t>=checkAt){localDay=new Date().getDay();checkAt=t+20;}
    if(localDay!==weekday||program.concert!==hasConcert(time)||program.shower!==hasShower(time)){
      weekday=localDay;program=update(weekday,time);
    }
    if(!root.visible)return;
    // The traveller carries a fill light already. Fade the tint near their seat.
    const falloff=visitor?Math.min(1,Math.max(0,(hypot(visitor.x-BANDSTAND.x,visitor.z-BANDSTAND.z)-7)/7)):1;
    const wash=program.shower?(.295+.705*falloff):program.concert?.15*falloff:0;
    material.color.setRGB(1+wash*2.8,1+wash*1.87,1+wash*1.17);
    lightMat.opacity=program.shower?.52:.285;
    if(d>32*32||reduced)return;
    const beat=t*(program.concert?3.95:1.82),pulse=sin(beat),stroke=cos(beat);
    folds.scale.x=1+.291*pulse;
    for(let i=0;i<2;i++)paws[i].position.x=(i?1:-1)*(.118+.305*folds.scale.x);
    bear.rotation.z=.074*stroke;
    bunny.rotation.z=-.053*pulse;
    bow.position.x=.013+.162*stroke;bow.position.y=.694+.041*stroke;
    singer.position.y=.71+(program.concert?.134:.039)*stroke*stroke;
    singer.rotation.y=.392*pulse;
    aria.position.y=3.169+.062*pulse;aria.rotation.z=.088*stroke;
  }
  function release(){
    root.traverse(m=>{if(m.isMesh)m.geometry.dispose();});
    lights.dispose();lightMat.dispose();material.dispose();
  }
  return {root,frame,plant,release,get program(){return program;}};
}
