// A little floating sign for the seven houses. Its colours follow the book,
// but the mooring is already here on a visitor's first walk into the town.
import * as T from 'three';
import {assembly} from './plaza.js?v=5';

const {sin,cos,PI}=Math;
const gold=0xffb746,honey=0xffe87e,pearl=0xfff5da,rose=0xe33358;
const navy=0x172545,teal=0x097278,cedar=0x993e32,ink=0x1c1229;
const paper=[0xff5750,0xffba40,0x41dfc5,0xff87ca,0x4bb7f4,0xff8152,0xffe46c];

function glowSheet(dots){
  const g=new T.BufferGeometry(),positions=[],offsets=[],indices=[];
  for(const {x,y,z,r} of dots){
    const j=positions.length/3;
    for(const a of [-1,1])for(const b of [-1,1]){
      positions.push(x,y,z);offsets.push(a*r,b*r);
    }
    indices.push(j,j+2,j+1,j+1,j+2,j+3);
  }
  g.setIndex(indices);
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('offset',new T.Float32BufferAttribute(offsets,2));
  const tint=new T.BufferAttribute(new Float32Array(positions.length),3);
  g.setAttribute('tint',tint);
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec2 offset;
      attribute vec3 tint;
      varying vec2 p;
      varying vec3 light;
      void main(){
        p=sign(offset);
        vec4 eye=modelViewMatrix*vec4(position,1.);
        light=tint*(1.-smoothstep(18.,46.,-eye.z));
        eye.xy+=offset;
        eye.z+=.162;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 p;
      varying vec3 light;
      void main(){
        float f=max(0.,1.-length(p));
        gl_FragColor=vec4(light,.66*f*f);
        #include <colorspace_fragment>
      }`
  }));
  // This billboard batch is only light. Pick the physical boat beneath it.
  mesh.raycast=()=>{};
  return mesh;
}

function paint(compact){
  const clay=assembly(),silk=assembly(),dots=[],ranges=[];
  const n=compact?7:10;
  const oval=(w,h,d,a=0)=>new T.SphereGeometry(1,n,compact?4:6).scale(w,h,d).rotateZ(a);
  const jewel=(w,h,d)=>new T.OctahedronGeometry().scale(w,h,d);
  const rod=(r,h,s=compact?5:7)=>new T.CylinderGeometry(r,r,h,s);
  const cable=(a,b,r,c=cedar)=>{
    const v=new T.Vector3(...b).sub(new T.Vector3(...a));
    const m=new T.CylinderGeometry(r,r,v.length(),compact?4:5,1,true);
    m.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    clay.add(m,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
  };
  function star(x,y,z,r,c=honey){
    silk.add(jewel(.34*r,r,.32*r),c,x,y,z);
    silk.add(jewel(.78*r,.29*r,.28*r),c,x,y,z);
  }

  // The captain is carved into the bow. Paint its belly and blue back in
  // one pass on the first vertices, keeping the eyes in the enamel batch.
  const x=-.536,y=1.164;
  const whale=new T.SphereGeometry(1,compact?14:20,compact?8:12).scale(.575,.456,.426);
  const skin=whale.attributes.position.count;
  clay.add(whale,0x58d7ff,x,y,0);
  clay.add(oval(.46,.277,.296,.146),0x308bd5,.026,1.16,-.069);
  clay.add(oval(.321,.118,.155,.729),0x277ac6,.425,1.351,-.091);
  const fin=0x167dc2;
  for(const s of [-1,1]){
    clay.add(oval(.197,.089,.088,s*.71),fin,.633+.116*s,1.647,-.094);
    clay.add(oval(.208,.074,.239,-s*.31),fin,x+s*.51,y-.074,0);
  }
  // Both banks see the painted smile, like a double-sided carved shop sign.
  for(const side of [-1,1]){
    for(const s of [-1,1]){
      const ex=x+s*.213;
      clay.add(oval(.063,.083,.038),ink,ex,y+.006,side*.399);
      silk.add(jewel(.019,.024,.012),pearl,ex-.013*side,y+.034,side*.438);
      silk.add(oval(.065,.031,.026,.19*s),0xff9399,x+s*.305,y-.081,side*.352);
      star(x+s*.296,y+.181,side*.345,.039);
    }
    clay.add(new T.TorusGeometry(.09,.012,4,8,1.97).rotateZ(-2.56),ink,x,y+.032,side*.428);
  }
  const tilt=.191;
  clay.add(rod(.183,.028,12).rotateZ(tilt),navy,x-.097,y+.444,.049);
  clay.add(rod(.145,.069,12).rotateZ(tilt),navy,x-.106,y+.471,.034);
  clay.add(oval(.179,.059,.16,tilt),pearl,x-.117,y+.527,.028);
  star(x-.094,y+.49,.192,.044);
  star(x-.094,y+.49,-.121,.044);

  // Swept bow and stern, a turned brass gunwale and painted sheer bands.
  function strake(c,high,low,w,d,y,h,cap=false){
    const g=new T.CylinderGeometry(high,low,h,compact?14:20,1,!cap);
    const p=g.attributes.position;
    for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)+.254*Math.abs(p.getX(j))**3);
    clay.add(g.scale(w,1,d),c,0,y,0);
  }
  strake(cedar,1,.736,1.68,.535,.199,.447);
  strake(teal,1,.956,1.698,.548,.375,.19);
  strake(gold,1,.981,1.724,.562,.493,.055);
  strake(navy,1,.98,1.711,.556,.554,.067,true);
  strake(gold,1,.973,1.567,.507,.256,.039);
  for(let i=-4;i<=4;i++){
    if(compact&&i%2)continue;
    const a=i*.206;
    for(const s of [-1,1])star(1.694*sin(a),.369+.23*Math.abs(sin(a))**3,s*.548*cos(a),i===0?.084:.049);
  }
  // Tiny forget-me-nots and roses along the rim, denser by the stern.
  for(let j=-6;j<=6;j++){
    const u=j*.217,v=.677+.106*Math.abs(j/6)**2+.037*cos(j*4.1);
    const w=(j<0?.293:.185)*Math.sqrt(1-(u/1.7)**2);
    const tint=[rose,pearl,0xffb735,0xff8bb6,0x92d5ff][(j+6)%5];
    clay.add(new T.IcosahedronGeometry(1).scale(.218,.129,w+.166),j%2?0x278a53:0x0c6353,u,v-.037,0);
    if(j%2===0){
      for(let k=0;k<4;k++){
        const a=k*PI*.5;
        clay.add(jewel(.057,.055,.054),tint,u+.048*sin(a),v+.033+.047*cos(a),-w-.091);
      }
      silk.add(jewel(.031,.03,.028),honey,u,v+.033,-w-.132);
    }
    if(j>0){
      clay.add(jewel(.094,.206,.123).rotateZ(.4*sin(j)),0x50a450,u,v+.152,-.102);
      clay.add(new T.IcosahedronGeometry(.109),paper[j],u,v+.211,-.012);
    }
    const petals=compact?4:5;
    for(let petal=0;petal<petals;petal++){
      const a=petal*2*PI/petals;
      clay.add(jewel(.056,.072,.047).rotateZ(-a),tint,u+.061*sin(a),v+.087+.056*cos(a),w+.114);
    }
    silk.add(jewel(.04,.04,.031),honey,u,v+.087,w+.145);
  }
  for(const s of [-1,1]){
    const u=1.282*s;
    clay.add(rod(.043,2.109),cedar,u,1.623,-.075);
    for(const h of [.818,1.08,2.346,2.657])clay.add(rod(.066,.046),gold,u,h,-.075);
    clay.add(rod(.079,.139),teal,u,2.619,-.075);
    const top=s<0?2.773:2.861;
    star(u,top,-.075,s<0?.131:.232);
    dots.push({x:u,y:top,z:-.032,r:.348});
  }

  // A clean row of seven tasselled shades. Only vertex colours change when
  // the week rolls over or another house is lit, never geometry or materials.
  const hem=i=>2.49+.191*(i/4)**2;
  for(let i=-3;i<=3;i++)for(const s of [-1,1])
    silk.add(jewel(.016,.039,.017),0xffd678,i*.32,hem(i)-.386,.013+s*.121);
  let vertices=0;
  for(let i=-4;i<4;i++){
    const a=i*.32,b=a+.32,h=hem(i),k=hem(i+1);
    cable([a,h,-.075],[b,k,-.075],.013,gold);
    const flag=new T.ConeGeometry(.129,.18,4).rotateY(PI*.25).rotateZ(PI);
    clay.add(flag,[rose,pearl,teal,gold][(i+4)%4],a+.16,(h+k)/2-.098,-.075);
    if(i===-4)continue;
    const t=h-.386;
    cable([a,h,-.075],[a,t+.109,.013],.009);
    const bulb=new T.SphereGeometry(1,compact?6:8,compact?4:6).scale(.124,.155,.122);
    const end=vertices+bulb.attributes.position.count;
    silk.add(bulb,pearl,a,t,.013);
    ranges.push([vertices,end]);vertices=end;
    for(const s of [-1,1])clay.add(rod(.083,.033),navy,a,t+s*.141,.013);
    clay.add(jewel(.027,.069,.027),gold,a,t-.21,.013);
    dots.push({x:a,y:t,z:.013,r:.408});
  }
  const body=clay.finish(),glass=silk.finish(),halo=glowSheet(dots);
  const {position,color}=body.attributes,sky=new T.Color(0x45cbff),deep=new T.Color(0x1657af);
  const cream=new T.Color(pearl),shade=new T.Color();
  for(let j=0;j<skin;j++){
    const v=position.getY(j)-y;
    shade.copy(sky).lerp(deep,T.MathUtils.smoothstep(v,-.12,.37));
    shade.lerp(cream,1-T.MathUtils.smoothstep(v,-.218,-.122));
    color.setXYZ(j,shade.r,shade.g,shade.b);
  }
  // Stars were batched before the first shade; offset by their vertices.
  const first=glass.attributes.position.count-vertices;
  let mask=-1;
  function setBook(book){
    const lit=book?.lit;
    let next=0;
    if(Array.isArray(lit))for(let i=0;i<7;i++)if(lit.includes(i))next|=1<<i;
    if(mask===next)return;
    mask=next;
    const rgb=glass.attributes.color,normal=glass.attributes.normal,tint=halo.geometry.attributes.tint;
    for(let i=0;i<7;i++){
      const on=mask&(1<<i);
      shade.setHex(paper[i]);
      if(!on)shade.lerp(deep,.46).multiplyScalar(.362);
      const [start,end]=ranges[i];
      for(let j=first+start;j<first+end;j++){
        const f=.39+.69*Math.abs(normal.getZ(j))+.16*normal.getY(j);
        rgb.setXYZ(j,shade.r*f,shade.g*f,shade.b*f);
      }
    }
    for(let i=0;i<dots.length;i++){
      const lamp=i-2;
      shade.setHex(lamp<0?honey:(mask&(1<<lamp))?paper[lamp]:0);
      for(let k=0;k<4;k++)tint.setXYZ(4*i+k,shade.r,shade.g,shade.b);
    }
    rgb.needsUpdate=tint.needsUpdate=true;
  }
  setBook(null);
  const root=new T.Group();root.name='Lantern relay · flower skiff';
  root.add(new T.Mesh(body,new T.MeshLambertMaterial({vertexColors:true,emissive:0x100817})),
    new T.Mesh(glass,new T.MeshBasicMaterial({vertexColors:true})),halo);
  return {root,setBook,mask:()=>mask};
}

export function lanternLanding({scene,curve,compact=false,reduced=false,colliders,blockers}){
  let art=paint(compact);
  const {root}=art;
  // North of the flower bridge, on the town bank. The other side is the
  // ducks' nursery. Keep the channel centre clear for both ferry directions.
  const t=.529,axis=curve.getTangentAt(t),at=curve.getPointAt(t);
  const yaw=Math.atan2(-axis.z,axis.x);
  root.position.set(at.x-1.931*axis.z,0,at.z+1.931*axis.x);
  root.rotation.y=yaw;root.visible=false;
  scene.add(root);
  const hull=[];
  for(let j=-1;j<=1;j++){
    const c={x:root.position.x+axis.x*j,z:root.position.z+axis.z*j,r:.899,
      cameraBlocking:true,cameraOwner:'lantern',cameraType:'decor',cameraId:'flower-skiff-'+(j+1),
      cameraR:.769,cameraMinY:0,cameraMaxY:3.08};
    hull.push(c);colliders?.push(c);blockers?.push(c);
  }
  function update(camera,time,hidden=false){
    if(!art)return;
    root.visible=!hidden&&camera.position.distanceToSquared(root.position)<(compact?52:68)**2;
    if(!root.visible||reduced)return;
    root.position.y=.026*sin(1.36*time);
    root.rotation.z=.013*cos(.94*time);
  }
  function dispose(){
    if(!art)return;
    for(const list of [colliders,blockers])if(list)for(const c of hull){
      const j=list.indexOf(c);if(j!==-1)list.splice(j,1);
    }
    root.removeFromParent();
    for(const part of root.children){part.geometry.dispose();part.material.dispose();}
    root.clear();root.visible=false;art=null;
  }
  return {root,setBook:book=>art?.setBook(book),update,dispose,
    status:()=>({x:root.position.x,z:root.position.z,mask:art?.mask()??0,visible:root.visible})};
}
