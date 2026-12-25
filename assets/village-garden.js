import * as THREE from 'three';

// Small shared, indexed meshes. Each plant has a single material slot, from roots
// through leaves. Linear vertex colours supply shadow under each tier of foliage.
const TAU=Math.PI*2, {cos,sin}=Math;
const paint=hex=>new THREE.Color(hex);
const blend=(a,b,t)=>a.clone().lerp(b,t);

export class Plant {
  positions=[]; colors=[]; indices=[];
  point(x,y,z,c){
    this.colors.push(c.r,c.g,c.b);
    return this.positions.push(x,y,z)/3-1;
  }
  // Surface of revolution with offset rings, also used for crooked trunks.
  rings(n,rows,rough=0){
    let last;
    rows.forEach(([x,y,z,rx,rz,color],j)=>{
      const start=this.positions.length/3;
      for(let i=0;i<n;i++){
        const a=TAU*i/n, offset=rough*(.72*cos(3*a+j*1.7)+.28*sin(5*a-j*2.6));
        this.point(x+cos(a)*rx*(1+offset),y,z+sin(a)*rz*(1+offset),color.clone().multiplyScalar(1+offset));
        if(j){
          const k=(i+1)%n;
          this.indices.push(last+i,start+i,start+k, last+i,start+k,last+k);
        }
      }
      last=start;
    });
  }
  // A folded blade, with a dark root and a two-tone tip.
  leaf(x,y,z,a,reach,lift,w,base,tip){
    const dx=cos(a),dz=sin(a), cx=x+dx*reach*.54,cy=y+lift*.68,cz=z+dz*reach*.54;
    const j=this.point(x,y,z,base);
    this.point(cx-dz*w,cy,cz+dx*w,blend(base,tip,.5));
    this.point(x+dx*reach,y+lift,z+dz*reach,tip);
    this.point(cx+dz*w,cy-w*.42,cz-dx*w,blend(base,tip,.76));
    this.indices.push(j,j+1,j+2,j,j+2,j+3);
  }
  // A single fan for the smallest blossoms in the verge.
  daisy(x,y,z,r,color,tilt){
    const center=this.point(x,y+r*.4,z,paint(0xffac29));
    for(let i=0;i<12;i++){
      const a=i*TAU/12,d=i%2?r*.5:r;
      this.point(x+d*cos(a),y+sin(a)*d*tilt,z+d*sin(a),color);
      this.indices.push(center,center+1+(i+1)%12,center+1+i);
    }
  }
  // Six scalloped petals around a raised pollen centre. Tilt the whole flower
  // toward the path on trellises, or toward the light on the ground.
  flower(x,y,z,r,c,tilt=0){
    const ct=cos(tilt), st=sin(tilt);
    const spot=(u,v,w,color)=>this.point(x+u,y+v*ct-w*st,z+v*st+w*ct,color);
    const center=spot(0,r*.52,0,paint(0xffdf70));
    for(let i=0;i<18;i++){
      const a=TAU*i/18, u=r*(i%3?1:.62),dx=cos(a),dz=sin(a);
      const k=center+1+i*2,next=center+1+(i+1)%18*2;
      spot(dx*r*.32,r*.22,dz*r*.32,paint(0xf0982d));
      spot(dx*u,i%3?r*.34:0,dz*u,c.clone().multiplyScalar(i%3?1.24:.76));
      this.indices.push(center,next,k, k,next+1,k+1, k,next,next+1);
    }
  }
  finish(){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(this.positions,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(this.colors,3));
    geo.setIndex(this.indices);
    geo.computeVertexNormals();
    return geo;
  }
}

function crown(p,x,y,z,r,h,palette,dabs){
  const [shadow,green,light]=palette;
  p.rings(8,[
    [x,y-h,z,.01,.01,shadow],
    [x,y-h*.6,z,r*.77,r*.7,blend(shadow,green,.25)],
    [x,y-h*.06,z,r,r*.94,green],
    [x-r*.08,y+h*.67,z,r*.78,r*.73,blend(green,light,.66)],
    [x-r*.12,y+h,z,.01,.01,light]
  ],.11);
  // Loose brush-like leaf clusters break the silhouette and catch the sun.
  for(let i=0;i<dabs;i++){
    const a=2.39996*i+x*3, t=.21+.43*sin(a*2.4),d=r*(.79-.31*t);
    const bx=x-r*.08*t+d*cos(a),by=y+h*t,bz=z+d*sin(a)*.93;
    p.leaf(bx,by,bz,a+.44,r*.35,h*.24,r*.102,green,light);
    p.leaf(bx,by,bz,a-.43,r*.32,h*.36,r*.09,green,blend(green,light,.83));
  }
}

