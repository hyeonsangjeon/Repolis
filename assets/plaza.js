import * as THREE from 'three';

const tau=Math.PI*2;
const brass=0xf4b346, bronze=0x935636, jade=0x0c6570, ivory=0xffedce, iron=0x244457;

// Each assembly is one vertex-painted mesh. The bench and lantern are shared
// across town, including the identical geometry used to update cached shadows.
export function assembly(){
  const positions=[],normals=[],colors=[],indices=[];
  const color=new THREE.Color();
  function add(geo,hex,x=0,y=0,z=0){
    const base=positions.length/3, {position,normal}=geo.attributes;
    color.setHex(hex);
    for(let i=0;i<position.count;i++){
      positions.push(position.getX(i)+x,position.getY(i)+y,position.getZ(i)+z);
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      colors.push(color.r,color.g,color.b);
    }
    if(geo.index) for(const index of geo.index.array) indices.push(base+index);
    else for(let i=0;i<position.count;i++) indices.push(base+i);
    geo.dispose();
  }
  function finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    return g;
  }
  return {add,finish};
}

export function streetFurniture(){
  const lamp=assembly(), bench=assembly();
  const post=(r1,r2,y,h,color,n=8)=>lamp.add(new THREE.CylinderGeometry(r1,r2,h,n),color,0,y);
  post(.29,.38,.09,.18,iron);
  post(.18,.26,.34,.36,jade);
  post(.14,.21,.54,.09,brass);
  post(.078,.12,1.72,2.34,iron);
  post(.105,.105,2.68,.16,brass);
  post(.28,.1,2.86,.2,jade);
  post(.27,.30,2.98,.07,brass,6);
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    lamp.add(new THREE.CylinderGeometry(.03,.03,.68,5).rotateX(.10).rotateY(a),iron,Math.sin(a)*.27,3.3,Math.cos(a)*.27);
  }
  post(.36,.37,3.64,.06,brass,6);
  post(.08,.41,3.80,.28,jade,6);
  post(.065,.10,3.96,.09,brass);
  lamp.add(new THREE.OctahedronGeometry(.107).scale(1,1.72,1),brass,0,4.1);
  for(let i=0;i<3;i++){
    bench.add(new THREE.BoxGeometry(2.12,.12,.2),i===1?0xbc633d:0xd78249,0,.52,.22-i*.225);
    bench.add(new THREE.BoxGeometry(2.12,.16,.09).rotateX(-.14),i===0?0xbe5735:0xce7646,0,.77+i*.19,-.295-i*.028);
  }
  for(const sign of [-1,1]){
    const x=sign*.81;
    bench.add(new THREE.BoxGeometry(.10,.66,.13).rotateX(-.14),iron,x,.89,-.265);
    bench.add(new THREE.BoxGeometry(.14,.09,.65),iron,x,.42);
    for(const z of [-.21,.21]) bench.add(new THREE.BoxGeometry(.11,.42,.10).rotateX(-z*.72),iron,x,.22,z);
    bench.add(new THREE.TorusGeometry(.238,.038,5,16).rotateY(Math.PI/2),jade,x,.61,.015);
    for(let i=0;i<3;i++) bench.add(new THREE.SphereGeometry(.03,6,4),brass,x,.77+i*.19,-.247-i*.028);
  }
  // Split the cab windows, catch the sky in the glass, frame the wheel
  // hubs and wrap the bumpers. One draw for both sides of the taxi.
  const cab=assembly();
  cab.add(new THREE.BoxGeometry(1.84,.087,1.72),0xffe398,-.15,2.016,0);
  for(const side of [-1,1]){
    const z=side*.85;
    cab.add(new THREE.BoxGeometry(1.65,.68,.055),iron,-.15,1.64,z-.06*side);
    cab.add(new THREE.BoxGeometry(.076,.63,.048),0xf8b12b,-.15,1.64,z);
    cab.add(new THREE.BoxGeometry(1.64,.055,.05),ivory,-.15,1.32,z);
    for(const x of [-.51,.24]){
      cab.add(new THREE.BoxGeometry(.095,.57,.015).rotateZ(-.63),0xb6e8eb,x,1.64,z);
      cab.add(new THREE.BoxGeometry(.03,.57,.015).rotateZ(-.63),ivory,x+.114,1.64,z);
    }
    for(const x of [-1.05,1.05]){
      cab.add(new THREE.TorusGeometry(.218,.052,5,16),ivory,x,.42,side*1.06);
    }
    cab.add(new THREE.BoxGeometry(.18,.145,1.85),ivory,side*1.735,.513);
  }
  return {cab:cab.finish(),lamp:lamp.finish(),glass:new THREE.CylinderGeometry(.295,.23,.65,6),bench:bench.finish()};
}

