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

// One static, indexed batch per close-up house. All pieces are authored in
// local street coordinates, then turned together for the other three faces.
// Packed colors and normals avoid a texture atlas or per-piece materials.
export function houseTrimGeometry(THREE,geometry,spec,compact){
  const {w,h,d,topW,topH,kind,roof,roofColor,accent,ruin}=spec;
  const positions=[],indices=[],colors=[],normals=[];
  const front=d*.5,half=w*.5,wood=0x643e31,cream=0xfff2d6,stone=0xe6bf8e,
    brass=0xeeb34f,glass=0x659eac,leaf=0x39865a,clay=0xc95e39;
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
  function halfRound(x,y,z,r,width,depth,color){
    const n=compact?6:10;
    for(let i=0;i<n;i++){
      const a=Math.PI*i/n,b=Math.PI*(i+1)/n;
      beam(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(b),y+r*Math.sin(b),z,width,depth,color);
    }
  }
  function flowerBox(x,y,z,width){
    box(x,y,z,width,.2,.34,clay);
    box(x,y+.08,z,width+.08,.07,.38,stone);
    box(x,y+.17,z,width*.95,.17,.28,leaf);
    if(compact||ruin) return;
    for(let i=-2;i<=2;i++){
      const xx=x+i*width*.18,yy=y+(i%2?.29:.24);
      box(xx,yy,z+.08,.17,.2,.13,i%2?leaf:0x7eb94c,.7*i);
      box(xx,yy+.055,z+.15,.13,.12,.12,i%2?0xffc935:0xff5872,.55*i);
    }
  }
  function sideWindow(x,y,z,width,shutters){
    const size=width*.5;
    box(x,y,z+.04,width+.19,1.52,.16,cream);
    box(x,y,z+.125,width,1.31,0,wood);
    box(x,y,z+.133,width-.12,1.17,0,glass);
    if(!compact) box(x,y,z+.138,.123,1.18,0,0x9ed6dc,-.48);
    box(x,y,z+.146,.065,1.25,0,cream);
    box(x,y+.17,z+.146,width,.075,0,cream);
    box(x,y-.78,z+.13,width+.37,.15,.36,stone);
    if(shutters) for(const s of [-1,1]) box(x+s*(size+.22),y,z+.08,.28,1.42,.16,accent);
  }
  const grand=kind==='manor'||kind==='mansion',villa=kind==='villa';
  const {rows:floors,xs,scaleX:a,scaleY:b}=spec.windows;
  // Projecting courses hold the shadow beneath each floor and the eaves.
  function course(y,width,depth,x=0){
    box(x,y-.09,0,width+.21,.18,depth+.21,wood);
    box(x,y+.04,0,width+.33,.12,depth+.33,cream);
  }
  for(let i=1;i<floors.length;i++) course((floors[i-1]+floors[i])*.5,w,d);
  course(h-.17,w,d);
  box(0,.25,0,w+.26,.5,d+.26,0x988273);
  box(0,.51,0,w+.36,.14,d+.36,stone);
  for(const x of [-half+.045,half-.045]) for(const z of [-front+.045,front-.045]){
    box(x,h*.5,z,.26,h-.22,.26,wood);
    box(x,.76,z,.39,.44,.39,stone);
    box(x,h-.5,z,.36,.34,.36,stone);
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
      if(vault){
        halfRound(0,h,edge+.02,rise-.08,.16,.18,cream);
        halfRound(0,h,edge+.04,rise-.25,.08,.14,brass);
      } else {
        for(const s of [-1,1]){
          beam(0,h+rise,s*edge,h,edge,.19,.18,wood);
          beam(0,h+rise-.29,s*(edge-.15),h-.04,edge+.02,.11,.15,cream);
        }
        box(0,h+rise*.45,edge,.15,rise*.89,.15,cream);
      }
      box(0,h+.015,edge,w*1.16,.18,.2,wood);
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
    if(h>7&&floors[0]>3.45&&!behindWing) sideWindow(0,1.81,front,1.32,true);
  }
  turn=0;
  if(grand||villa){
    const ww=w*(villa?.52:.5),wh=h*(villa?.66:kind==='mansion'?.8:.72),wd=d*(villa?.8:.82);
    for(const s of villa?[1]:[-1,1]){
      const x=w*(villa?.66:.72)*s;
      course(wh-.14,ww,wd,x);
      box(x,wh-.015,0,ww*1.15,.17,wd*1.15,wood);
      box(x,.3,0,ww+.17,.58,wd+.17,stone);
      const levels=wh>8.2?3:wh>4.9?2:1;
      for(let i=0;i<levels;i++){
        const y=wh*(i+.57)/levels;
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
    box(x,y+.69*b,front+.1,1.39*a,.12,.26,wood);
    if(a<.65) continue;
    box(x,y+.77*b,front+.14,1.46*a,.09,.3,cream);
    if(!compact&&kind!=='shop'){
      for(const s of [-1,1]){
        const sx=x+s*.72;
        if(Math.abs(sx)+.16>half-.05) continue;
        if(spec.tier<2||roof==='shed'||kind==='tower') box(sx,y,front+.045,.28,1.32*b,.12,accent);
        for(const yy of [-.42,.42]) box(sx,y+yy*b,front+.115,.26,.05,0,wood);
      }
      if((grand||villa)||y===floors.at(-1)) flowerBox(x,y-.7*b,front+.25,1.11*a);
    }
  }
  // Painted door with transom, brass mail slot and projecting timber jambs.
  for(const s of [-1,1]){
    box(s*.73,1.07,front+.1,.15,2.16,.24,wood);
    box(s*.73,.22,front+.12,.23,.44,.3,stone);
    box(s*.26,.74,front+.19,.44,.86,.03,accent);
    box(s*.245,1.65,front+.165,.4,.5,.03,glass);
  }
  box(0,2.085,front+.135,1.67,.17,.29,wood);
  box(0,1.25,front+.19,.48,.09,.08,brass);
  if(kind==='shop'||kind==='cottage'||kind==='cabin'){
    const shop=kind==='shop',span=shop?w*.96:1.9,count=shop?11:7,band=span/count;
    const y=shop?2.5:2.3,z=front+(shop?1.2:.75),depth=shop?1.3:.85;
    for(let i=0;i<count;i++){
      const x=-span*.5+band*(i+.5),color=i%2?cream:shop?spec.entranceColor:roofColor;
      box(x,y+.13,z-depth*.5,band,.045,depth,color);
      box(x,y-.065,z,band,.39,.1,color);
    }
    if(shop) for(const s of [-1,1]) sideWindow(s*w*.307,1.28,front,.99,false);
  }
  if(villa){
    const y=h*.58;
    for(const s of [-1,1]){
      box(s*w*.24,y-.25,front+.28,.2,.43,.55,wood);
      box(s*w*.25,y+.58,front+.48,.09,.09,.94,wood);
    }
    flowerBox(0,y+.42,front+1.01,w*.35);
  }
  if(grand) box(0,3.3,front+1.1,w*.76,.13,1.2,cream);
  if(spec.flags){
    let px=-w*.41,py=h-.09;
    for(let i=1;i<=8;i++){
      const u=i/8,x=w*.82*(u-.5),y=h-.09-.4*Math.sin(u*Math.PI);
      beam(px,py,x,y,front+.39,.035,.035,wood);
      px=x; py=y;
    }
  }
  // Cap both ends of the open hedge at the footpath.
  const gateZ=Math.sqrt(spec.yardRadius**2-1.16**2);
  for(const side of [-1,1]){
    box(side*1.21,.39,gateZ,.54,.78,.65,stone);
    box(side*1.21,.79,gateZ,.66,.12,.72,cream);
    box(side*1.21,.91,gateZ,.44,.13,.46,roofColor);
  }
  const start=grand?2:kind==='house'?1.55:.33;
  const reach=spec.yardRadius-front-start;
  const steps=Math.min(9,Math.floor(reach/.78));
  for(let i=0;i<steps;i++){
    box(0,.061,front+start+(i+.5)*reach/steps,1.84-i*.05,.08,reach/steps-.12,i%2?stone:cream);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Int8BufferAttribute(normals,3,true));
  geometry.setAttribute('color',new THREE.Uint8BufferAttribute(colors,3,true));
  geometry.computeBoundingSphere();
  return geometry;
}
