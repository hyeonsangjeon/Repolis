import * as THREE from 'three';
import { assembly } from './plaza.js?v=2';

const {sin,cos,PI}=Math;
const iron=0x263b46, wood=0x995436, oak=0xe29a49, gold=0xffbe43, cream=0xffefd7;
const teal=0x119896, jade=0x11565b, red=0xe94330, wine=0x952e24, green=0x30904e;

// Each prop uses one indexed batch with the same paint as the plaza benches.
// +Z is the shop front. The origin is on the pavement, between the feet.
function kit(compact){
  const {add,finish}=assembly();
  function box(c,x,y,z,w,h,d,roll=0,pitch=0){
    const g=new THREE.BoxGeometry(w,h,d);
    if(roll) g.rotateZ(roll);
    if(pitch) g.rotateX(pitch);
    add(g,c,x,y,z);
  }
  function rod(c,x,y,z,u,v,w,r){
    const delta=new THREE.Vector3(u-x,v-y,w-z);
    const g=new THREE.CylinderGeometry(r,r,delta.length(),compact?4:6,1,true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));
    add(g,c,(x+u)*.5,(y+v)*.5,(z+w)*.5);
  }
  function pot(c,x,y,z,top,base,height,n=compact?8:12){
    add(new THREE.CylinderGeometry(top,base,height,n),c,x,y,z);
  }
  function oval(c,x,y,z,w,h,d,tilt=0){
    add(new THREE.SphereGeometry(1,compact?6:8,compact?4:5).scale(w,h,d).rotateZ(tilt),c,x,y,z);
  }
  function leaf(c,x,y,z,w,h,d,tilt){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([0,h,0, -w,0,0, 0,-h,0, w,0,0, 0,0,d, 0,0,-d],3));
    g.setIndex([0,1,4, 1,2,4, 2,3,4, 3,0,4, 1,0,5, 2,1,5, 3,2,5, 0,3,5]);
    g.computeVertexNormals();
    add(g.rotateZ(tilt),c,x,y,z);
  }
  function bloom(c,x,y,z,r){
    for(let i=0;i<5;i++){
      const a=2*PI*i/5, dy=cos(a)*r*.57;
      leaf(c,x-sin(a)*r*.57,y+dy*.84,z-dy*.54,r*.45,r*.62,r*.41,a);
    }
    leaf(gold,x,y+.02,z+.035,r*.5,r*.48,r*.35,0);
  }
  return {add,finish,box,rod,pot,oval,leaf,bloom,compact};
}

function bicycle({add,box,rod,pot,oval,leaf,bloom,compact}){
  const wheel=.49, tire=.059, hubY=wheel+tire;
  for(const x of [-.83,.83]){
    add(new THREE.TorusGeometry(wheel,tire,compact?4:6,compact?12:20),iron,x,hubY);
    if(!compact) add(new THREE.TorusGeometry(.445,.024,4,20),cream,x,hubY);
    for(let i=0;i<(compact?3:5);i++){
      const a=i*PI/(compact?3:5);
      box(0xc2d5cd,x,hubY,0,.019,.95,.019,a);
    }
    add(new THREE.CylinderGeometry(.067,.067,.18,8).rotateX(PI/2),gold,x,hubY);
  }
  // Step-through frame, chain guard and front fork.
  rod(teal,-.83,.55,.04,-.38,1.18,.04,.035);
  rod(teal,-.14,.51,.04,-.44,1.41,.04,.048);
  rod(teal,-.14,.51,.04,.3,.69,.04,.049);
  rod(teal,.3,.69,.04,.61,1.12,.04,.049);
  rod(teal,.83,.55,.04,.48,1.58,.04,.047);
  rod(gold,-.82,.55,.072,-.16,.51,.072,.065);
  oval(jade,-.16,.51,.092,.156,.156,.039);
  rod(iron,-.16,.51,.14,-.09,.29,.16,.024);
  box(wood,-.085,.294,.175,.168,.045,.13);
  oval(wood,-.447,1.399,.04,.228,.078,.16);
  for(const s of [-1,1]){
    rod(iron,.48,1.58,.04,.46,1.58,s*.27,.035);
    rod(wood,.46,1.58,s*.27,.27,1.65,s*.281,.048);
  }
  rod(iron,-.28,.51,.03,-.42,.032,.36,.03);
  // Wicker basket with woven rims, greenery and a bouquet.
  rod(iron,.61,1.17,.04,.959,1.14,.04,.036);
  rod(iron,.532,1.421,.04,.757,1.421,.04,.034);
  pot(oak,.919,1.338,.025,.296,.192,.38);
  pot(wood,.919,1.515,.025,.308,.303,.055);
  if(!compact) pot(0xb66a36,.919,1.306,.025,.25,.242,.044);
  leaf(jade,.962,1.594,.062,.155,.215,.118,-.156);
  for(const s of [-1,1]) leaf(green,.92+s*.196,1.619,.036,.121,.247,.113,-s*.91);
  bloom(0xf96472,.78,1.646,.147,.116);
  bloom(cream,.982,1.78,.092,.138);
  bloom(0xff8938,1.12,1.611,.171,.119);
}

