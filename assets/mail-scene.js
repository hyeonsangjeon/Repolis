import * as T from 'three';
import {buildMailSky} from './mail-sky.js?v=1';
import {buildQuays} from './mail-quays.js?v=1';
import {buildMailBoat} from './mail-boat.js?v=1';
import {buildRegatta} from './mail-regatta.js?v=1';
import {mailCast,piers} from './mail-cast.js?v=1';
import {mailWater,floatingLights} from './mail-water.js?v=1';
import {couriers,lanes} from './mail-route.js?v=1';

const smooth=f=>f*f*(3-2*f);

// The outdoor camera and town scene are never reparented. Only the body
// and wardrobe buffers are shared with the cast. All other GPU objects die
// on disembarking, including the frozen reflection.
export function mailScene(api,game){
  const {renderer,reduced}=api;
  const camera=new T.PerspectiveCamera(52,1,.12,180),scene=new T.Scene();
  scene.name='Petite Venise · Starlight Post';
  scene.background=new T.Color(0x413c72);
  scene.fog=new T.FogExp2(0x615389,.026);
  const sun=new T.DirectionalLight(0xffc592,2);
  sun.position.set(-6,9,4);
  scene.add(new T.HemisphereLight(0xffe5f2,0x9080b7,1.6),sun);
  const settings={...api,scene};
  const owned=[];
  function add(value){owned.push(value);return value;}
  function dispose(){
    while(owned.length)owned.pop().dispose();
    scene.clear();
  }
  let sky,quays,boat,cast,water,lights,regatta;
  try{
    sky=add(buildMailSky(T,settings));
    quays=add(buildQuays(T,settings));
    boat=add(buildMailBoat(T,settings));
    cast=add(mailCast({...settings,boat}));
    water=add(mailWater(settings));
    lights=add(floatingLights(settings));
    if(api.bonus)regatta=add(buildRegatta(T,settings));
  }catch(err){dispose();throw err;}
  const pose=new T.Vector4(),from=pose.clone(),to=pose.clone(),point=new T.Vector3();
  let w=0,h=0,shot='',time=0,cut=0,duration=0,reflection=true;
  function frame(dt){
    const {index:i,phase,sky:progress}=game;
    const key=phase==='arrive'?'sail':phase==='done'?'sky':phase;
    const resize=innerWidth!==w||innerHeight!==h;
    if(resize){
      w=innerWidth;h=innerHeight;
      camera.aspect=w/Math.max(1,h);
      camera.fov=camera.aspect<.7?63:52;
      camera.updateProjectionMatrix();
    }
    if(key!==shot||resize){
      const first=!shot;
      shot=key;
      duration=first||resize||reduced?0:key==='letter'?1.08:key==='sky'||key==='choose'?1.76:1.04;
      cut=0;from.copy(pose);
      if(key==='sail'){
        const center=i===1;
        to.set((i-1)*2.42,center?7:6.1,center?1.44:1.27,center?-.68:-.75);
      }else if(key==='letter'){
        const [x,z]=piers[i];
        to.set(x+(i-1)*(camera.aspect<.7?.38:.13),1.94,z+5.20,-.146);
      }else if(key==='sky'){
        to.set(0,2.32,camera.aspect<.7?10.42:11.65,.066);
      }else to.set(0,3.2,camera.aspect<.7?10.92:8.8,-.135);
      reflection=true;
    }
    const moving=cut<duration;
    cut=Math.min(duration,cut+dt);
    pose.lerpVectors(from,to,duration?smooth(cut/duration):1);
    if(moving&&cut===duration)reflection=true;
    camera.position.set(pose.x,pose.y,pose.z);
    camera.rotation.x=pose.w;
    camera.updateMatrixWorld();
    if(!reduced)time+=dt;
    sky.update(time,game.mask,progress,couriers[game.lead]?.pattern||'bird');
    quays.update(time,game.mask);
    boat.update(time,game.mask);
    cast.update(time,game);
    regatta?.update(time);
    const paper=lights.update(time,game);
    water.update(time,paper,couriers[i]?.tint);
    const tone=renderer.toneMapping,shadow=renderer.shadowMap.needsUpdate;
    try{
      renderer.toneMapping=T.NoToneMapping;
      renderer.shadowMap.needsUpdate=false;
      if(reflection){
        // Capture the new lighting at rest. The courier stays dynamic and
        // has a separate wake shader, so never bake a duplicate into water.
        water.capture(renderer,cut===duration?pose:to,lights.root);
        reflection=false;
      }
      renderer.info.reset();renderer.setRenderTarget(null);
      renderer.clear();renderer.render(scene,camera);
    }finally{
      renderer.shadowMap.needsUpdate=shadow;
      renderer.toneMapping=tone;
    }
  }
  function marker(i){
    const [x,z]=lanes[game.index][i+1];
    point.set(x,.08,z).project(camera);
    return {x:Math.round((1+point.x)*.5*w),y:Math.round((1-point.y)*.5*h)};
  }
  // The sky shader ignores camera translation. Project only its bright knots,
  // once on reveal or resize, for a touch target that follows the drawing.
  function knots(){
    return sky.pins.get(couriers[game.lead].pattern).map(pin=>{
      point.set(pin.x,pin.y,-1).add(camera.position).project(camera);
      return {pin,x:(1+point.x)*.5*w,y:(1-point.y)*.5*h};
    });
  }
  return {frame,marker,dispose,knots,choose:sky.choose,
    get ready(){return cut>=duration&&(game.phase===shot||game.phase==='done'&&shot==='sky');}};
}
