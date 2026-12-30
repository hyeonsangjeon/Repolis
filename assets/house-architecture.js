import { townGeometry } from './town-art.js?v=2';
import { plantNews } from './house-garden.js?v=1';

// The cap has two continuous slopes. Its depth and rise stay inside the
// existing roof camera volume, including on the narrowest cabins.
export function gableRoofGeometry(THREE,width,rise,halfDepth){
  const end=width*.5, geometry=new THREE.BufferGeometry();
  const p=[],uv=[];
  function face(a,b,c,endWall=false){
    for(const v of [a,b,c]){
      p.push(...v);
      uv.push(endWall?v[0]/width+.5:v[2]/(2*halfDepth)+.5,v[1]/rise);
    }
  }
  const l=[-end,0,halfDepth],r=[end,0,halfDepth],t=[0,rise,halfDepth];
  const behind=([x,y,z])=>[x,y,-z],lb=behind(l),rb=behind(r),tb=behind(t);
  face(l,r,t,true); face(rb,lb,tb,true);
  face(r,rb,tb); face(r,tb,t); face(l,t,tb); face(l,tb,lb);
  // Close the exposed underside of the eaves on both sides.
  face(l,lb,rb); face(l,rb,r);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  return geometry;
}

// The badge sits on the face of a dormer, clear of flaring roof skirts.
export function houseCrestDepth(roof,w){
  const projection={gable:.58,aframe:.58,barrel:.51,mansard:.67,gambrel:.65,hip:.60,shed:.54};
  return w*(projection[roof]??.5)+(roof==='flat'?.11:.17);
}

const gardens={
  spring:{grass:0xa3c97a,hedge:0x539450,shoots:0x99ce73},
  summer:{grass:0x8bc674,hedge:0x478653,shoots:0x85bd5a},
  autumn:{grass:0xc6b56d,hedge:0x927541,shoots:0xe19d48},
  winter:{grass:0x91a999,hedge:0x335c51,shoots:0x779c8e}
};
export function houseGardenPalette(season,weather,downtown){
  const base=gardens[season]||gardens.summer;
  if(weather==='snow') return {plot:0xe2ebf3,hedge:downtown?0xb59c79:0x356255,top:0xf5faff};
  if(downtown) return {plot:0xe0c592,hedge:0xb98d58,top:0xe6c993};
  return {plot:base.grass,hedge:base.hedge,top:base.shoots};
}

// A few islands of ground cover replace the closed ring. The gate, path,
// camera and parcel radius are unchanged. Keep the near edge below the
// former torus's 343 vertices, including its low picket foundations.
export function gardenEdgeGeometry(THREE,radius,seed,compact,far=false){
  const p=[],norm=[],indices=[],paint=[];
  function vertex(x,y,z,nx,ny,nz,c){
    p.push(x,y,z);
    norm.push(Math.round(nx*127),Math.round(ny*127),Math.round(nz*127));
    paint.push(c);
  }
  // A chamfered fieldstone or a tuft, each with a separate crown tint.
  function clump(a,r,w,d,h,stone=false){
    const c=Math.cos(a),s=Math.sin(a),base=p.length/3,n=stone?4:5;
    for(let level=0;level<(far?1:2);level++){
      const size=level?(stone?.93:.69):1;
      for(let i=0;i<n;i++){
        const t=(i+.5)*Math.PI*2/n,u=Math.cos(t),v=-Math.sin(t);
        const x=u*w*size,z=r+v*d*size;
        vertex(x*c+z*s,level?h*(stone?.94:.72):.006,z*c-x*s,
          (u*c+v*s)*.73,level?.75:.38,(v*c-u*s)*.73,stone?4+level:level);
      }
    }
    const tip=p.length/3;
    vertex(s*r,h,c*r,0,1,0,stone?6:2);
    for(let i=0;i<n;i++){
      const l=base+i,k=base+(i+1)%n;
      if(!far) indices.push(l,k,k+n,l,k+n,l+n);
      indices.push(far?l:l+n,far?k:k+n,tip);
    }
  }
  const step=1/radius,phase=(seed%113)*.013;
  if(!far) for(const s of [-1,1]){
    const count=compact?2:3;
    for(let i=0;i<count;i++){
      const a=(1.98+i*.935)*step;
      clump(s*a,radius+.082,.71,.263,.224+i*.019,true);
    }
  }
  const patches=radius>7||compact?6:7;
  for(let i=0;i<patches;i++){
    const f=Math.sin(i*13.64+phase*9),a=.78+(Math.PI*2-1.56)*(i+.45+.2*f)/patches;
    const r=radius-.218-.19*f,scale=.85+f*.22;
    clump(a,r,.783*scale,.548*scale,.745*scale);
    if(far) continue;
    clump(a+.678*step,r-.078,.488,.43,.4+.085*f);
    if(!compact||i%2===0) clump(a-.753*step,r+.103,.561,.298,.228,true);
    const x=Math.sin(a)*r,z=Math.cos(a)*r;
    for(let j=0;j<(compact?2:3);j++){
      const offset=.352+j*.124,u=x-Math.cos(a)*offset,v=z+Math.sin(a)*offset;
      const k=p.length/3;
      vertex(u-.088,.04,v-.094,-.31,.3,-.3,0);
      vertex(u+.088,.04,v+.094,.3,.32,.3,0);
      vertex(u+.14-j*.138,.55+j*.09,v-.03,.04,.96,0,3);
      indices.push(k,k+1,k+2,k+1,k,k+2);
    }
  }
  if(!far&&radius>7){
    // A broken run of old stones between the kitchen window and the pond.
    for(let i=0;i<4;i++){
      const t=i/3;
      clump(3.34-.568*t,radius*(.6+.051*Math.sin(t*Math.PI)),.51,.487,.093,true);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  if(!far){
    geometry.setAttribute('normal',new THREE.Int8BufferAttribute(norm,3,true));
    geometry.setAttribute('color',new THREE.Uint8BufferAttribute(new Uint8Array(p.length),3,true));
    geometry.userData.paint=Uint8Array.from(paint);
  }
  return geometry;
}

// Tuck the irregular outside row just into the ground. The inner six
// rings stay level under the house, yard furniture and the visitor.
export function settleGardenPlot(geometry,radius,seed){
  const p=geometry.attributes.position,phase=(seed%103)*.052;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i);
    if(x*x+y*y<radius*radius*.99) continue;
    const a=Math.atan2(y,x),wave=Math.sin(5*a+phase)+.71*Math.cos(11*a-phase);
    const scale=1+wave*.032;
    p.setXYZ(i,x*scale,y*scale,-.019-.012*wave);
  }
}

