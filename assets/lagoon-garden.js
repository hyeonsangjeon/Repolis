// Up to seven tiny gardens on cork pontoons. Batch each garden, bird body, and
// pair of shared wings independently so the whole flock can keep moving.
import * as T from 'three';
import {assembly} from './plaza.js?v=5';

const {sin,cos,PI}=Math,tau=2*PI;
const cream=0xffedc0,honey=0xffbb38,petal=0xfff7de,umber=0x6c3340,ink=0x201931;
const paint=[
  [0x508eff,0x184383,0x71d6ff,0xf53e33],
  [0xff9341,0xb84632,0xffd876,0x1f795b],
  [0x4aceb0,0x266976,0xa6e8ae,0x6450a8],
  [0xf45467,0x80183b,0xff9b74,0xffc440],
  [0xffd034,0xba5a2d,0xffec74,0x1768ad],
  [0xaf7adb,0x563588,0xe1c0ff,0x007162],
  [0x9f5935,0x3e2b27,0xf5b367,0xf18572]
];

function clay(compact){
  const b=assembly(),segments=compact?10:16;
  function oval(c,x,y,z,w,h,d,roll=0,tilt=0){
    b.add(new T.SphereGeometry(1,segments,compact?6:10).scale(w,h,d).rotateZ(roll).rotateX(tilt),c,x,y,z);
  }
  function box(c,x,y,z,w,h,d,angle=0){
    b.add(new T.BoxGeometry(w,h,d).rotateZ(angle),c,x,y,z);
  }
  function ring(c,x,y,z,r,t,h,n=segments){
    b.add(new T.CylinderGeometry(r,t,h,n),c,x,y,z);
  }
  function pearl(c,x,y,z,w,h=w,d=w){
    b.add(new T.IcosahedronGeometry(1).scale(w,h,d),c,x,y,z);
  }
  return {oval,box,ring,pearl,add:b.add,finish:b.finish};
}

function plumage(index,compact){
  const [cap,tip,light,scarf]=paint[index];
  const {oval,pearl,add,finish}=clay(compact);
  // A little tuft, folded neckerchief and soft feathered cheeks.
  oval(cap,0,.01,.008,.413,.43,.392);
  oval(cream,0,-.057,.152,.38,.336,.282);
  oval(cap,0,.338,.043,.529,.475,.456);
  oval(cream,0,.213,.243,.49,.357,.267);
  for(const s of [-1,1]){
    oval(cream,s*.21,.307,.322,.211,.234,.165,-s*.47);
    oval(ink,s*.209,.306,.495,.056,.074,.038);
    oval(0xffffff,s*.197,.334,.527,.019,.022,.009);
    oval(0xff8175,s*.31,.202,.447,.073,.037,.018,s*.08);
    oval(cap,s*.089,.805,.019,.061,.16,.065,-s*.79);
    oval(tip,s*.09,-.227,-.328,.109,.294,.069,s*.2,.83);
    oval(0xf49035,s*.131,-.375,.116,.09,.061,.124);
  }
  if(index===3)oval(cap,0,.761,.023,.18,.282,.153,.42);
  if(index===5)for(const s of [-1,1]){
    oval(tip,s*.255,.32,.449,.19,.193,.044);
    oval(cream,s*.255,.32,.48,.147,.153,.047);
    oval(ink,s*.245,.318,.525,.084,.091,.04);
    oval(0xffffff,s*.217,.353,.561,.025,.025,.014);
  }
  if(index===6)for(const s of [-1,1])oval(tip,s*.34,.312,.38,.162,.06,.068,s*.28);
  oval(light,-.061,.724,.263,.128,.048,.061,.14,.56);
  oval(light,.101,.679,.297,.06,.03,.061,-.33,.56);
  add(new T.ConeGeometry(.114,.18,5).rotateX(PI/2),honey,0,.208,.566);
  add(new T.ConeGeometry(.076,.124,5).rotateX(PI/2+.46),0xea7522,0,.155,.55);
  oval(scarf,0,-.039,.014,.433,.096,.421);
  oval(scarf,.242,-.134,.38,.079,.165,.046,.27);
  oval(scarf,.319,-.117,.34,.074,.166,.047,.68);
  pearl(honey,.22,-.043,.418,.083);
  pearl(cream,.213,-.016,.482,.026);
  return finish();
}
function wing(index,compact){
  const {oval,finish}=clay(compact),[cap,tip,light]=paint[index];
  for(let i=0;i<3;i++)oval(tip,.293+i*.061,.03+i*.067,-.03-i*.057,.29,.101,.115,.25+i*.24);
  oval(cap,.24,.1,.012,.337,.213,.133,.52);
  oval(light,.143,.167,.087,.128,.063,.066,.68);
  return finish();
}
export function songbird(index,compact,material){
  const root=new T.Group(),body=new T.Mesh(plumage(index,compact),material);
  const geometry=wing(index,compact);
  root.add(body);
  const wings=[-1,1].map(s=>{
    const mesh=new T.Mesh(geometry,material);
    mesh.scale.x=s;mesh.position.set(.32*s,.043,0);root.add(mesh);return mesh;
  });
  function flap(t,air){
    const angle=air?-.19+.83*sin(t*16.3+index): -1.34+.13*sin(t*2.66+index);
    wings[0].rotation.z=-angle;wings[1].rotation.z=angle;
  }
  return {root,flap};
}

