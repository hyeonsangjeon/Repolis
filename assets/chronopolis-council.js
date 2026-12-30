// The Council is an open clock gallery. Only the moving hands, the individual
// bodies and the three sections of wall that can hide a player are separate.
import { workshop } from './fairground.js?v=2';
import { townGeometry } from './town-art.js?v=1';

const {PI,sin,cos,hypot,atan2,min,max,abs}=Math,tau=PI*2;
const dark=0x17293c,ink=0x1c2333,walnut=0x562a22,cherry=0x833c27,oak=0xaf602f,
  gold=0xffb841,brass=0xe38a31,pearl=0xffeac0,glow=0x1ffcd62,ivory=0xfff1d5,
  pine=0x0f5155,teal=0x168285,tile=0x1a6a72,plum=0x7f2850,red=0xc43a3b,
  leaf=0x448143,sky=0x7cdada;
const cloth=[0x912d42,0x184b63,0x388185,0xc77229,0x442f55,0x315143,0x90472b];
const clamp=(x,l,h)=>max(l,min(h,x));

function finish(kit,parent,name,material,cast=false){
  kit.batch(parent,name,material,cast);
  return parent.children[parent.children.length-1];
}
function plate(put,tint,x,y,z,r,h){
  put('coin',tint,x,y,z,r,h,r,0,PI/2);
}
function lantern(put,x,y,z,s=1){
  put('tube',dark,x,y-.35*s,z,.247*s,.145*s,.247*s);
  put('taper',glow,x,y,z,.231*s,.598*s,.231*s);
  for(const i of [-1,1])for(const j of [-1,1])
    put('box',walnut,x+i*.131*s,y,z+j*.131*s,.038*s,.653*s,.038*s);
  put('cap',pine,x,y+.446*s,z,.347*s,.305*s,.347*s);
  put('gem',gold,x,y+.67*s,z,.093*s,.16*s,.093*s);
}
function planter(put,x,z,compact){
  put('taper',pine,x,.463,z,.792,.853,.792);
  put('tube',brass,x,.854,z,.82,.128,.82);
  for(let j=0;j<(compact?5:9);j++){
    const a=2.399*j,u=x+.562*sin(a),v=z+.562*cos(a),h=1.03+.103*sin(a*3);
    put('bead',j%2?leaf:0x23664d,u,h,v,.41,.418,.41);
    put('gem',j%3===0?ivory:j%3===1?red:0xff754b,u,h+.273,v,.256,.226,.239);
    put('gem',gold,u,h+.437,v,.111);
  }
}

