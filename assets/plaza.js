import * as THREE from 'three';
import { townGeometry } from './town-art.js?v=1';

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

function classicFurniture(){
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
  return {lamp:lamp.finish(),bench:bench.finish()};
}

export function streetFurniture(){
  const lamp=townGeometry('T_Lamp'), bench=townGeometry('T_Bench');
  const furniture=lamp&&bench ? {lamp,bench} : classicFurniture();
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
  return {cab:cab.finish(),glass:new THREE.CylinderGeometry(.295,.23,.65,6),...furniture};
}

// A scalloped limestone font with an enamel frieze, gilded lips and
// six gravity-fed streams. Water and the night tint reuse the town uniforms.
export function compassFountain(compact,waterTime,night){
  const font=assembly(), count=compact?36:60;
  // Revolved stone profiles omit all hidden caps. Spend those triangles on
  // real inset tesserae instead, still in the single vertex-painted batch.
  const stone=(color,points,n=count)=>font.add(new THREE.LatheGeometry(
    points.map(([r,y])=>new THREE.Vector2(r,y)),n),color);
  const inset=(color,r1,r2,y,n=count)=>font.add(new THREE.RingGeometry(r1,r2,n).rotateX(-Math.PI/2),color,0,y);
  function enamel(r,y,n,halfWidth,halfLength,palette){
    // Two differently glazed halves share the long centre seam.
    const left=[],right=[];
    for(let i=0;i<n;i++){
      const a=tau*i/n,dx=Math.cos(a),dz=Math.sin(a),x=dx*r,z=dz*r;
      const outer=[x+dx*halfLength,y,z+dz*halfLength],inner=[x-dx*halfLength,y,z-dz*halfLength];
      left.push(...inner,x-dz*halfWidth,y,z+dx*halfWidth,...outer);
      right.push(...outer,x+dz*halfWidth,y,z-dx*halfWidth,...inner);
    }
    [left,right].forEach((vertices,i)=>{
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      g.computeVertexNormals();font.add(g,palette[i]);
    });
  }
  stone(0xbc9062,[[3,.02],[2.94,.124]]);
  inset(ivory,1.98,2.94,.124);
  inset(jade,2.24,2.79,.132);
  inset(brass,2.215,2.262,.135);
  inset(brass,2.765,2.817,.135);
  enamel(2.52,.137,48,.133,.225,[0x54bbad,0x91dfc7]);
  enamel(2.52,.141,12,.163,.213,[0xffb632,0xffef9f]);
  enamel(2.52,.145,12,.057,.091,[jade,0x005463]);
  stone(ivory,[[2.09,.10],[1.97,.22],[1.86,.22]]);
  stone(0xd4a373,[[1.89,.215],[1.83,.415]]);
  stone(jade,[[1.847,.365],[1.798,.615]]);
  // A dark base just below the surface, for a translucent waterline.
  font.add(new THREE.CircleGeometry(1.798,count).rotateX(-Math.PI/2),jade,0,.615);
  stone(brass,[[1.861,.315],[1.9,.345],[1.892,.38],[1.835,.391]]);
  for(let i=0;i<36;i++){
    const a=i*tau/36;
    font.add(new THREE.OctahedronGeometry(.12).scale(1.48,.92,.53).rotateY(a),i%3?0x5ecdbc:brass,Math.sin(a)*1.825,.494,Math.cos(a)*1.825);
  }
  // Open top and inward return below the water line.
  const profile=[[1.806,.60],[1.894,.65],[1.90,.75],[1.85,.803],[1.64,.803],[1.60,.77],[1.60,.74]];
  stone(ivory,profile);
  // A narrow wet band sits just above the waterline on the inner wall.
  stone(0x8e9a91,[[1.6,.74],[1.6,.50]]);
  stone(brass,[[1.79,.563],[1.843,.588],[1.859,.612],[1.82,.644]]);
  inset(brass,1.654,1.703,.807);
  inset(brass,1.804,1.841,.807);
  enamel(1.752,.81,compact?36:48,.088,.039,[jade,0x168e88]);
  stone(0xe4ab6e,[[.51,.676],[.36,.856],[.32,.856]],24);
  stone(jade,[[.37,.842],[.245,.982]],12);
  stone(ivory,[[.26,.965],[.21,1.385]],12);
  stone(brass,[[.248,.955],[.293,.981],[.266,1.027],[.248,1.032]],16);
  stone(brass,[[.211,1.327],[.269,1.353],[.269,1.39]],16);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    font.add(new THREE.OctahedronGeometry(.063).scale(1,2.1,.54).rotateX(-.11).rotateY(a),
      jade,Math.sin(a)*.24,1.18,Math.cos(a)*.24);
  }
  stone(jade,[[.206,1.376],[.413,1.425],[.54,1.502],[.66,1.641],[.68,1.708]]);
  stone(ivory,[[.507,1.48],[.592,1.526],[.667,1.613],[.684,1.69]]);
  stone(brass,[[.617,1.635],[.715,1.67],[.733,1.71],[.72,1.76],[.675,1.76],[.656,1.7]]);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    font.add(new THREE.OctahedronGeometry(.105).scale(.94,1.09,.49).rotateX(.79).rotateY(a),
      i%2?0xffcc5e:0x13a6a3,Math.sin(a)*.637,1.577,Math.cos(a)*.637);
  }
  stone(brass,[[.179,1.7],[.179,1.816],[.082,1.92],[.082,2.096]],12);
  stone(jade,[[.178,1.8],[.137,1.901],[.093,1.913]],12);
  // Faceted compass rose, repeated on the visitor's satchel and the pavement.
  for(let i=0;i<4;i++){
    const a=i*tau/4;
    font.add(new THREE.OctahedronGeometry(.115).scale(1,2.18,1).rotateZ(a).rotateY(.46),brass,
      -.14*Math.sin(a)*Math.cos(.46),2.27+.14*Math.cos(a),.14*Math.sin(a)*Math.sin(.46));
  }
  font.add(new THREE.TorusGeometry(.292,.022,5,compact?20:32).rotateY(.46),brass,0,2.27);
  for(let i=0;i<4;i++){
    const a=(i+.5)*tau/4;
    font.add(new THREE.OctahedronGeometry(.057).scale(1,2,1).rotateZ(a).rotateY(.46),0xffd86c,
      -.138*Math.sin(a)*Math.cos(.46),2.27+.138*Math.cos(a),.138*Math.sin(a)*Math.sin(.46));
  }
  font.add(new THREE.SphereGeometry(.121,8,5),0xffce59,0,2.27);
  for(const s of [-1,1]){
    font.add(new THREE.OctahedronGeometry(.108).rotateY(.46),0x26c6b7,.052*s,2.27,.099*s);
  }

  // Keep all six endpoints centred on makeWater's 1.38 m ripple radius.
  const streams=new THREE.BufferGeometry(), pos=[], phase=[], index=[];
  const segments=compact?10:18;
  for(let i=0;i<6;i++){
    const a=(i+.5)*tau/6;
    for(let j=0;j<=segments;j++){
      const f=j/segments, r=.642+f*.744, h=1.74+.87*f-1.927*f*f;
      for(let k=0;k<5;k++){
        const p=k*tau/5, radius=.039-.016*f, u=r+radius*Math.sin(p), v=radius*Math.cos(p);
        const b=pos.length/3;
        pos.push(u*Math.cos(a)-v*Math.sin(a),h,u*Math.sin(a)+v*Math.cos(a)); phase.push(f,i*.83+Math.cos(p)*.35,Math.sin(p));
        if(j){ const next=k===4?b-4:b+1; index.push(b-5,b,next,b-5,next,next-5); }
      }
    }
  }
  streams.setIndex(index);
  streams.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  streams.setAttribute('flow',new THREE.Float32BufferAttribute(phase,3));
  const jets=new THREE.Mesh(streams,new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{waterTime,night},
    vertexShader:`attribute vec3 flow;
      uniform float waterTime;
      varying vec3 sheet;
      void main(){
        vec3 v=position;
        float f=flow.x;
        v.xz*=1.+.008*sin(18.*f-6.*waterTime+flow.y)*sin(3.1416*f);
        sheet=flow;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
      }`,
    fragmentShader:`varying vec3 sheet; uniform float waterTime,night;
      void main(){
        float f=sheet.x, wave=sin(28.*f-waterTime*10.+sheet.y);
        float spray=smoothstep(.9,1.,f);
        float edge=.5+.5*sheet.z;
        float glint=smoothstep(.64,.99,wave)+.53*edge+.33*spray;
        vec3 water=mix(vec3(.078,.71,.84),vec3(.035,.44,.67),night);
        gl_FragColor=vec4(water+glint*.82,.31+.31*glint);
      }`
  }));
  // Blend both sides of the six jets in one pass.
  jets.material.forceSinglePass=true;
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
  // Gilt fillets, rosettes and leaf-shaped stone inlays. These are part
  // of the existing paving atlas, so even the gaps can catch snow or rain.
  function line(r,width,color){
    ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
  }
  function inlay(x,y,width,length,angle,fill){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.beginPath();ctx.moveTo(0,length);
    ctx.quadraticCurveTo(width,0,0,-length);ctx.quadraticCurveTo(-width,0,0,length);
    ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=.024;ctx.strokeStyle='#ffe7b6';ctx.stroke();ctx.restore();
  }
  for(const r of [3.22,3.68,7.82,8.28]){
    line(r,.099,'#ab6742');
    line(r,.062,'#fecb70');
  }
  line(9.08,.051,'#b3734a');
  for(let i=0;i<24;i++){
    const r=i%2?5.02:i%4?6.04:7.18;
    for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(0,3.66);ctx.lineTo(.39*s,4.02);ctx.lineTo(0,r);ctx.closePath();
      ctx.fillStyle=s>0?'#be8356':'#dfa867';ctx.fill();ctx.strokeStyle='#fff1d3';ctx.lineWidth=.023;ctx.stroke();
    }
    if(i%4===0){
      inlay(0,4.68,.355,.64,0,'#306e76');
      inlay(0,4.51,.18,.235,0,'#f8c553');
    }
    if(i%2){
      inlay(0,6.54,.48,.585,0,'#358081');
      for(const side of [-1,1]){
        inlay(side*.339,6.373,.316,.38,-side*.68,'#75ac9e');
        inlay(side*.285,5.936,.207,.231,-side*1.1,'#d19452');
      }
      ctx.beginPath();ctx.arc(0,5.893,.103,0,tau);ctx.fillStyle='#bb734f';ctx.fill();
    }
    ctx.beginPath();ctx.moveTo(0,7.84);ctx.lineTo(.22,8.05);ctx.lineTo(0,8.27);ctx.lineTo(-.22,8.05);ctx.closePath();
    ctx.fillStyle='#fff1bd';ctx.fill();
    ctx.rotate(tau/24);
  }
  // Fine limestone pitting. Index the marks locally, never advance the
  // town RNG or vary their positions with the output resolution.
  ctx.fillStyle='rgba(125,79,46,.14)';
  for(let i=0;i<3100;i++){
    const a=i*2.39996323,r=Math.sqrt(9+81*((i*3559)%3100)/3100);
    ctx.fillRect(r*Math.cos(a),r*Math.sin(a),.018+(i%5)*.009,.023);
  }
  const gradient=ctx.createRadialGradient(0,0,2.9,0,0,3.76);
  gradient.addColorStop(0,'rgba(71,34,31,.58)');gradient.addColorStop(1,'rgba(71,34,31,0)');
  ctx.fillStyle=gradient; ctx.fillRect(-4,-4,8,8);
  const texture=new THREE.CanvasTexture(tile);
  texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

// The main shadow map is frozen between sun changes. Project a soft silhouette
// for ground-level moving actors in a single dynamic batch without unfreezing it.
export function movingShadows(capacity){
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{opacity:{value:.5}},
    vertexShader:`varying vec2 at; varying float reach;
      void main(){
        at=uv*2.-1.;
        reach=max(1.,length(instanceMatrix[2].xyz)/length(instanceMatrix[0].xyz));
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 at; varying float reach; uniform float opacity;
      void main(){
        float edge=length(at*vec2(1.12,1.));
        float feet=length(vec2(at.x,(at.y-1.)*reach+.74));
        float soft=(1.-smoothstep(.25,1.,edge))*.77;
        float contact=1.-smoothstep(.06,.64,feet);
        gl_FragColor=vec4(.036,.035,.092,soft*opacity+.33*contact);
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