const LEAVES={
  spring:[0x184f41,0x58a64b,0xc4db5b], summer:[0x134940,0x419c55,0xabcf45],
  autumn:[0x8b4132,0xe37a32,0xffcd4f], winter:[0x244e52,0x4e9284,0xbddeba]
};
export function orchardTree(season,compact){
  return tree('citrus',season,compact,true);
}
// Alternating flutes run up the trunk and into the fork. The wide ridges
// at the foot turn into roots without extra bark textures or geometry.
function timber(p,r,fork,bark,wood){
  const n=10,start=p.positions.length/3;
  for(let i=0;i<n;i++){
    const a=i*TAU/n,flute=i%2?1:1.74;
    const vein=blend(bark,wood,i%2?.06:.85);
    const ring=(x,y,z,w,turn,c)=>p.point(x+r*w*cos(a+turn),y,z+r*w*sin(a+turn),c);
    const k=ring(0,0,0,flute,0,bark);
    ring(-.061,.29,0,flute*.54+.41,.17,vein);
    ring(.06,.69*fork,.035,.53+.316*flute,.25,blend(vein,wood,.26));
    ring(0,fork+.19,-.054,.71,-.07,vein);
    ring(.04,fork+.82,-.078,.17,0,bark);
    const next=i===n-1?start:k+5;
    for(let t=0;t<4;t++)p.indices.push(k+t,k+t+1,next+t+1,k+t,next+t+1,next+t);
  }
}

// A slightly bent fan of scales, staggered to break the smooth cone outline.
function cypressFans(p,compact,[shade,green,light]){
  const n=compact?8:10;
  const layers=[[.62,.41],[1.01,.67],[1.79,.75],[2.55,.68],[3.24,.57],[3.97,.412],[4.58,.236],[5.13,.016]];
  let previous;
  for(let k=0;k<layers.length;k++){
    const [y,w]=layers[k],tip=k===layers.length-1;
    const mid=blend(green,light,.13+.62*(k/7)**2);
    const bottom=blend(shade,green,k*.081);
    const start=p.positions.length/3;
    for(let i=0;i<n;i++){
      const a=i*TAU/n+.336*k,b=sin(i*2.54+3.78*k),r=w*(1+b*.103);
      const tint=k===0?shade:blend(bottom,mid,.47+.45*b);
      p.point(.143*(k/7)**3+r*cos(a),y+.134*b*(tip?0:1),r*sin(a),tip?light:tint);
      if(k){
        const j=start+i,l=start+(i+1)%n,u=previous+i,v=previous+(i+1)%n;
        p.indices.push(u,j,l,u,l,v);
      }
    }
    previous=start;
    if(tip||!k)continue;
    for(let i=0;i<n;i+=compact?2:1){
      const a=i*TAU/n+.336*k,b=sin(i*2.54+3.78*k),r=w*(1+b*.103);
      const tint=blend(bottom,mid,.47+.45*b);
      // Overlapping fronds point upward while their outer edges curl down.
      const base=blend(tint,shade,.38),t=.12+.055*cos(5*a);
      const u=p.point(cos(a)*r*.72,y+.22,sin(a)*r*.72,base);
      p.point(cos(a-.35)*r*.99,y-.07,sin(a-.35)*r*.99,tint);
      p.point(cos(a)*(r+t),y-.29+.12*b,sin(a)*(r+t),mid);
      p.point(cos(a+.4)*r*.94,y-.09,sin(a+.4)*r*.94,blend(tint,light,.43));
      p.indices.push(u,u+1,u+2,u,u+2,u+3);
    }
  }
}