function mosaic(put,compact){
  // Almost flush inlays let the traveler's feet and shadow cross the floor.
  for(const [radius,y,color] of [[17,.016,cherry],[16.69,.018,brass],[16.48,.02,0xd08b49],
      [14.48,.022,walnut],[14.2,.024,0xad6134],[10.77,.026,pearl],[10.6,.028,walnut],
      [10.32,.03,pine],[9.31,.032,gold],[9.09,.034,tile],[7.74,.036,pine],
      [6.7,.038,brass],[6.55,.04,0x254760],[3.48,.042,pine],[3.16,.044,0x135561],
      [1.78,.046,brass],[1.58,.048,0x123951],[1.04,.05,0xbc7034]]){
    put('coin',color,0,y-.093,0,radius,.186,radius);
  }
  // Hour markers, minute train and the points of a wind rose.
  for(let i=0;i<60;i++){
    const a=i*tau/60,s=sin(a),c=cos(a);
    if(i%5){
      put('box',0xe0bc78,s*9.739,.032,c*9.739,.081,.008,.337,0,0,a);
      continue;
    }
    put('gem',gold,s*9.79,.036,c*9.79,.461,.014,.46,0,0,a);
    put('gem',i%3?sky:ivory,s*8.39,.034,c*8.39,.29,.019,.566,0,0,a);
    put('gem',i%3?brass:pearl,s*3.782,.049,c*3.782,.47,.021,i%3?1.657:2.327,0,0,a);
    put('gem',gold,s*.695,.057,c*.695,.221,.018,.719,0,0,a);
  }
  const n=compact?36:72;
  for(let j=0;j<n;j++){
    const a=tau*j/n;
    put('box',0x71462d,12.42*sin(a),.024,12.42*cos(a),.037,.004,3.36,0,0,a);
    put('gem',j%2?cherry:pearl,15.233*sin(a),.021,15.233*cos(a),.31,.012,.484,0,0,a);
  }
  put('box',walnut,0,.023,13.855,5.1,.017,6.19);
  put('box',plum,0,.033,13.855,4.86,.014,6.14);
  for(const s of [-1,1]){
    put('box',gold,2.195*s,.043,13.85,.104,.007,6.07);
    for(let i=0;i<7;i++)put('gem',i%2?brass:0xffdc8c,1.891*s,.049,11.365+i*.807,.144,.012,.234);
  }
  // The chair's dais is the only raised part of the floor.
  for(const [r,h,color] of [[2.62,.212,walnut],[2.58,.261,brass],[2.436,.409,oak],[2.374,.44,plum],[2.196,.455,red]]){
    put('coin',color,0,h/2,-6.295,r,h,r);
  }
  for(const s of [-1,1]){
    for(const z of [-.34,5.47,10.78]){
      const x=(z>8?8.77:11.79)*s;
      planter(put,x,z,compact);
      put('tube',pine,x,1.61,z,.115,2.896,.115);
      put('tube',gold,x,2.877,z,.17,.112,.17);
      lantern(put,x,3.413,z,1.44);
    }
  }
}

function capital(put,x,z,h){
  put('tube',walnut,x,h/2,z,.372,h,.372);
  put('tube',cherry,x,h/2,z,.386,h-.71,.386);
  for(const y of [.33,h-.33]){
    put('box',pine,x,y,z,.991,.646,.991);
    put('box',brass,x,y,z,1.011,.103,1.011);
    put('tube',gold,x,y<1?.761:h-.761,z,.47,.17,.47);
  }
  for(const s of [-1,1])put('box',brass,x+s*.189,h/2,z+.335,.058,h-1.51,.056);
}

function bookshelf(put,x,z,compact,seed){
  put('box',walnut,x,2.343,z,4.024,4.654,.418);
  for(const side of [-1,1])put('box',oak,x+1.844*side,2.25,z+.273,.168,4.45,.521);
  for(let j=0;j<5;j++){
    const y=.843+j*.89;
    put('box',cherry,x,y,z+.317,3.73,.144,.517);
    put('box',brass,x,y+.035,z+.582,3.767,.036,.044);
    if(j===4)continue;
    const n=compact?8:13;
    for(let i=0;i<n;i++){
      const u=x-1.697+(i+.5)*3.394/n,k=i+j*19+seed;
      const h=.552+.194*abs(sin(k*3.4)),w=3.29/n;
      put('box',cloth[(k*13+j)%cloth.length],u,y+.063+h/2,z+.361,w,h,.323);
      if(!compact||i%2===0)put('box',k%2?gold:pearl,u,y+.119+h*.641,z+.532,w*.828,.044,.03);
    }
  }
  // A large fanlight of amber glass over each wall of volumes.
  plate(put,walnut,x,4.407,z+.027,1.913,.278);
  plate(put,brass,x,4.407,z+.218,1.757,.132);
  plate(put,glow,x,4.407,z+.311,1.573,.097);
  for(let i=-3;i<=3;i++){
    const a=i*PI/8;
    put('box',walnut,x+.81*sin(a),4.41+.81*cos(a),z+.413,.094,1.61,.108,-a);
  }
  plate(put,oak,x,4.459,z+.442,.36,.114);
}

