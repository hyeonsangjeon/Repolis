import * as T from 'three';
import {dockTraveler} from './lagoon-traveler.js?v=1';
import {assembly} from './plaza.js?v=4';
import {createScarfCat} from './scarf-cat.js?v=3';
import {pontoon,lamppost,flowerbox,creel,bambooRod,cork,lilies,lanterns,prizeFish} from './lagoon-fish-models.js?v=1';

const {sin,cos,PI}=Math,blend=T.MathUtils.lerp,ease=T.MathUtils.smoothstep;
const deck=.477;

// A shoal swims just over the opaque water, like blue shadows under glass.
function silhouette(){
  const b=assembly();
  b.add(new T.SphereGeometry(.45,12,6).scale(1,.045,.49),0x06243c);
  for(const s of [-1,1]){
    b.add(new T.SphereGeometry(1,7,4).scale(.221,.011,.09).rotateY(s*.62),0x082645,.481,0,-s*.073);
    b.add(new T.SphereGeometry(1,7,4).scale(.115,.01,.057).rotateY(s*.71),0x082645,-.02,0,-s*.228);
  }
  return b.finish();
}

function glints(){
  const b=assembly();
  for(let i=0;i<16;i++){
    const a=i*PI/8,r=1.43+.15*cos(i*2.7),s=.077+.034*sin(i*8);
    const color=i%3?0xffef98:0x97fffc;
    b.add(new T.OctahedronGeometry(s).scale(.49,1.92,.4),color,r*cos(a),r*.77*sin(a));
    b.add(new T.OctahedronGeometry(s).scale(1.31,.4,.4),color,r*cos(a),r*.77*sin(a));
  }
  return b.finish();
}

// No texture for the little glow. A vertex gradient falls off to black.
function halo(){
  const disk=new T.CircleGeometry(1,24);
  const color=new Float32Array(disk.attributes.position.count*3);
  color.set([1,.52,.12]);disk.setAttribute('color',new T.BufferAttribute(color,3));
  return new T.Mesh(disk,new T.MeshBasicMaterial({vertexColors:true,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,opacity:.34,fog:false}));
}