// Repaint in place only when the season or snow cover changes.
export function tintGardenEdge(THREE,geometry,base,tips,snow){
  const palette=[base,base.clone().lerp(tips,.31),tips,new THREE.Color(snow?0xf7c792:0xc7dc78),
    new THREE.Color(0x816954),new THREE.Color(snow?0xccc4b9:0xc2a682),new THREE.Color(snow?0xf6f9ff:0xf0ce9a)];
  const attr=geometry.attributes.color,paint=geometry.userData.paint;
  for(let i=0;i<attr.count;i++){
    const c=palette[paint[i]];
    attr.setXYZ(i,c.r,c.g,c.b);
  }
  attr.needsUpdate=true;
}

// The original 8x6 shrub has just enough rings for two tiers of foliage.
// Keep its original indices, draw and seasonal tint.
export function shapeTopiary(THREE,geometry){
  const p=geometry.attributes.position,r=geometry.parameters.radius;
  const profile=[[0,3.48],[.66,2.31],[.95,1.56],[.54,1.58],[1.16,.58],[.38,.49],[0,0]];
  for(let i=0;i<p.count;i++){
    const [width,height]=profile[Math.floor(i/9)],a=(i%9)*Math.PI/4;
    p.setXYZ(i,-Math.cos(a)*width*r,height*r,Math.sin(a)*width*r);
  }
  geometry.setAttribute('color',new THREE.Uint8BufferAttribute(new Uint8Array(p.count*3),3,true));
  geometry.computeVertexNormals();
}

export function tintTopiary(attribute,base,tips,tint,snow){
  const highlights=snow?[1,.83,.043,.48,.026,0,0]:[1,.72,.26,.54,.1,0,0];
  for(let row=0;row<highlights.length;row++){
    tint.copy(base).lerp(tips,highlights[row]);
    for(let i=0;i<9;i++) attribute.setXYZ(row*9+i,tint.r,tint.g,tint.b);
  }
  attribute.needsUpdate=true;
}

// Work in the roof's local frame. CylinderGeometry uses a strip of UVs, with
// one apex vertex per facet at its right edge. Center these over each eave.
export function alignRoofShingles(geometry,roof){
  const {position:p,normal:n,uv}=geometry.attributes;
  if(geometry.type==='ConeGeometry'){
    const sides=geometry.parameters.radialSegments;
    for(let i=1;i<=sides;i++) uv.setX(i,(i-.5)/sides);
  } else if(roof==='barrel'||roof==='shed'){
    // ExtrudeGeometry's side mapping flips axis halfway around a barrel.
    // Unroll each slope, with equal-sized tiles all the way to the ridge.
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(Math.abs(n.getZ(i))>.5) uv.setXY(i,x,y);
      else uv.setXY(i,z,roof==='barrel'?Math.hypot(x,y)*Math.atan2(y,Math.abs(x)):x);
    }
  }
  return geometry;
}

// Lime washes over the language palette, in linear light. Keep the same
// material and atlas keys for the existing shared cache and for the RNG.
const washes=[
  [1.13,.65,.61], [.77,.56,.46], [.87,.86,1.3],
  [1.12,.9,.61], [.63,1.03,.93], [1.15,.72,.45]
];
export function houseWash(THREE,group,spec){
  if(spec.ruin)return;
  const [r,g,b]=washes[spec.yardSeed%washes.length];
  for(const mesh of group.children){
    if(mesh.userData.proceduralSurfaceKind!=='wall') continue;
    const paint=mesh.geometry.attributes.color.array;
    for(let i=0;i<paint.length;i+=3){
      paint[i]*=r;paint[i+1]*=g;paint[i+2]*=b;
    }
  }
  const base=new THREE.Color(spec.wall);
  spec.wall=base.setRGB(base.r*r,base.g*g,base.b*b).getHex();
}