function postbox({add,box,oval,compact}){
  const n=compact?10:16;
  function turned(c,rows){
    add(new THREE.LatheGeometry(rows.map(([r,y])=>new THREE.Vector2(r,y)),n),c);
  }
  turned(iron,[[.389,0],[.389,.11],[.331,.16],[.317,.39]]);
  turned(red,[[.317,.39],[.306,.46],[.306,1.641],[.351,1.69],[.36,1.78]]);
  turned(gold,[[.33,.385],[.33,.43],[.307,.446]]);
  turned(gold,[[.342,1.69],[.393,1.738],[.393,1.79]]);
  turned(red,[[.4,1.79],[.4,1.85],[.31,1.929],[.143,1.975],[0,1.99]]);
  oval(gold,0,2.01,0,.066,.084,.066);
  box(wine,0,1.414,.265,.485,.242,.145);
  box(gold,0,1.426,.321,.424,.12,.04);
  box(iron,0,1.426,.344,.362,.074,.016);
  box(red,0,1.551,.311,.511,.069,.177);
  // A cream enamel envelope and the wax seal on its folded flap.
  box(wine,0,1.022,.256,.438,.368,.142);
  box(cream,0,1.022,.325,.386,.255,.026);
  for(const s of [-1,1]) box(oak,.093*s,1.068,.341,.219,.02,.014,s*.601);
  oval(red,0,.998,.353,.053,.053,.018);
  if(!compact) for(const x of [-.124,0,.124]) box(wine,x,.652,.3,.031,.127,.033);
}

function cafe({add,box,rod,pot,oval,bloom,compact}){
  // Two bentwood chairs pulled up to a marble-topped pedestal table.
  for(const s of [-1,1]){
    const x=1.036*s;
    for(const u of [-1,1]) for(const v of [-1,1]){
      rod(iron,x+.302*u,0,.298*v,x+.212*u,.657,.205*v,.037);
    }
    pot(wood,x,.667,0,.399,.373,.098);
    pot(teal,x,.732,0,.364,.379,.065);
    for(const v of [-1,1]) rod(jade,x+.263*s,.686,.231*v,x+.356*s,1.383,.247*v,.047);
    box(jade,x+.365*s,1.341,0,.106,.194,.68,-s*.117);
    box(oak,x+.355*s,1.098,0,.068,.088,.501,-s*.117);
  }
  pot(iron,0,.092,0,.24,.442,.184);
  pot(jade,0,.632,0,.084,.121,.987);
  pot(gold,0,.277,0,.14,.16,.088);
  pot(oak,0,1.128,0,.74,.615,.136,compact?12:20);
  pot(cream,0,1.205,0,.733,.74,.068,compact?12:20);
  // Porcelain cup, coffee, jam tart and a single stem in a blue vase.
  pot(0xa1deda,-.321,1.26,.151,.197,.176,.044);
  pot(teal,-.321,1.369,.151,.126,.09,.19);
  pot(0x50251d,-.321,1.458,.151,.109,.109,.017);
  add(new THREE.TorusGeometry(.062,.018,4,9),teal,-.191,1.389,.15);
  pot(0xa1deda,.253,1.268,.199,.226,.192,.055);
  pot(oak,.253,1.343,.199,.161,.13,.11);
  oval(cream,.253,1.411,.199,.132,.063,.126);
  oval(red,.253,1.46,.199,.062,.064,.058);
  pot(jade,.066,1.384,-.326,.063,.136,.291);
  rod(green,.066,1.521,-.326,.124,1.752,-.322,.017);
  bloom(red,.124,1.748,-.322,.132);
}