function bough(p,x,y,z,r,h,[shade,green,light],compact,cherry,fruit){
  const n=compact?6:8;
  const phase=x*3.1+z*1.5;
  const below=p.point(x,y-h,z,shade),above=p.point(x-r*.102,y+h,z,light);
  const start=p.positions.length/3;
  for(let i=0;i<n;i++){
    const a=i*TAU/n+phase;
    const lobe=sin(3.17*i+phase),t=sin(1.52*i+phase);
    const ring=(d,v,col,b)=>p.point(x+d*r*cos(b),y+h*v,z+d*r*.96*sin(b),col);
    const k=ring(.75+.074*t,-.58+.13*lobe,blend(shade,green,.21+.15*t),a);
    ring(1+.113*lobe,.04+.196*t,blend(shade,green,.76+.23*lobe),a+.094);
    ring(.76-.06*t,.65+.122*lobe,blend(green,light,.51+.39*t),a+.236);
    const next=i===n-1?start:k+3;
    p.indices.push(below,k,next, k,k+1,next+1,k,next+1,next,
      k+1,k+2,next+2,k+1,next+2,next+1, k+2,above,next+2);
  }
  if(cherry)return;
  // Attach each spray to a real edge of the foliage, including at the
  // shrunken shoulder near the top. This keeps fruit and stems connected.
  const sprays=compact?n:2*n;
  for(let i=0;i<sprays;i++){
    const v=sin(i*1.93+phase),index=start+i%n*3+1;
    const other=i<n?index+(v<0?-1:1):start+(i+1)%n*3+1;
    const edge=j=>p.positions[index*3+j]*(1-.81*Math.abs(v))+p.positions[other*3+j]*.81*Math.abs(v);
    const u=edge(0),w=edge(2),t=edge(1),a=Math.atan2(w-z,u-x);
    const tip=blend(green,light,.51+.41*cos(a*3)),base=blend(green,shade,.41-.26*v);
    p.leaf(u,t,w,a+.96,r*.265,h*(.139+.19*v),r*.096,base,tip);
    p.leaf(u,t,w,a-.69,r*.202,h*(.227-.1*v),r*.087,green,light);
    if(fruit&&i%6===0){
      const fx=u+.067*r*cos(a),fz=w+.067*r*sin(a),fr=.11*r;
      const k=p.point(fx,t-.153*r,fz,paint(0xe04d0b));
      p.point(fx,t+.072*r,fz,paint(0xffde59));
      for(let j=0;j<5;j++){
        const b=j*TAU/5,l=k+2+j*2,m=k+2+(j+1)%5*2;
        p.point(fx+fr*cos(b),t-.087*r,fz+fr*sin(b),fruit);
        p.point(fx+fr*cos(b),t+.018*r,fz+fr*sin(b),paint(0xffad1e));
        p.indices.push(k,l,m, l,l+1,m+1, l,m+1,m, k+1,m+1,l+1);
      }
    }
  }
}

