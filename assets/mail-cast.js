import {borrowVega} from './town-scholars.js?v=1';
import * as T from 'three';
import {assembly} from './plaza.js?v=5';
import {createScarfCat} from './scarf-cat.js?v=4';
import {couriers} from './mail-route.js?v=1';

// Three tiny landings. The friends borrow the town's immutable character
// buffers, never its transforms, labels, visitors, tools or movement state.
export const piers=[[-3.45,-9.63],[.91,-19.9],[3.45,-9.63]];
function landing(i){
  const b=assembly(),tint=couriers[i].tint;
  const box=(c,x,y,z,w,h,d)=>b.add(new T.BoxGeometry(w,h,d),c,x,y,z);
  box(0x6c3541,0,.125,0,2.45,.22,1.52);
  for(let j=0;j<8;j++)box(j%2?0xb6653b:0xc67b45,(j-3.5)*.3,.24,0,.288,.08,1.55);
  box(0xe69741,0,.218,.794,2.46,.05,.04);
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      b.add(new T.CylinderGeometry(.11,.13,.635,10),0x55313a,s*1.11,.28,k*.724);
      b.add(new T.CylinderGeometry(.127,.127,.112,10),0xf6af51,s*1.11,.49,k*.724);
      b.add(new T.CylinderGeometry(.131,.12,.072,10),0x1c4949,s*1.11,.596,k*.724);
    }
    box(0x396767,s*.85,.499,-.45,.53,.408,.45);
    box(0xffcf77,s*.85,.663,-.45,.55,.071,.47);
    for(let j=0;j<9;j++){
      const x=s*.85+.146*Math.sin(j*1.81),z=-.45+.15*Math.cos(j*1.81),y=.79+.047*(j%3);
      b.add(new T.IcosahedronGeometry(.139),0x1a745c,x,y-.06,z);
      b.add(new T.IcosahedronGeometry(.084),j%2?tint:0xfff2bc,x,y+.056,z);
    }
  }
  b.add(new T.CylinderGeometry(.49,.49,.012,18).scale(1,1,.68),0x73413a,0,.285,0);
  return b.finish();
}
// A letter satchel, a daisy and a bound atlas echo the three wax seals.
function costume(i){
  const b=assembly(),gold=0xffb044,ivory=0xfff0ba;
  function box(c,x,y,z,w,h,d,a=0,tilt=0){
    b.add(new T.BoxGeometry(w,h,d).rotateZ(a).rotateX(tilt),c,x,y,z);
  }
  if(i===2){
    // Gold foil on the book, and a star on the velvet hat.
    b.add(new T.CylinderGeometry(.461,.47,.084,20),gold,0,2.59,-.009);
    b.add(new T.CylinderGeometry(.608,.604,.027,22),0x6f50ac,0,2.493,-.004);
    for(const [x,y,z,r] of [[0,2.77,.337,.128],[-.189,1.414,.369,.085],[.093,1.27,.368,.052]]){
      b.add(new T.OctahedronGeometry(r).scale(.57,1.51,.28),ivory,x,y,z);
      b.add(new T.OctahedronGeometry(r).scale(1.14,.36,.28),gold,x,y,z);
    }
    box(0x9e5328,.5,1.22,.383,.48,.562,.056,0,-.51);
    box(gold,.5,1.245,.427,.426,.497,.025,0,-.51);
    box(0x176467,.5,1.26,.45,.37,.439,.025,0,-.51);
    box(ivory,.5,1.274,.482,.14,.14,.024,.785,-.51);
    box(0xbd293e,.39,1.038,.59,.054,.145,.021);
  }else if(i===1){
    for(let j=0;j<7;j++){
      const a=j*Math.PI*2/7;
      b.add(new T.SphereGeometry(.064,7,4).scale(.64,1.4,.84).rotateZ(-a),ivory,
        .195+.091*Math.sin(a),1.409+.091*Math.cos(a),.352);
    }
    b.add(new T.SphereGeometry(.065,10,5),gold,.195,1.409,.396);
  }else{
    box(0x763c30,-.005,1.133,.371,.081,.86,.037,-.69);
    box(0x7d3327,-.276,.868,.426,.521,.349,.141,.097);
    box(0xf18c42,-.271,.951,.498,.522,.19,.047,.097);
    box(ivory,-.29,.981,.527,.26,.125,.016,.097);
    b.add(new T.CylinderGeometry(.049,.049,.045,10).rotateX(1.57),0xbf2c37,-.289,.963,.56);
  }
  return b.finish();
}

