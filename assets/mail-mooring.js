import {assembly} from './plaza.js?v=4';

const navy=0x192944,teal=0x147378,ink=0x35192e,red=0xcb2635,scarlet=0xff4f33;
const gilt=0xffb846,honey=0xffda81,linen=0xfff2c7,snow=0xe0f1ff;
const wax=[0xff5276,0xffb031,0x53dcff];

// Mounted to the original ferry sign. The fittings stay inside its .4 m
// post radius and leave the painted panel at y=1.40–2.04 unobstructed.
export function decorateMooring(T,sign,{compact,winter}){
  const root=new T.Group(),body=assembly(),glass=assembly();
  root.name='Starlight Post · dock lantern';
  const n=compact?8:12;
  const block=(c,x,y,z,w,h,d,angle=0)=>body.add(new T.BoxGeometry(w,h,d).rotateZ(angle),c,x,y,z);
  const collar=(c,y,r,h,b=r)=>body.add(new T.CylinderGeometry(r,b,h,n),c,0,y);
  const rivet=(c,x,y,z,r)=>body.add(new T.CylinderGeometry(r,r,.013,n).rotateX(Math.PI/2),c,x,y,z);
  const jewel=(x,y,z,r)=>body.add(new T.OctahedronGeometry(r).scale(.81,1,.63),gilt,x,y,z);

  collar(navy,.077,.186,.154,.234);
  collar(gilt,.162,.179,.044);
  collar(teal,.244,.127,.137,.179);
  collar(navy,.585,.179,.105,.125);
  collar(gilt,.646,.187,.034);

  // Red enamel box with brass handle, raised flag and a sealed envelope.
  block(navy,0,.691,.018,.531,.063,.377);
  block(red,0,.963,.018,.496,.482,.338);
  block(gilt,0,.742,.018,.514,.034,.347);
  block(ink,0,1.116,.193,.381,.068,.018);
  block(gilt,0,1.154,.207,.402,.029,.06);
  block(ink,0,.936,.193,.377,.247,.022);
  for(const s of [-1,1]){
    block(0xb26444,.084*s,.988,.218,.205,.016,.007,s*.569);
    if(!compact)block(0xc98454,.112*s,.88,.218,.149,.012,.007,-s*.616);
  }
  rivet(red,0,.926,.227,.053);
  jewel(0,.927,.24,.032);
  block(gilt,.291,1.104,.063,.023,.367,.033);
  block(scarlet,.333,1.255,.066,.106,.11,.031);
  block(gilt,.271,.932,.067,.089,.037,.046);
  rivet(gilt,.291,.932,.099,.038);
  block(navy,0,1.212,.017,.541,.061,.394);
  block(teal,0,1.258,.016,.502,.049,.355);
  if(winter)block(snow,0,1.293,.017,.473,.035,.343);

  // A little gabled lantern. Each seal on the rail corresponds to one
  // destination on the canal, in the same order as the three cabin lights.
  collar(navy,2.039,.07,.092);
  block(navy,0,2.108,0,.648,.062,.234);
  block(gilt,0,2.147,0,.63,.021,.229);
  block(teal,0,2.236,0,.578,.167,.19);
  block(navy,0,2.326,0,.618,.042,.219);
  for(const s of [-1,1]){
    block(navy,s*.135,2.487,0,.038,.325,.229);
    block(teal,s*.106,2.698,0,.279,.059,.347,-s*.527);
    block(gilt,s*.106,2.678,.176,.282,.018,.014,-s*.527);
    if(winter)block(snow,s*.104,2.736,0,.272,.031,.323,-s*.527);
    for(let i=0;i<3;i++)block(i===1?honey:gilt,s*(.249-.028*i),2.515-.062*i,0,.22-.049*i,.051,.075,s*.365);
  }
  block(navy,0,2.63,0,.361,.045,.275);
  jewel(0,2.818,0,.079);
  const spans=[];
  let count=0;
  function pane(shape,x,y,z){
    const end=count+shape.attributes.position.count;
    glass.add(shape,linen,x,y,z);spans.push([count,end]);count=end;
  }
  pane(new T.BoxGeometry(.238,.274,.208),0,2.488,0);
  jewel(0,2.489,.114,.074);
  for(let i=0;i<3;i++){
    const x=.191*(i-1);
    rivet(gilt,x,2.235,.098,.083);
    pane(new T.CylinderGeometry(.067,.067,.023,n).rotateX(Math.PI/2),x,2.235,.115);
  }
  pane(new T.BoxGeometry(.351,.224,.019),0,.936,.206);

  const frame=new T.Mesh(body.finish(),new T.MeshLambertMaterial({vertexColors:true}));
  const lenses=new T.Mesh(glass.finish(),new T.MeshBasicMaterial({vertexColors:true}));
  root.add(frame,lenses);sign.add(root);
  const colors=lenses.geometry.attributes.color,tint=new T.Color();
  let last=-1;
  function update(mask,night){
    const state=(mask&7)|(night?8:0);
    if(last===state)return;
    last=state;
    frame.material.emissive.setHex(night?0x311322:0);
    for(let i=0;i<spans.length;i++){
      const [start,end]=spans[i];
      if(i===0)tint.setHex(night?0xffed93:0xffd367);
      else if(i===4)tint.setHex(night?0xe1b582:linen);
      else tint.setHex(state&(1<<(i-1))?wax[i-1]:0x253156);
      for(let v=start;v<end;v++)colors.setXYZ(v,tint.r,tint.g,tint.b);
    }
    colors.needsUpdate=true;
  }
  update(0,false);
  return {root,update,dispose(){
    root.removeFromParent();
    for(const mesh of root.children){mesh.geometry.dispose();mesh.material.dispose();}
    root.clear();
  }};
}
