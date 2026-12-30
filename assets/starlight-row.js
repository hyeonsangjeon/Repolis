import { cottageLights } from './resident-life.js?v=3';
import { townGeometry } from './town-art.js?v=1';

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

// A local palette carries a resident's colour through the slate, shutters,
// painted plaque and door. Public-town residents also keep their own colour.
const paints={
  sol:[0xffe1b4,0x657fc9,0x35518b], jun:[0xf4d6ae,0x379395,0x18535b],
  nari:[0xffebbf,0xe78943,0x94442f], tae:[0xffdfcb,0x84659d,0x513658],
  rin:[0xffe9be,0x32937e,0x145343], mira:[0xffe1b9,0xc96454,0x763c3e],
  kai:[0xffe1a8,0xcf6836,0x7c372c], noa:[0xffead5,0x4d9abc,0x28536c],
  auri:[0xffdda2,0x4d9382,0x24554a]
};
export function cottagePaint(res){ return Object.hasOwn(paints,res.id)?paints[res.id]:[0xffe8ce,res.color,0x24554a]; }

export function cottageSign(T,res,lang,anisotropy){
  const [,roof,trim]=cottagePaint(res);
  return plaque(T,(res[lang]||res.ko).name,roof,trim,anisotropy,false);
}
export function starlightSign(T,label,anisotropy){
  return plaque(T,label,0x78639f,0x473468,anisotropy,true);
}
function plaque(T,name,roof,trim,anisotropy,wide){
  const cv=document.createElement('canvas'); cv.width=384; cv.height=108;
  const g=cv.getContext('2d');
  const enamel=g.createLinearGradient(0,0,0,108);
  enamel.addColorStop(0,'#'+roof.toString(16).padStart(6,'0')); enamel.addColorStop(.46,'#'+trim.toString(16).padStart(6,'0')); enamel.addColorStop(1,'#2e2022');
  function cartouche(d,paint){
    g.beginPath();
    for(const [x,y] of [[d+24,d],[360-d,d],[384-d,24+d],[384-d,84-d],[360-d,108-d],[24+d,108-d],[d,84-d],[d,24+d]])g.lineTo(x,y);
    g.closePath(); g.fillStyle=paint; g.fill();
  }
  cartouche(0,'#492c20'); cartouche(5,'#dda561'); cartouche(9,enamel);
  for(const x of (wide?[35,349]:[49,335])){
    g.fillStyle='#ffd583'; g.beginPath();
    for(let k=0;k<8;k++){
      const a=k*TAU/8,r=k%2?6:18;
      g.lineTo(x+r*Math.cos(a),54+1.3*r*Math.sin(a));
    }
    g.closePath(); g.fill();
  }
  g.textAlign='center'; g.textBaseline='middle';
  g.font='bold '+(wide?39:65)+'px Georgia,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  g.lineJoin='round'; g.lineWidth=6; g.strokeStyle='rgba(32,17,10,.5)'; g.strokeText(name,192,59,wide?264:217);
  g.fillStyle='#fff4d1'; g.fillText(name,192,57,wide?264:217);
  const t=new T.CanvasTexture(cv); t.colorSpace=T.SRGBColorSpace; t.anisotropy=Math.min(anisotropy,8); t.userData.townSign=true; return t;
}

// Rings from the flared eave to the ridge. Keep the phase of every course
// continuous in real distances along the slope, even on the triangular hips.
const slopes=[[0,1],[.13,.86],[.45,.57],[.75,.32],[1,0]];
const roofProfile={
  hip:{height:2.16,base:.572,wide:1.094,peak:1.995},
  gable:{height:2.39,base:0,wide:2.92,peak:2.39},
  hex:{height:2.47,base:.572,wide:.96,peak:2.075}
};
function outline(style,k){
  const w=style==='hip'?.74+2.18*k:roofProfile.gable.wide*k,d=2.55*(style==='gable'?1:k);
  if(style==='hex')return [[-2.43*k,d],[2.43*k,d],[3.19*k,0],[2.43*k,-d],[-2.43*k,-d],[-3.19*k,0]];
  return [[-w,d],[w,d],[w,-d],[-w,-d]];
}
export function cottageRoofData(style){
  const pos=[],uv=[],{height,base,wide,peak}=roofProfile[style];
  function courses(kind,ringAt,y0,y1){
    let last=ringAt(1),y=y0;
    const phase=last.map(()=>0);
    for(const [t,k] of slopes.slice(1)){
      const ring=ringAt(k),level=y0+t*(y1-y0);
      for(let i=0;i<ring.length;i++){
        if(kind==='gable'&&i%2===0)continue;
        const j=(i+1)%ring.length;
        const [x,z]=last[i],[u,v]=last[j],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
        const dy=level-y,offset=(ring[i][0]-x)*dz/len-(ring[i][1]-z)*dx/len;
        const rise=Math.hypot(dy,offset);
        function vertex(p,h,s){
          pos.push(p[0],h,p[1]);
          uv.push((p[0]*dx+p[1]*dz)/len,s);
        }
        vertex(last[i],y,phase[i]); vertex(last[j],y,phase[i]); vertex(ring[i],y+dy,phase[i]+rise);
        if(ring[i][0]!==ring[j][0]||ring[i][1]!==ring[j][1]){
          vertex(last[j],y,phase[i]); vertex(ring[j],y+dy,phase[i]+rise); vertex(ring[i],y+dy,phase[i]+rise);
        }
        phase[i]+=rise;
      }
      last=ring; y=level;
    }
  }
  courses(style,k=>outline(style,k),0,height);
  // Bake the dormer tiles into the same instance, just above the wood
  // sheathing. A separate material or draw for each window isn't needed.
  if(style!=='gable')courses('gable',k=>{
    const w=wide*k;
    return [[-w,2.519],[w,2.519],[w,0],[-w,0]];
  },base+.071,peak+.071);
  return {pos,uv};
}
export function cottageRoof(T,style){
  const g=new T.BufferGeometry(),{pos,uv}=cottageRoofData(style);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.ridgeHeight=roofProfile[style].height; return g;
}