// One static, indexed batch per close-up house. All pieces are authored in
// local street coordinates, then turned together for the other three faces.
// Packed colors and normals avoid a texture atlas or per-piece materials.
export function houseTrimGeometry(THREE,geometry,spec,compact,plinth){
  const {w,h,d,topW,topH,kind,roof,roofColor,accent,ruin}=spec;
  const positions=[],indices=[],colors=[],normals=[];
  const front=d*.5,half=w*.5,wood=0x643e31,cream=0xfff2d6,stone=0xe6bf8e,
    brass=0xffbd50,glass=0x659eac,leaf=0x39865a,clay=0xc95e39;
  const dark=0x482e29,honey=0xb4784f,enamel=0x285761;
  const seed=spec.yardSeed||0,mirror=spec.gardenSide||1;
  const ink=new THREE.Color();
  let turn=0;
  function vertex(x,y,z,nx,ny,nz,light){
    if(turn===1){ positions.push(z,y,-x); normals.push(nz,ny,-nx); }
    else if(turn===2){ positions.push(-x,y,-z); normals.push(-nx,ny,-nz); }
    else if(turn===3){ positions.push(-z,y,x); normals.push(-nz,ny,nx); }
    else { positions.push(x,y,z); normals.push(nx,ny,nz); }
    colors.push(Math.round(ink.r*light),Math.round(ink.g*light),Math.round(ink.b*light));
  }
  const faces=[
    [0,1,2,3,0,0,127],[5,4,7,6,0,0,-127],[1,5,6,2,127,0,0],[4,0,3,7,-127,0,0],
    [3,2,6,7,0,127,0],[4,5,1,0,0,-127,0]
  ];
  // Use only the outward face for painted stripes and tiny muntins.
  function box(x,y,z,bw,bh,bd,color,angle=0){
    const left=-bw*.5,right=-left,top=bh*.5,bottom=-top,depth=bd*.5;
    const sx=[left,right,right,left],sy=[bottom,bottom,top,top];
    ink.set(color);
    const c=Math.cos(angle),s=Math.sin(angle);
    for(let i=0;i<(bd===0?1:6);i++){
      const f=faces[i],start=positions.length/3;
      const nx=Math.round(f[4]*c-f[5]*s),ny=Math.round(f[4]*s+f[5]*c);
      for(let k=0;k<4;k++){
        const index=f[k],j=index%4;
        vertex(x+sx[j]*c-sy[j]*s,y+sx[j]*s+sy[j]*c,z+(index>3?-depth:depth),nx,ny,f[6],j<2?199:255);
      }
      indices.push(start,start+1,start+2,start,start+2,start+3);
    }
  }
  function beam(ax,ay,bx,by,z,width,depth,color){
    box((ax+bx)*.5,(ay+by)*.5,z,Math.hypot(bx-ax,by-ay),width,depth,color,Math.atan2(by-ay,bx-ax));
  }
  // Outward-facing carving with an optional bevel that dies into the wall.
  // A single set of rim vertices shades the return. No hidden backing face.
  function carving(x,y,z,points,color,depth=0){
    const start=positions.length/3,n=points.length;
    ink.set(color);
    for(const [u,v] of points) vertex(x+u,y+v,z,0,0,127,v<0?203:255);
    for(let i=2;i<n;i++) indices.push(start,start+i-1,start+i);
    if(!depth) return;
    for(const [u,v] of points) vertex(x+u,y+v,z-depth,0,0,127,v<0?74:148);
    for(let i=0;i<n;i++){
      const a=start+i,b=start+(i+1)%n;
      indices.push(a,a+n,b+n,a,b+n,b);
    }
  }
  function trim(x,y,z,w,h,color,depth=0){
    w*=.5; h*=.5;
    carving(x,y,z,[[-w,-h],[w,-h],[w,h],[-w,h]],color,depth);
  }
  function jewel(x,y,z,w,h,color){
    carving(x,y,z,[[0,-h],[w,0],[0,h],[-w,0]],color);
  }
  function roundel(x,y,z,r,color){
    const k=r*.42;
    carving(x,y,z,[[-k,-r],[k,-r],[r,-k],[r,k],[k,r],[-k,r],[-r,k],[-r,-k]],color);
  }
  function halfRound(x,y,z,r,width,depth,color){
    const n=compact?10:16;
    for(let i=0;i<n;i++){
      const a=Math.PI*i/n,b=Math.PI*(i+1)/n;
      const px=Math.cos(a),py=Math.sin(a),qx=Math.cos(b),qy=Math.sin(b),l=r-width*.5,u=r+width*.5;
      carving(x,y,z,[[px*l,py*l],[px*u,py*u],[qx*u,qy*u],[qx*l,qy*l]],color,depth);
    }
  }
  function flowerBox(x,y,z,width){
    const r=width*.5;
    carving(x,y,z+.17,[[-r*.86,-.13],[r*.86,-.13],[r,.09],[-r,.09]],clay,.31);
    trim(x,y+.08,z+.19,width+.08,.065,stone,.35);
    trim(x,y+.16,z+.13,width*.96,.16,leaf,.27);
    if(ruin) return;
    const count=compact?1:2;
    for(let i=-count;i<=count;i++){
      const xx=x+i*r*.79/count,yy=y+(i%2?.26:.32);
      jewel(xx-.065,yy-.07,z+.175,.135,.15,i%2?0x6cab4f:0x4c9654);
      if(!compact) jewel(xx+.085,yy-.075,z+.18,.095,.19,0x99c856);
      roundel(xx,yy,z+.19,.092,i%2?0xff5363:0xffefb2);
      if(!compact) jewel(xx,yy,z+.197,.044,.046,0xffaa26);
    }
  }
  function sideWindow(x,y,z,width,shutters){
    const size=width*.5,rear=turn===2;
    const sunny=!ruin&&(seed+turn+Math.round(x*3+y*2))%3===0;
    if(compact) z-=.106;
    trim(x,y,z+.12,width+.19,1.52,cream,compact?0:.16);
    trim(x,y,z+.125,width,1.31,wood);
    trim(x,y,z+.133,width-.12,1.17,sunny?0xe99b4c:0x376375);
    if(!compact||rear){
      trim(x,y+.392,z+.138,width-.15,.327,sunny?0xffe19a:0x95c8d5);
      for(const s of [-1,1]){
        const u=x+s*(size-.081);
        const points=[[u,.112],[u-s*.24,.112],[u,-.45]];
        if(s<0) points.reverse();
        carving(0,y,z+.142,points,sunny?cream:0xc5dedd);
      }
    }
    box(x,y,z+.146,.065,1.25,0,cream);
    box(x,y+.17,z+.146,width,.075,0,cream);
    trim(x,y-.78,z+.31,width+.37,.15,stone,.36);
    if(shutters) for(const s of [-1,1]){
      const sx=x+s*(size+.22),panel=z+(compact?.147:.039);
      trim(sx,y,panel,.28,1.42,accent);
      trim(sx,y+.477,panel+.011,.26,.071,stone);
      jewel(sx,y-.07,panel+.011,.074,.144,brass);
    }
    if(rear&&y===floors.at(-1)) trim(x,y+.757,z+.275,width+.43,.14,roofColor,.31);
  }
  const grand=kind==='manor'||kind==='mansion',villa=kind==='villa';
  const {rows:floors,xs,scaleX:a,scaleY:b}=spec.windows;
  // Projecting courses hold the shadow beneath each floor and the eaves.
  function course(y,width,depth,x=0){
    block(x,y-.18,0,width+.21,.18,depth+.21,wood);
    block(x,y-.02,0,width+.33,.12,depth+.33,cream);
  }
  for(let i=1;i<floors.length;i++) course((floors[i-1]+floors[i])*.5,w,d);
  course(h-.17,w,d);
  block(0,0,0,w+.26,.5,d+.26,0x988273);
  block(0,.44,0,w+.36,.14,d+.36,stone);
  for(const x of [-half+.045,half-.045]) for(const z of [-front+.045,front-.045]){
    block(x,.11,z,.26,h-.22,.26,wood);
    block(x,.54,z,.39,.44,.39,stone);
    block(x,h-.67,z,.36,.34,.36,stone);
  }
  if(kind==='shop'){
    course(topH-.12,topW,topW);
    for(turn=0;turn<4;turn++) sideWindow(0,(h+topH)*.5,topW*.5,1.04,true);
    turn=0;
  }
  if(roof==='gable'||roof==='aframe'||roof==='barrel'){
    const vault=roof==='barrel',rise=vault?w*.52:roof==='gable'?2.6:2.2;
    const edge=vault?w*.51:w*.58;
    for(turn=0;turn<=2;turn+=2){
      // Plastered tympanum. The street side frames the live category badge,
      // the garden side has a glazed bull's-eye instead.
      const plaster=turn?stone:cream;
      if(vault){
        const arch=[];
        for(let i=0;i<=16;i++) arch.push([Math.cos(i*Math.PI/16)*rise,Math.sin(i*Math.PI/16)*rise]);
        carving(0,h,edge+.015,arch,plaster);
        halfRound(0,h,edge+.115,rise-.055,.17,.16,wood);
        halfRound(0,h,edge+.08,rise-.26,.077,0,brass);
        for(const s of [-1,1]) for(const theta of [.32,.76,1.18]){
          beam(0,h+.12,s*(rise-.22)*Math.cos(theta),h+(rise-.22)*Math.sin(theta),edge+.035,.092,0,honey);
        }
      } else {
        carving(0,h,edge+.012,[[-edge,0],[edge,0],[0,rise]],plaster);
        for(const s of [-1,1]){
          beam(0,h+rise,s*edge,h,edge,.19,.18,wood);
          beam(0,h+rise-.21,s*edge*.91,h,edge+.037,.093,0,honey);
          beam(0,h+.03,s*edge*.52,h+rise*.46,edge+.04,.11,0,wood);
          if(edge>1.9) trim(s*edge*.57,h+rise*.19,edge+.051,.11,rise*.37,wood);
          jewel(s*edge*.72,h+.25,edge+.062,.085,.136,accent);
        }
      }
      trim(0,h+rise*.45,edge+.064,.14,rise*.89,wood);
      roundel(0,h+1.05,edge+.075,.63,wood);
      roundel(0,h+1.05,edge+.083,.565,brass);
      if(turn){
        roundel(0,h+1.05,edge+.091,.48,enamel);
        trim(0,h+1.05,edge+.099,.93,.07,cream);
        trim(0,h+1.05,edge+.099,.07,.93,cream);
      }
      box(0,h+.015,edge,edge*2+.14,.18,.2,wood);
      trim(0,h+.105,edge+.111,edge*1.91,.046,brass);
    }
    turn=0;
    if(!vault){
      if(roof==='gable') box(0,h+rise,0,.22,.16,w*1.2,roofColor);
      for(const s of [-1,1]) box(s*edge,h-.04,0,.21,.22,w*1.21,wood);
    }
  } else if(roof!=='flat'&&roof!=='shed'){
    const span=w*({hip:.90,mansard:1,gambrel:.96}[roof])*Math.SQRT2;
    box(0,h-.065,0,span,.17,span,wood);
    box(0,h-.15,0,span-.09,.075,span-.09,stone);
    // Deep dormer cheeks meet the sloped roof. Ridge and front ornament
    // remain lower than the hip cap, so camera clearance stays unchanged.
    const z=houseCrestDepth(roof,w)-.06;
    const depth=roof==='hip'?z*.91:w*.31;
    carving(0,h,z,[[-.73,.14],[.73,.14],[.73,1.19],[0,1.65],[-.73,1.19]],cream,depth);
    for(const s of [-1,1]){
      beam(0,h+1.65,s*.88,h+1.11,z+.012,.13,.07,wood);
      trim(s*.68,h+.68,z+.023,.102,1.09,honey);
    }
    trim(0,h+.21,z+.036,1.72,.14,wood,.22);
    roundel(0,h+1.05,z+.029,.56,brass);
  }
  if(roof!=='flat'&&roof!=='aframe'){
    box(w*.32,topH+1.96,d*.22,.74,.18,.74,stone);
    box(w*.32,topH+2.08,d*.22,.59,.12,.59,clay);
  }
  // Keep all three non-entrance faces legible from a moving camera.
  for(turn=1;turn<=3;turn++){
    const behindWing=turn===1&&(grand||villa)||turn===3&&grand;
    const columns=w>4.1&&!compact?[-w*.219,w*.219]:[0];
    for(const y of floors){
      if(behindWing&&y<h*(villa?.66:kind==='manor'?.72:.8)+1.2) continue;
      for(const x of columns) sideWindow(x,y,front,1.02,w>4&&!compact);
    }
    const groundWindow=h>7&&floors[0]>3.45&&!behindWing;
    if(groundWindow) sideWindow(0,1.81,front,1.32,true);
    if(behindWing) continue;
    if(turn===2){
      const ledge=groundWindow?1.81:floors[0];
      const mainX=groundWindow?0:columns[0];
      flowerBox(mainX,ledge-.768,front+.416,1.394);
      const lintel=Math.min(h-.42,ledge+1.03);
      trim(mainX,lintel,front+.62,1.996,.133,roofColor,.662);
      trim(mainX,lintel-.119,front+.61,1.813,.142,cream,.09);
      for(const sign of [-1,1]){
        const x=sign*(half-.124);
        beam(x,h-1.092,x-sign*Math.min(.8,half*.42),h-.26,front+.084,.147,0,wood);
        const u=mainX+sign*.823;
        trim(u,lintel-.32,front+.339,.099,.534,wood,.229);
      }
      if(!compact&&h>7) flowerBox(columns.at(-1),floors.at(-1)-.775,front+.34,1.243);
    }
    if(floors.length>1&&columns.length===2){
      const from=groundWindow?2.89:.36;
      trim(0,(h+from)*.5,front+.07,.122,h-from,wood,.065);
    }
  }
  turn=0;
  // The projecting eaves sit on little carved, pegged knee braces.
  for(const s of [-1,1]){
    const x=s*(half-.08);
    beam(x,h-.98,x-s*Math.min(.61,w*.17),h-.28,front+.046,.124,.08,wood);
    jewel(x,h-.51,front+.15,.09,.11,brass);
    if(!compact) trim(x,h*.5,front+.093,.04,h-1.78,honey);
  }
  if(grand||villa){
    const ww=w*(villa?.52:.5),wh=h*(villa?.66:kind==='mansion'?.8:.72),wd=d*(villa?.8:.82);
    for(const s of villa?[1]:[-1,1]){
      const x=w*(villa?.66:.72)*s;
      course(wh-.14,ww,wd,x);
      block(x,wh-.1,0,ww*1.15,.17,wd*1.15,wood);
      block(x,.01,0,ww+.17,.58,wd+.17,stone);
      const levels=wh>8.2?3:wh>4.9?2:1;
      for(const side of [-1,1]) block(x+s*(ww*.5-.05),.2,side*(wd*.5-.05),.21,wh-.4,.21,wood);
      for(let i=0;i<levels;i++){
        const y=wh*(i+.57)/levels;
        if(i>0) block(x,wh*i/levels-.07,0,ww+.14,.14,wd+.14,wood);
        sideWindow(x,y,wd*.5,1.02,ww>2.5);
        if(i===0) flowerBox(x,y-.72,wd*.5+.23,1.1);
        turn=2; sideWindow(-x,y,wd*.5,1.02,false);
        turn=s===1?1:3;
        for(const u of compact?[0]:[-wd*.22,wd*.22]) sideWindow(u,y,Math.abs(x)+ww*.5,.87,false);
        turn=0;
      }
    }
  }
  // Front shutters, lintels, brackets and planter boxes frame live window panes.
  for(const x of xs) for(const y of floors){
    trim(x,y+.69*b,front+.23,1.39*a,.12,wood,.26);
    if(a<.65) continue;
    trim(x,y+.77*b,front+.29,1.46*a,.09,cream,.3);
    if(kind!=='shop'){
      for(const s of [-1,1]){
        const sx=x+s*.72;
        if(Math.abs(sx)+.16>half-.05) continue;
        if(spec.tier<2||roof==='shed'||kind==='tower') trim(sx,y,front+.105,.28,1.32*b,accent,.12);
        for(const yy of [-.42,.42]) trim(sx,y+yy*b,front+.115,.26,.05,wood);
        if(!compact){
          trim(sx,y,front+.115,.02,1.2*b,wood);
          jewel(sx,y,front+.123,.072,.13,stone);
        }
      }
      if((!compact&&(grand||villa))||y===floors.at(-1)) flowerBox(x,y-.7*b,front+.25,1.11*a);
    }
  }
  // Painted door with transom, brass mail slot and projecting timber jambs.
  trim(0,1.06,front+.159,1.27,1.97,accent);
  trim(0,.51,front+.186,1.31,.148,accent);
  trim(0,1.636,front+.167,1.07,.64,dark);
  for(const s of [-1,1]){
    trim(s*.73,1.07,front+.22,.15,2.16,wood,.24);
    trim(s*.73,.22,front+.27,.23,.44,stone,.3);
    trim(s*.27,.68,front+.169,.474,.85,dark);
    trim(s*.27,.68,front+.193,.416,.766,accent,.022);
    trim(s*.27,1.638,front+.179,.454,.517,ruin?enamel:0xffda88);
    trim(s*.27,1.636,front+.188,.462,.035,wood);
    trim(s*.27,1.636,front+.188,.034,.52,wood);
    if(!compact) trim(s*.73,1.14,front+.23,.043,1.3,honey);
  }
  trim(0,2.085,front+.28,1.67,.17,wood,.29);
  trim(0,1.221,front+.23,.49,.119,brass,.08);
  trim(0,1.226,front+.24,.39,.044,dark);
  if(kind==='shop'||kind==='cottage'||kind==='cabin'){
    const shop=kind==='shop',span=shop?w*.96:1.9,count=shop?11:7,band=span/count;
    const y=shop?2.5:2.3,z=front+(shop?1.2:.75),depth=shop?1.3:.85;
    for(let i=0;i<count;i++){
      const x=-span*.5+band*(i+.5),color=i%2?cream:shop?spec.entranceColor:roofColor;
      // A stripe needs only the canopy's top face. The existing awning
      // already closes the underside and both ends.
      const start=positions.length/3;
      ink.set(color);
      const r=band*.5;
      vertex(x-r,y+.15,z+.052,0,127,0,255); vertex(x+r,y+.15,z+.052,0,127,0,255);
      vertex(x+r,y+.15,z-depth,0,127,0,207); vertex(x-r,y+.15,z-depth,0,127,0,207);
      indices.push(start,start+1,start+2,start,start+2,start+3);
      carving(x,y,z+.052,[[-r,-.19],[-r*.77,-.255],[0,-.293],[r*.77,-.255],[r,-.19],[r,.15],[-r,.15]],color,compact?0:.098);
    }
    if(shop) for(const s of [-1,1]) sideWindow(s*w*.307,1.28,front,.99,false);
  }
  if(villa){
    const y=h*.58;
    halfRound(0,2.1,front+.227,.708,.12,0,stone);
    for(const t of [.51,1.06,1.57,2.08,2.63]) beam(0,2.12,.65*Math.cos(t),2.12+.65*Math.sin(t),front+.215,.069,0,honey);
    for(const s of [-1,1]){
      box(s*w*.24,y-.25,front+.28,.2,.43,.55,wood);
      box(s*w*.25,y+.58,front+.48,.09,.09,.94,wood);
      trim(s*1.15,1.1,front+.155,.16,2.2,wood,.19);
      trim(s*1.15,1.96,front+.238,.31,.4,brass,.18);
      trim(s*1.15,2.19,front+.256,.37,.094,wood,.23);
      trim(s*1.15,1.72,front+.249,.33,.093,wood,.23);
    }
    trim(0,2.87,front+.177,2.71,.127,wood,.23);
    flowerBox(0,y+.42,front+1.01,w*.35);
  }
  if(grand){
    box(0,3.3,front+1.1,w*.76,.13,1.2,cream);
    for(const s of [-1,1]) beam(0,4.82,s*w*.38,3.72,front+1.45,.135,.15,cream);
    jewel(0,4.34,front+1.52,.2,.225,brass);
  }
  if(kind==='house'){
    for(const s of [-1,1]){
      trim(s,2.56,front+1.39,.31,.16,wood,.31);
      beam(s,2.08,s*.48,2.64,front+1.23,.107,.12,wood);
      trim(s,.31,front+1.39,.275,.47,stone,.275);
    }
    trim(0,2.685,front+1.55,Math.max(2.6,w*.5),.098,cream,.16);
  }
  if(spec.flags){
    let px=-w*.41,py=h-.09;
    for(let i=1;i<=8;i++){
      const u=i/8,x=w*.82*(u-.5),y=h-.09-.4*Math.sin(u*Math.PI);
      beam(px,py,x,y,front+.39,.035,0,wood);
      px=x; py=y;
    }
  }
  // Small garden furniture shares the plinth's indexed draw. Two rings
  // with smooth corners keep even an entire picket fence inexpensive.
  function block(x,y,z,w,h,d,color,taper=1,yaw=0,peak=0){
    const i=positions.length/3,c=Math.cos(yaw),s=Math.sin(yaw);
    ink.set(color);
    for(let j=0;j<8;j++){
      const a=j%4===1||j%4===2?1:-1,b=j%4<2?1:-1,r=(j<4?1:taper)*.5;
      vertex(x+(a*w*c+b*d*s)*r,y+(j<4?0:h),z+(b*d*c-a*w*s)*r,
        Math.round((a*c+b*s)*55),j<4?14:101,Math.round((b*c-a*s)*55),j<4?159:255);
    }
    for(let j=0;j<4;j++){
      const u=i+j,v=i+(j+1)%4;
      indices.push(u,v,v+4,u,v+4,u+4);
    }
    if(peak){
      ink.set(stone);
      vertex(x,y+h+peak,z,0,127,0,236);
      for(let j=0;j<4;j++) indices.push(i+4+j,i+4+(j+1)%4,i+8);
    }else indices.push(i+4,i+5,i+6,i+4,i+6,i+7);
  }
  // A fan of leaves, a flower head or a patch of cut stone. Shared ring
  // vertices keep the shadows legible without textures or alpha blending.
  function dome(x,y,z,w,h,d,color,n=6){
    const start=positions.length/3;
    ink.set(color);
    vertex(x,y+h,z,0,127,0,255);
    for(let i=0;i<n;i++){
      const t=(i+.5)*Math.PI*2/n,c=Math.cos(t),s=-Math.sin(t);
      vertex(x+c*w,y,z+s*d,Math.round(c*109),64,Math.round(s*109),h>.05?166:239);
      indices.push(start,start+1+i,start+1+(i+1)%n);
    }
  }
  // Face the flower cups toward the street. Alternate a folded edge with
  // a round petal, sharing the same rim between calyx and blossom.
  function bloom(x,y,z,r,color){
    const first=positions.length/3,n=compact?8:10;
    ink.set(color===rose?0xff678d:brass);
    vertex(x,y+r*.39,z+r*.32,0,95,84,255);
    ink.set(color);
    vertex(x,y-r*.46,z-r*.39,0,-95,-84,135);
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a);
      const width=i%2?.71:1,depth=i%2?.57:.82;
      vertex(x+r*c*width,y+r*(.64*s*width+.77*depth),z+r*(-.77*s*width+.64*depth),
        Math.round(c*77),Math.round(71+42*s),Math.round(61-48*s),i%2?201:255);
      const u=first+2+i,v=first+2+(i+1)%n;
      indices.push(first,u,v,first+1,v,u);
    }
  }
  const radius=spec.yardRadius,gateZ=Math.sqrt(radius**2-1.16**2);
  const start=grand?2:kind==='house'?1.55:.33,reach=radius-front-start;
  // Distinct planting schemes without consuming the town's random stream.
  const [rose,bud,sage]=ruin?[0xc28f66,0xe2bc75,0x7e813e]:[
    [0xff405c,0xffcec6,0x739e49],[0x9560e4,0xffdc78,0x599857],
    [0xff7c35,0xffeeae,0x599d7b],[0xef568c,0xffde91,0x78a445]
  ][seed%4];
  // Cut flagstones, staggered joints, and two contrasting edging courses.
  const steps=Math.max(1,Math.min(compact?7:10,Math.round(reach/.79)));
  for(let i=0;i<steps;i++){
    const dz=reach/steps,z=front+start+(i+.5)*dz;
    const joint=(i%2?1:-1)*(.13+(seed%5)*.038);
    for(const s of [-1,1]){
      const x=(s*.88+joint)*.5;
      const a=(.88-s*joint)*.5-.023,b=dz*.5-.018,corner=.078;
      const first=positions.length/3;
      ink.set([0xe5c697,0xe6d2b4,0xd0ab88,0xf1dcbb,0xd8b694][(i*2+(s+1)/2+seed)%5]);
      for(const [u,v] of [[-a,b-corner],[-a+corner,b],[a,b],[a,-b+corner],[a-corner,-b],[-a,-b]]){
        vertex(x+u,.045,z+v,0,127,0,v>0?250:219);
      }
      for(let k=2;k<6;k++) indices.push(first,first+k-1,first+k);
    }
  }
  const arch=radius>7.2&&reach>3.35&&!ruin&&kind!=='shop';
  for(const s of [-1,1]){
    const x=s*1.21,letter=s===mirror;
    block(x,.02,gateZ,.58,.83,.62,stone,.89);
    block(x,.82,gateZ,.66,.12,.71,cream);
    block(x,.92,gateZ,.56,.13,.61,roofColor,.67);
    if(letter&&!ruin){
      const red=0xc6303b;
      block(x,1.035,gateZ,.49,.43,.61,red);
      block(x,1.46,gateZ,.58,.14,.68,0xff5f4d,.67);
      trim(x,1.36,gateZ+.311,.34,.054,dark);
      trim(x,1.2,gateZ+.312,.26,.151,cream);
      jewel(x,1.215,gateZ+.317,.058,.052,red);
      block(x+s*.289,1.23,gateZ,.045,.51,.04,brass);
      block(x+s*.289,1.655,gateZ+.084,.061,.126,.21,red);
    } else {
      block(x,1.04,gateZ,.29,.46,.29,0xffd064,1.23);
      block(x,1.49,gateZ,.52,.2,.52,enamel,.23);
      block(x,1.68,gateZ,.102,.14,.102,brass,.57);
      if(!compact) for(const j of [-1,1]) block(x+j*.164,1.02,gateZ+.164,.044,.5,.043,enamel);
    }
    // Low pickets follow the round hedge. Leave the middle and the
    // approach to the doorstep free, including on the smallest plots.
    const count=compact?5:Math.min(9,Math.round(radius)),r=radius+.157;
    for(let i=0;i<count;i++){
      const a=s*(1.72+i*.331)/r,px=r*Math.sin(a),pz=r*Math.cos(a);
      const height=1.07+.112*Math.cos(i*1.4+seed%3);
      block(px,.024,pz,.211,height-.064,.093,cream,.96,a,.14);
    }
    const size=Math.min(4.8,reach-.67),near=gateZ-.54;
    if(size<.84) continue;
    const cx=s*1.42;
    block(s*.961,.025,radius-reach*.5,.128,.105,reach-.13,0xa57753);
    block(cx,.023,near-size*.5,.79,.156,size,clay);
    block(cx,.15,near-size*.5,.71,.071,size-.048,0x603f2a);
    const clusters=compact?3:Math.min(5,Math.ceil(size/.62));
    for(let i=0;i<clusters;i++){
      const z=near-size*(i+.5)/clusters,y=.48+.095*Math.sin(i*2+s);
      dome(cx,.204,z,.527,y-.095,size*.67/clusters,leaf);
      dome(cx+s*.107,y-.158,z+.03,.324,.228,.39,sage,5);
      bloom(cx-s*.094,y+.081,z+.092,.207,i%2?bud:rose);
      if(!compact){
        dome(cx+s*.258,y-.016,z-.091,.161,.201,.162,i%2?rose:bud,5);
      }
    }
  }
  // Put the arbour over a side seat so the visitor, sign and front door
  // are visible from the street even at a shallow camera angle.
  if(arch){
    const cx=mirror*Math.min(4.19,Math.max(3.54,radius*.421)),z=front+start+reach*.34;
    const paint=seed%3?enamel:0xb23c34;
    dome(cx,.044,z,1.85,.027,1.31,0xc79866,10);
    block(cx,.47,z+.06,1.74,.137,.63,honey);
    for(const s of [-1,1]){
      block(cx+s*.68,.05,z+.05,.143,.51,.5,wood);
      block(cx+s*.72,.6,z-.157,.119,.58,.1,paint);
      block(cx+s*1.11,.042,z,.157,1.77,.183,wood);
      block(cx+s*1.11,.038,z,.481,.52,.49,clay,1.3);
      dome(cx+s*1.11,.558,z,.481,.591,.509,leaf);
      dome(cx+s*1.079,.957,z+.056,.338,.603,.363,sage);
      bloom(cx+s*1.108,.858,z+.348,.233,rose);
    }
    for(const y of [.787,1.052]) block(cx,y,z-.136,1.784,.186,.114,paint);
    const n=compact?7:10;
    for(let i=0;i<=n;i++){
      const t=i*Math.PI/n,x=cx+Math.cos(t)*1.11,y=1.57+Math.sin(t)*.994;
      block(x,y-.177,z,compact?.589:.472,.438,.47,i%2?sage:leaf,.776,t);
      bloom(x,y+.075,z+.213,.217,i%3?rose:bud);
      if(!compact&&i%2) dome(x+.128,y+.088,z+.147,.165,.22,.15,i%3?bud:rose,5);
    }
  }
  if(radius>7.2&&!ruin){
    // Facing the back garden, with a short perch and a pitched red cap.
    turn=2;
    const x=radius*.316,z=radius*.613;
    block(x,.025,z,.151,1.17,.151,wood);
    block(x,1.173,z,.793,.096,.632,stone);
    block(x,1.25,z,.596,.592,.49,seed%3?brass:enamel);
    carving(x,1.836,z+.246,[[-.3,0],[.3,0],[0,.267]],cream,.49);
    for(const s of [-1,1]) beam(x,2.112,x+s*.442,1.792,z,.089,.794,0xbe4432);
    roundel(x,1.58,z+.252,.131,wood);
    block(x,1.336,z+.381,.084,.071,.33,wood);
    dome(x,.04,z,.623,.357,.506,leaf);
    bloom(x+.163,.246,z+.134,.166,bud);
    turn=0;
  }
  if(spec.garden) plantNews(spec,compact,{block,beam,carving,trim,jewel,roundel,dome,bloom});
  // Cast ornaments into this house's existing packed plinth. Prioritize
  // the door over upper floors. A busy garden may already fill its budget.
  const packed=plinth&&townGeometry('H_Enamel');
  if(packed&&!ruin&&spec.board){
    const room=(compact?82:144)*1024;
    const cost=part=>part.attributes.position.count*13+part.index.count*2;
    const fits=(part,count=1,extra=0)=>positions.length/3*13+indices.length*2+cost(part)*count+extra<=room;
    // Only use painted faces between the casements. Keep the walkable
    // footprint, door and public repository label entirely unchanged.
    const craft=seed%washes.length;
    const upper=floors.at(-1),lower=floors[0],separation=xs[1]-xs[0];
    // Two uprights and at most four quads per floor and bay. Reserve
    // enough space for the nameplate before considering extra carpentry.
    const braceBudget=(xs.length-1)*(2+4*floors.length)*(4*13+6*2);
    if(separation>2.22&&fits(packed,1,braceBudget)){
      const from=Math.max(spec.board.y+.68,lower-1.53),z=front+.059;
      const carved=craft===2||craft===3;
      for(let i=1;i<xs.length;i++){
        const x=(xs[i]+xs[i-1])*.5;
        trim(x,(h+from)*.5,z,carved?.247:.155,h-from,carved?stone:wood);
        trim(x,(h+from)*.5,z+.01,.046,h-from,carved?cream:honey);
        for(let j=0;j<floors.length;j++){
          const y=j===floors.length-1?h-.28:(floors[j]+floors[j+1])*.5-.09;
          if(y-from<1.2)continue;
          const reach=Math.min(.97,separation*.5-.59);
          if(carved){
            for(const s of [-1,1])trim(x,y-.19+s*.075,z+.03,s>0?.579:.422,.132,s>0?cream:stone);
            jewel(x,y-.68,z+.055,.207,.292,wood);
            jewel(x,y-.68,z+.073,.133,.17,brass);
          }else{
            for(const s of [-1,1])beam(x,y-.98,x+s*reach,y,z+.022,.156,0,wood);
            jewel(x,y-.77,z+.05,.095,.132,brass);
          }
        }
      }
    }
    const castStart=positions.length/3,finish=[];
    function inlay(name,x,y,z,sx=1,sy=1){
      const part=townGeometry('H_'+name);
      if(!part) return;
      const {position,normal,color}=part.attributes,index=part.index;
      const start=positions.length/3;
      if(!fits(part)) return;
      const p=position.array,n=normal.array,c=color.array;
      for(let i=0;i<position.count*3;i+=3){
        positions.push(x+p[i]*sx,y+p[i+1]*sy,z+p[i+2]);
        const u=n[i]/sx,v=n[i+1]/sy,w=n[i+2],k=127/(Math.hypot(u,v,w)||1);
        normals.push(Math.round(u*k),Math.round(v*k),Math.round(w*k));
        colors.push(c[i],c[i+1],c[i+2]);
        // Mark milky glass separately from gold caps. A negative value
        // catches snow only on the upper horizontal trim.
        const pane=name==='Pendant'&&c[i+2]>70&&p[i+1]<.067&&p[i+1]>-.33;
        finish.push(pane?127:n[i+1]>104?-93:0);
      }
      for(let i=0;i<index.count;i++) indices.push(start+index.array[i]);
      return true;
    }
    const {width,height,y,z}=spec.board,scale=width/3.1;
    if(inlay('Enamel',0,y,z,scale,height/1.06)){
      if(kind!=='villa') inlay('Filigree',0,y,z,scale,height/1.06);
      const pendant=townGeometry('H_Pendant');
      if(pendant&&w>=4&&kind!=='shop'&&fits(pendant,2)){
        for(const sign of [-1,1]) inlay('Pendant',sign*1.84*scale,y-.278,z+.131,.84,.84);
      }
    }
    if(roof==='flat') inlay('Parapet',0,topH+.109,topW*.505,topW*.247);
    if(grand||villa){
      const wh=h*(villa?.66:kind==='mansion'?.8:.72),n=wh>8.2?3:wh>4.9?2:1;
      const upper=wh*(n-.43)/n,wd=d*(villa?.4:.41);
      for(const s of villa?[1]:[-1,1]){
        const x=s*w*(villa?.66:.72);
        if(wh-upper>1.19) inlay('Fanlight',x,upper+.835,wd+.198);
        if(n>1) inlay('Loggia',x,upper-.789,wd+.136);
      }
    }
    if(a>.66&&h-upper>b*.86+.75){
      const hood=['Arc','Arc','Fanlight','Fanlight','Awning','Awning'][craft];
      const cover=townGeometry('H_'+hood);
      if(cover&&fits(cover,xs.length))for(const x of xs){
        inlay(hood,x,upper+.86*b,front+.268,a,1);
      }
    }
    if(floors.length>1){
      const spacing=upper-floors.at(-2);
      if(spacing>3.26&&(craft===0||craft===1)){
        inlay('Lace',0,upper-spacing*.5+.42,front+.128,w*.482);
      }else if(spacing>3.61&&a>.66&&craft===3){
        const hood=townGeometry('H_Arc');
        if(hood&&fits(hood,xs.length))for(const x of xs)inlay('Arc',x,upper-spacing+.87*b,front+.268,a,1);
      }
    }
    if(finish.length){
      const glaze=new Int8Array(positions.length/3);
      glaze.set(finish,castStart);
      geometry.setAttribute('glaze',new THREE.BufferAttribute(glaze,1,true));
    }
  }
  geometry.setIndex(indices);
  if(packed){
    // Sub-millimetre precision on a 20-unit house, including desktop
    // facades. Keep the pre-existing outline in the original world units.
    let extent=1;
    for(const value of positions) extent=Math.max(extent,Math.abs(value));
    const quantized=new Int16Array(positions.length);
    for(let i=0;i<positions.length;i++) quantized[i]=Math.round(positions[i]*32767/extent);
    geometry.setAttribute('position',new THREE.BufferAttribute(quantized,3,true));
    plinth.scale.setScalar(extent);
    for(const child of plinth.children) child.scale.multiplyScalar(1/extent);
  }else geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Int8BufferAttribute(normals,3,true));
  geometry.setAttribute('color',new THREE.Uint8BufferAttribute(colors,3,true));
  geometry.computeBoundingSphere();
  return geometry;
}

