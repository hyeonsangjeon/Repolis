// The walk branches from the northeast avenue past the canal and flower
// cart. Points are world X/Z, shared by the promenade, plantings and hubs.
const knots=[[12,20.78],[16,27],[22,32.1],[29,33.5],[38,32.7],[46,33.5],[53,41],[56,50],[60,59],[66,66],[73,73]];
const TAU=Math.PI*2;
const walk=[];
for(let j=1;j<knots.length;j++){
  const a=knots[Math.max(0,j-2)],b=knots[j-1],c=knots[j],d=knots[Math.min(knots.length-1,j+1)];
  for(let i=0;i<8;i++){
    const t=i/8;
    walk.push(b.map((v,k)=>v+t*.5*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*v-3*c[k]+d[k]-a[k])))));
  }
}
walk.push(knots.at(-1));
export const starlightWalk=Object.freeze(walk.map(Object.freeze));

export function onStarlightWalk(x,z,r){
  if(x<10-r || x>78+r || z<18-r || z>78+r) return false;
  const clear=(2.6+r)**2;
  return walk.some(([px,pz])=>(px-x)**2+(pz-z)**2<clear);
}

// Put a gap between two cottages on the diagonal path, even in a small public town.
export function starlightHomeOffset(count){
  const n=Math.max(1,count);
  return (5/8-(Math.floor(n*5/8)+.5)/n)*TAU;
}


// Only two draw calls for all of the joinery, garden lamps and inlaid stone.
// Work in facade coordinates and bake into indexed geometry once. Paint, signs
// and paving marks use just the outward face, with packed colours and normals.
function atelier(T){
  const cube=new T.BoxGeometry(), gem=new T.OctahedronGeometry(.5), tint=new T.Color();
  const solid=batch(), lit=batch();
  function batch(){ return {p:[],n:[],rgb:[],idx:[]}; }
  let ox=0,oz=0,c=1,s=0;
  function face(x,z,yaw){ ox=x; oz=z; c=Math.cos(yaw); s=Math.sin(yaw); }
  function place(x,z){ return [ox+c*x+s*z,oz-s*x+c*z]; }
  function piece(x,y,z,w,h,d,color,angle=0,shape=cube,target=solid){
    const {p,n,rgb,idx}=target,{position,normal}=shape.attributes;
    const a=Math.cos(angle),b=Math.sin(angle),base=p.length/3;
    tint.set(color);
    // Front of BoxGeometry is the fifth face. A zero height selects its top.
    const first=d===0?16:h===0?8:0,count=first?4:position.count;
    for(let j=first;j<first+count;j++){
      const px=position.getX(j)*w,py=position.getY(j)*h,pz=z+position.getZ(j)*d;
      const u=x+px*a-py*b,v=py*a+px*b;
      p.push(ox+c*u+s*pz,y+v,oz-s*u+c*pz);
      const nx=normal.getX(j)*a-normal.getY(j)*b,ny=normal.getX(j)*b+normal.getY(j)*a,nz=normal.getZ(j);
      n.push(Math.round(127*(c*nx+s*nz)),Math.round(127*ny),Math.round(127*(c*nz-s*nx)));
      const l=target===lit||py>=0?255:195;
      rgb.push(Math.round(tint.r*l),Math.round(tint.g*l),Math.round(tint.b*l));
    }
    if(first) idx.push(base,base+2,base+1,base+2,base+3,base+1);
    else if(shape.index) for(const i of shape.index.array) idx.push(base+i);
    else for(let i=0;i<count;i++) idx.push(base+i);
  }
  function finish(scene,toon){
    const coat=toon(0xffffff); coat.vertexColors=true;
    for(const data of [solid,lit]){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
      geo.setAttribute('normal',new T.Int8BufferAttribute(data.n,3,true));
      geo.setAttribute('color',new T.Uint8BufferAttribute(data.rgb,3,true));
      geo.setIndex(data.idx);
      const mesh=new T.Mesh(geo,data===solid?coat:new T.MeshBasicMaterial({vertexColors:true}));
      mesh.receiveShadow=data===solid; scene.add(mesh);
    }
    cube.dispose(); gem.dispose();
    return (solid.idx.length+lit.idx.length)/3;
  }
  return {face,place,box:piece,finish,
    jewel:(x,y,z,w,h,d,col,angle)=>piece(x,y,z,w,h,d,col,angle,gem),
    glow:(x,y,z,w,h,d,col,angle)=>piece(x,y,z,w,h,d,col,angle,cube,lit)};
}

const walnut=0x68402e,oak=0xa96039,honey=0xe6974e,brass=0xf4bd57,ivory=0xffefd1;
const pine=0x1b5145,ink=0x25404a,berry=0xde3d5c,leaf=0x52995a,peach=0xff9873;
const blooms=[berry,ivory,0xff858c,brass,0xcb96f6];