function bakery({add,box,rod,pot,oval,leaf,compact}){
  for(const s of [-1,1]){
    box(wood,1.449*s,1.547,-.58,.156,3.094,.156);
    box(oak,1.449*s,.479,.609,.138,.958,.17);
    rod(wood,1.45*s,2.123,-.58,1.45*s,2.57,.647,.066);
    box(wood,1.461*s,.52,.05,.088,.854,1.09);
  }
  box(wood,0,.55,.054,2.86,.82,1.124);
  box(oak,0,1.001,.072,3.195,.161,1.429);
  box(jade,0,.57,.641,2.776,.651,.071);
  box(oak,0,.175,.635,2.964,.108,.106);
  // Hand-painted wheat on the shop front.
  for(const s of [-1,1]){
    box(gold,0,.55,.688,.033,.534,.023,s*.683);
    for(let i=0;i<3;i++) leaf(cream,s*(.142+.1*i),.508+i*.113,.692,.084,.131,.036,-s*.975);
  }
  // Alternate stripes meet at the eaves. Each strip ends in a scalloped valance.
  const count=compact?7:9,w=3.48/count;
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*w, c=i%2?cream:red;
    box(c,x,2.899,-.004,w,.073,1.991,0,.35);
    box(c,x,2.456,.922,w,.211,.072);
    add(new THREE.CylinderGeometry(w*.5,w*.5,.068,compact?4:8).rotateX(PI*.5).scale(1,.7,1),c,x,2.357,.922);
  }
  // Two shallow trays, a row of round buns and a basket of scored baguettes.
  for(const x of [-.946,.006]){
    box(wood,x,1.126,.133,.911,.112,.955);
    box(oak,x,1.223,.592,.92,.105,.077);
    for(const side of [-1,1]) box(oak,x+.435*side,1.223,.133,.065,.105,.916);
    for(const side of [-1,1]) for(const z of [0,.358]){
      const cx=x+side*.188;
      oval(x<0?0xd67b33:0xffb543,cx,1.29,z,.18,.143,.18);
      if(!compact) box(cream,cx,1.424,z,.16,.026,.049);
    }
  }
  pot(oak,.978,1.31,.108,.418,.321,.465);
  pot(wood,.978,1.501,.108,.426,.413,.074);
  for(let i=-1;i<=1;i++){
    const x=.978+i*.221,y=i===0?1.865:1.748,z=i===0?-.037:.227,tilt=-i*.227;
    oval(0xffaf45,x,y,z,.118,.531,.126,tilt);
    for(let j=0;j<3;j++) box(cream,x-sin(tilt)*j*.129,y+.129*j,z+.108-j*.01,.143,.036,.038,tilt+.406);
  }
}