export function fishingPier({camera,group,compact,reduced,traveler},game){
  const lit=new T.MeshLambertMaterial({vertexColors:true,emissive:0x190d0d});
  const paint=new T.MeshBasicMaterial({vertexColors:true});
  const add=(geometry,material=lit)=>{
    const mesh=new T.Mesh(geometry,material);group.add(mesh);return mesh;
  };
  add(pontoon());
  const lamp=add(lamppost()),blooms=add(flowerbox()),basket=add(creel());
  const glow=halo();lamp.add(glow);glow.position.set(0,1.32,.322);glow.scale.setScalar(.945);
  const pads=add(lilies()),tea=add(lanterns(),paint),litTea=glow.clone();
  tea.add(litTea);litTea.position.set(0,.442,.212);litTea.scale.setScalar(.82);
  const {player,left,right,head}=dockTraveler(traveler,lit,paint);
  const cat=createScarfCat(compact,()=>new T.MeshLambertMaterial({emissive:0x220d0e}));
  group.add(player,cat.group);
  const shade=new T.MeshBasicMaterial({color:0x3a1921,transparent:true,opacity:.47,depthWrite:false});
  const disc=new T.CircleGeometry(1,22).rotateX(-PI/2);
  const playerShade=add(disc,shade),catShade=add(disc,shade),creelShade=add(disc,shade);
  const rod=add(bambooRod()),bob=add(cork(),paint),sparkle=add(glints(),paint);
  const light=glow.clone();bob.add(light);light.scale.setScalar(.438);light.position.set(0,.56,.068);
  const points=new T.BufferAttribute(new Float32Array(25*3),3).setUsage(T.DynamicDrawUsage);
  const line=new T.Line(new T.BufferGeometry().setAttribute('position',points),
    new T.LineBasicMaterial({color:0xffefd6,transparent:true,opacity:.92}));
  line.frustumCulled=false;group.add(line);
  const grip=new T.Vector3(),tip=new T.Vector3(),water=new T.Vector3(),pixel=new T.Vector3(),knot=new T.Vector3();
  const shadow=silhouette();
  const waterInk=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.79,depthWrite:false});
  const signs=[0,1,2].map(()=>({
    target:new T.Vector3(),shadow:add(shadow,waterInk),
    ring:add(new T.RingGeometry(.937,1,48).rotateX(-PI/2),
      new T.MeshBasicMaterial({color:0xffe08a,transparent:true,depthWrite:false}))
  }));
  const ripples=[0,1].map(()=>add(new T.RingGeometry(.958,1,44).rotateX(-PI/2),
    new T.MeshBasicMaterial({color:0xfffae8,transparent:true,depthWrite:false})));
  const drops=assembly();
  for(let j=0;j<(compact?9:18);j++){
    const a=j*2.4,r=.38+.23*sin(7.6*j);
    drops.add(new T.OctahedronGeometry(.042).scale(1,2,1),j%2?0xf2ffc8:0x65f6ed,r*sin(a),.67+.32*cos(j*5.9),r*cos(a));
  }
  const splash=add(drops.finish(),paint);
  let time=0,aspect=0,fishSize=1,prize;
  function layout(){
    aspect=camera.aspect;
    const narrow=1-ease(aspect,.49,1);
    camera.fov=50+7*narrow;
    camera.position.set(0,5.05+.36*narrow,13.35+.61*narrow);
    camera.rotation.set(-.316-.026*narrow,0,0);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const side=Math.min(4.75,aspect*5.24);
    for(let i=0;i<3;i++)signs[i].target.set(side*(i-1),.048,i===1?-6.57:-1.93);
    pads.position.set(-side-1.86+1.04*narrow,0,-2.69);
    tea.position.set(side+1.53-.84*narrow,0,-2.64);
    const shoulder=Math.min(2.18,aspect*2.03);
    player.position.set(-shoulder,deck,7.01);
    player.scale.setScalar(.653-.05*narrow);
    playerShade.position.set(-shoulder,deck+.008,7.028);playerShade.scale.set(.509,1,.31);
    cat.group.position.set(shoulder,deck,6.886);
    cat.group.scale.setScalar(1.03-.12*narrow);
    catShade.position.set(shoulder,deck+.008,6.921);catShade.scale.set(.41,1,.293);
    lamp.position.set(3.14,deck,6.64);
    blooms.position.set(-3.42,deck,6.664);
    basket.position.set(shoulder+.521,deck,7.775);
    creelShade.position.set(basket.position.x,deck+.008,basket.position.z);
    creelShade.scale.set(.432,1,.394);
    fishSize=Math.min(1.12,aspect*1.77);
  }

  function aimMarker(i){
    pixel.copy(signs[i].target);pixel.y+=.39;pixel.project(camera);
    return {x:(1+pixel.x)*50,y:(1-pixel.y)*50};
  }
  function update(dt){
    if(camera.aspect!==aspect)layout();
    if(!reduced)time+=dt;
    const {phase,age,spot,progress}=game;
    const aim=phase==='aim',casting=phase==='cast',bite=phase==='bite',reel=phase==='reel';
    const caught=phase==='caught',release=phase==='release',miss=phase==='lost';
    const target=signs[spot].target;
    const show=caught||release;
    const lift=caught?(reduced?1:ease(age,0,.53)):release&&!reduced?1-game.released:0;
    const drift=reduced?0:.062*sin(2.16*time);
    const winding=reel&&game.winding;
    const pull=reel?.31+game.tension*.38+(winding?.07*sin(time*10):0):0;
    const toss=casting&&!reduced?sin(game.flight*PI):0;
    const degree=Math.atan2(player.position.x-target.x,player.position.z-target.z)+PI;
    player.rotation.y=blend(degree,.862,lift);
    head.rotation.set(.143-.42*lift-.106*pull+drift*.2,-.16+.094*lift,drift*.59);
    left.rotation.set(-1.13-.316*pull-.64*toss-.36*lift,0,.117);
    right.rotation.set(-.39-1.04*pull-.81*lift,0,.081);
    const glance=Math.atan2(cat.group.position.x-target.x,cat.group.position.z-target.z);
    cat.group.rotation.y=blend(PI+.28+glance,-1.12+2*PI,lift);
    cat.pose(time,lift+.26*Number(bite),0,reduced);
    grip.set(0,-.683,.026);
    rod.position.copy(left.localToWorld(grip));
    // Cast across the body on the left, keeping the pole clear of the beret.
    rod.rotation.set(-.208-pull-.41*toss,Math.min(degree,PI-.335),0,'YXZ');
    tip.set(0,-.039,2.32);rod.localToWorld(tip);

    water.copy(target);
    if(reel||caught){
      water.x=blend(target.x,-.14,progress)+(1-progress)*sin(5*time)*.56;
      water.z=blend(target.z,5.36,progress);
    }else if(release)water.set(-.14,.048,5.36).lerp(target,game.released);
    const nibble=phase==='wait'&&!reduced?Math.max(0,sin(game.approach*PI*4))*game.approach*.112:0;
    const corkY=bite?-.361:reel?-.096:drift-nibble;
    bob.position.copy(water);
    bob.position.y+=corkY;
    if(casting){
      bob.position.lerp(tip,1-game.flight);
      bob.position.y+=toss*1.68;
    }
    bob.rotation.z=drift*2+(bite?.53:reel?-.33:0);
    bob.visible=line.visible=!aim&&!show&&!miss&&phase!=='done';
    rod.visible=!show;
    if(line.visible){
      knot.set(0,.56,0);bob.localToWorld(knot);
      for(let i=0;i<points.count;i++){
        const p=i/(points.count-1);
        const sag=p*(1-p)*(reel?.47:casting?1.83:1.26);
        points.setXYZ(i,blend(tip.x,knot.x,p),blend(tip.y,knot.y,p)-sag,blend(tip.z,knot.z,p));
      }
      points.needsUpdate=true;
    }

    for(let i=0;i<3;i++){
      const {target:p,ring,shadow:shape}=signs[i],selected=i===spot;
      ring.visible=aim;
      if(aim){
        ring.position.copy(p);ring.scale.setScalar(selected?1.17+drift:.91);
        ring.material.opacity=selected?1:.47;
      }
      const a=i*2.5+time*(.79+.106*i),r=.61+drift;
      const spin=selected?(phase==='wait'?ease(game.approach,0,1):aim||casting?0:1):0;
      const flee=miss&&selected?(reduced?1:ease(age,0,.75)):0;
      shape.visible=!(show&&selected)&&flee<1;
      shape.position.set(blend(p.x+cos(a)*r,water.x+.21,spin)+1.87*flee,.028,
        blend(p.z+sin(a)*r*.717,water.z+.081,spin)-1.82*flee);
      shape.rotation.y=spin===1?-.36+.38*sin(time*8):PI/2-a;
      shape.scale.set(1+.097*sin(a*4),1,1);
    }
    for(let i=0;i<ripples.length;i++){
      const ring=ripples[i];
      ring.visible=(bob.visible&&!casting)||(show&&!reduced);
      if(!ring.visible)continue;
      const f=reduced?.21+.51*i:(i*.5+time*(bite?1.55:reel?.98:.71))%1;
      ring.position.copy(water);ring.scale.setScalar(.216+f*(bite?1.36:1.04));
      ring.material.opacity=(1-f)*.96;
    }
    const spray=phase==='wait'||bite||caught||miss?age:release?game.released*1.41-1.03:1;
    splash.visible=!reduced&&spray>=0&&spray<.404;
    if(splash.visible){
      splash.position.copy(water);
      const f=spray/.404;
      splash.scale.set(.68+f,sin(f*PI),.68+f);
    }
    if(game.fish&&!prize){
      prize=prizeFish(game.fish.id,lit);group.add(prize.root);
    }
    sparkle.visible=caught;
    if(prize)prize.root.visible=caught||release&&!reduced;
    if(prize?.root.visible){
      const fish=prize.root;
      fish.position.set(blend(water.x,-.29*fishSize,lift),2.68*lift+drift+.8*sin(lift*PI),blend(water.z,4.12,lift));
      fish.scale.setScalar(fishSize*(.55+.45*lift));
      fish.rotation.set(-.101,.11*sin(time*1.91),.064*sin(time*2.91)+.59*(1-lift));
      prize.plume.rotation.y=.282*sin(time*6.56);
      sparkle.position.copy(fish.position);
      sparkle.position.x+=.29*fishSize*lift;
      sparkle.scale.setScalar(fishSize*(1.065+drift));
      sparkle.rotation.z=.13*sin(time*1.493);
    }
  }
  layout();update(0);
  return {update,aimMarker};
}
