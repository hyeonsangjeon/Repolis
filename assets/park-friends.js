// A visitor can share the sprouts in the central clearing. One reversible
// departure/return clock and a permanently pooled handful of garden props.
import { workshop } from './fairground.js?v=1';
const {sin,cos,PI,min,max,atan2}=Math;
const cream=0xffefd4,white=0xfff7e8,peach=0xff938c,pink=0xffb8ac,coal=0x301f2a,
  ochre=0xad5829,chestnut=0x763a26,caramel=0xd08a48,butter=0xffdb4a,orange=0xf67825,
  leaf=0x67b948,sky=0x1e9caa;
export const MEAL_SECONDS=9;
const clamp=t=>max(0,min(1,t));
function smooth(t){const k=clamp(t);return k*k*(3-2*k);}
export function inClearing(x,z){
  return x*x+(z-1.98)**2<4.32**2&&Math.abs(x)<3.05;
}
export function mealClock(){
  let elapsed=MEAL_SECONDS;
  return {
    give(){
      if(elapsed<MEAL_SECONDS)return false;
      elapsed=0;return true;
    },
    step(dt){elapsed=min(MEAL_SECONDS,elapsed+max(0,min(.15,dt)));return elapsed;},
    get hungry(){return elapsed>=MEAL_SECONDS;}
  };
}

function eyes(put,x,y,z,r){
  for(const s of [-1,1]){
    put('oval',coal,x*s,y,z,r,.98*r,.665*r);
    put('bead',0xfffce1,x*s-r*.22,y+r*.28,z+.55*r,r*.32);
    put('bead',peach,(x+.032)*s,y-.081,z-.009,.052,.03,.022);
  }
}