function tree(kind,season,compact,decorated=false){
  const p=new Plant(), olive=kind==='olive', cypress=kind==='cypress';
  const cherry=decorated&&season==='spring';
  const leaf=(cherry?[0x953359,0xf587aa,0xffdfde]:olive?[0x1d473e,0x669957,0xd7dd83]:cypress?[0x113841,0x227451,0x8fbf56]:LEAVES[season]).map(paint);
  const bark=paint(0x4d2c26), wood=paint(0xb67b49);
  const r=cypress ? .17 : olive ? .21 : .26, fork=olive?1.25:1.78;
  timber(p,r,fork,bark,wood);
  if(cypress){
    cypressFans(p,compact,leaf);
  }else{
    const citrus=!olive&&!cherry&&(season==='spring'||season==='summer')?paint(0xff9226):null;
    for(let i=0;i<5;i++){
      const a=i*TAU/5, reach=olive ? .84 : 1.19, x=reach*cos(a), z=reach*sin(a), y=fork+(i%3)*.26;
      p.rings(compact?5:6,[[0,fork*.53,0,r*.6,r*.6,bark],[x*.64+.073*sin(a),y-.32,z*.64,r*.43,r*.43,wood],
        [x,y+.22,z,.05,.05,bark]],.09);
      const stretch=cherry?1:1+.13*sin(i*4.53);
      bough(p,x*.86,y+.34,z*.86,(olive ? .72 : .94)*stretch,(olive ? .5 : .79)/stretch,leaf,compact,cherry,citrus);
    }
    bough(p,0,fork+(olive?1.04:1.63),0,olive ? .92 : 1.34,olive ? .65 : 1.12,leaf,compact,cherry,citrus);
    if(cherry){
      const blush=paint(0xffb7ce),cream=paint(0xfff5ef),rose=paint(0xf77598);
      for(let i=0;i<6;i++){
        const a=i*TAU/5,d=i===5?0:1.025,x=cos(a)*d,z=sin(a)*d,y=fork+(i===5?1.63:(i%3)*.26+.34);
        // Rounded sprays growing out of the canopy, with a few individual
        // blossoms at their tips. Keep the branches clear below the crown.
        const sprays=compact?5:8;
        for(let j=0;j<sprays;j++){
          const b=j*TAU/sprays+a,h=sin(j*2.35+i)*.34,r=(i===5?1.07:.732)*Math.sqrt(1-h*h);
          const u=x+r*cos(b),v=z+r*sin(b),w=y+h,R=(.39+.069*sin(j*1.62))*(i===5?1.21:1);
          p.rings(6,[[u,w-R*.87,v,.02,.02,rose],[u,w-R*.32,v,R,R,j%2?blush:leaf[1]],
            [u,w+R*.53,v,R*.8,R*.8,j%2?leaf[2]:blush],[u,w+R*.81,v,.08,.08,cream]],.115);
          const bx=u+cos(b)*R,bz=v+sin(b)*R;
          p.flower(bx,w,bz,.117,cream,sin(b)*1.36);
          if(!compact)p.flower(bx+.112,w+.09,bz,.081,blush,sin(b));
        }
      }
    }
  }
  return p.finish();
}

function groundCover(p,x,y,z,r,count){
  const green=paint(0x246348), lime=paint(0xadd354);
  for(let i=0;i<count;i++){
    const a=i*2.39996, u=.5+.5*sin(i*1.2),d=r*(.28+.68*u);
    p.leaf(x+.4*d*cos(a),y,z+.4*d*sin(a),a,d*.72,r*(.62-.39*u),r*.112,green,lime);
  }
}

function meadow(compact){
  const p=new Plant();
  for(let i=0;i<(compact?4:8);i++){
    const x=sin(i*1.67)*.9, z=cos(i*2.4)*.52;
    groundCover(p,x,0,z,.39+.12*cos(i),compact?5:7);
    if(i%2===0) p.daisy(x,.14,z,.115,paint(i%4?0xffbb30:0xfff6de),sin(i)*.7);
  }
  return p.finish();
}

// One tiny grove: tiered fir, a low cushion of berries, and wildflowers.
// It shares the olive's snow and foreground cutaway, including on mobile.
function verge(compact){
  const p=new Plant(), bark=paint(0x744931),shade=paint(0x143d3b),pine=paint(0x286655);
  const mint=paint(0x87bd76),grass=paint(0x438250),gold=paint(0xffbe48),red=paint(0xe54445);
  const x=-.39;
  p.rings(5,[[x,0,0,.13,.13,bark],[x,.87,0,.07,.07,bark]]);
  for(let tier=0;tier<3;tier++){
    const y=.42+tier*.61,r=.91-.165*tier;
    p.rings(compact?7:9,[[x,y+.14,0,.012,.012,shade],[x,y,0,r,r,pine],
      [x,y+.21,0,r*.92,r*.87,pine],[x+.06,y+1.28,0,.01,.01,mint]],.105);
    for(let i=0;i<(compact?7:12);i++){
      const a=i*2.4+tier;
      p.leaf(x+r*.62*cos(a),y+.44,r*.62*sin(a),a,r*.53,-.48+.068*cos(i),r*.22,mint,pine);
    }
  }
  p.rings(7,[[.51,.04,.14,.53,.45,shade],[.51,.32,.14,.73,.53,grass],
    [.45,.7,.12,.49,.34,mint],[.42,.85,.11,.01,.01,mint]],.13);
  for(let j=0;j<(compact?4:8);j++){
    const a=j*2.4,u=.51+.58*cos(a),v=.14+.42*sin(a);
    const h=.48+.13*sin(j*1.7);
    p.rings(4,[[u,h-.104,v,.002,.002,red],[u,h,v,.089,.089,red],[u,h+.102,v,.002,.002,gold]]);
  }
  groundCover(p,-.39,0,.78,.68,compact?6:12);
  if(!compact)for(let j=0;j<4;j++){
    const u=-.84+.25*j, v=.72+.18*sin(2*j);
    p.leaf(u,0,v,1.68,.14,.52+.2*sin(j),.058,grass,mint);
    p.daisy(u,.51+.2*sin(j),v+.125,.147,paint(j%2?0xfdf2df:0xda8ccd),.67);
  }
  return p.finish();
}