function cottage(a,home,center,compact,pools,windows){
  const {box,face,place,jewel,glow}=a,{style,details,rot,index,id,res}=home;
  const x=home.x-center.x,z=home.z-center.z,w=style==='gable'?2.625:style==='hex'?2.425:2.5;
  const d=style==='hex'?2.184:2.1,f=d+.06,h=.94+(index%3)*.035,top=3.2*h;
  face(x,z,rot);
  box(0,.18,0,2*w+.19,.31,2*d+.15,0x887367);
  box(0,.38,0,2*w+.21,.1,2*d+.17,ivory);
  box(0,top-.08,0,2*w+.24,.18,2*d+.2,walnut);
  box(0,top-.18,0,2*w+.21,.07,2*d+.22,honey);
  for(const side of [-1,1]){
    for(const end of [-1,1]) box(side*w,top/2,end*d,.16,top,.16,walnut);
    const wx=side*1.28;
    box(wx,2.35*h,f-.041,.94,1.08,.06,walnut);
    box(wx,2.35*h+.54,f+.02,1.24,.09,.15,ivory);
    box(wx,2.35*h-.52,f+.02,1.14,.08,.18,ivory);
    if(details.boxes){
      box(wx,1.72*h+.13,f+.13,1.01,.08,.32,pine);
      for(let k=-2;k<=2;k++){
        jewel(wx+k*.19,1.72*h+.19,f+.26,.32,.28,.26,k%2?pine:leaf,k*.62);
        jewel(wx+k*.19,1.72*h+.27+(k%2)*.06,f+.35,.19,.2,.19,blooms[(k+index+2)%5],.45*k);
      }
    }
    box(side*.53,1.14,f+.045,.13,1.94,.16,walnut);
    if(details.canopy){
      const y=2.92*h;
      box(side*.95,.35,f+.38,.24,.5,.24,ivory);
      box(side*.95,.61,f+.38,.25,.08,.25,honey);
      box(side*.79,y-.25,f+.38,.53,.098,.1,walnut,-side*.8);
    }
    if(style==='gable'){
      box(side*1.5,top+1.06,2.47,3.87,.2,.22,walnut,-side*.604);
      box(side*1.5,top+1.06,2.585,3.87,.069,0,ivory,-side*.604);
      box(side*1.55,top+.28,2.47,.14,.56,.15,walnut);
    }
    box(side*2.235,2.184,f+.185,.279,.079,.375,ink);
    glow(side*2.235,1.976,f+.216,.208,.364,.223,0xffdf85);
    box(side*2.235,1.756,f+.216,.272,.085,.275,ink);
    if(!compact) pools.push([...place(side*2.235,f+.36),1.93,1.976,rot]);
  }
  if(style==='gable'){
    box(0,top+.016,2.47,6.18,.18,.18,walnut);
    box(0,top+2.1,0,.25,.18,5.1,oak);
    box(0,top+1.25,2.47,.14,1.6,.09,walnut);
    box(0,top+1.28,2.56,.56,.56,.08,brass,Math.PI/4);
    glow(0,top+1.28,2.608,.43,.43,0,0xffeda1,Math.PI/4);
    box(0,top+1.28,2.62,.05,.62,0,walnut);
    box(0,top+1.28,2.624,.62,.05,0,walnut);
  }
  if(details.chimney) box(-1.35,4.55*h+.6,-.7,.66,.16,.65,walnut);
  // A wood fascia under the existing bilingual name plate.
  box(0,3.72*h,2.5,2.54,.73,.14,walnut);
  for(const side of [-1,1]) box(side*.8,top+.1,2.44,.09,.47,.11,brass);
  if(details.canopy){
    box(0,2.92*h+.05,f+.65,2.4,.13,.068,walnut);
    for(let k=-4;k<=4;k++) box(k*.256,2.92*h+.13,f+.25,.14,.035,.8,ivory);
  }
  // A painted panel door, brass letter flap, star light and a short stoop.
  box(0,2.01,f+.055,1.32,.1,.17,oak);
  box(0,1.071,f+.1,.84,1.734,0,pine);
  for(const side of [-1,1]) box(side*.195,.628,f+.108,.319,.606,0,res.color);
  box(0,1.54,f+.11,.47,.47,0,brass,Math.PI/4);
  glow(0,1.54,f+.118,.348,.348,0,0xffe49c,Math.PI/4);
  box(0,1.042,f+.125,.38,.088,.055,brass);
  jewel(.329,1.14,f+.175,.124,.124,.14,brass,.23);
  box(0,.116,f+.172,1.67,.19,.48,0xb18663);
  box(0,.227,f+.17,1.7,.07,.5,ivory);
  // Centre the stool under the resident's actual rest pose.
  for(const side of [-1,1]) box(-1.25+side*.307,.278,3.2,.107,.496,.385,walnut);
  box(-1.25,.52,3.2,.875,.127,.541,oak);
  box(-1.25,.607,3.2,.756,.076,.481,res.accent||ivory);
  pools.push([...place(0,f+.8),3.6]);
  // Rin keeps a lending shelf on the veranda. Nari grows flowers in pots.
  if(id==='rin'){
    box(1.685,.89,f+.24,1.22,1.25,.36,walnut);
    for(let row=0;row<2;row++){
      box(1.685,.53+row*.432,f+.3,1.26,.071,.405,honey);
      for(let k=0;k<7;k++){
        const size=.23+.054*((k+row)%3);
        box(1.22+.145*k,.566+row*.432+size/2,f+.45,.123,size,.093,[0xb13945,brass,ivory,pine,peach,0x639bc6,berry][(k+row)%7]);
      }
    }
    box(1.685,1.5,f+.24,1.33,.092,.68,pine);
  }
  if(id==='nari'){
    for(let i=0;i<3;i++){
      const px=1.323+i*.4,y=.74+(i%2)*.18;
      box(px,.4,f+.35,.34,.6,.38,0xcd673b);
      box(px,.629,f+.35,.382,.11,.41,peach);
      jewel(px,y,f+.331,.51,.42,.44,leaf);
      jewel(px,y+.153,f+.36,.32,.35,.28,blooms[i+1]);
    }
  }
  // Use the same day glass and occupied room atlas as the front windows.
  for(const turn of [-1,1,2]){
    const yaw=rot+turn*Math.PI/2,depth=turn===2?d:w;
    face(x,z,yaw);
    windows.push([...place(0,depth+.05),yaw]);
    box(0,1.918,depth+.012,1.54,1.59,.068,walnut);
    box(0,1.127,depth+.075,1.87,.142,.27,ivory);
    box(0,2.73,depth+.075,1.88,.152,.28,oak);
    for(const side of [-1,1]) box(side*.925,1.91,depth+.072,.31,1.4,.108,res.color);
    if(!compact){
      box(0,1.91,depth+.082,.074,1.52,0,ivory);
      box(0,2.21,depth+.083,1.48,.077,0,ivory);
    }
  }
}