export function createParkFriends(T,{root,material,compact,reduced}){
  const stage=new T.Group();
  stage.name='CloverClearing';
  root.add(stage);
  const kit=workshop(T,compact),{put,batch}=kit;
  function piece(parent,name){
    batch(parent,name,material);
    return parent.children[parent.children.length-1];
  }

  // The hare's tucked paws pass beneath her chin when she springs forward.
  put('oval',cream,0,.264,-.016,.264,.31,.326);
  put('bead',white,0,.24,-.347,.131,.126,.118);
  for(const s of [-1,1]){
    put('bead',cream,.167*s,.18,-.111,.153,.164,.197);
    put('bead',white,.172*s,.069,.019,.11,.074,.165);
    put('bead',white,.109*s,.191,.212,.085,.161,.108,.19*s,.13);
  }
  put('bead',sky,0,.429,.053,.24,.075,.232);
  put('gem',0xffcb52,0,.398,.287,.067);
  const rabbit=piece(stage,'CloverRabbit');
  put('oval',white,0,.176,.01,.321,.281,.267);
  for(const s of [-1,1]){
    put('bead',cream,s*.079,.112,.222,.093,.073,.076);
    put('bead',ochre,.024*s,.093,.293,.024,.008,.009,-s*.42);
  }
  eyes(put,.137,.206,.249,.045);
  put('bead',0xcf6359,0,.148,.297,.041,.024,.019);
  const muzzle=piece(rabbit,'CloverNose');
  put('oval',white,0,.18,0,.106,.302,.092);
  put('bead',pink,0,.179,.049,.066,.236,.056);
  const ear=piece(muzzle,'CloverEar'),mate=ear.clone();
  muzzle.add(mate);
  ear.position.set(-.124,.376,-.04);mate.position.set(.124,.376,-.04);

  // Rows of two-tone quills sweep back from a creamy heart-shaped face.
  put('oval',chestnut,0,.315,-.027,.359,.304,.389);
  put('bead',0xf5bd77,0,.209,.085,.306,.184,.338);
  for(const s of [-1,1])for(const z of [-.141,.191])put('bead',chestnut,.158*s,.065,z,.092,.066,.104);
  for(let row=0;row<4;row++)for(let n=-3;n<=3;n++){
    const a=n*.472+row%2*.109,h=row*.113,dx=.314*sin(a);
    put('gem',(row+n)%3===0?caramel:(n%2?ochre:0x985027),dx,.312+(.327-row*.018)*cos(a),.117-h,
      .094,.151,.118,-a,-.49);
  }
  const hedgehog=piece(stage,'ChestnutHedgehog');
  for(const s of [-1,1]){
    put('oval',cream,.114*s,.028,.088,.182,.218,.161);
    put('bead',ochre,.201*s,.186,.015,.089,.09,.057);
    put('bead',pink,.201*s,.186,.054,.053,.05,.023);
  }
  put('bead',cream,0,-.045,.161,.19,.141,.177);
  put('bead',coal,0,-.039,.316,.068,.049,.061);
  eyes(put,.136,.047,.243,.04);
  const snout=piece(hedgehog,'ChestnutNose');

  // Two ducklings pick their way along the far hedge. Each pivots on a
  // single planted foot; their heads and landing times are independent.
  put('oval',butter,0,.214,-.025,.194,.16,.254);
  put('bead',cream,0,.17,.077,.164,.115,.171);
  put('gem',butter,0,.23,-.251,.089,.084,.111,0,.426);
  for(const s of [-1,1]){
    put('bead',orange,.078*s,.052,.026,.064,.049,.113);
    put('bead',0xffb327,.151*s,.205,-.073,.087,.102,.18,0,.32);
  }
  const chick=piece(stage,'Duckling');
  put('oval',butter,0,.074,0,.201,.182,.198);
  put('bead',orange,0,.039,.209,.106,.046,.089);
  put('gem',0xffc52e,0,.244,-.061,.045,.081,.043,0,-.5);
  eyes(put,.106,.104,.156,.029);
  const chickHead=piece(chick,'DucklingBeak');
  chickHead.position.set(0,.314,.117);
  const younger=chick.clone();
  stage.add(younger);
  younger.scale.setScalar(.86);

  // A splash of enamel on each wing. Fold together when perched.
  const butterflies=[];
  for(const color of compact?[0xff8950]:[0xff8950,0x50bbcd,0xf5b9ea]){
    const b=new T.Group();
    for(const [size,x,z] of [[.119,.136,.065],[.086,.104,-.075]]){
      put('gem',coal,x,0,z,size+.02,.024,size+.018);
      put('gem',color,x,.007,z,size,.024,size*.97);
      put('bead',cream,x+.042,.023,z,.021,.01,.021);
    }
    const wing=piece(b,'SkipperWing'),left=wing.clone();
    left.scale.x=-1;b.add(left);
    stage.add(b);butterflies.push(b);
  }

  for(let i=0;i<10;i++){
    const x=.413*sin(i*2.38),z=.164*cos(i*2.38);
    put('bead',i%3?leaf:0xa7d75d,x,.049,z,.061,.047,.061);
    if(i%3===1)put('gem',0x349654,x,.091,z,.113,.027,.068,.42);
  }
  const peas=piece(stage,'GardenPeas');
  peas.position.set(0,.062,2.67);
  for(const x of [-.705,.785]){
    put('gem',0xea344d,x,-.028,0,.158,.151,.083);
    for(const side of [-1,1])put('oval',0xff5166,x+.069*side,.027,0,.094,.103,.088);
    put('bead',cream,x-.082,.076,.077,.026);
  }
  const thanks=piece(stage,'CloverHearts');
  kit.dispose();
  const clock=mealClock();
  function pose(t,elapsed){
    const reducedMeal=elapsed<MEAL_SECONDS;
    const meal=reduced?Number(reducedMeal):smooth(elapsed/1.57)-smooth((elapsed-6.92)/1.88);
    const smile=reduced?0:smooth((elapsed-5.27)/.68)*(1-smooth((elapsed-6.55)/.51));
    const chew=meal*meal*(1-smile),chewA=(.5+.5*sin(t*8.96))*chew,chewB=(.5+.5*cos(t*7.5))*chew;
    const turn=reduced?0:smooth((elapsed-6.35)/.67)-smooth((elapsed-8.54)/.46);
    // Three small leaps, with four-beat pauses in the clover.
    const hop=reduced?0:sin(3*PI*meal)**2;
    const bob=reduced?0:max(0,sin(t*2.6))**6*(1-meal);
    rabbit.position.set(-2.06+1.355*meal,.062+.25*hop,1.76+.518*meal+.055*bob);
    rabbit.rotation.set(-.173*hop,.46+.42*meal-2.56*turn-.67*smile,.035*bob);
    muzzle.position.set(0,.431+.009*sin(t*3)-chew*(.191+.035*chewA),.146+.135*chew);
    muzzle.rotation.set(.038+.57*chew+.116*chewA-.19*smile,.104*sin(2.1*t),.078*cos(1.61*t));
    ear.rotation.set(-.081-.654*hop-.14*bob,0,.16);
    mate.rotation.set(-.239-.411*hop,0,-.34-.17*bob);
    hedgehog.position.set(2.03-1.245*meal,.066+.04*hop,1.898+.466*meal);
    hedgehog.rotation.set(.15*chew-.12*smile,-.584-.207*meal+2.46*turn+.73*smile,.067*sin(12*t)*meal);
    snout.position.set(0,.314-.118*chew-.045*chewB,.211);
    snout.rotation.set(.178*chew+.11*chewB,.192*cos(2.94*t),0);
    const flock=sin(t*.594)*.51;
    for(let i=0;i<2;i++){
      const b=i?younger:chick;
      const phase=t*10-i*1.17,peck=max(0,sin(phase*.56))**4;
      const x=.42-.58*i+flock;
      b.position.set(x*(1-.128*meal),.062+.04*Math.abs(sin(phase)), -.98+.834*meal+.087*cos(phase*.38));
      b.rotation.set(0,.263*cos(t*.594),sin(phase)*.091);
      b.children[0].rotation.x=.62*peck;
    }
    for(let i=0;i<butterflies.length;i++){
      const b=butterflies[i],a=t*.634+i*2.5;
      const fly=reduced?0:smooth(.91+sin(.84*a));
      b.position.set((i===1?-2.43:2.36-i)+.759*sin(a)*fly,.588+fly*(.806+.261*cos(a*4)),(i===2?-2.57:2.88)+.737*cos(a)*fly);
      b.rotation.y=a+PI*.5;
      b.children[0].rotation.z=.95+fly*(.65*sin(19*t+i)-.273);
      b.children[1].rotation.z=-b.children[0].rotation.z;
    }
    peas.visible=reduced?reducedMeal:elapsed<6.69;
    peas.scale.setScalar(reduced?1:smooth(elapsed/.235)*(1-smooth((elapsed-4.87)/1.82)));
    thanks.visible=smile>0;
    if(thanks.visible){
      thanks.position.set(0,1.29+.445*smile,2.4);
      thanks.scale.set(1,smile,smile);
    }
  }
  pose(0,MEAL_SECONDS);
  stage.visible=false;
  return {stage,clock,update(t,dt,dist2){
    const elapsed=clock.step(dt);
    const visible=dist2<(compact?27:46)**2;
    const wake=visible&&!stage.visible;
    stage.visible=visible;
    if(visible&&(!reduced||wake||peas.visible===clock.hungry))pose(reduced?0:t,elapsed);
  }};
}