const colors=[
  [0xff5480,0xaf385f,0xffa4ba,0xc7364c],
  [0xffbb35,0x96502b,0xffe572,0xf4782c],
  [0x4eaeef,0x305c9d,0xb8e3ff,0x8370cf],
  [0x34afa1,0x215353,0x7ae4ac,0xffcf57],
  [0xad71eb,0x502771,0xd5c9ff,0xea6e9c],
  [0xed7541,0x9f353d,0xffd2ae,0x40f7e2],
  [0x137490,0x194470,0x61d9ec,0xfbb743]
];
function garden(index,compact){
  const [main,shade,light,bloom]=colors[index];
  const {add,oval,ring,box,pearl,finish}=clay(compact);
  ring(0x623141,0,.091,0,1.59,1.416,.34,24);
  ring(0xb26233,0,.277,0,1.573,1.601,.154,24);
  ring(honey,0,.177,0,1.614,1.614,.044,24);
  ring(0x23656b,0,.373,0,1.604,1.61,.113,24);
  ring(cream,0,.463,0,1.62,1.629,.094,24);
  ring(0x36795a,0,.56,0,1.505,1.589,.12,24);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    pearl(i%2?cream:honey,sin(a)*1.591,.294,cos(a)*1.591,.068);
    pearl(0x286850,sin(a)*1.15,.75,cos(a)*1.15,.45,.284,.446);
    pearl(i%2?0x669f4b:0x4c965e,sin(a)*1.26,.875,cos(a)*1.26,.276,.19,.283);
  }
  for(let i=0;i<(compact?15:26);i++){
    const a=2.4*i,r=1.14+.18*cos(8.2*i),x=sin(a)*r,z=cos(a)*r;
    const y=1.04+.087*sin(i*9.77),c=[bloom,cream,light,main][i%4];
    for(let j=0;j<5;j++)pearl(c,x+sin(j*tau/5)*.095,y+.078*cos(j*tau/5),z+.05*cos(j*tau/5),.085,.075,.088);
    pearl(honey,x,y+.025,z+.072,.068);
  }
  // A copper birdhouse with a round window, arched trim and a colour-coded roof.
  box(0xa45535,0,.918,0,.294,.783,.265);
  box(umber,0,1.194,0,1.475,.16,1.19);
  box(honey,0,1.275,0,1.465,.078,1.19);
  box(0xffd18a,0,1.805,0,1.231,1.005,1.09);
  box(cream,0,2.271,0,.868,.868,1.082,PI/4);
  for(let i=-3;i<=3;i++)box(0xe5a15b,i*.158,1.799,.55,.012,.974,.012);
  for(const s of [-1,1]){
    const a=-s*.757;
    box(shade,s*.43,2.54,0,1.326,.197,1.428,a);
    box(main,s*.43,2.629,0,1.301,.177,1.471,a);
    box(light,s*.444,2.603,.742,1.248,.069,.051,a);
    box(0xc37441,s*.56,1.83,.57,.089,1.059,.092);
    for(let i=0;i<3;i++)box(shade,s*(.166+i*.272),2.973-i*.253,0,.036,.082,1.423,a);
    pearl(cream,s*.884,2.181,.62,.083,.118,.083);
    pearl(honey,s*.88,2.081,.62,.049);
  }
  for(const [c,r,z] of [[shade,.393,.576],[main,.355,.601],[honey,.314,.631],[ink,.274,.656]]){
    add(new T.CylinderGeometry(r,r,.048,24).rotateX(PI/2),c,0,1.927,z);
  }
  oval(0xb75633,0,1.535,.753,.101,.081,.211);
  pearl(honey,0,1.544,.942,.083);
  box(shade,0,3.148,0,.087,.429,.091);
  if(index===0){
    for(const s of [-1,1]){
      oval(0xff3d65,s*.091,3.35,0,.116,.171,.086,-.634*s);
      pearl(0xffb7bd,s*.106,3.412,.08,.03);
    }
  }else if(index===1){
    for(let i=0;i<8;i++)pearl(0xff9427,.203*sin(i*PI/4),3.389+.203*cos(i*PI/4),0,.07);
    oval(honey,0,3.389,0,.172,.175,.094);
  }else if(index===3){
    oval(light,0,3.38,0,.145,.286,.064,-.62);
    box(cream,0,3.38,.061,.02,.47,.02,-.62);
  }else if(index===4){
    add(new T.TorusGeometry(.187,.073,6,18,4.2).rotateZ(1.04),cream,0,3.38,0);
    pearl(honey,.105,3.4,0,.073);
  }else if(index===5){
    oval(honey,0,3.37,0,.208,.206,.074);
    for(let i=0;i<3;i++)box(i===1?bloom:cream,0,3.25+i*.07,.086,.529-.084*i,.044,.025);
  }else if(index===6){
    for(let j=0;j<2;j++)for(let i=0;i<5;i++)pearl(j?cream:light,(i-2)*.093,3.31+.12*j+.045*sin(i*1.7),0,.072);
  }else{
    for(let i=0;i<5;i++)box(light,.113*sin(i*tau/5),3.38+.113*cos(i*tau/5),0,.129,.244,.091,-i*tau/5);
    pearl(cream,0,3.38,.006,.152);
  }
  return finish();
}