function arch(compact){
  const p=new Plant(),leaf=[0x20513b,0x429659,0x99c55d].map(paint);
  for(let i=0;i<13;i++){
    const a=i*Math.PI/12,x=1.3*cos(a),y=2.4+1.3*sin(a);
    crown(p,x,y,0,.28+.06*cos(i*2),.26,leaf,compact?0:3);
    for(const sign of [-1,1]){
      p.flower(x+.03*sin(a),y+.08*cos(i*2),sign*.235,.18,paint([0xfc4d77,0xffb093,0xff7893][i%3]),sign*1.27);
      if(!compact&&i%3===1) p.leaf(x,y,.1*sign,a,.27,-.57,.09,leaf[0],leaf[1]);
    }
  }
  for(const sign of [-1,1]){
    const x=sign*1.3;
    for(let k=0;k<7;k++){
      const y=.23+k*.34,dx=.1*cos(k*1.4);
      crown(p,x+dx,y,sin(k*1.4)*.1,.22,.32,leaf,compact?0:3);
      if(k%2) for(const side of [-1,1]) p.flower(x+dx,y,side*.23,.157,paint(0xff7490),side*1.17);
    }
    groundCover(p,x,0,0,.58,18);
  }
  return p.finish();
}

function lavenderBed(){
  const p=new Plant(),sand=paint(0xefce94);
  p.rings(18,[[0,.02,0,.54,.54,paint(0x836344)],[0,.12,0,.56,.56,sand],
    [0,.143,0,.54,.54,sand],[0,.143,0,.49,.49,paint(0xb99a6c)],[0,.088,0,.47,.47,paint(0x473d36)],
    [0,.088,0,.001,.001,paint(0x604934)]]);
  groundCover(p,0,.082,0,.53,42);
  return p.finish();
}

function fountainGarden(){
  const p=new Plant();
  for(let i=-1;i<=1;i++) groundCover(p,i*.34,.12,0,.34,18);
  return p.finish();
}

// Factory for the model parts already shared by the static-instance registry.
// Each allocates one geometry just like the town's original primitives.
export function gardenPart(kind){
  const p=new Plant(), white=paint(0xffffff);
  if(kind==='flower') p.flower(0,0,0,.174,white,.56);
  else if(kind==='crown') crown(p,0,0,0,.79,.68,[0x27593b,0x569e3e,0xaad251].map(paint),12);
  else if(kind==='stem'){
    p.rings(5,[[0,-.21,0,.024,.024,paint(0x366745)],[0,.21,0,.012,.012,paint(0x8eca53)]]);
    groundCover(p,0,-.19,0,.21,8);
    p.leaf(0,-.12,0,1.1,.13,.22,.048,paint(0x356e35),paint(0x96cc4c));
  }else if(kind==='lavender'){
    for(let i=0;i<3;i++){
      const y=-.175+i*.107,r=.087-i*.013;
      p.rings(5,[[0,y,0,.022,.022,paint(0x4e3594)],[0,y+.049,0,r,r,paint(0x986adf)],
        [0,y+.15,0,.016,.016,paint(0xe4beff)]]);
    }
  }
  return p.finish();
}