function libraryWall(put,compact,side){
  put('box',pine,0,3.163,0,9.706,6.276,.343);
  for(const s of [-1,1])bookshelf(put,s*2.312,.057,compact,side*s>0?6:1);
  for(const x of [-4.656,0,4.656])capital(put,x,.477,6.469);
  put('box',brass,0,6.449,.236,10.088,.254,1.287);
  put('box',dark,0,6.709,.257,10.293,.333,1.31);
  put('box',tile,0,7.409,-.422,10.431,.307,3.753,0,.452);
  put('box',gold,0,6.655,1.25,10.542,.168,.172);
  for(let j=-6;j<=6;j++)put('box',pine,j*.806,7.556,-.353,.083,.078,3.755,0,.452);
  for(const x of [-2.2,2.2]){
    put('tube',walnut,x,5.633,1.273,.051,2.082,.051);
    lantern(put,x,4.458,1.273,1.039);
  }
}

function clockTower(put,compact,orrery){
  put('box',dark,0,4.682,-9.028,7.077,9.29,1.716);
  put('box',pine,0,5.624,-8.097,6.92,7.348,.209);
  for(const s of [-1,1]){
    const x=3.401*s;
    capital(put,x,-7.965,9.317);
    put('cap',tile,x,10.113,-7.965,.821,2.54,.821);
    put('gem',gold,x,11.495,-7.965,.217,.433,.217);
    // Guild banners sewn with a golden hourglass.
    put('box',plum,x*1.31,4.406,-7.622,1.435,4.831,.134);
    put('box',red,x*1.31,4.493,-7.548,1.181,4.53,.051);
    for(const k of [-1,1]){
      put('box',gold,x*1.31,4.897+k*.541,-7.493,.795,.067,.067);
      put('box',glow,x*1.31,4.897,-7.481,.075,1.24,.056,k*.592);
    }
    put('tube',brass,x*1.31,6.903,-7.576,.09,1.833,.09,PI/2);
    put('gem',gold,x*1.31,2.041,-7.52,.68,.712,.063);
    put('box',pine,x*1.31,3.299,-8.082,1.868,6.592,.475);
    planter(put,x*1.368,-6.89,compact);
  }
  for(const [height,r,col] of [[9.111,4.068,walnut],[9.377,4.156,brass],[9.604,3.997,dark]]){
    put('coin',col,0,height,-9.015,r,.277,r);
  }
  put('oval',tile,0,10.31,-9.014,3.773,2.31,3.773);
  put('tube',brass,0,12.473,-9.014,.734,.276,.734);
  put('tube',pine,0,12.841,-9.014,.521,.559,.521);
  if(orrery){
    put('bead',glow,0,15.589,-8.096,.19);
  }else{
    put('cap',gold,0,13.487,-9.014,.553,.912,.553);
    put('gem',glow,0,14.111,-9.014,.206,.413,.206);
  }
  const y=6.14;
  for(const [r,z,col] of [[2.967,-7.947,walnut],[2.806,-7.812,brass],[2.694,-7.674,pearl],
    [2.549,-7.551,pine],[2.388,-7.436,dark],[1.817,-7.329,brass],[1.754,-7.212,0x193554]]){
    plate(put,col,0,y,z,r,.151);
  }
  for(let i=0;i<60;i++){
    const a=tau*i/60,cardinal=i%5===0;
    put('box',cardinal?glow:brass,sin(a)*2.106,y+cos(a)*2.106,-7.296,
      cardinal?.145:.043,cardinal?.417:.13,.076,-a);
    if(cardinal){
      put('gem',i%10?pearl:gold,sin(a)*1.443,y+cos(a)*1.443,-7.067,.112,.191,.075,-a);
    }
  }
  plate(put,gold,0,y,-6.802,.273,.087);
  plate(put,glow,0,y,-6.729,.161,.11);
}

