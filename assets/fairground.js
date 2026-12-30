// The painted wheel is divided at real joints: a stationary frame, one
// rotating rim, eight free-hanging gondolas and their shared string of lights.
const {cos,sin,PI}=Math,TAU=2*PI;
const jade=0x147e80,ink=0x16344a,blue=0x209697,cream=0xffefd3,
  gold=0xf5ad33,amber=0xd57421,lemon=0xffda66,red=0xc92842,rose=0xff745e,
  wood=0x834434,oak=0xc48050,foliage=0x268562;

// Reuse the same few low-poly stamps across all carriages and fittings.
export function workshop(T,compact){
  const parts={
    box:new T.BoxGeometry(),gem:new T.OctahedronGeometry(),
    oval:new T.SphereGeometry(1,compact?10:14,compact?6:8),
    bead:new T.SphereGeometry(1,compact?6:7,3),
    tube:new T.CylinderGeometry(1,1,1,compact?5:7),
    coin:new T.CylinderGeometry(1,1,1,compact?22:36),
    taper:new T.CylinderGeometry(1,.76,1,8).rotateY(PI/8),
    cap:new T.CylinderGeometry(.15,1,1,8).rotateY(PI/8),
    ring:new T.TorusGeometry(1,.022,compact?5:6,compact?56:72),
    edge:new T.TorusGeometry(1,.009,4,compact?48:64)
  };
  const m=new T.Matrix4(),normal=new T.Matrix3(),p=new T.Vector3(),q=new T.Quaternion(),
    scale=new T.Vector3(),euler=new T.Euler(),tint=new T.Color();
  const pos=[],nor=[],col=[],idx=[];
  function put(part,color,x,y,z,w,h=w,d=w,roll=0,pitch=0,yaw=0){
    tint.setHex(color&0xffffff);
    // The enamel dial catches the light even under the evening sky.
    if(color>0xffffff)tint.multiplyScalar(2.12);
    append(parts[part],x,y,z,w,h,d,roll,pitch,yaw,null);
  }
  // Append vertex-painted geometry to this kit's existing draw. The town
  // library keeps ownership of the source, including its packed attributes.
  function stamp(g,x=0,y=0,z=0,yaw=0,size=1){
    if(!g)return false;
    append(g,x,y,z,size,size,size,0,0,yaw,g.attributes.color);
    return true;
  }
  function append(g,x,y,z,w,h,d,roll,pitch,yaw,paint){
    const {position,normal:n}=g.attributes,base=pos.length/3;
    m.compose(p.set(x,y,z),q.setFromEuler(euler.set(pitch,yaw,roll,'ZXY')),scale.set(w,h,d));
    normal.getNormalMatrix(m);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(m);
      pos.push(p.x,p.y,p.z);
      p.fromBufferAttribute(n,i).applyNormalMatrix(normal);
      nor.push(p.x,p.y,p.z);
      if(paint)col.push(paint.getX(i),paint.getY(i),paint.getZ(i));
      else col.push(tint.r,tint.g,tint.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(base+i);
    else for(let i=0;i<position.count;i++)idx.push(base+i);
  }
  function batch(parent,name,mat,cast=false){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(idx);
    pos.length=nor.length=col.length=idx.length=0;
    const mesh=new T.Mesh(g,mat);
    mesh.name=name; mesh.castShadow=cast; mesh.receiveShadow=true;
    parent.add(mesh);
  }
  return {put,stamp,batch,dispose(){for(const g of Object.values(parts))g.dispose();}};
}

function carriage(put,paint){
  put('tube',ink,0,-.32,0,.102,.64,.102);
  put('bead',gold,0,-.46,0,.22,.17,.22);
  // Crown, brass gutter and a scalloped, striped canopy.
  put('cap',paint,0,-.82,0,1.61,.68,1.61);
  put('tube',gold,0,-1.16,0,1.57,.11,1.57);
  put('bead',0x1ffe699,0,-1.408,0,.244,.231,.244);
  for(let j=0;j<8;j++){
    const a=TAU*j/8,x=sin(a),z=cos(a);
    put('bead',j%2?paint:cream,x*1.37,-1.22,z*1.37,.62,.23,.094,0,0,a);
    put('box',j%2?paint:cream,x*1.17,-1.81,z*1.17,.105,1.18,.106,0,0,a);
    put('box',cream,x*1.23,-2.19,z*1.23,1.03,.111,.101,0,0,a);
    if(j%4)put('gem',gold,x*1.151,-2.542,z*1.151,.121,.134,.062,0,0,a);
  }
  put('taper',paint,0,-2.57,0,1.43,.798,1.43);
  put('taper',gold,0,-2.957,0,1.12,.137,1.12);
  put('tube',wood,0,-2.203,0,1.284,.101,1.284);
  put('tube',cream,0,-2.168,0,1.371,.079,1.371);
  for(const s of [-1,1]){
    put('gem',gold,0,-2.58,1.196*s,.369,.342,.136);
    put('gem',cream,0,-2.548,1.299*s,.162,.171,.064);
  }
}

function sun(put,y,z){
  // Keep the enamel face on the stationary axle so it watches the square.
  for(let j=0;j<16;j++){
    const a=j*TAU/16;
    put('gem',j%2?0x1ffa323:0x1ffcc51,cos(a)*3.19,y+sin(a)*3.19,z,.58,j%2?1.06:1.57,.35,a-PI/2);
  }
  for(const [offset,radius,tone] of [[0,3.06,ink],[.27,2.92,amber],[.41,2.79,lemon],[.54,2.62,gold]]){
    put('coin',tone,0,y,z+offset,radius,.35,radius,0,PI/2);
  }
  put('oval',0x1ffd45a,0,y,z+.63,2.49,2.49,.41);
  for(const s of [-1,1]){
    put('oval',ink,s*.93,y+.16,z+1.01,.203,.304,.085);
    put('bead',cream,s*.93-.048,y+.25,z+1.083,.069,.079,.042);
    put('oval',rose,s*1.46,y-.38,z+.959,.398,.21,.102);
  }
  for(let j=-2;j<=2;j++){
    const a=j*.331;
    put('box',wood,sin(a)*.52,y-.123-cos(a)*.52,z+1.047,.201,.091,.07,a);
  }
}

function platform(put,r,h,axle,compact){
  put('coin',jade,0,.19,0,r*.686,.38,r*.686);
  put('coin',gold,0,.397,0,r*.677,.075,r*.677);
  put('coin',0xbc7455,0,.464,0,r*.655,.072,r*.655);
  put('coin',cream,0,.492,0,8.957,.045,8.957);
  put('coin',jade,0,.51,0,8.68,.031,8.68);
  for(let i=0;i<24;i++){
    const a=i*TAU/24,x=sin(a),z=cos(a);
    put('gem',i%2?amber:lemon,x*9.687,.505,z*9.687,.699,.029,.521,0,0,a);
    put('gem',i%2?blue:cream,x*6.146,.531,z*6.146,.729,.036,i%2?1.372:2.177,0,0,a);
  }
  put('coin',gold,0,.54,0,5.129,.03,5.129);
  put('coin',red,0,.555,0,4.81,.025,4.81);
  put('coin',amber,0,.57,0,3.35,.02,3.35);
  const entry=r*.58;
  put('box',wood,0,.545,entry,7.4,.69,4.4);
  // Two enamel borders on the red ticket queue carpet.
  put('box',red,0,.952,entry,2.937,.02,4.392);
  for(const edge of [-1,1])put('box',gold,edge*1.358,.973,entry,.074,.011,4.388);
  for(let k=0;k<12;k++)put('box',k%2?oak:0xd59461,0,.912,entry-2.017+k*.367,7.34,.058,.346);
  put('box',red,0,.552,entry+2.253,6.83,.587,.049);
  for(const edge of [-1,1])put('box',gold,0,.552+edge*.262,entry+2.288,6.83,.078,.042);
  for(let j=-5;j<=5;j++)put('gem',j%2?lemon:cream,.55*j,.54,entry+2.305,.116,.169,.039);
  for(const s of [-1,1]){
    const x=3.58*s;
    // Low planted crescents outside the raised deck leave the gates free.
    for(let j=0;j<6;j++){
      const a=.767+j*.118,u=sin(a)*s*10.018,v=cos(a)*10.018;
      put('bead',j%2?0x14694c:foliage,u,.673,v,.818,.51,.788);
      for(const k of [-1,1]){
        put('gem',j%2?rose:cream,u+k*.241,1.098,v+.158,.247,.232,.223);
        put('gem',gold,u+k*.241,1.249,v+.216,.103,.083,.118);
      }
    }
    put('box',jade,x,1.32,entry,.192,.83,4.19);
    put('box',gold,x,1.762,entry,.279,.096,4.246);
    for(let j=-2;j<=2;j++){
      put('box',ink,x,1.41,entry+j,.219,1.05,.224);
      put('bead',gold,x,2.003,entry+j,.141);
    }
    for(const z of [axle,-axle]){
      const dx=s*r*.52,angle=Math.atan2(dx,h-.4),len=Math.hypot(dx,h-.4);
      put('tube',jade,dx/2,(h+.4)/2,z,.574,len,.574,angle);
      put('tube',cream,dx/2,(h+.4)/2,z+Math.sign(z)*.551,.105,len,.105,angle);
      for(const f of [.21,.54,.812])put('tube',gold,dx*f,h-(h-.4)*f,z,.636,.274,.636,angle);
      put('tube',ink,dx,.98,z,.881,1.017,.881);
      put('tube',gold,dx,1.51,z,.903,.16,.903);
      put('tube',jade,dx,.649,z,1.123,.237,1.123);
      if(z<0)continue;
      // Flowers sit on the old footings, never in the boarding lane.
      const count=compact?6:11;
      for(let j=0;j<count;j++){
        const a=TAU*j/count,u=dx+.88*cos(a),v=z+.88*sin(a);
        put('bead',j%2?foliage:0x126c5b,u,.88,v,.479,.428,.453);
        put('gem',[rose,lemon,cream][j%3],u,1.232,v,.255,.201,.255);
      }
    }
  }
  put('tube',ink,0,h,0,1.13,axle*2+1.14,1.13,0,PI/2);
  sun(put,h,axle+1.1);
}

export function buildFairground(T,root,material,r,h,axle,compact){
  const kit=workshop(T,compact),{put,batch}=kit;
  const wheel=new T.Group(),cabs=[];
  wheel.position.y=h; root.add(wheel);
  platform(put,r,h,axle,compact);
  batch(root,'SunGarden',material,true);
  const paints=[0xe9414c,0x168989,0xea8534,0x418cd9,0xd9376b,0x309c70,0xe89b28,0xa257b7];
  for(let j=0;j<paints.length;j++){
    const a=j*TAU/paints.length,cab=new T.Group();
    cab.position.set(cos(a)*r,sin(a)*r,0);
    wheel.add(cab); cabs.push(cab);
    carriage(put,paints[j]);
    batch(cab,'EnamelCabin',material);
  }
  for(const z of [axle,-axle]){
    put('ring',jade,0,0,z,r);
    put('edge',gold,0,0,z+Math.sign(z)*.306,r);
    put('edge',blue,0,0,z,r*.858);
    for(let i=0;i<8;i++){
      const a=i*TAU/8,x=cos(a),y=sin(a);
      put('tube',cream,x*r/2,y*r/2,z,.147,r,.147,a-PI/2);
      if(z>0)put('tube',gold,x*r,y*r,0,.189,2*axle,.189,0,PI/2);
      for(const s of [-1,1]){
        const b=a+s*PI/8,u=cos(b)*r*.858-x*r,v=sin(b)*r*.858-y*r;
        put('tube',gold,x*r+u*.5,y*r+v*.5,z,.09,Math.hypot(u,v),.09,Math.atan2(-u,v));
      }
      put('gem',jade,x*r*.86,y*r*.86,z,.562,.718,.225,a-PI/2);
    }
  }
  batch(wheel,'EnamelWheel',material);
  // One animated opacity for both crowns, including the small inner jewels.
  const bulbMat=new T.MeshBasicMaterial({color:0xffe7a3,transparent:true,opacity:.85});
  for(const z of [axle,-axle]){
    for(let i=0;i<32;i++){
      const a=i*TAU/32,w=Math.sign(z);
      put('bead',cream,cos(a)*r,sin(a)*r,z+w*.424,i%4?.245:.419);
      if(i%4===0)put('gem',cream,cos(a)*r*.86,sin(a)*r*.86,z+w*.26,.244,.334,.176,a-PI/2);
    }
  }
  batch(wheel,'WheelLights',bulbMat);
  kit.dispose();
  return {wheel,cabs,bulbMat};
}