// Clip an entire foreground tree when the camera-to-traveler line crosses its
// crown. Evaluating the trunk origin keeps every leaf in a batch in sync.
// This only affects the color pass. The depth material for sun shadows, the
// instance buffers, the replay visibility flags and player collisions stay intact.
function treeMaterial(material,focus,radius,height){
  const mat=material.clone();
  mat.onBeforeCompile=shader=>{
    shader.uniforms.walkFocus={value:focus};
    shader.uniforms.crownSize={value:new THREE.Vector2(radius,height)};
    shader.vertexShader='uniform vec4 walkFocus; uniform vec2 crownSize;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      if(walkFocus.w>0.){
        #ifdef USE_INSTANCING
          // Cottage trees share a translated parent, avenue trees do not.
          vec3 root=(modelMatrix*instanceMatrix[3]).xyz;
          float size=length(instanceMatrix[1].xyz);
        #else
          vec3 root=modelMatrix[3].xyz;
          float size=length(modelMatrix[1].xyz);
        #endif
        vec3 line=walkFocus.xyz-cameraPosition;
        float along=dot(root.xz-cameraPosition.xz,line.xz)/max(.001,dot(line.xz,line.xz));
        vec3 nearest=cameraPosition+line*clamp(along,0.,1.);
        vec2 gap=nearest.xz-root.xz;
        float r=crownSize.x*size+.23;
        if((along<1. || line.y<-5.) && nearest.y<root.y+crownSize.y*size && dot(gap,gap)<r*r)
          gl_Position=vec4(0.,0.,2.,1.);
      }`);
  };
  mat.customProgramCacheKey=()=>'town-foreground-tree';
  return mat;
}

export function createVillageGarden(season,compact){
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const shapes={citrus:tree('citrus',season,compact),olive:tree('olive',season,compact),cypress:tree('cypress',season,compact),
    meadow:meadow(compact),verge:verge(compact),arch:arch(compact),bed:lavenderBed(),fountain:fountainGarden(),lavender:gardenPart('lavender')};
  const focus=new THREE.Vector4(0,0,0,0);
  const trees={citrus:treeMaterial(material,focus,1.84,4.7),olive:treeMaterial(material,focus,1.34,3.1),
    cypress:treeMaterial(material,focus,.75,5.2)};
  return {material,shapes,trees,focus};
}

// The avenue batches span the entire town. Compact only the two non-shadow
// plant batches into the existing instance buffers. Keep the full bounding
// sphere and the original transforms for the next orbit, teleport or resize.
export function gardenView(batches){
  const clip=new THREE.Matrix4(),previous=new THREE.Matrix4(),frustum=new THREE.Frustum();
  const ball=new THREE.Sphere();
  const groups=batches.filter(b=>b.name==='Avenue_verge'||b.name==='Avenue_meadow'||b.isInstancedMesh&&b.name.startsWith('Wayside_')).map(batch=>{
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batch.geometry.computeBoundingSphere();
    const size=batch.geometry.boundingSphere;
    const far=batch.name==='Wayside_meadow'?55:batch.name.startsWith('Wayside_')?158:Infinity;
    return {batch,far,height:size.center.y,radius:size.radius+Math.hypot(size.center.x,size.center.z),poses:batch.instanceMatrix.array.slice(),ids:new Int32Array(batch.count).fill(-1)};
  });
  return camera=>{
    camera.updateMatrixWorld();
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(previous.equals(clip))return;
    previous.copy(clip);
    frustum.setFromProjectionMatrix(clip);
    for(const {batch,poses,ids,height,radius,far} of groups){
      if(!batch.visible)continue;
      let n=0,changed=false;
      for(let i=0;i<poses.length;i+=16){
        const scale=poses[i+5];
        ball.center.set(poses[i+12],height*scale,poses[i+14]);
        ball.radius=radius*scale;
        if(ball.center.distanceToSquared(camera.position)>far*far||!frustum.intersectsSphere(ball))continue;
        if(ids[n]!==i){
          for(let k=0;k<16;k++)batch.instanceMatrix.array[n*16+k]=poses[i+k];
          ids[n]=i;
          changed=true;
        }
        n++;
      }
      batch.count=n;
      if(changed)batch.instanceMatrix.needsUpdate=true;
    }
  };
}

// The square and its six avenues. The placements are visual only; no collision,
// raycast, time-of-day or AI state is attached to the instance batches.
export function plantAvenues({garden,scene,compact,random,glow,clear,rings,water,inChannel,trees=[]}){
  const batches=[];
  const patches={citrus:[],olive:[],cypress:[],shadow:[],meadow:[],verge:[]};
  function grass(x,z,scale){
    patches.meadow.push([x,z,scale,random()*TAU]);
  }
  function plant(kind,x,z,s){
    patches[kind].push([x,z,s,random()*TAU]);
    patches.shadow.push([x,z,(kind==='cypress'?1.54:2.5)*s,0]);
    grass(x,z,s);
  }
  // Frame the plaza without placing trunks on paths, in the camera at
  // spawn, or on the station, kiosk, hearth, market or rain garden.
  for(const [kind,x,z,s] of [
    ['citrus',14,5.1,1.38],['cypress',16.7,4.1,1.35],['olive',3.6,16.9,1.2],['cypress',-4.5,18.3,1.29],
    ['citrus',-14.5,6.3,1.38],['olive',-16.8,4.1,.96],['cypress',-15.8,-5.7,1.28],
    ['citrus',-4.7,-15.3,1.28],['olive',6.2,-17.9,1.21],['cypress',14.4,-4.6,1.16]
  ]) plant(kind,x,z,s);

  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    for(let j=0;j<(compact?3:6);j++){
      const theta=a+.28+random()*.48,d=10.95+random()*1.3;
      grass(cos(theta)*d,sin(theta)*d,.76+random()*.56);
    }
    for(const side of [-1,1]){
      for(const distance of [15,19,24,29,42,55,68,80,99,110,130,143]){
        if(compact && distance>68) break;
        const r=distance+random()*2, offset=side*(3.8+random()*.85);
        const x=cos(a)*r-sin(a)*offset,z=sin(a)*r+cos(a)*offset;
        if(!clear(x,z,.8)) continue;
        const type=random();
        if(type<.74&&r>=25&&r<=135&&clear(x,z,2.6)) plant(type<.22?'cypress':type<.48?'citrus':'olive',x,z,.87+random()*.58);
        else grass(x,z,.74+.58*random());
      }
    }
  }
  // Distribute the same small budget across all five districts, including
  // the outer neighbourhoods on low-end devices. Leave the crossings,
  // canals, house plots and the trail to Starlight Row unobstructed.
  function grove(x,z,s,yaw){
    const space=1.43*s;
    if(!clear(x,z,space)||water.some(c=>Math.hypot(x-c.x,z-c.z)<10+space)) return;
    if(patches.shadow.some(([u,v,size])=>Math.hypot(x-u,z-v)<size*.87+space)) return;
    patches.verge.push([x,z,s,yaw]);
    patches.shadow.push([x,z,1.95*s,0]);
  }
  for(const {r} of rings){
    const start=patches.verge.length,limit=compact?12:23;
    for(let i=0;i<100&&patches.verge.length-start<limit;i++){
      const a=i*2.4+r*.425,d=r+(i%2?1:-1)*(4.84+random()*3);
      if(Math.abs(sin(a*3))*d<16)continue;
      grove(cos(a)*d,sin(a)*d,.68+random()*.68,a+random()*TAU);
    }
  }
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    for(const d of [27,46,76,103,135]){
      const v=(i+d)%2?4.52:-4.52;
      grove(cos(a)*d-sin(a)*v,sin(a)*d+cos(a)*v,.85+random()*.34,a);
    }
  }
  if(inChannel)for(const name in patches){
    patches[name]=patches[name].filter(([x,z])=>!inChannel(x,z));
  }
  for(const tree of trees)plant(...tree);
  const dummy=new THREE.Object3D();
  for(const [name,all] of Object.entries(patches)){
    // Filter after planting to keep the random sequence for the other streets.
    const items=all;
    if(!items.length) continue;
    const shade=name==='shadow';
    const geo=shade?new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2):garden.shapes[name];
    const mat=shade?new THREE.MeshBasicMaterial({map:glow,color:0x19302a,transparent:true,opacity:.5,depthWrite:false}):
      (name==='verge'?garden.trees.olive:garden.trees[name]||garden.material);
    const batch=new THREE.InstancedMesh(geo,mat,items.length);
    batch.name='Avenue_'+name;
    batch.castShadow=!shade&&name!=='meadow'&&name!=='verge';
    batch.receiveShadow=!shade;
    items.forEach(([x,z,s,yaw],i)=>{
      dummy.position.set(x,shade ? .033 : 0,z);
      dummy.rotation.y=yaw; dummy.scale.setScalar(s);
      dummy.updateMatrix(); batch.setMatrixAt(i,dummy.matrix);
    });
    batch.computeBoundingSphere();
    scene.add(batch); batches.push(batch);
  }
  garden.frame=gardenView(batches);
  return batches;
}