function chamber(T,root,kit,material,compact){
  const {put}=kit;
  mosaic(put,compact);
  finish(kit,root,'ChronopolisMarquetry',material);
  const orrery=kit.stamp(townGeometry('L_Orrery'),0,12.563,-9.014);
  if(orrery){
    const rib=townGeometry('L_DomeRib');
    for(let i=0;i<12;i++)kit.stamp(rib,0,10.31,-9.014,tau*i/12);
    kit.stamp(townGeometry('L_Dial'),0,6.14,-7.667);
  }
  clockTower(put,compact,orrery);
  const tower=finish(kit,root,'ChronopolisTower',material,true);
  const sides=[];
  for(const s of [-1,1]){
    libraryWall(put,compact,s);
    kit.stamp(townGeometry('L_WingCrest'),0,8.204,-1.794);
    const wing=finish(kit,root,'ChronopolisStacks',material,true);
    wing.position.set(s*8.107,0,-4.012);
    wing.rotation.y=-s*.892;
    sides.push(wing);
  }
  const hands=[];
  for(let i=0;i<2;i++){
    const h=i?1.947:1.427;
    put('box',i?glow:gold,0,h*.406,0,i?.089:.168,h*1.113,.052);
    put('gem',i?glow:gold,0,h*.739,0,i?.148:.221,.342,.059);
    put('gem',brass,0,-.398,0,.163,.219,.078);
    const hand=finish(kit,tower,'ChronopolisClockHand',material);
    hand.position.set(0,6.14,-6.907-.103*i);
    hands.push(hand);
  }
  return {hands,sides,tower};
}

// A shared set of joint positions keeps the four outfits in scale with the
// traveler. Hair, face, costume and working prop stay with their own joint.
function portrait(put,id,skin,compact){
  const doc=id==='olddoc',code=id==='livewire',host=id==='hearsay',chair=id==='kronos';
  const hair=doc?0xd6cbb6:code?0x332529:host?0x653023:0x503d33;
  put('oval',skin,0,0,0,.656,.644,.604);
  put('oval',hair,0,.035,-.173,.691,.675,.567);
  for(const s of [-1,1]){
    put('bead',skin,.633*s,-.032,0,.108,.156,.103);
    put('bead',hair,.572*s,.144,.158,.111,.288,.171,.148*s);
    put('bead',0xfe8d72,.354*s,-.117,.49,.116,.061,.061);
    put('oval',ink,.223*s,.036,.548,.082,.115,.052);
    put('bead',0x1fff6db,.223*s-.025,.076,.596,.029);
    put('bead',walnut,.218*s,.241,.542,.1,.026,.035,doc?s*.114:code?-s*.17:.065);
  }
  if(chair){
    put('box',ink,0,.051,.57,.859,.228,.094);
    for(const s of [-1,1])put('box',0x1a7fbff,.219*s,.044,.622,.105,.041,.016);
    put('oval',gold,0,.41,-.039,.769,.439,.759);
    put('oval',brass,0,.279,.471,.721,.078,.478);
    put('box',dark,0,.511,.688,.293,.25,.056);
    for(const s of [-1,1])put('box',glow,0,.505,.73,.034,.218,.025,s*.596);
  }else if(doc){
    put('oval',hair,0,.421,-.122,.699,.389,.639);
    put('oval',0xf3eee1,-.146,.509,.292,.553,.213,.28,.21);
    put('oval',hair,.425,.373,.253,.248,.178,.251,-.583);
    for(const s of [-1,1]){
      const x=s*.232;
      // Dark horn rims and little brass hinges, with an open lens centre.
      for(let j=0;j<14;j++){
        const a=j*tau/14;
        put('box',ink,x+.195*sin(a),.037+.17*cos(a),.603,.102,.037,.042,-a);
      }
      put('bead',brass,s*.436,.051,.601,.037);
      put('box',ink,s*.536,.053,.396,.034,.054,.499,0,0,-.445*s);
      put('bead',0xe9dac0,s*.092,-.137,.594,.112,.038,.036,-s*.19);
    }
    put('box',ink,0,.047,.616,.097,.037,.036);
  }else if(code){
    put('oval',hair,0,.398,-.076,.718,.392,.717);
    for(let i=-2;i<=2;i++)put('bead',i%2?hair:0x45292b,i*.208,.437+.048*sin(i*2),.481-.031*i*i,.155,.218,.176,-.526);
    for(let i=0;i<=14;i++){
      const a=(i-7)*PI/14;
      put('box',ink,.766*sin(a),.048+.764*cos(a),-.037,.187,.092,.167,-a);
    }
    for(const s of [-1,1]){
      put('tube',ink,s*.693,.025,-.008,.236,.204,.236,PI/2);
      put('tube',teal,s*.812,.025,-.008,.194,.074,.194,PI/2);
      put('tube',0x1aceb7b,s*.856,.025,-.008,.099,.045,.099,PI/2);
    }
    put('gem',0x6fd354,-.198,.854,.172,.194,.084,.091,-.455);
    put('gem',0x98df54,.084,.863,.172,.158,.076,.075,.539);
  }else if(host){
    put('oval',0x3467a5,0,.447,-.079,.717,.443,.691);
    put('tube',0x6097cf,0,.347,-.036,.725,.257,.725);
    const count=compact?14:21;
    for(let j=0;j<count;j++){
      const a=j*tau/count;
      put('box',0x99c5ee,.728*sin(a),.358,-.036+.728*cos(a),.046,.188,.026,0,0,a);
    }
    put('bead',ivory,.043,.903,-.139,.176,.173,.164);
    put('box',pine,.239,.347,.662,.22,.172,.055,0,0,.352);
    put('gem',gold,.248,.349,.699,.063,.074,.044);
    for(const s of [-1,1])put('oval',hair,.584*s,-.243,-.112,.158,.231,.275);
  }
  const amount=host?5:3;
  for(let i=0;i<amount;i++){
    const a=i-(amount-1)*.5;
    put('box',walnut,a*.051,doc?-.195:-.197+.01*a*a,.58,.061,.026,.037,a*.312);
  }
}