export function mailCast({scene,boat,actor,traveler,reduced,compact}){
  const lit=new T.MeshLambertMaterial({vertexColors:true,emissive:0x240f13}),ink=new T.MeshBasicMaterial({vertexColors:true});
  const toon=color=>new T.MeshLambertMaterial({color});
  const tabby=createScarfCat(compact,toon);
  const guest=new T.Group(),owned=[lit,ink];
  const take=part=>{
    const mesh=new T.Mesh(part.geometry,part.material.isMeshBasicMaterial?ink:lit);
    mesh.position.copy(part.position);mesh.scale.copy(part.scale);
    for(const child of part.children){
      if(child.isMesh&&['Expression','HairAndHat','Feathers'].includes(child.name))mesh.add(take(child));
    }
    return mesh;
  };
  let head,arm;
  for(const part of traveler.model.children){
    if(!part.isMesh||!['Coat','Face','Sleeve','Boot','Satchel','ScarfEnds'].includes(part.name))continue;
    const clone=take(part);
    if(part===traveler.head)head=clone;
    if(part===traveler.armL)arm=clone;
    guest.add(clone);
  }
  guest.position.set(-.48,.45,.25);guest.scale.setScalar(.70);
  tabby.group.position.set(.57,.45,.1);tabby.group.scale.setScalar(.87);
  boat.root.add(guest,tabby.group);
  const hosts=couriers.map(({id},i)=>{
    const host=actor(id),dock=new T.Group(),body=new T.Group();
    dock.position.set(piers[i][0],0,piers[i][1]);
    const base=landing(i);
    owned.push(base);dock.add(new T.Mesh(base,lit));
    let face,wave;
    const visitor=i===2&&borrowVega(body,host,lit,ink);
    if(visitor){
      face=visitor.head;
      wave=visitor.arm;
    }else if(host)for(const part of host.children){
      if(!part.isMesh||part.userData.residentJob)continue;
      if(i!==2&&!['Coat','Face','Sleeve','Boot'].includes(part.name))continue;
      const clone=take(part);
      if(i===2){
        // Vega's spectacles, hat and book are individual, solid-color parts.
        const basic=part.material.isMeshBasicMaterial;
        clone.material=basic?new T.MeshBasicMaterial({color:part.material.color}):
          new T.MeshLambertMaterial({color:part.material.color,emissive:0x1f1020,side:part.material.side});
        owned.push(clone.material);
        if(![host._armL,host._armR,host._legL,host._legR].includes(part))clone.quaternion.copy(part.quaternion);
        const shoe=part.getObjectByName('ScholarBoot');
        if(shoe)clone.add(take(shoe));
      }else if(part===host._head){face=clone;face.position.y=2;}
      if(part===host._armL)wave=clone;
      body.add(clone);
    }
    if(!visitor){
      const trim=costume(i);
      owned.push(trim);
      body.add(new T.Mesh(trim,lit));
    }
    body.scale.setScalar(i===2?.704:.795);body.position.y=.285;
    dock.add(body);scene.add(dock);
    return {dock,body,face,wave};
  });
  function update(t,game){
    const s=Math.sin(t*1.48),sky=game.sky;
    const gesture=game.phase==='sail'&&!reduced?Math.max(0,1-game.age):0;
    guest.rotation.y=Math.PI+.32+.049*s;
    if(head)head.rotation.set(-.21*sky+.021*s,.14*s,.038*s);
    if(arm)arm.rotation.set(-1.4*gesture,0,-.11-.42*gesture);
    tabby.group.rotation.y=-.69+.135*s-1.74*sky;
    tabby.pose(t,.24+.76*sky,0,reduced);
    for(let i=0;i<3;i++){
      const {body,wave,face}=hosts[i];
      const greeting=game.phase==='letter'&&game.index===i;
      body.rotation.y=(1-i)*(greeting?.21:.31)+.059*s;
      if(wave)wave.rotation.z=-.21-(greeting?1.88+.32*Math.sin(8*t):0);
      if(face){face.rotation.x=.047*s;face.rotation.z=.08*Math.cos(2*t+i);}
    }
  }
  return {update,dispose(){
    guest.removeFromParent();tabby.group.removeFromParent();tabby.dispose();
    hosts.forEach(h=>h.dock.removeFromParent());
    owned.forEach(item=>item.dispose());
  }};
}