// A continuous sandstone ribbon from the main avenue to the middle of
// the shared garden. The curb follows exactly the same sampled tangents.
function layWalk(T,q,paving,a,compact,pools,addPost,plants,sign){
  const p=[],uv=[],idx=[],origin=q.position;
  const lamps=new Set([6,22,36,49,61,73]);
  let length=0;
  for(let i=0;i<walk.length;i++){
    const [wx,wz]=walk[i],[u,v]=walk[Math.max(0,i-1)],[endX,endZ]=walk[Math.min(walk.length-1,i+1)];
    const x=wx-origin.x,z=wz-origin.z,yaw=Math.atan2(endX-u,endZ-v);
    a.face(x,z,yaw);
    if(i){
      const start=p.length/3-2;
      length+=Math.hypot(wx-u,wz-v);
      idx.push(start,start+2,start+1,start+2,start+3,start+1);
    }
    for(const s of [-1,1]){
      const [bx,bz]=a.place(s*1.96,0);
      p.push(bx,.048,bz); uv.push(s*.079,length*.04);
      if(i&&Math.hypot(x,z)>13.15){
        const prev=p.length-9,dx=bx-p[prev],dz=bz-p[prev+2];
        a.face(bx-dx*.5,bz-dz*.5,Math.atan2(dx,dz));
        a.box(0,.065,0,.34,0,Math.hypot(dx,dz)-.025,[0xb17f60,0xc99370,0xe4b77f,0xdea879][i%4]);
        a.face(x,z,yaw);
      }
      if(lamps.has(i)&&!(i===73&&s===-1)){
        const offset=s*(i===6?3.11:2.41);
        const [tx,tz]=a.place(offset,0);
        a.box(offset,.26,0,.43,.46,.43,ink);
        a.box(offset,1.39,0,.142,2.3,.142,pine);
        a.box(offset,2.476,0,.49,.146,.49,brass);
        a.glow(offset,2.89,0,.399,.72,.399,0xffde8c);
        a.box(offset,3.28,0,.639,.095,.639,ink);
        a.jewel(offset,3.31,0,.91,.593,.91,pine);
        a.jewel(offset,3.673,0,.216,.323,.216,brass);
        if(!compact) for(const dx of [-.21,.21]) for(const dz of [-.21,.21]) a.box(offset+dx,2.87,dz,.046,.761,.046,ink);
        pools.push([tx,tz,6.6],[tx,tz,3.28,2.9,yaw]);
        addPost({x:tx+origin.x,z:tz+origin.z,r:.29});
        if(i!==73) plants.push([...a.place(offset,.83),yaw]);
        if(i===6&&s===1){
          // The station-side waymark and the garden gate share one translated
          // board material, so switching languages also refreshes this end.
          const board=sign.clone(),[px,pz]=a.place(offset,-.137);
          board.position.set(px,1.674,pz); board.rotation.y=yaw+Math.PI;
          board.scale.setScalar(.84); q.add(board);
          a.box(offset,1.674,-.085,2.697,.744,.086,walnut);
        }
      }
    }
    if(i%5===1) star(a,x,z,yaw,.382);
    if(i===49||i===61){
      // A shallow catenary of tiny lit stars over the two bends.
      const y=t=>3.37-.526*(1-t*t);
      for(let k=0;k<12;k++){
        const u=k/6-1,v=u+1/6,x0=(u+v)*1.205,dy=y(v)-y(u);
        a.box(x0,(y(u)+y(v))/2,0,Math.hypot(2.41/6,dy)+.012,.028,.026,ink,Math.atan2(dy,2.41/6));
        if(k%2===1||k===6){
          const r=k===6?.25:.126;
          a.glow(u*2.41,y(u)-r*.575,0,r,r,.094,k===6?0xffca58:0xfff2bf,Math.PI*.25);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals();
  const path=new T.Mesh(g,paving); path.receiveShadow=true; q.add(path);
  return +length.toFixed(2);
}

function star(a,x,z,yaw,r){
  a.face(x,z,yaw); a.box(0,.054,0,r,0,r,0x75553c);
  a.face(x,z,yaw+Math.PI/4); a.box(0,.057,0,r,0,r,0x956443);
  a.box(0,.06,0,r*.7,0,r*.7,brass);
  a.face(x,z,yaw); a.box(0,.063,0,r*.46,0,r*.46,ivory);
}

function garden(a,plants,compact){
  for(const r of [9.5,13.6]){
    const n=r===9.5?64:84;
    for(let i=0;i<n;i++){
      const t=i*TAU/n,x=Math.cos(t)*r,z=Math.sin(t)*r;
    if(r>10&&x<0&&z<0&&Math.abs(x-z)<3.4) continue;
      a.face(x,z,-t); a.box(0,.067,0,.295,0,TAU*r/n-.041,i%3===2?0xad7756:0xce9766);
    }
  }
  for(let j=0;j<12;j++){
    const yaw=TAU*j/12,x=Math.cos(yaw),z=Math.sin(yaw);
    // Alternating long and short sunbeams around the flower bed.
    a.face(x*6.86,z*6.86,-yaw);
    a.box(0,.036,0,(j%2?.96:1.7),0,.35,0xce9b6c);
    star(a,x*8.4,z*8.4,-yaw,j%2?.37:.61);
    if(j%3!==0) plants.push([x*4.79,z*4.79,yaw]);
    if(!compact) star(a,x*11.55,z*11.55,-yaw,.416);
  }
}

export function dressStarlightRow(T,q,{homes,compact,toon,glow,lampGlows,night,paving,winMat,plants,addPost,sign}){
  const a=atelier(T),pools=[],windows=[],beds=[];
  for(const home of homes) cottage(a,home,q.position,compact,pools,windows);
  const length=layWalk(T,q,paving,a,compact,pools,addPost,beds,sign);
  garden(a,beds,compact);
  const triangles=a.finish(q,toon),pose=new T.Object3D();
  const glass=new T.InstancedMesh(new T.PlaneGeometry(1.36,1.399),winMat,windows.length);
  windows.forEach(([x,z,angle],i)=>{
    pose.position.set(x,1.918,z); pose.rotation.y=angle; pose.updateMatrix(); glass.setMatrixAt(i,pose.matrix);
  });
  q.add(glass);
  const meadow=new T.InstancedMesh(plants.shapes.meadow,plants.material,beds.length);
  beds.forEach(([x,z,angle],i)=>{
    pose.position.set(x,.049,z); pose.rotation.y=angle+Math.PI*.5;
    pose.scale.set(.81,1.4,.81); pose.updateMatrix(); meadow.setMatrixAt(i,pose.matrix);
  });
  q.add(meadow);
  const light=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:glow,color:0xffac50,transparent:true,opacity:night?.65:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending
  }),pools.length);
  pools.forEach(([x,z,r,y,yaw],i)=>{
    pose.position.set(x,y||.083,z); pose.rotation.set(y?0:-Math.PI/2,yaw||0,0);
    pose.scale.set(r,r,1); pose.updateMatrix(); light.setMatrixAt(i,pose.matrix);
  });
  light.material.forceSinglePass=true;
  light._nightOp=.65; lampGlows.push(light); q.add(light);
  const lampCount=pools.filter(pool=>pool.length===3).length-homes.length;
  return {length,trimTriangles:triangles,sideWindows:windows.length,lamps:lampCount,meadows:beds.length,batches:7};
}