// Align the pegs and laundry with the same arc. One relative height parameter
// keeps the knots stationary while the loose hems lift into a breeze.
const lineY=x=>2.66+.078*x*x;
function laundry({add,box,rod,pot,finish,compact},animate){
  for(const s of [-1,1]){
    const x=1.89*s;
    box(wood,x,1.545,0,.142,3.09,.142);
    box(jade,x,.161,0,.216,.322,.22);
    box(oak,x,3.106,0,.191,.074,.19);
    pot(gold,x,3.184,0,.021,.105,.117,4);
  }
  const n=compact?6:10;
  for(let i=0;i<n;i++){
    const x=(i/n-.5)*3.78,u=((i+1)/n-.5)*3.78;
    rod(wood,x,lineY(x),0,u,lineY(u),0,.022);
  }
  // Striped beach towel, buttoned shirt, socks and kitchen linen.
  function cloth(c,x,dy,w,h,z=0){
    const g=new THREE.BoxGeometry(w,h,.045,Math.ceil(w*(compact?4:9)));
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) p.setY(i,p.getY(i)+lineY(x+p.getX(i))-dy);
    g.computeVertexNormals();
    add(g,c,x,0,z);
  }
  for(const x of [-1.641,-1.064,-.468,-.048,.48,.811,1.166,1.623]) cloth(oak,x,0,.078,.173,.04);
  cloth(cream,-1.341,.733,.774,1.466);
  for(const dy of [1.193,1.334]) cloth(teal,-1.341,dy,.774,.071,.034);
  cloth(teal,-.253,.552,.614,1.104);
  for(const s of [-1,1]) cloth(teal,-.253+.399*s,.193,.194,.386,.006);
  cloth(cream,-.253,.062,.218,.108,.033);
  if(!compact) for(const dy of [.228,.41,.592]) cloth(gold,-.253,dy,.048,.045,.03);
  for(const x of [.48,.811]){
    cloth(red,x,.288,.137,.576);
    cloth(cream,x,.055,.148,.098,.004);
    cloth(red,x-.087,.539,.177,.132);
  }
  cloth(0xffbf54,1.4,.452,.685,.904);
  cloth(red,1.4,.724,.685,.062,.034);
  const g=finish(),p=g.attributes.position;
  // On compact and reduced-motion paths keep only the baked folds. A morph
  // attribute would reserve a GPU data texture even at zero influence.
  const breeze=animate?p.clone():null;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),drop=lineY(x)-y;
    if(Math.abs(x)>1.77||drop<.102) continue;
    const z=p.getZ(i)+drop*(.038*sin(14*x)-.044);
    p.setZ(i,z);
    if(breeze) breeze.setXYZ(i,x+.04*drop,y+.021*drop,z+drop*(.141+.026*cos(8*x)));
  }
  if(breeze) g.morphAttributes.position=[breeze];
  return g;
}

function ivy({box,rod,leaf,bloom,compact}){
  for(const s of [-1,1]) box(wood,s*.549,1.281,-.109,.086,2.562,.091);
  const bars=compact?4:6;
  for(let i=0;i<bars;i++) box(oak,0,.365+i*2.04/(bars-1),-.083,1.239,.076,.049);
  for(const side of [-1,1]){
    const n=compact?9:14;
    let x=.41*side,y=0;
    for(let i=1;i<=n;i++){
      const t=i/n,xx=side*(.245+.149*sin(9*t+side)),yy=2.632*t;
      rod(0x375d3a,x,y,0,xx,yy,0,.023);
      for(const s of [-1,1]){
        leaf(s===side?0x318253:0x76b945,xx+s*.104,yy,.031,.122,.198,.085,s*.813);
      }
      if(i%4===1) bloom(side===1?cream:0xff6970,xx,yy,.149,.148);
      x=xx;y=yy;
    }
  }
}

export function alleyPropGeometry(kind,compact,animate=true){
  const batch=kit(compact);
  switch(kind){
    case 'bicycle':
      bicycle(batch);
      return batch.finish().rotateX(.048).translate(0,0,-.075); // tilt onto the kickstand
    case 'postbox': postbox(batch); break;
    case 'cafe': cafe(batch); break;
    case 'bakery': bakery(batch); break;
    case 'laundry': return laundry(batch,!compact&&animate);
    case 'ivy': ivy(batch); break;
    default: throw new RangeError('Unknown alley prop: '+kind);
  }
  return batch.finish();
}