// At the last LOD a handful of broad cutouts survive better than fine
// shutters. Pack these into the visible proxy only. The sunlight shadow
// stays on the independent, plain building silhouette.
export function distantHouseTrim(THREE,spec,p,colors){
  const index=Array.from({length:p.length/3},(_,i)=>i);
  const {w,h,d,windows,kind,topH,topW,roof}=spec,seed=spec.yardSeed||0;
  const wood=0x623e35,cream=0xf4dfba,ink=new THREE.Color();
  // face 0,1,2,3 looks along the positive Z, X, negative Z, and negative X axes.
  function panel(face,x,y,z,width,height,tone){
    ink.set(tone);
    const start=p.length/3;
    for(const i of [-1,1]) for(const j of [-1,1]){
      const u=x+width*.5*i,light=j<0?.72:1;
      p.push([u,z,-u,-z][face],y+height*.5*j,[z,-u,-z,u][face]);
      colors.push(ink.r*light,ink.g*light,ink.b*light);
    }
    index.push(start,start+2,start+3,start,start+3,start+1);
  }
  function pane(face,x,y,z){
    const warm=!spec.ruin&&(seed+Math.round(3*x+2*y)+face)%3===0;
    panel(face,x,y,z+.051,1.35,1.63,cream);
    panel(face,x,y,z+.116,1.037,1.35,warm?0xffc460:0x326072);
    panel(face,x,y+.133,z+.157,1.049,.126,cream);
  }
  const villa=kind==='villa',grand=kind==='manor'||kind==='mansion';
  const wingHeight=h*(villa?.66:kind==='mansion'?.8:.72);
  const columns=w>4.1?[-w*.217,w*.217]:[0];
  for(let face=0;face<4;face++){
    const side=face%2===1,wing=side&&(grand||villa&&face===1),front=(side?w:d)*.5;
    panel(face,0,h-.135,front+.016,w+.092,.278,wood);
    for(const s of [-1,1]) panel(face,s*(w*.5-.105),h*.5,front+.018,.223,h,wood);
    for(const [i,y] of windows.rows.entries()){
      if(i) panel(face,0,(y+windows.rows[i-1])*.5,front+.022,w,.186,wood);
      if(face&&(!wing||y>wingHeight+1.4)){
        for(const x of columns) pane(face,x,y,front);
      }
    }
    if(face&&!wing&&windows.rows[0]>3.45) pane(face,0,1.81,front);
    if(!wing) continue;
    const wx=w*(villa?.66:.72),ww=w*(villa?.52:.5),wd=d*(villa?.8:.82);
    for(let i=0;i<(wingHeight>5?2:1);i++){
      const y=wingHeight*(wingHeight>5?.269+.49*i:.52);
      pane(face,0,y,wx+ww*.5);
      pane(2,face===1?-wx:wx,y,wd*.5);
    }
  }
  panel(0,0,1.08,d*.5+.15,1.528,2.16,wood);
  panel(0,0,1.13,d*.5+.23,1.17,1.95,spec.accent);
  if(roof==='gable'||roof==='aframe'||roof==='barrel'){
    for(const face of [0,2]){
      panel(face,0,topH+.89,topW*.58+.028,.177,1.808,wood);
      panel(face,0,topH+.733,topW*.58+.044,1.112,.851,cream);
      panel(face,0,topH+.733,topW*.58+.062,.782,.634,0x39586a);
    }
  }
  return index;
}

// A barrel vault keeps its round profile as the shingle map drops out.
export function distantVault(THREE,width){
  const shape=new THREE.BufferGeometry(),p=[],index=[];
  for(const s of [1,-1]) for(let i=0;i<=6;i++){
    const a=Math.PI*i/6;
    p.push(Math.cos(a)*width*.52,Math.sin(a)*width*.52,s*width*.58);
    if(s===1&&i>1) index.push(0,i-1,i,7,i+7,i+6);
    if(s===1&&i>0) index.push(i-1,i+6,i+7,i-1,i+7,i);
  }
  shape.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  shape.setIndex(index);
  return shape;
}
