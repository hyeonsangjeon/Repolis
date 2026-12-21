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

function crown(p,x,y,z,r,h,palette,dabs,fruit=null){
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
    if(fruit&&i%6===1){
      const fx=bx+cos(a)*r*.225,fz=bz+sin(a)*r*.225,fr=.095*r;
      p.rings(5,[[fx,by-fr,fz,.01,.01,fruit],[fx,by-fr*.4,fz,fr,fr,fruit],
        [fx,by+fr*.4,fz,fr,fr,fruit],
        [fx,by+fr,fz,.015,.015,paint(0xffdc70)]]);
    }
  }
}

const LEAVES={
  spring:[0x184f41,0x58a64b,0xc4db5b], summer:[0x134940,0x419c55,0xabcf45],
  autumn:[0x8b4132,0xe37a32,0xffcd4f], winter:[0x244e52,0x4e9284,0xbddeba]
};
export function orchardTree(season,compact){
  return tree('citrus',season,compact,true);
}
function tree(kind,season,compact,decorated=false){
  const p=new Plant(), olive=kind==='olive', cypress=kind==='cypress';
  const cherry=decorated&&season==='spring';
  const leaf=(cherry?[0x953359,0xf587aa,0xffdfde]:olive?[0x255343,0x719f59,0xc9d779]:cypress?[0x154345,0x267754,0x82bb50]:LEAVES[season]).map(paint);
  const bark=paint(0x543530), wood=paint(0x966142);
  const r=cypress ? .17 : olive ? .21 : .26, fork=olive?1.25:1.78;
  p.rings(8,[[0,0,0,r*1.45,r*1.45,bark],[-.06,.38,0,r,r,wood],[.08,fork*.72,0,r*.81,r*.8,bark],
    [0,fork+.3,0,r*.67,r*.67,wood],[0,fork+.8,0,.02,.02,bark]],.1);
  if(cypress){
    const [shade,green,light]=leaf,tip=blend(green,light,.65);
    p.rings(10,[[0,.51,0,.08,.08,shade],[0,.69,0,.53,.54,shade],
      [0,1.15,0,.69,.69,blend(green,shade,.54)],[0,1.96,0,.73,.69,green],
      [-.025,2.69,0,.65,.63,green],[0,3.41,0,.49,.46,blend(green,light,.3)],
      [.07,4.28,0,.29,.27,tip],[.19,5.14,0,.013,.013,light]],.1);
    for(let i=0;i<(compact?20:48);i++){
      const a=i*2.4,y=.74+(i%17)*.18,w=.54-.2*Math.max(0,y-2);
      const x=cos(a)*w,z=sin(a)*w;
      p.leaf(x,y,z,a,.21,.61,.12,green,tip);
      p.leaf(x,y,z,a+.76,.22,.43,.085,green,light);
    }
  }else{
    const citrus=!olive&&!cherry&&(season==='spring'||season==='summer')?paint(0xff8421):null;
    for(let i=0;i<5;i++){
      const a=i*TAU/5, reach=olive ? .84 : 1.19, x=reach*cos(a), z=reach*sin(a), y=fork+(i%3)*.26;
      p.rings(6,[[0,fork*.53,0,r*.6,r*.6,bark],[x*.64,y-.32,z*.64,r*.43,r*.43,wood],
        [x,y+.22,z,.05,.05,bark]]);
      crown(p,x*.86,y+.34,z*.86,olive ? .72 : .94,olive ? .5 : .79,leaf,cherry?0:compact?5:12,citrus);
    }
    crown(p,0,fork+(olive?1.04:1.63),0,olive ? .92 : 1.34,olive ? .65 : 1.12,leaf,cherry?0:compact?9:18,citrus);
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
          vec3 root=instanceMatrix[3].xyz;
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
        if(along<1. && nearest.y<root.y+crownSize.y*size && dot(gap,gap)<r*r)
          gl_Position=vec4(0.,0.,2.,1.);
      }`);
  };
  mat.customProgramCacheKey=()=>'town-foreground-tree';
  return mat;
}

export function createVillageGarden(season,compact){
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const shapes={citrus:tree('citrus',season,compact),olive:tree('olive',season,compact),cypress:tree('cypress',season,compact),
    meadow:meadow(compact),arch:arch(compact),bed:lavenderBed(),fountain:fountainGarden(),lavender:gardenPart('lavender')};
  const focus=new THREE.Vector4(0,0,0,0);
  const trees={citrus:treeMaterial(material,focus,1.84,4.7),olive:treeMaterial(material,focus,1.34,3.1),
    cypress:treeMaterial(material,focus,.75,5.2)};
  return {material,shapes,trees,focus};
}

// The square and its six avenues. The placements are visual only; no collision,
// raycast, time-of-day or AI state is attached to the instance batches.
export function plantAvenues({garden,scene,compact,random,glow,clear}){
  const batches=[];
  const patches={citrus:[],olive:[],cypress:[],shadow:[],meadow:[]};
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
  const dummy=new THREE.Object3D();
  for(const [name,items] of Object.entries(patches)){
    if(!items.length) continue;
    const shade=name==='shadow';
    const geo=shade?new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2):garden.shapes[name];
    const mat=shade?new THREE.MeshBasicMaterial({map:glow,color:0x19302a,transparent:true,opacity:.5,depthWrite:false}):(garden.trees[name]||garden.material);
    const batch=new THREE.InstancedMesh(geo,mat,items.length);
    batch.name='Avenue_'+name;
    batch.castShadow=!shade&&name!=='meadow';
    batch.receiveShadow=!shade;
    items.forEach(([x,z,s,yaw],i)=>{
      dummy.position.set(x,shade ? .033 : 0,z);
      dummy.rotation.y=yaw; dummy.scale.setScalar(s);
      dummy.updateMatrix(); batch.setMatrixAt(i,dummy.matrix);
    });
    batch.computeBoundingSphere();
    scene.add(batch); batches.push(batch);
  }
  return batches;
}