function suit(put,id,tint){
  const doc=id==='olddoc',chair=id==='kronos',code=id==='livewire';
  const trim=doc?0x974320:chair?pine:code?0x174941:0x284068;
  put('tube',tint,0,1.178,0,.476,.787,.476);
  put('oval',tint,0,1.537,0,.502,.226,.462);
  put('tube',trim,0,.839,0,.481,.105,.481);
  if(code){
    put('oval',trim,0,1.533,-.378,.581,.363,.339);
    put('oval',0x196852,0,1.022,.432,.328,.131,.108);
    for(const s of [-1,1]){
      put('tube',pearl,s*.114,1.447,.474,.024,.342,.024);
      put('bead',gold,s*.114,1.272,.479,.044);
    }
  }else{
    put('box',ivory,0,1.488,.441,.334,.417,.056);
    for(const s of [-1,1]){
      put('box',trim,s*.137,1.444,.484,.116,.562,.054,-s*.483);
      if(doc)put('bead',red,s*.075,1.593,.509,.093,.066,.043);
    }
    for(const y of [.974,1.136])put('bead',brass,0,y,.481,.044);
    if(chair)put('gem',glow,0,1.517,.546,.084,.117,.035);
    if(id==='hearsay'){
      put('oval',red,0,1.661,.055,.568,.146,.518);
      put('box',red,-.256,1.439,.476,.18,.463,.121,-.179);
      put('box',ivory,-.294,1.28,.498,.187,.074,.126,-.179);
    }
  }
}

