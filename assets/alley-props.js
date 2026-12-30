import * as THREE from 'three';
import { townGeometry } from './town-art.js?v=1';
import { assembly } from './plaza.js?v=5';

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
    // A cupped five-petal flower with a scalloped rim and a leafy reverse.
    const n=compact?10:20, points=[0,0,0,0,0,-.36], indices=[];
    for(let i=0;i<n;i++){
      const a=2*PI*i/n, u=(i%(n/5))/(n/5), radius=u===.5?.62:u===0?1.11:.994;
      points.push(-sin(a)*radius,cos(a)*radius,.17);
      const p=i+2,q=(i+1)%n+2;
      indices.push(0,p,q,1,q,p);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    add(g.rotateX(-.51).scale(r,r,r),c,x,y,z);
    leaf(gold,x,y+r*.045,z+r*.12,r*.436,r*.411,r*.38,0);
  }
  // Bent laminated dough. Narrow rings at the seams break up the silhouette.
  // Rotate the same form upright for the brass relief on the counter.
  function crescent(x,y,z,size,upright){
    const path=compact?[.19,.76,.94,.82,1.11,.82,.94,.76,.19]:
      [.13,.56,.82,.7,1.01,.86,1.13,1.18,1.13,.86,1.01,.7,.82,.56,.13];
    const n=compact?5:7,points=[],indices=[];
    for(let i=0;i<path.length;i++){
      const a=(i/(path.length-1)-.5)*2.66;
      for(let j=0;j<n;j++){
        const b=j*2*PI/n, r=path[i]*.321;
        const reach=.797+cos(b)*r;
        points.push(reach*sin(a),r*sin(b),.678-reach*cos(a));
        if(i){
          const k=i*n+j, l=i*n+(j+1)%n;
          indices.push(k-n,l,k, k-n,l-n,l);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    for(let j=1,end=(path.length-1)*n;j<n-1;j++){
      indices.push(0,j+1,j,end,end+j,end+j+1);
    }
    g.setIndex(indices);
    g.computeVertexNormals();
    if(upright)g.rotateX(PI/2);
    add(g.scale(size,upright?size:size*1.34,upright?size*.4:size),upright?gold:0xe58224,x,y,z);
  }
  return {add,finish,box,rod,pot,oval,leaf,bloom,crescent,compact};
}

function bicycle({add,box,rod,pot,oval,leaf,bloom,compact}){
  const wheel=.49, tire=.059, hubY=wheel+tire;
  for(const x of [-.83,.83]){
    add(new THREE.TorusGeometry(wheel,tire,compact?4:6,compact?12:20),iron,x,hubY);
    if(!compact) add(new THREE.TorusGeometry(.445,.024,4,20),cream,x,hubY);
    add(new THREE.TorusGeometry(.601,.044,4,compact?6:10,PI*.568).rotateZ(.217*PI),teal,x,hubY);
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
  // Brass headlamp and an enamel bell.
  rod(iron,.701,1.005,.039,1.139,.978,.04,.021);
  oval(gold,1.162,.995,.04,.119,.117,.112);
  oval(cream,1.231,.995,.04,.082,.086,.088);
  oval(gold,.428,1.649,.204,.066,.068,.069);
  // Rear rack with a little leather satchel.
  box(wood,-.876,1.207,.049,.561,.045,.234);
  box(0xa24a2c,-.938,1.058,.198,.433,.32,.178);
  box(0xe48639,-.938,1.137,.288,.45,.148,.035);
  box(wine,-.938,1.069,.312,.098,.161,.018);
  box(gold,-.938,1.024,.325,.091,.058,.014);
  // Wicker basket with woven rims, greenery and a bouquet.
  rod(iron,.61,1.17,.04,.959,1.14,.04,.036);
  rod(iron,.532,1.421,.04,.757,1.421,.04,.034);
  pot(oak,.919,1.338,.025,.296,.192,.38);
  pot(wood,.919,1.515,.025,.308,.303,.055);
  if(!compact) pot(0xb66a36,.919,1.306,.025,.25,.242,.044);
  if(!compact)for(let i=0;i<10;i++){
    const a=i*PI/5;
    rod(0xd4863b,.919+cos(a)*.195,1.158,.025+sin(a)*.195,.919+cos(a)*.296,1.501,.025+sin(a)*.296,.015);
  }
  for(const s of [-1,1]){
    leaf(red,.919+s*.076,1.441,.309,.068,.115,.053,-s*1.277);
    leaf(wine,.919+s*.053,1.334,.302,.043,.131,.024,s*.356);
  }
  leaf(gold,.919,1.444,.345,.047,.05,.039,0);
  leaf(jade,.962,1.594,.062,.155,.215,.118,-.156);
  for(const s of [-1,1]) leaf(green,.92+s*.196,1.619,.036,.121,.247,.113,-s*.91);
  bloom(0xf96472,.78,1.646,.147,.116);
  bloom(0xffb938,.869,1.738,-.085,.135);
  bloom(0xf55c6a,1.142,1.691,-.029,.129);
  if(!compact)bloom(0xfff7de,.765,1.64,-.151,.103);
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
  // A runner on the cream marble, with a woven border at each end.
  box(wine,0,1.244,0,.463,.012,1.36);
  for(const s of [-1,1]){
    box(red,0,1.116,.681*s,.463,.268,.022);
    for(const y of [1.018,1.071]) box(cream,0,y,.696*s,.463,.019,.013);
    for(const t of [-1,1])box(cream,.184*t,1.252,0,.029,.009,1.36);
    if(!compact) for(let i=-2;i<=2;i++)box(gold,.093*i,.959,.682*s,.061,.061,.025);
    pot(gold,1.036*s,.707,0,.386,.387,.03);
    box(gold,1.427*s,1.339,0,.023,.119,.119,0,.785);
    if(!compact){
      box(teal,1.45*s,1.339,0,.027,.071,.071,0,.785);
      for(const z of [-.284,.284])box(oak,1.441*s,1.338,z,.024,.152,.032);
    }
  }
  // Porcelain cup, coffee, jam tart and a single stem in a blue vase.
  pot(0xa1deda,-.321,1.279,.151,.197,.176,.044);
  pot(teal,-.321,1.369,.151,.126,.09,.19);
  pot(gold,-.321,1.451,.151,.133,.131,.026);
  pot(0x50251d,-.321,1.464,.151,.109,.109,.017);
  for(const s of [-1,1]){
    oval(cream,-.321+s*.025,1.476,.137,.036,.009,.038);
  }
  add(new THREE.ConeGeometry(.054,.071,5).rotateX(PI*.5).scale(1,.15,1),cream,-.321,1.474,.182);
  add(new THREE.TorusGeometry(.062,.018,4,9),teal,-.191,1.389,.15);
  pot(0xa1deda,.253,1.268,.199,.226,.192,.055);
  pot(oak,.253,1.343,.199,.161,.13,.11);
  oval(cream,.253,1.411,.199,.132,.063,.126);
  oval(red,.253,1.46,.199,.062,.064,.058);
  bloom(0xff7541,.356,1.461,.195,.061);
  pot(jade,.066,1.384,-.326,.063,.136,.291);
  pot(gold,.066,1.518,-.326,.083,.082,.046);
  rod(green,.066,1.521,-.326,.124,1.752,-.322,.017);
  bloom(red,.124,1.748,-.322,.132);
}

function bakery({add,box,rod,pot,oval,leaf,bloom,crescent,compact}){
  for(const s of [-1,1]){
    box(wood,1.449*s,1.547,-.58,.156,3.094,.156);
    box(oak,1.449*s,.479,.609,.138,.958,.17);
    rod(wood,1.45*s,2.123,-.58,1.45*s,2.57,.647,.066);
    box(wood,1.461*s,.52,.05,.088,.854,1.09);
    box(jade,1.449*s,.14,.609,.163,.219,.191);
    box(gold,1.449*s,.234,.609,.174,.045,.201);
    box(oak,1.449*s,2.48,-.578,.18,.09,.18);
    if(!compact){
      box(jade,1.513*s,.52,.047,.026,.604,.87);
      for(const z of [-.37,.46]) box(gold,1.527*s,.52,z,.019,.61,.021);
    }
  }
  box(wood,0,.55,.054,2.86,.82,1.124);
  box(wood,0,.964,.072,3.162,.086,1.402);
  box(oak,0,1.039,.072,3.195,.085,1.429);
  box(jade,0,.57,.641,2.776,.651,.071);
  box(oak,0,.175,.635,2.964,.108,.106);
  // Mint enamel and a croissant flanked by wheat, legible from either lane.
  for(const y of [.283,.861]) box(gold,0,y,.683,2.697,.022,.012);
  for(const s of [-1,1]){
    box(gold,s*1.334,.57,.683,.022,.598,.012);
    box(gold,s*.755,.546,.686,.021,.679,.017,-s*.996);
    for(let i=0;i<4;i++){
      const x=.608+.126*i,y=.448+.08*i;
      leaf(cream,s*(x-.033),y+.069,.697,.059,.119,.033,-s*.32);
      leaf(gold,s*(x+.042),y-.057,.697,.053,.114,.032,-s*1.59);
    }
    leaf(gold,s*1.207,.565,.69,.056,.092,.042,0);
  }
  crescent(0,.567,.711,.414,true);
  for(const s of [-1,1]){
    box(cream,s*.112,.623,.773,.021,.206,.015,-s*.371);
    if(!compact) box(cream,s*.225,.537,.758,.017,.173,.012,-s*.754);
  }
  // Alternating canvas, with a narrow gilt edge and tied side bouquets.
  const count=compact?7:9,w=3.48/count;
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*w, c=i%2?cream:red;
    box(c,x,2.899,-.004,w,.073,1.991,0,.35);
    box(c,x,2.456,.922,w,.211,.072);
    if(!compact||i%2===0) box(i%2?oak:gold,x,2.509,.963,w,.026,.015);
    if(i%2===0) leaf(cream,x,2.363,.96,.04,.065,.014,0);
    add(new THREE.CylinderGeometry(w*.5,w*.5,.068,compact?4:8).rotateX(PI*.5).scale(1,.7,1),c,x,2.357,.922);
  }
  for(const side of [-1,1]){
    const x=side*1.446;
    box(wood,x,2.174,.031,.037,.521,.041);
    pot(0x96432d,x,1.842,.031,.214,.123,.24);
    pot(oak,x,1.955,.031,.23,.219,.044);
    for(const s of [-1,1])leaf(green,x+s*.166,2.029,.058,.092,.189,.08,-s*.967);
    bloom(0xfe6575,x-.058,2.048,.115,.132);
    bloom(cream,x+.098,1.964,.186,.093);
  }
  // Little strawberry cakes, croissants and a basket of scored baguettes.
  for(const x of [-.946,.006]){
    box(wood,x,1.126,.133,.911,.112,.955);
    box(oak,x,1.223,.592,.92,.105,.077);
    for(const side of [-1,1]) box(oak,x+.435*side,1.223,.133,.065,.105,.916);
    for(const side of [-1,1]) for(const z of [0,.358]){
      const cx=x+side*.188;
      if(x<0){
        pot(0xbd5b37,cx,1.27,z,.162,.117,.166,7);
        pot(cream,cx,1.378,z,.104,.168,.088,7);
        leaf(red,cx,1.47,z,.092,.093,.092,.16*side);
        if(!compact) leaf(green,cx+.045,1.517,z,.036,.073,.049,-.858);
      }else{
        crescent(cx,1.295,z,.219,false);
        if(!compact){
          for(const s of [-1,1]) leaf(0xffdd8c,cx+s*.054,1.385,z-.018,.012,.013,.073,.15);
        }
      }
    }
  }
  pot(oak,.978,1.31,.108,.418,.321,.465);
  pot(wood,.978,1.501,.108,.426,.413,.074);
  if(!compact) pot(0xb76539,.978,1.28,.108,.379,.371,.042);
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
  box(oak,0,2.58,-.109,1.246,.098,.138);
  for(const s of [-1,1]) leaf(gold,s*.549,2.656,-.109,.064,.105,.071,0);
  box(wood,0,.138,-.047,1.235,.26,.302);
  box(oak,0,.255,-.047,1.272,.087,.343);
  const bars=compact?4:6;
  for(let i=0;i<bars;i++) box(oak,0,.365+i*2.04/(bars-1),-.083,1.239,.076,.049);
  for(const side of [-1,1]){
    const n=compact?9:14;
    let x=.41*side,y=0;
    for(let i=1;i<=n;i++){
      const t=i/n,xx=side*(.245+.149*sin(9*t+side)),yy=2.632*t;
      rod(0x375d3a,x,y,0,xx,yy,0,.023);
      for(const s of [-1,1]){
        const a=s*(.781+.38*cos(i*2.16+side));
        leaf(s===side?0x176d53:0x4da54e,xx+s*.089,yy,.031,.127,.184,.064,a);
        if(i%2)leaf(0x8ebe4f,xx+s*.136,yy-.017,.083,.055,.125,.044,a+s*.2);
      }
      if(i%3===1) bloom(i%2?cream:0xff6970,xx,yy,.151,.149);
      x=xx;y=yy;
    }
  }
}

export function alleyPropGeometry(kind,compact,animate=true){
  if(kind==='postbox'){
    const model=townGeometry('T_Postbox');
    if(model)return model;
  }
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
