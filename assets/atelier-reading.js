// The chair is part of the existing room batch. Only the open book and
// its turning leaf need their own draw calls, and only while reading.
export function installReadingChair(kit,A){
  const x=3.18,z=-4.18,yaw=-.12,c=Math.cos(yaw),s=Math.sin(yaw);
  A.readingChair={x,z,yaw,radius:1.59};
  const wood=0x643727,brass=0xe4aa57,seat=0xb74c37,edge=0xe88853,velvet=0x8e332b;
  function part(shape,u,y,v,w,h,d,color,rz=0,rx=0){
    shape(x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,rz,rx,yaw);
  }
  const {box,oval,tube,pool}=kit;
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      part(tube,side*.79,.22,end*.65,.112,.078,.42,wood);
      part(tube,side*.79,.069,end*.65,.089,.087,.09,brass);
    }
    part(box,side*.88,.71,0,.31,.79,1.76,velvet);
    part(tube,side*.88,1.12,0,.19,.19,1.88,seat,0,Math.PI/2);
    part(oval,side*.88,1.12,.94,.155,.15,.042,edge);
    part(oval,side*.88,1.12,.978,.042,.042,.023,brass);
    part(oval,side*.86,1.61,-.59,.193,.77,.287,seat,0,-.12);
    for(let i=0;i<5;i++)part(oval,side*.864,.48+.123*i,.882,.026,.026,.024,brass);
  }
  part(box,0,.381,0,1.99,.18,1.76,wood);
  part(box,0,.49,0,1.97,.052,1.74,brass);
  part(box,0,.637,.12,1.52,.28,1.6,seat);
  part(box,0,.70,.12,1.53,.035,1.62,edge);
  part(box,0,1.478,-.715,1.85,1.81,.405,velvet,0,-.12);
  part(oval,0,2.33,-.808,.967,.364,.234,seat);
  for(let i=-1;i<=1;i++){
    part(oval,i*.44,2.12,-.56,.04,.04,.047,brass);
    part(oval,i*.44,1.635,-.51,.04,.04,.047,brass);
  }
  pool(x,.028,z,2.04,2.02,0x290c0c,.84,-Math.PI/2);
  pool(x,.782,z+.31,.73,.65,0x4a1313,.6,-Math.PI/2);
}

// All the gilt, linen, binding, and page markings live in one vertex-colored mesh.
function openBook(T,mesh){
  const pos=[],norm=[],colors=[],color=new T.Color(),cube=new T.BoxGeometry();
  const p=new T.Vector3(),n=new T.Vector3(),axis=new T.Vector3(0,0,1);
  const {position,normal}=cube.attributes;
  function block(x,y,z,w,h,d,tint,angle=0){
    color.setHex(tint);
    for(const index of cube.index.array){
      p.fromBufferAttribute(position,index);p.set(p.x*w,p.y*h,p.z*d).applyAxisAngle(axis,angle);
      n.fromBufferAttribute(normal,index).applyAxisAngle(axis,angle);
      pos.push(p.x+x,p.y+y,p.z+z);norm.push(n.x,n.y,n.z);colors.push(color.r,color.g,color.b);
    }
  }
  const gold=0xffcd6c,cloth=0x185451;
  for(const s of [-1,1]){
    const a=s*.205;
    const strip=(u,y,z,w,h,d,tint)=>block(s*(u*Math.cos(a)-y*Math.sin(.205)),u*Math.sin(.205)+y*Math.cos(a),z,w,h,d,tint,a);
    strip(.34,0,0,.688,.058,.891,cloth);
    strip(.332,.068,0,.634,.082,.824,0xffe2a0);
    strip(.332,.115,0,.634,.016,.831,0xffefcd);
    for(const edge of [-1,1]){
      strip(.34,-.033,edge*.388,.55,.012,.012,gold);
      strip(.34+edge*.275,-.033,0,.012,.012,.78,gold);
    }
    // A small foil compass stamped into each cover, facing away from the reader.
    for(let j=0;j<16;j++){
      for(const k of [-1,j,j+1]){
        const r=k<0?0:k%2?.056:k%4?.109:.178,t=k*Math.PI/8;
        const u=s*.34+Math.cos(t)*r;
        pos.push(u*Math.cos(a)+.034*Math.sin(a),u*Math.sin(a)-.034*Math.cos(a),Math.sin(t)*r);
        norm.push(Math.sin(a),-Math.cos(a),0);
        color.setHex(j%2?0xf7ad4d:0xffe29c);
        colors.push(color.r,color.g,color.b);
      }
    }
    for(let i=0;i<7;i++)strip(.32,.126,-.285+.092*i,i%3===1?.358:.463,.008,.017,0x965945);
  }
  block(0,.006,0,.091,.087,.91,0x123432);
  for(const j of [-1,1])block(0,.006,j*.30,.095,.093,.04,gold);
  block(-.077,.093,-.474,.061,.014,.222,0xc24738);
  cube.dispose();
  const geometry=new T.BufferGeometry();
  for(const [key,data] of Object.entries({position:pos,normal:norm,color:colors}))geometry.setAttribute(key,new T.Float32BufferAttribute(data,3));
  const book=mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}));
  book.name='AtelierStorybook';
  const leaf=mesh(new T.PlaneGeometry(.608,.796,9,1),new T.MeshLambertMaterial({color:0xffefc4,side:T.DoubleSide}));
  leaf.name='AtelierTurningPage'; leaf.frustumCulled=false; book.add(leaf);
  const attr=leaf.geometry.attributes.position;
  attr.setUsage(T.DynamicDrawUsage);
  function turn(f){
    leaf.visible=f>0&&f<1;
    if(!leaf.visible)return;
    const theta=.205+(Math.PI-.41)*f,bow=.126*Math.sin(f*Math.PI);
    for(let i=0;i<attr.count;i++){
      const u=i%10/9,curve=bow*Math.sin(Math.PI*u);
      attr.setXYZ(i,.61*u*Math.cos(theta)-curve*Math.sin(theta),.137+.61*u*Math.sin(theta)+curve*Math.cos(theta),i<10?.40:-.40);
    }
    attr.needsUpdate=true;leaf.geometry.computeVertexNormals();
  }
  function pose(time,head,left,right){
    const breath=Math.sin(time*1.91),t=(time+2.1)%6.6,u=Math.max(0,Math.min(1,(t-4.9)/1.31));
    const f=u*u*(3-2*u),lift=Math.sin(f*Math.PI);
    head.rotation.set(.28+.03*breath-.055*lift,.091*Math.sin(time*1.17),.026*Math.sin(time*.86));
    left.rotation.set(-1.055,0,-.257);
    right.rotation.set(-1.055-.45*lift,-.38*lift,.257-.25*lift);
    book.position.set(0,1.196+.009*breath,.714);book.rotation.x=-.86+.021*breath;
    turn(f);
  }
  book.visible=false;return {book,pose};
}