// One shared batch each for structural timber, light, fine details and snow.
// Only the first two are needed when the camera is outside the neighbourhood.
// Work in facade coordinates and bake into indexed geometry once. Paint, signs
// and paving marks use just the outward face, with packed colours and normals.
function atelier(T,compact){
  const cube=new T.BoxGeometry(), gem=new T.OctahedronGeometry(.5), tint=new T.Color();
  const solid=batch(), fine=batch(), lit=batch(), snow=batch(), bush=new T.IcosahedronGeometry(.5);
  function batch(){ return {p:[],n:[],rgb:[],idx:[]}; }
  let ox=0,oz=0,c=1,s=0,paint=solid;
  function face(x,z,yaw){ ox=x; oz=z; c=Math.cos(yaw); s=Math.sin(yaw); }
  function place(x,z){ return [ox+c*x+s*z,oz-s*x+c*z]; }
  // Stamp the shared, indexed Blender pieces into the existing near batch
  // once. Rotate the packed normals with the facade. The library stays
  // immutable and the seasonal roof UVs and illuminated glass stay separate.
  function carve(name,x,y,z,color=0xffffff,scale=1){
    const geometry=townGeometry('C_'+name);
    if(!geometry)return false;
    const {position,normal,color:albedo}=geometry.attributes;
    const {p,n,rgb,idx}=fine,base=p.length/3;
    tint.set(color);
    for(let i=0;i<position.count;i++){
      const u=x+position.getX(i)*scale,v=z+position.getZ(i)*scale;
      p.push(ox+c*u+s*v,y+position.getY(i)*scale,oz-s*u+c*v);
      const nx=normal.getX(i),nz=normal.getZ(i);
      n.push(Math.round(127*(c*nx+s*nz)),Math.round(127*normal.getY(i)),Math.round(127*(c*nz-s*nx)));
      rgb.push(Math.round(255*albedo.getX(i)*tint.r),Math.round(255*albedo.getY(i)*tint.g),Math.round(255*albedo.getZ(i)*tint.b));
    }
    for(const i of geometry.index.array)idx.push(base+i);
    return true;
  }
  function piece(x,y,z,w,h,d,color,angle=0,shape=cube,target=paint){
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
  // Convex, counter-clockwise polygons on the facade. Inlay and arched
  // panes have no back faces or overlapping transparent cutouts.
  function panel(points,z,color,target=paint){
    const {p,n,rgb,idx}=target,base=p.length/3;
    tint.set(color);
    for(const [x,y] of points){
      p.push(ox+c*x+s*z,y,oz-s*x+c*z);
      n.push(Math.round(127*s),0,Math.round(127*c));
      rgb.push(Math.round(255*tint.r),Math.round(255*tint.g),Math.round(255*tint.b));
    }
    for(let i=2;i<points.length;i++)idx.push(base,base+i-1,base+i);
  }
  function round(x,y,z,r,color,light=false,arch=false){
    const pts=[];
    for(let i=0;i<(arch?9:16);i++)pts.push([x+r*Math.cos(i*TAU/16),y+r*Math.sin(i*TAU/16)]);
    panel(pts,z,color,light?lit:paint);
  }
  function finish(scene,toon){
    const coat=toon(0xffffff); coat.vertexColors=true;
    // The main promenade starts at the plaza. Give costly house details their
    // own, much smaller bounds and drop them before they become subpixel.
    const lod=new T.LOD(),near=new T.Group();
    lod.addLevel(near,0); lod.addLevel(new T.Group(),compact?66:87,.095);
    scene.add(lod);
    for(const data of [solid,lit,fine,snow]){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
      geo.setAttribute('normal',new T.Int8BufferAttribute(data.n,3,true));
      geo.setAttribute('color',new T.Uint8BufferAttribute(data.rgb,3,true));
      geo.setIndex(data.idx);
      const mesh=new T.Mesh(geo,data===lit?new T.MeshBasicMaterial({vertexColors:true}):coat);
      mesh.receiveShadow=data!==lit;
      (data===fine||data===snow?near:scene).add(mesh);
      if(data===snow)scene._frost=mesh;
      if(data===lit)scene._lamps=mesh;
    }
    cube.dispose(); gem.dispose(); bush.dispose();
    return {trimTriangles:(solid.idx.length+lit.idx.length+fine.idx.length+snow.idx.length)/3,nearTriangles:(fine.idx.length+snow.idx.length)/3};
  }
  return {face,place,box:piece,finish,panel,round,carve,lightOffset:()=>lit.rgb.length,detail:on=>{paint=on?fine:solid;},
    drift:(x,y,z,w,h,d,angle=0,soft=false)=>piece(x,y,z,w,h,d,0xf0f6ff,angle,soft?bush:cube,snow),
    shrub:(x,y,z,w,h,d,col,angle)=>piece(x,y,z,w,h,d,col,angle,bush),
    jewel:(x,y,z,w,h,d,col,angle)=>piece(x,y,z,w,h,d,col,angle,gem),
    glow:(x,y,z,w,h,d,col,angle)=>piece(x,y,z,w,h,d,col,angle,cube,lit)};
}

const walnut=0x68402e,oak=0xa96039,honey=0xe6974e,brass=0xf4bd57,ivory=0xffefd1;
const pine=0x1b5145,ink=0x25404a,berry=0xde3d5c,leaf=0x52995a,peach=0xff9873;
const blooms=[berry,ivory,0xff858c,brass,0xcb96f6];

// Work in each elevation's own coordinates so the wall, eave and roof
// share an exact profile. Gables and dormers get a back as well as a face.
function attic(a,home,x,z,top,compact,pools){
  const {box,round,panel,face,place,drift}=a,{style,rot,details,res,index}=home;
  const {height,base,wide,peak}=roofProfile[style],gable=style==='gable',hex=style==='hex';
  const [plaster,tile,trim]=cottagePaint(res);
  const corners=outline(style,1);
  for(let i=0;i<corners.length;i++){
    if(gable&&i%2===0)continue;
    const [ax,az]=corners[i],[bx,bz]=corners[(i+1)%corners.length];
    face(x,z,rot);
    const [mx,mz]=place((ax+bx)/2,(az+bz)/2),width=Math.hypot(bx-ax,bz-az);
    face(mx,mz,rot+Math.atan2(az-bz,bx-ax));
    box(0,top-.065,-.219,width,.16,.475,walnut);
    box(0,top-.065,.026,width,.047,0,honey);
    drift(0,top+.046,-.077,width+.012,.094,.227);
    if(!compact)for(let j=1;j<width/.6;j++)drift(-width*.5+j*.6,top,.021,.74,.153+.038*(j%3),.275,0,true);
  }
  face(x,z,rot);
  if(!hex){
    const d=gable?5.22:1.68,angle=gable?0:Math.PI/2;
    face(x,z,rot+angle); box(0,top+height,0,.193,.144,d,trim);
    drift(0,top+height+.082,0,.21,.062,d+.015);
  }
  face(x,z,rot);
  if(!gable)a.carve(hex?'Hex':'Hip',0,top,0,trim);
  if(details.chimney){
    const y=top+2.13;
    box(-1.35,y,-.7,.656,.18,.658,walnut);
    if(!a.carve('Flue',-1.35,y,-.7)){
      box(-1.35,y-.185,-.7,.57,.09,.57,0xd79f79);
      box(-1.35,y+.16,-.7,.364,.224,.375,0xac5b40);
    }
    drift(-1.35,y+.103,-.7,.68,.099,.679);
    for(let i=0;i<4;i++)box(-1.35+(i%2?.117:-.117),y-.336-i*.126,-.445,.199,.094,0,i%2?0xb7785a:0xcc8d68);
  }
  if(details.finial)box(0,top+height+.139,0,.079,.311,.079,brass);
  for(const back of [false,true]){
    if(back&&!gable)continue;
    face(x,z,back?rot+Math.PI:rot);
    // Extend the dormer behind the main roof, closing the sides.
    const depth=gable?.255:2.535,surface=2.473;
    if(!gable){
      box(0,top+base/2,1.236,wide*1.78,base,2.47,plaster);
      for(const k of [-1,1])box(k*wide*.87,top+base/2,surface,.108,base,.113,walnut);
    }
    box(0,top+.061,2.35,gable?5.61:2*wide,.154,.342,walnut);
    for(const side of [-1,1]){
      for(let j=1;j<slopes.length;j++){
        const [t0,r0]=slopes[j-1],[t1,r1]=slopes[j];
        const x0=side*wide*r0,x1=side*wide*r1,y0=top+base+t0*(peak-base),y1=top+base+t1*(peak-base);
        const band=[[0,y0],[x0,y0],[x1,y1],[0,y1]];
        if(!r1)band.pop();
        panel(side===1?band:band.reverse(),surface,plaster);
        const midX=(x0+x1)/2,midY=(y0+y1)/2,length=Math.hypot(x1-x0,y1-y0)+.043,angle=-side*Math.atan2(y1-y0,Math.abs(x1-x0));
        if(!gable)box(midX,midY-.055,1.241,length,.11,depth,tile,angle);
        box(midX,midY,2.54,length,.178,.152,walnut,angle);
        box(midX,midY-.019,2.621,length,.058,0,ivory,angle);
        drift(midX,midY+.098,2.478,length+.033,.091,.293,angle);
      }
      if(gable){
        box(side*1.75,top+.436,2.509,.132,.779,.109,walnut);
        box(side*.884,top+.778,2.51,.129,1.486,.112,walnut);
        box(side*1.309,top+.624,2.525,1.01,.112,.098,oak,-side*.733);
      }
    }
    const y=top+(gable?1.195:1.083),r=gable?.504:.426;
    if(gable)a.carve('Gable',0,top,2.556);
    a.carve('Oculus',0,y,2.618,0xffffff,gable?1:.85);
    if(!back){
      const crestY=top+peak+.235;
      a.carve('Crown',0,crestY,2.531);
      a.carve('Enamel',0,crestY,2.531,trim);
      a.carve(Object.hasOwn(paints,res.id)?res.id:'star',0,crestY,2.531);
    }
    box(0,top+peak-.356,2.52,.108,.623,.1,walnut);
    round(0,y,2.58,r+.072,walnut);
    round(0,y,2.589,r,brass);
    round(0,y,2.598,r-.04,trim);
    round(0,y,2.607,r-.111,0xffdf80,true);
    const spokes=index%3===2?3:2;
    for(let k=0;k<spokes;k++)box(0,y,2.618+k*.003,(r-.09)*2,.053,0,walnut,k*Math.PI/spokes+(index%3===0?Math.PI/4:0));
    round(0,y,2.634,.059,brass);
    if(!compact)pools.push([...place(0,2.646),2.4,y,back?rot+Math.PI:rot]);
  }
  face(x,z,rot);
  // Backing and two brass pins for the enamel nameplate.
  box(0,top+.324,2.601,1.955,.474,.183,walnut);
  for(const s of [-1,1])box(s*.697,top+.573,2.619,.053,.178,.105,brass);
}

// Each resident leaves one small, recognizable object in the right bay.
// The porch centre, seat, and walkable approach all stay clear.
const porchTools={sol:'Specimen',jun:'Toolbox',tae:'Abacus',auri:'Scales',mira:'Easel',kai:'Wayfinder',noa:'Scope'};
function workbench(a,id,f){
  const {box,round,jewel,panel}=a;
  const x=1.54,z=f+.345;
  if(id==='sol'||id==='jun'||id==='tae'||id==='auri'){
    for(const side of [-1,1])box(x+side*.373,.392,z,.099,.643,.305,walnut);
    box(x,.732,z,.986,.133,.437,oak);
    box(x,.756,z+.219,.951,.034,0,honey);
  }
  if(Object.hasOwn(porchTools,id)&&a.carve(porchTools[id],x,0,z))return;
  if(id==='sol'){
    box(x,.867,z,.428,.149,.338,ink);
    box(x,.946,z,.491,.046,.379,brass);
    jewel(x,1.198,z,.553,.598,.548,0x70a5e7);
    jewel(x-.093,1.24,z+.169,.124,.195,.118,ivory,.294);
    for(const side of [-1,1])jewel(x+side*.344,1.123+side*.116,z,.14,.197,.147,brass);
  }else if(id==='jun'){
    // Stacked toolbox and a ship's wheel over the harbour workbench.
    box(x,.93,z,.717,.241,.338,berry);
    box(x,1.056,z,.747,.043,.348,ink);
    box(x,.964,z+.171,.099,.117,0,brass);
    round(x,1.364,f,.291,walnut);
    round(x,1.364,f+.01,.241,honey);
    for(let i=0;i<4;i++)box(x,1.364,f+.017,.713,.044,0,walnut,i*Math.PI/4);
    round(x,1.364,f+.024,.093,brass);
  }else if(id==='tae'){
    box(x,1.137,z,.885,.717,.083,walnut);
    box(x,1.145,z+.049,.752,.548,0,ink);
    for(let i=0;i<3;i++){
      const y=.993+i*.169;
      box(x,y,z+.067,.726,.021,0,honey);
      for(let j=0;j<4;j++)jewel(x-.283+j*.142+(j>i?.146:0),y,z+.078,.133,.155,.131,blooms[i],.671);
    }
  }else if(id==='auri'){
    box(x,.84,z,.459,.099,.259,ink);
    box(x,1.177,z,.063,.705,.068,brass);
    box(x,1.41,z,.834,.05,.054,brass);
    jewel(x,1.553,z,.185,.186,.184,honey);
    for(const s of [-1,1]){
      box(x+s*.331,1.238,z,.026,.305,.03,walnut);
      box(x+s*.331,1.063,z,.278,.074,.179,brass);
    }
  }else if(id==='mira'){
    for(const s of [-1,1])box(x+s*.195,.737,z,.074,1.366,.067,walnut,s*.234);
    box(x,1.137,z+.063,.856,.687,.084,oak);
    box(x,1.139,z+.117,.743,.589,0,0xffc685);
    round(x+.134,1.287,z+.126,.103,ivory);
    for(const s of [-1,1]){
      const u=x+s*.123;
      panel([[u-.238,.85],[u+.238,.85],[u,1.15+s*.068]],z+.135+s*.006,s===1?pine:leaf);
    }
    box(x,.777,z+.055,.965,.076,.23,walnut);
  }else if(id==='kai'){
    box(x,.796,z,.092,1.487,.105,walnut);
    jewel(x,1.539,z,.209,.302,.215,brass);
    for(const s of [-1,1]){
      const y=1.051+s*.148;
      box(x,y,z+.065,.603,.22,.075,s>0?pine:berry);
      panel([[x+s*.294,y-.124*s],[x+s*.498,y],[x+s*.294,y+.124*s]],z+.101,s>0?pine:berry);
      box(x,y,z+.114,.087,.087,0,ivory,.786);
    }
  }else if(id==='noa'){
    for(const s of [-1,1])box(x+s*.165,.551,z,.073,1.033,.089,walnut,s*.331);
    box(x,1.136,z,.676,.202,.199,brass,.497);
    box(x+.31,1.304,z,.154,.302,.273,ink,.497);
    box(x-.352,.949,z,.163,.137,.158,ink,.497);
    box(x+.224,1.252,z,.044,.227,.227,honey,.497);
    jewel(x,1.008,z+.105,.152,.152,.152,brass);
  }
}

function cottage(a,home,center,compact,pools,windows,shadows){
  const {box,face,place,jewel,glow,drift,shrub,round}=a,{style,details,rot,index,id,res}=home;
  const x=home.x-center.x,z=home.z-center.z,w=style==='gable'?2.625:style==='hex'?2.425:2.5;
  const d=style==='hex'?2.184:2.1,f=d+.06,h=.94+(index%3)*.035,top=3.2*h;
  home.glassStart=a.lightOffset(); home.haloStart=pools.length;
  attic(a,home,x,z,top,compact,pools);
  home.glassEnd=a.lightOffset(); home.haloEnd=pools.length;
  const [,tile,trim]=cottagePaint(res);
  shadows.push([x,z,rot,11.1,9.54]);
  box(0,.18,0,2*w+.19,.31,2*d+.15,0x887367);
  box(0,.38,0,2*w+.21,.1,2*d+.17,ivory);
  box(0,top-.08,0,2*w+.24,.18,2*d+.2,walnut);
  box(0,top-.18,0,2*w+.21,.07,2*d+.22,honey);
  for(const side of [-1,1]){
    for(const end of [-1,1]) box(side*w,top/2,end*d,.16,top,.16,walnut);
    const wx=side*1.28;
    box(wx,2.35*h,f-.041,.94,1.08,.06,walnut);
    if(side===1){
      // A tiny still life on the inside sill, silhouetted when the desk
      // lamp comes on. Nobody is duplicated inside while walking outside.
      const sill=2.35*h-.313,shade=0x3b282d;
      box(wx,sill-.039,f+.003,.733,.082,0,shade);
      if(id==='rin'||id==='tae'||id==='auri'){
        for(const s of [-1,1])box(wx+.135+s*.089,sill+.071,f+.005,.199,.123,0,shade,s*.316);
        for(let k=0;k<3;k++)box(wx-.176,sill+.043+k*.074,f+.005,.202+.023*(k%2),.061,0,shade);
      }else if(id==='nari'||id==='mira'){
        box(wx+.156,sill+.073,f+.004,.215,.149,0,shade);
        box(wx+.156,sill+.198,f+.005,.024,.162,0,shade);
        for(const s of [-1,1])box(wx+.156+s*.059,sill+.234,f+.006,.148,.077,0,shade,s*.67);
      }else{
        box(wx+.184,sill+.086,f+.004,.037,.188,0,shade);
        a.panel([[wx+.063,sill+.156],[wx+.307,sill+.156],[wx+.249,sill+.295],[wx+.112,sill+.295]],f+.006,shade);
      }
    }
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
    a.detail(true);
    if(!compact){
      for(const s of [-1,1])for(const dy of [-.35,-.18,0,.18,.35])box(wx+s*.57,2.35*h+dy,f+.077,.18,.052,0,tile);
      box(wx,2.35*h,f+.014,.045,.94,0,ivory);
      box(wx,2.35*h+.153,f+.015,.813,.053,0,ivory);
    }
    const edge=side*2.4;
    shadows.push([...place(edge,3),rot,3.17,1.87]);
    box(edge,.154,3,1.14,.228,.53,walnut);
    box(edge,.245,3,1.17,.09,.582,oak);
    for(let j=-1;j<=1;j++){
      const px=edge+j*.298,y=j?.485:.606;
      shrub(px,y,3,.62,.639,.575,j?0x407450:pine,.31*j);
      drift(px,y+.237,3,.592,.235,.559,.17*j,true);
      if(!compact)for(const k of [-1,1])jewel(px+.07*k,y+.076*k,3.246,.146,.155,.14,k>0?berry:brass);
    }
    a.detail(false);
    box(side*2.235,2.184,f+.185,.279,.079,.375,ink);
    a.carve('Lamp',side*2.235,1.976,f+.216);
    glow(side*2.235,1.976,f+.216,.208,.364,.223,0xffdf85);
    box(side*2.235,1.756,f+.216,.272,.085,.275,ink);
    if(!compact) pools.push([...place(side*2.235,f+.36),1.93,1.976,rot]);
  }
  if(details.canopy){
    box(0,2.92*h+.05,f+.65,2.4,.13,.068,walnut);
    drift(0,2.92*h+.16,f+.26,2.433,.087,.898);
    for(let k=-4;k<=4;k++){
      round(k*.257,2.92*h+.004,f+.691,.129,k%2?ivory:tile);
      if(k%2)glow(k*.257,2.92*h-.135,f+.696,.083,.111,.079,0xffdf76,Math.PI/4);
    }
    for(let k=-4;k<=4;k++) box(k*.256,2.92*h+.13,f+.25,.14,.035,.8,ivory);
  }
  // A painted panel door, brass letter flap, star light and a short stoop.
  a.carve('Door',0,0,f);
  box(0,2.01,f+.055,1.32,.1,.17,oak);
  round(0,2.01,f+.053,.575,walnut,false,true);
  round(0,2.01,f+.065,.473,honey,false,true);
  round(0,2.01,f+.077,.411,0xffe4a3,true,true);
  for(let i=1;i<=3;i++){
    const a=Math.PI*i/4;
    box(.194*Math.cos(a),2.01+.194*Math.sin(a),f+.081,.429,.047,0,walnut,a);
  }
  box(0,1.071,f+.1,.84,1.734,0,trim);
  for(const side of [-1,1]) box(side*.195,.628,f+.108,.319,.606,0,tile);
  box(0,1.54,f+.11,.47,.47,0,brass,Math.PI/4);
  glow(0,1.54,f+.118,.348,.348,0,0xffe49c,Math.PI/4);
  box(0,1.042,f+.125,.38,.088,.055,brass);
  jewel(.329,1.14,f+.175,.124,.124,.14,brass,.23);
  box(0,.116,f+.172,1.67,.19,.48,0xb18663);
  box(0,.227,f+.17,1.7,.07,.5,ivory);
  box(0,.265,f+.213,.901,0,.373,tile);
  box(0,.267,f+.219,.862,0,.32,trim);
  // Centre the stool under the resident's actual rest pose.
  a.carve('Apron',0,0,2.16);
  for(const side of [-1,1]) box(-1.25+side*.307,.278,3.2,.107,.496,.385,walnut);
  box(-1.25,.52,3.2,.875,.127,.541,oak);
  box(-1.25,.607,3.2,.756,.076,.481,res.accent||ivory);
  shadows.push([...place(-1.25,3.2),rot,2.395,1.788]);
  pools.push([...place(0,f+.8),3.6]);
  a.detail(true);
  workbench(a,id,f);
  // Rin keeps a lending shelf on the veranda. Nari grows flowers in pots.
  if(id==='rin'&&!a.carve('Library',1.58,0,f+.24)){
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
  if(id==='nari'&&!a.carve('Pots',1.566,0,f+.35)){
    for(let i=0;i<3;i++){
      const px=1.323+i*.4,y=.74+(i%2)*.18;
      box(px,.4,f+.35,.34,.6,.38,0xcd673b);
      box(px,.629,f+.35,.382,.11,.41,peach);
      jewel(px,y,f+.331,.51,.42,.44,leaf);
      jewel(px,y+.153,f+.36,.32,.35,.28,blooms[i+1]);
    }
  }
  // Tumbled blocks around the plinth. The timber feet cast into the stone.
  const stones=[0x957d71,0xccab91,0xbc9885,0xad8775,0xd4b699];
  for(let turn=0;turn<4;turn++){
    if(compact&&turn!==0)continue;
    const breadth=turn%2?d:w,depth=turn%2?w:d;
    face(x,z,rot+turn*Math.PI/2);
    box(0,.541,depth+.017,breadth*2,.305,.099,0x907362);
    box(0,.716,depth+.015,breadth*2+.071,.067,.158,oak);
    for(let row=0;row<2;row++){
      const count=8+(row?0:1),len=2*breadth/count;
      for(let j=0;j<count;j++)box(-breadth+len*(j+.5),.214+row*.34,depth+(row?.073:.092),len-.029,.278,0,stones[(index+j*2+turn+row)%5]);
    }
  }
  a.detail(false);
  // Use the same day glass and occupied room atlas as the front windows.
  for(const turn of [-1,1,2]){
    const yaw=rot+turn*Math.PI/2,depth=turn===2?d:w;
    face(x,z,yaw);
    a.carve('Bay',0,0,depth);
    windows.push([...place(0,depth+.05),yaw]);
    box(0,1.918,depth+.012,1.54,1.59,.068,walnut);
    box(0,1.127,depth+.075,1.87,.142,.27,ivory);
    box(0,2.73,depth+.075,1.88,.152,.28,oak);
    a.detail(true);
    for(const side of [-1,1]){
      box(side*.925,1.91,depth+.072,.31,1.4,.108,trim);
      if(!compact)for(let t=-2;t<=2;t++)box(side*.925,1.91+t*.238,depth+.133,.233,.095,0,tile);
      box(side*1.656,top-.53,depth+.061,1.12,.156,.138,walnut,side*.858);
    }
    a.detail(false);
    drift(0,1.203,depth+.16,1.751,.081,.185);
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
    // The diagonal approach to the cottages cuts inside the last bend.
    // Leave the walking camera room there, including the suspended lights.
    const right=i===6?3.11:2.41,left=i===61?4.5:right;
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
        const offset=s<0?-left:right;
        const [tx,tz]=a.place(offset,0);
        a.box(offset,.26,0,.43,.46,.43,ink);
        a.box(offset,1.39,0,.142,2.3,.142,pine);
        a.box(offset,2.476,0,.49,.146,.49,brass);
        a.glow(offset,2.89,0,.399,.72,.399,0xffde8c);
        a.box(offset,3.28,0,.639,.095,.639,ink);
        a.jewel(offset,3.31,0,.91,.593,.91,pine);
        a.jewel(offset,3.673,0,.216,.323,.216,brass);
        if(i===49||i===61){
          a.box(offset,4.035,0,.068,.75,.068,ink);
          a.jewel(offset,4.41,0,.15,.188,.15,brass);
        }
        if(!compact) for(const dx of [-.21,.21]) for(const dz of [-.21,.21]) a.box(offset+dx,2.87,dz,.046,.761,.046,ink);
        pools.push([tx,tz,6.6],[tx,tz,3.28,2.9,yaw]);
        addPost({x:tx+origin.x,z:tz+origin.z,r:.29});
        if(i!==73) plants.push([...a.place(offset,.83),yaw]);
        if(i!==6){
          a.shrub(offset+s*.266,.295,-.472,.741,.671,.748,pine);
          a.drift(offset+s*.266,.559,-.472,.664,.171,.653,.127*s,true);
          if(!compact)for(let k=-1;k<=1;k++)a.jewel(offset+s*.266+.166*k,.495,-.318,.165,.216,.171,k?berry:honey,k*.468);
        }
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
      const center=(right-left)*.5,span=(right+left)*.5,step=span/6;
      const y=t=>4.41-.36*(1-t*t);
      for(let k=0;k<12;k++){
        const u=k/6-1,v=u+1/6,x0=center+(u+v)*span*.5,dy=y(v)-y(u);
        a.box(x0,(y(u)+y(v))/2,0,Math.hypot(step,dy)+.012,.028,.026,ink,Math.atan2(dy,step));
        if(k%2===1||k===6){
          const r=k===6?.25:.126;
          a.glow(center+u*span,y(u)-r*.575,0,r,r,.094,k===6?0xffca58:0xfff2bf,Math.PI*.25);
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

function roseGarden(a,compact,pools,sign){
  // A low eight-point rosette at the heart of the ring, below sight lines
  // from the benches. Leave every route and all existing colliders alone.
  a.detail(true);
  for(let k=0;k<24;k++){
    const t=TAU*k/24,fx=Math.sin(t),fz=Math.cos(t);
    a.face(fx*2.596,fz*2.596,t);
    a.box(0,.244,0,.659,.219,.301,k%3===1?0xc99370:0xe4b77f);
    if(k%2===0)a.box(0,.221,.159,.103,.105,0,brass,.785);
    a.face(fx*2.129,fz*2.129,t);
    a.shrub(0,.353,0,.994,.47,.872,k%3===1?0x417b4d:pine);
    if(k%2===1)a.drift(0,.522,0,.866,.175,.647,.089,true);
    if(!compact)for(const s of [-1,1]){
      a.jewel(s*.159,.575,.108*s,.24,.299,.216,blooms[k%5],s*.324);
    }
  }
  for(let k=0;k<16;k++){
    const t=k*TAU/16;
    a.face(Math.sin(t)*1.163,Math.cos(t)*1.163,t);
    a.shrub(0,.34,0,1.068,.628,1.622,k%2?leaf:0x2f7166);
    a.jewel(0,k%2?.666:.526,0,.343,.538,.877,k%2?peach:berry);
    if(k%2===0)a.jewel(0,.652,.123,.149,.131,.124,brass,.781);
  }
  a.face(0,0,0);
  a.shrub(0,.373,0,1.819,.752,1.844,pine);
  for(let k=0;k<8;k++){
    const t=k*TAU/8;
    a.face(.368*Math.sin(t),.368*Math.cos(t),t);
    a.jewel(0,.748,0,.43,k%2?.79:.677,.747,k%2?honey:brass);
  }
  a.jewel(0,.928,0,.516,.598,.53,0xffef9c,.785);
  pools.push([0,0,4.62,.924,Math.PI/4]);
  a.detail(false);
  const gate=sign.parent;
  a.face(gate.position.x,gate.position.z,gate.rotation.y);
  a.box(0,2.18,0,3.084,.786,.211,walnut);
  a.box(0,2.645,0,3.368,.113,.337,walnut);
  a.drift(0,2.729,0,3.387,.092,.361);
  for(const s of [-1,1]){
    a.box(s*.389,1.512,0,.922,.111,.097,oak,s*.684);
    a.jewel(s*1.314,1.647,0,.214,.494,.216,brass);
    a.glow(s*1.314,1.638,.028,.144,.213,.152,0xffe5a4);
    a.shrub(s*.253,.304,0,.724,.71,.769,pine);
    a.drift(s*.253,.572,0,.671,.218,.638,.196*s,true);
  }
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

export function dressStarlightRow(T,q,{homes,compact,toon,glow,lampGlows,night,paving,winMat,plants,addPost,sign,front,transoms}){
  const a=atelier(T,compact),pools=[],windows=[],beds=[],shadows=[];
  for(const home of homes) cottage(a,home,q.position,compact,pools,windows,shadows);
  const length=layWalk(T,q,paving,a,compact,pools,addPost,beds,sign);
  garden(a,beds,compact);
  roseGarden(a,compact,pools,sign);
  const trim=a.finish(q,toon),pose=new T.Object3D();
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
  q._cottageLights=cottageLights(T,homes,front,glass,transoms,light,q._lamps);
  light._nightOp=.65; lampGlows.push(light); q.add(light);
  // Reuse the existing feathered light sprite as a soft contact shadow.
  const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:glow,color:0x312339,transparent:true,opacity:.55,depthWrite:false
  }),shadows.length);
  shadows.forEach(([x,z,yaw,w,d],i)=>{
    pose.position.set(x,.053,z); pose.rotation.set(-Math.PI/2,yaw,0,'YXZ');
    pose.scale.set(w,d,1); pose.updateMatrix(); shade.setMatrixAt(i,pose.matrix);
  });
  q.add(shade);
  const lampCount=pools.filter(pool=>pool.length===3).length-homes.length;
  return {length,...trim,sideWindows:windows.length,lamps:lampCount,meadows:beds.length,batches:11};
}