export function floatingGardens(api,flock){
  const {group,camera,compact,reduced}=api;
  const material=new T.MeshLambertMaterial({vertexColors:true,emissive:0x211322,fog:false});
  const birds=paint.slice(0,flock.capacity).map((_,i)=>songbird(i,compact||i>=3,material));
  const circles=clay(true);
  for(let i=0;i<3;i++)circles.add(new T.TorusGeometry(1.79+i*.204,.016,3,44).rotateX(PI/2),i?0x8dc8c4:0xffda98,0,.019,0);
  const ripple=circles.finish(),gloss=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.51,depthWrite:false});
  const gardens=birds.map((_,i)=>{
    const base=new T.Mesh(garden(i,compact||i>=3),material),ring=new T.Mesh(ripple,gloss);
    group.add(base,ring,birds[i].root);return {base,ring};
  });
  const aim=new T.Vector3();
  let lane,height,ratio,scale,count;
  function arrange(){
    ratio=camera.aspect;count=flock.count;
    // Reserve the top and the lower fifth for copy. Meter in screen space
    // so an entire crossing survives rotation at any point in the flight.
    height=Math.max(12.3,13.56/ratio);
    const distance=height*1.169;
    lane=Math.min(height*1.36/count,height*ratio*.985/count);
    scale=Math.min(1.28,Math.max(.86,height*.078),lane*.274);
    camera.fov=46.32;
    camera.position.set(0,.238*height,distance);
    camera.rotation.set(-.017,0,0);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function frame(t){
    if(ratio!==camera.aspect||count!==flock.count)arrange();
    for(let i=0;i<birds.length;i++){
      const {base,ring}=gardens[i],bird=birds[i];
      base.visible=ring.visible=i<count;
      if(i>=count){bird.root.visible=false;continue;}
      const drift=reduced?0:sin(t*1.44+i*1.93);
      base.position.set((i-(count-1)/2)*lane,.038*drift,0);
      base.scale.setScalar(scale);
      base.rotation.y=((count-1)/2-i)*.117+drift*.016;
      ring.position.x=base.position.x;ring.scale.setScalar((1+.044*drift)*scale);
      const {x,y,fall,turn}=flock.position(i);
      const target=i===flock.target;
      const revealed=flock.phase==='reveal'&&target;
      const fly=flock.phase==='fly'&&!reduced;
      const waiting=flock.phase==='meet';
      // The larger bird can now start at either edge of a portrait screen.
      const size=Math.min(1.83,height*.108,lane*.53)*(waiting&&target?1.25:1);
      const level=height*(revealed?.321:.326+y*.145)+(reduced?0:.086*cos(t*2.488+i));
      bird.root.position.set((x+1-(count-1)/2)*lane,level*(1-fall)+1.92*scale*fall,.385+.42*fall);
      bird.root.scale.setScalar(size*(1-.93*fall));
      // Keep the scarf visible at crowded crossings. Move the target along
      // its view ray and scale by the same factor to preserve the silhouette.
      if(fly&&target&&count>3){
        bird.root.position.lerp(camera.position,.108);
        bird.root.scale.multiplyScalar(.892);
      }
      bird.root.rotation.set(.015+.284*fall,turn*.7+.095*drift,-.126*turn+.061*drift);
      bird.root.visible=fall<1;
      bird.flap(t,fly||revealed&&!reduced);
    }
  }
  function pin(i){
    if(count!==flock.count||ratio!==camera.aspect)arrange();
    aim.set((i-(count-1)/2)*lane,1.64*scale,0).project(camera);
    return {x:(aim.x+1)*50,y:(1-aim.y)*50};
  }
  arrange();
  return {frame,pin};
}