function accessory(put,id){
  if(id==='olddoc'){
    put('tube',ivory,0,.039,.114,.158,.257,.158);
    put('tube',pine,0,-.046,.114,.162,.07,.162);
    put('tube',walnut,0,.171,.114,.133,.016,.133);
    for(let i=-4;i<=4;i++){
      const a=i*PI/8;
      put('box',ivory,-.133-.101*cos(a),.052+.087*sin(a),.116,.044,.054,.047,-a);
    }
    put('gem',red,0,.065,.277,.047,.056,.019);
  }else if(id==='hearsay'){
    put('tube',ink,0,.093,.059,.073,.467,.073);
    put('bead',dark,0,.373,.061,.139,.162,.135);
    put('tube',gold,0,.299,.061,.143,.062,.143);
    put('box',0x1ff3950,0,.182,.129,.089,.048,.039);
  }else{
    const lead=id==='kronos',w=lead?.599:.274,h=lead?.393:.466;
    put('box',ink,0,.094,.104,w,h,.083);
    put('box',lead?glow:0x184f4ae,0,.107,.151,w-.059,h-.089,.013);
    for(let j=0;j<3;j++)put('box',dark,0,.209-j*.084,.164,w*(j===1?.391:.636),.031,.012);
  }
}

function character(T,kit,root,material,id,hex,i){
  const {put}=kit,chair=id==='kronos',left=id==='hearsay';
  const skin=[0xffcf99,0xf9b87f,0xffca93,0xe5a267][i],tint=new T.Color(hex).getHex();
  const group=new T.Group();group.name='Council_'+id;root.add(group);
  group.scale.setScalar(chair?1.127:1);
  suit(put,id,tint);
  finish(kit,group,'Jacket',material);
  const portraitShape=townGeometry('L_'+id[0].toUpperCase()+id.slice(1));
  if(!kit.stamp(portraitShape))portrait(put,id,skin,kit.compact);
  const head=finish(kit,group,'Face',material);
  head.position.y=2.296;
  put('tube',tint,0,-.263,0,.165,.563,.165);
  put('bead',tint,0,.01,0,.161,.116,.162);
  put('tube',ivory,0,-.522,0,.173,.102,.173);
  put('bead',skin,0,-.659,.044,.153,.17,.161);
  const armL=finish(kit,group,'Sleeve',material),armR=armL.clone();
  group.add(armR);
  armL.position.set(-.522,1.573,0);armR.position.set(.522,1.573,0);
  put('tube',ink,0,-.305,0,.171,.666,.171);
  put('tube',id==='olddoc'?walnut:dark,0,-.608,0,.189,.264,.189);
  put('bead',id==='olddoc'?oak:tint,0,-.736,.087,.213,.149,.317);
  put('bead',pearl,0,-.81,.087,.226,.09,.334);
  const legL=finish(kit,group,'Shoes',material),legR=legL.clone();
  group.add(legR);
  legL.position.set(-.211,.906,0);legR.position.set(.211,.906,0);
  accessory(put,id);
  const carry=left?armR:armL,prop=finish(kit,carry,'Keepsake',material);
  prop.position.set(0,-.673,.148);
  group._armL=armL;group._armR=armR;group._head=head;
  return {id,grp:group,head,carry,prop,legL,legR,gArm:left?armL:armR,gZ:left?-1:1,
    chair,ph:i*1.776,spd:1.37+.287*i,step:0,stride:0,stop:0,wait:2.11+i*2.157,voice:0};
}

// Each lane leads to a distinct working spot. The gaps between lanes are
// wider than the coats and props, even when two neighbors pause to listen.
const paths={
  olddoc:[[-3.66,.86,.51],[-5.49,-2.84,.82],[-5.86,1.11,.64],[-3.17,3.85,.78]],
  livewire:[[.22,2.36,-.24],[-.55,4.81,.13],[.46,.58,.38],[.14,-2.43,-.41]],
  hearsay:[[3.88,1.28,-.63],[3.41,4.16,-.33],[6.17,1.29,-.95],[5.49,-2.76,-.71]],
  kronos:[[0,-6.296,0]]
};
function shortest(angle){return atan2(sin(angle),cos(angle));}