// A scalloped limestone font with an enamel frieze, gilded lips and
// six gravity-fed streams. Water and the night tint reuse the town uniforms.
export function compassFountain(compact,waterTime,night){
  const font=assembly(), count=compact?36:60;
  const round=(r1,r2,y,h,color,n=count)=>font.add(new THREE.CylinderGeometry(r1,r2,h,n),color,0,y);
  const lip=(r,y,s,color)=>font.add(new THREE.TorusGeometry(r,s,6,count).rotateX(Math.PI/2),color,0,y);
  round(2.94,3,.072,.104,0xbc9062);
  lip(2.94,.09,.035,ivory);
  round(1.97,2.09,.16,.12,ivory);
  round(1.83,1.89,.315,.2,0xd4a373);
  round(1.798,1.847,.49,.25,jade);
  lip(1.86,.356,.043,brass);
  for(let i=0;i<36;i++){
    const a=i*tau/36;
    font.add(new THREE.OctahedronGeometry(.12).scale(1.48,.92,.53).rotateY(a),i%3?0x5ecdbc:brass,Math.sin(a)*1.825,.494,Math.cos(a)*1.825);
  }
  // Open top and inward return below the water line.
  const profile=[[1.806,.60],[1.894,.65],[1.90,.75],[1.85,.803],[1.64,.803],[1.60,.77],[1.60,.74]];
  font.add(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),count),ivory);
  // A narrow wet band sits just above the waterline on the inner wall.
  font.add(new THREE.LatheGeometry([new THREE.Vector2(1.6,.74),new THREE.Vector2(1.6,.50)],count),0x8e9a91);
  lip(1.865,.643,.04,brass);
  round(.36,.51,.766,.18,0xe4ab6e);
  round(.245,.37,.912,.14,jade,12);
  round(.21,.26,1.175,.42,ivory,12);
  lip(.245,1.036,.04,brass);
  lip(.235,1.364,.04,brass);
  round(.69,.21,1.53,.29,jade);
  lip(.58,1.622,.093,ivory);
  lip(.68,1.693,.056,brass);
  round(.092,.152,1.90,.37,brass,12);
  // Faceted compass rose, repeated on the visitor's satchel and the pavement.
  for(let i=0;i<4;i++){
    const a=i*tau/4;
    font.add(new THREE.OctahedronGeometry(.115).scale(1,2.18,1).rotateZ(a).rotateY(.46),brass,
      -.14*Math.sin(a)*Math.cos(.46),2.27+.14*Math.cos(a),.14*Math.sin(a)*Math.sin(.46));
  }
  font.add(new THREE.TorusGeometry(.292,.022,6,32).rotateY(.46),brass,0,2.27);
  font.add(new THREE.OctahedronGeometry(.13),0x26c6b7,0,2.27);

  const streams=new THREE.BufferGeometry(), pos=[], phase=[], index=[];
  const segments=compact?10:18;
  for(let i=0;i<6;i++){
    const a=(i+.5)*tau/6;
    for(let j=0;j<=segments;j++){
      const f=j/segments, r=.62+f*.76, h=1.74+.78*f-1.84*f*f;
      for(let k=0;k<5;k++){
        const p=k*tau/5, radius=.044-.013*f, u=r+radius*Math.sin(p), v=radius*Math.cos(p);
        const b=pos.length/3;
        pos.push(u*Math.cos(a)-v*Math.sin(a),h,u*Math.sin(a)+v*Math.cos(a)); phase.push(f+i*.17);
        if(j){ const next=k===4?b-4:b+1; index.push(b-5,b,next,b-5,next,next-5); }
      }
    }
  }
  streams.setIndex(index);
  streams.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  streams.setAttribute('flow',new THREE.Float32BufferAttribute(phase,1));
  const jets=new THREE.Mesh(streams,new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{waterTime,night},
    vertexShader:'attribute float flow; varying float f; void main(){f=flow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying float f; uniform float waterTime,night;
      void main(){
        float sparkle=smoothstep(.44,.99,sin(f*21.-waterTime*8.));
        vec3 water=mix(vec3(.34,.86,1.),vec3(.06,.65,.96),night);
        gl_FragColor=vec4(water+sparkle*.56,.61+.29*sparkle);
      }`
  }));
  jets.renderOrder=2;
  return {bowl:font.finish(),jets};
}

// Mosaic mapped 1:1 onto the square. All units are metres in the scene.
export function piazzaMap(size){
  const tile=document.createElement('canvas');
  tile.width=tile.height=size;
  const ctx=tile.getContext('2d');
  ctx.translate(size*.5,size*.5); ctx.scale(size/19,size/19);
  ctx.fillStyle='#95765f'; ctx.fillRect(-9.5,-9.5,19,19);
  for(let row=0;row<21;row++){
    const inner=row*.46, outer=inner+.46, n=Math.max(8,Math.round(outer*8.6));
    const palette=row===7||row===17?['#4e9992','#387f80','#448d89']:
      row===16||row===20?['#c7784d','#d28858','#e6aa72']:
      ['#f1d5af','#ebcda4','#f2d4a6','#e8c8a6','#f7e0bd','#f1d8b8','#f2ddc0'];
    for(let k=0;k<n;k++){
      const a=(k+.5*(row%2))*tau/n, b=a+tau/n;
      ctx.beginPath();
      ctx.arc(0,0,outer-.007,a+.005/outer,b-.005/outer);
      ctx.arc(0,0,inner+.007,b-.005/outer,a+.005/outer,true);
      ctx.closePath();
      ctx.fillStyle=palette[(k*17+k*k*5+row*3+Math.floor(k*.7))%palette.length]; ctx.fill();
      ctx.strokeStyle='#fff1db';ctx.lineWidth=.012;ctx.stroke();
    }
  }
  for(let i=0;i<24;i++){
    const r=i%2?5.02:i%4?6.04:7.18;
    for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(0,3.66);ctx.lineTo(.39*s,4.02);ctx.lineTo(0,r);ctx.closePath();
      ctx.fillStyle=s>0?'#be8356':'#dfa867';ctx.fill();ctx.strokeStyle='#fff1d3';ctx.lineWidth=.023;ctx.stroke();
    }
    ctx.beginPath();ctx.moveTo(0,7.84);ctx.lineTo(.22,8.05);ctx.lineTo(0,8.27);ctx.lineTo(-.22,8.05);ctx.closePath();
    ctx.fillStyle='#fff1bd';ctx.fill();
    ctx.rotate(tau/24);
  }
  const gradient=ctx.createRadialGradient(0,0,2.9,0,0,3.76);
  gradient.addColorStop(0,'rgba(71,34,31,.58)');gradient.addColorStop(1,'rgba(71,34,31,0)');
  ctx.fillStyle=gradient; ctx.fillRect(-4,-4,8,8);
  const texture=new THREE.CanvasTexture(tile);
  texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

// Repurpose the existing repeatable noise maps as dressed local limestone and slate.
export function pave(tex,palette,mortar){
  const canvas=tex.image,ctx=canvas.getContext('2d');
  const w=canvas.width/8,h=canvas.height/12;
  ctx.fillStyle=mortar;ctx.globalAlpha=.83;ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.globalAlpha=.90;
  for(let row=0;row<12;row++) for(let col=-1;col<8;col++){
    const x=(col+(row%2)*.5)*w, y=row*h, k=(col+8)%8;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(x+.55,y+.6,w-1.1,h-1.2,3);
    else ctx.rect(x+.55,y+.6,w-1.1,h-1.2);
    ctx.fillStyle=palette[(row*7+k*9+row*k*k)%palette.length];ctx.fill();
    ctx.fillStyle='#ffffff3d';ctx.fillRect(x+3,y+1,w-6,1.1);
  }
  ctx.globalAlpha=1;
  return tex;
}

// The main shadow map is frozen between sun changes. Project a soft silhouette
// for ground-level moving actors in a single dynamic batch without unfreezing it.
export function movingShadows(capacity){
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{opacity:{value:.5}},
    vertexShader:`varying vec2 at;
      void main(){
        at=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 at; uniform float opacity;
      void main(){
        float edge=length(at*vec2(1.12,1.));
        float soft=1.-smoothstep(.52,1.,edge);
        gl_FragColor=vec4(.024,.028,.066,soft*opacity);
      }`
  });
  const mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),material,capacity);
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.name='Town_ActorShadows';
  const pose=new THREE.Object3D();
  let dx,dz,stretch;
  function begin(sun,daylight){
    const length=Math.hypot(sun.x,sun.z)||1;
    dx=-sun.x/length; dz=-sun.z/length;
    stretch=Math.min(1.55,length/Math.max(sun.y,1))*daylight;
    material.uniforms.opacity.value=.24+.26*daylight;
    pose.rotation.y=Math.atan2(dx,dz);
    mesh.count=0;
  }
  function project(actor,radius,height){
    const p=actor.position;
    if(!actor.visible||p.y>.27||mesh.count===capacity) return;
    const offset=height*stretch*.42;
    pose.position.set(p.x+dx*offset,.039,p.z+dz*offset);
    pose.scale.set(radius,1,radius*.74+offset);
    pose.updateMatrix();
    mesh.setMatrixAt(mesh.count++,pose.matrix);
  }
  return {mesh,begin,project};
}