// Keep the borrowed book next to the traveller, outside the model cloned
// for the Atelier and Undercroft. One copy serves every garden visit.
export function createGardenReader(T,player,{model,head,armL,armR}){
  const {book,pose}=openBook(T,(geometry,material)=>new T.Mesh(geometry,material));
  const stand=new T.Group();
  stand.add(book); player.add(stand);
  let time=0;
  return {
    read(dt,reduced){
      time=reduced?0:time+dt;
      stand.position.copy(model.position); stand.rotation.copy(model.rotation);
      book.visible=model.visible; pose(time,head,armL,armR);
    },
    close(){
      time=0; book.visible=false;
      for(const part of [head,armL,armR])part.rotation.set(0,0,0);
    }
  };
}

export function createReadingNook(T,A,mesh){
  const {book,pose}=openBook(T,mesh),head=A.avatar.getObjectByName('Face'),bag=A.avatar.getObjectByName('Satchel');
  A.avatar.add(book);
  const chair=A.readingChair,eye=new T.Vector3(),target=new T.Vector3();
  const focus=new T.Vector3(),start=new T.Vector3(),startRotation=new T.Quaternion();
  const lookRotation=new T.Quaternion(),view=new T.Matrix4(),up=new T.Vector3(0,1,0);
  const smooth=n=>n*n*(3-2*n);
  let mode='',elapsed=0,zoom=1;
  function set(next,camera){
    if(next===mode)return;
    mode=next;elapsed=0;
    start.copy(camera.position);startRotation.copy(camera.quaternion);zoom=camera.zoom;
    book.visible=next==='read';bag.visible=!book.visible;A.avatarShadow.visible=!book.visible;
    head.rotation.set(0,0,0);
    for(const limb of [A.avatarLegL,A.avatarLegR,A.avatarArmL,A.avatarArmR])limb.rotation.set(0,0,0);
  }
  function update(dt,camera,reduced){
    if(!mode)return;
    elapsed+=dt;
    const time=reduced?0:elapsed,breath=Math.sin(time*1.91);
    const portrait=camera.aspect<.84;
    if(mode==='read'){
      A.avatar.position.set(chair.x-.043,.213+.006*breath,chair.z+.39);
      A.avatar.rotation.set(0,chair.yaw,0);
      A.avatarLegL.rotation.set(-1.16+.047*breath,-.12,0);
      A.avatarLegR.rotation.set(-1.16-.047*breath,.12,0);
      pose(time,head,A.avatarArmL,A.avatarArmR);
      eye.set(portrait?2.66:2.35,portrait?3.18:2.64,portrait?.69:.34);
      target.set(portrait?3.08:3.47,portrait?1.61:1.54,-4.19);
    }else{
      A.avatar.position.set(-1.44,0,-7.46);A.avatar.rotation.set(0,2.89,0);
      A.avatarShadow.position.set(-1.44,.025,-7.46);
      head.rotation.set(-.232+.024*breath,.165*Math.sin(time*.51),.046*Math.cos(time*.53));
      A.avatarArmL.rotation.z=-.065;A.avatarArmR.rotation.z=.065;
      eye.set(portrait?-2.08:-3.57,portrait?2.85:2.46,portrait?-3.01:-2.85);
      target.set(portrait?-.76:-.23,portrait?2.99:2.79,-9.68);
    }
    const k=reduced?1:smooth(Math.min(1,elapsed/.85));
    focus.lerpVectors(start,eye,k);camera.position.copy(focus);
    view.lookAt(eye,target,up);lookRotation.setFromRotationMatrix(view);
    camera.quaternion.slerpQuaternions(startRotation,lookRotation,k);
    const fit=Math.min(1,Math.max(.44,camera.aspect*1.24));
    const nextZoom=zoom+(fit-zoom)*k;
    if(nextZoom!==camera.zoom){camera.zoom=nextZoom;camera.updateProjectionMatrix();}
  }
  return {set,update,get mode(){return mode;},get turning(){return book.visible&&book.children[0].visible;}};
}