function animate(s,dt,time,speaker,gx,gz,reduced){
  const path=paths[s.id],p=s.grp.position,point=path[s.stop];
  const active=s===speaker;
  const speed=s.id==='livewire'?1.93:s.id==='olddoc'?1.372:1.625;
  const dx=point[0]-p.x,dz=point[1]-p.z,distance=hypot(dx,dz);
  const guestDist=hypot(gx-p.x,gz-p.z);
  const guestYaw=atan2(gx-p.x,gz-p.z);
  const speakerYaw=speaker&&!active?atan2(speaker.grp.position.x-p.x,speaker.grp.position.z-p.z):0;
  const focused=guestDist<4.46&&!active;
  let heading=focused?guestYaw:active?guestYaw*.51:speaker?clamp(speakerYaw,-1.44,1.44):point[2];
  let walk=0;
  if(!s.chair&&!reduced&&!active){
    if(distance<.053){
      s.wait-=dt;
      if(s.wait<=0){
        s.stop=(s.stop+1)%path.length;
        s.wait=2.72+.83*cos(time+s.ph);
      }
    }else if(guestDist>1.94||dx*(gx-p.x)+dz*(gz-p.z)<0){
      heading=atan2(dx,dz);
      const advance=min(distance,dt*speed*clamp(1.38-abs(shortest(heading-s.grp.rotation.y))*.63,.06,1));
      p.x+=dx*advance/distance;
      p.z+=dz*advance/distance;
      walk=advance/max(dt,.001);
      s.step=(s.step+advance*4.37)%tau;
    }
  }
  const response=min(1,dt*7.2);
  if(!reduced)s.grp.rotation.y+=shortest(heading-s.grp.rotation.y)*response;
  s.stride+=(walk/speed-s.stride)*response;
  s.voice+=((active?1:0)-s.voice)*response;
  const t=reduced?0:time*s.spd+s.ph;
  const stride=sin(s.step)*s.stride,magnitude=reduced?0:1;
  const emphasis=magnitude*(.5+.5*sin(2.68*t));
  const gesture=(.17+.68*s.voice)*emphasis;
  s.legL.rotation.x=stride*.52;
  s.legR.rotation.x=-stride*.52;
  s.grp.position.y=(s.chair?.46:.047)+.048*abs(stride);
  s.gArm.rotation.set(-.19-gesture*1.56-stride*s.gZ*.466,0,s.gZ*(.143+.362*gesture));
  const lift=s.id==='olddoc'?1.014+.173*sin(t):s.id==='hearsay'?1.25+.18*s.voice:1.037+.115*cos(t);
  s.carry.rotation.set(-lift,0,-s.gZ*.154);
  // Keep the mug upright, the microphone at the mouth, and the screen legible.
  s.prop.quaternion.copy(s.carry.quaternion).invert();
  if(s.id==='hearsay')s.prop.rotateZ(.33+s.voice*.189);
  const nod=magnitude*(.074*sin(t*1.42)+s.voice*.077*sin(t*3.89));
  const target=focused||active?guestYaw:speaker?speakerYaw:heading;
  const look=clamp(shortest(target-s.grp.rotation.y),-.58,.58);
  s.head.rotation.y+=((reduced?0:look)-s.head.rotation.y)*response;
  s.head.rotation.x=nod+(s.id==='livewire'&&!speaker&&!focused?.174:0);
  s.head.rotation.z=gesture*.087*s.gZ;
  s.shadow.position.set(p.x,s.chair?.464:.079,p.z);
}

export function createChronopolis(T,{root,material,compact,reduced,roster,glowTexture,colliders}){
  const kit=workshop(T,compact);
  kit.compact=compact;
  const hall=chamber(T,root,kit,material,compact);
  const shade=new T.MeshBasicMaterial({map:glowTexture,color:0x1c0d22,transparent:true,
    opacity:.78,depthWrite:false,fog:false});
  const shadowPlane=new T.PlaneGeometry(2.427,1.783).rotateX(-PI/2);
  const sages=Object.keys(paths).map((id,i)=>{
    const sage=character(T,kit,root,material,id,roster[id]?.color??brass,i);
    const [x,z,heading]=paths[id][0];
    sage.grp.position.set(x,0,z);sage.grp.rotation.y=heading;
    sage.shadow=new T.Mesh(shadowPlane,shade);root.add(sage.shadow);
    animate(sage,0,0,null,0,15,reduced);
    return sage;
  });
  kit.dispose();

  // Register the actual cabinet, dais and lamp footprints in the approach
  // frame. The brass inlay at the centre leaves the whole aisle walkable.
  const yaw=root.rotation.y,c=cos(yaw),s=sin(yaw);
  function obstacle(x,z,r){
    const wall={x:root.position.x+c*x+s*z,z:root.position.z-s*x+c*z,r};
    colliders.push(wall);
    return wall;
  }
  obstacle(0,-6.295,2.825);
  obstacle(7.31,-4.281,1.263);
  for(let j=-3;j<=3;j++)obstacle(j*1.469,-8.501,1.467);
  for(const side of [-1,1]){
    for(let j=-3;j<=3;j++)obstacle(side*(7.682+.966*j),-3.684+1.204*j,1.38);
    obstacle(side*4.657,-6.89,1.062);
    obstacle(side*11.79,-.34,1.143);
    obstacle(side*11.79,5.47,1.143);
    obstacle(side*8.77,10.78,1.143);
  }
  obstacle(-8.31,8.24,.636);obstacle(-4.93,8.24,.636);
  for(const sage of sages)if(!sage.chair)sage.collider=obstacle(sage.grp.position.x,sage.grp.position.z,.917);

  function update(dt,time,day,speakerId,guest,eye,detached=false){
    const dx=guest.x-root.position.x,dz=guest.z-root.position.z;
    const gx=c*dx-s*dz,gz=s*dx+c*dz;
    const cx=eye.x-root.position.x,cz=eye.z-root.position.z;
    const ex=c*cx-s*cz,ez=s*cx+c*cz;
    const speaker=sages.find(actor=>actor.id===speakerId);
    // The council and scenic cameras leave the visitor parked in the hall.
    // A parked visitor must never cut away the speaker or the backdrop.
    const indoors=!detached&&abs(gx)<12&&gz>-8.5&&gz<15.3;
    hall.tower.visible=!indoors||ez> -6.71;
    for(let i=0;i<2;i++){
      const side=i===0?-1:1;
      hall.sides[i].visible=!indoors||.778*side*ex-.628*ez<7.3;
    }
    hall.hands[0].rotation.z=-day*tau*2;
    hall.hands[1].rotation.z=-day*tau*24;
    const vx=ex-gx,vz=ez-gz,r2=max(.001,vx*vx+vz*vz);
    for(const actor of sages){
      animate(actor,min(.083,dt),time,speaker,gx,gz,reduced);
      const p=actor.grp.position;
      if(actor.collider){
        actor.collider.x=root.position.x+c*p.x+s*p.z;
        actor.collider.z=root.position.z-s*p.x+c*p.z;
      }
      // Hide only the character directly between the visitor and camera.
      const u=((p.x-gx)*vx+(p.z-gz)*vz)/r2;
      actor.grp.visible=actor.shadow.visible=!indoors||u<=0||u>=1||1.72+(eye.y-1.72)*u>p.y+3.38||
        (p.x-gx-u*vx)**2+(p.z-gz-u*vz)**2>1;
    }
  }
  function rest(){
    hall.tower.visible=true;
    for(const side of hall.sides)side.visible=true;
    for(const actor of sages)actor.grp.visible=actor.shadow.visible=true;
  }
  return {sages,update,rest};
}
