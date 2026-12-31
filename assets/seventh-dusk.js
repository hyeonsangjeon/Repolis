// Reversible gate vignette. Coordinates stay within a few steps of the real
// porch. Seven lights trace either a wildflower or the bowl of a dipper.
const tau=Math.PI*2,{sin,cos}=Math;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function sketch(mark){
  const points=[],lines=[];
  if(mark==='flower'){
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      points.push([1.2*sin(a),1.2*cos(a)]);
      for(let n=0;n<=16;n++){
        const t=tau*n/16,x=.31*sin(t),y=.79-.54*cos(t);
        lines.push([x*cos(a)+y*sin(a),y*cos(a)-x*sin(a)]);
      }
    }
  }else{
    points.push([-1.71,.68],[-1.03,.73],[-.53,.34],[.12,.01],[.52,-.75],[1.41,-.64],[1.68,.37]);
    lines.push(...points,points[3]);
  }
  return {points,lines};
}
export function seventhDusk(T,{gate,scene,compact,reduced,mark,lang,shared=false,onDispose}){
  const flower=mark==='flower',{points,lines}=sketch(mark);
  const root=new T.Group();
  root.name='Seven evening lights';
  if(shared)root.scale.setScalar(.63);
  root.position.set(gate.x,flower?4.62:4.27,gate.z);root.rotation.y=gate.yaw;
  const lineGeo=new T.BufferGeometry();
  lineGeo.setAttribute('position',new T.Float32BufferAttribute(lines.flatMap(([x,y])=>[x,y,0]),3));
  const stroke=new T.LineBasicMaterial({color:flower?0xffc998:0xafffff,transparent:true,depthWrite:false,
    fog:false,blending:T.AdditiveBlending,toneMapped:false});
  const outline=new T.Line(lineGeo,stroke);
  const sparks=shared?5:compact?9:17,total=7*(sparks+1)+1,geo=new T.BufferGeometry();
  const coords=new T.BufferAttribute(new Float32Array(total*3),3),strength=new T.BufferAttribute(new Float32Array(total),1);
  geo.setAttribute('position',coords);geo.setAttribute('strength',strength);
  const ink=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    uniforms:{tone:{value:new T.Color(flower?0xff9169:0x6ad3ff)},size:{value:1}},
    vertexShader:`
      uniform float size;
      attribute float strength;
      varying float intensity;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=max(1.,size*strength/gl_Position.w);
        intensity=strength;
      }
    `,
    fragmentShader:`
      varying float intensity;
      uniform vec3 tone;
      void main(){
        vec2 p=abs(gl_PointCoord-.5)*2.;
        float r=length(p);
        float halo=pow(max(0.,1.-r),3.);
        float star=1.-smoothstep(.09,.16,sqrt(p.x)+sqrt(p.y)-.69);
        vec3 rgb=halo*tone*.85+vec3(1.,.84,.44)*star;
        gl_FragColor=vec4(rgb,min(1.,4.*intensity));
      }
    `
  });
  const sparkles=new T.Points(geo,ink);
  sparkles.frustumCulled=false;
  root.add(outline,sparkles);
  scene.add(root);
  let disposed=false,painted=false,elapsed=0;
  function draw(t,fade){
    if(disposed||reduced&&painted)return;
    painted=true;
    const progress=ease((t-1.38)/2.23);
    lineGeo.setDrawRange(0,1+Math.floor((lines.length-1)*progress));
    stroke.opacity=.92*fade;
    ink.uniforms.size.value=(shared?.58:1)*Math.min(1050,Math.max(476,innerHeight*devicePixelRatio*.59));
    let k=0;
    function point(x,y,z,p){
      coords.setXYZ(k,x,y,z);strength.setX(k++,p*fade);
    }
    point(0,0,.03,(flower?.85:.31)*progress);
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],a=t-i*.24,f=ease(a/1.5);
      point(x*f+sin(i+3*a)*(1-f)*.21,-2.86+(y+2.86)*f,.13,f*(.82+.12*sin(3*t+i)));
      for(let j=0;j<sparks;j++){
        const p=j/sparks,u=i*2.16+tau*p+t*.33,r=(.38+1.33*p)*ease((a-1)/2.3),rise=(t*.28+p)%1;
        point(x*f+cos(u)*r,-2.86+(y+2.86)*f+sin(u)*r+rise*.54,.1+cos(i+j*3)*.36,
          (.05+.115*sin(rise*3.14))*f);
      }
    }
    coords.needsUpdate=strength.needsUpdate=true;
  }
  function releaseGpu(){
    lineGeo.dispose();stroke.dispose();geo.dispose();ink.dispose();
  }
  return {
    releaseGpu,
    caption:lang==='ko'?'린의 퇴근길 · 일곱 번째 집':'Rin’s Way Home · The Seventh House',
    // The same seven points hover over the lantern during their conversation.
    // This smaller version never moves the visitor's camera.
    tick(dt){
      if(disposed)return;
      root.visible=true;
      elapsed+=dt;
      draw(reduced?4.9:elapsed,1);
    },
    gesture(){},
    hide(){root.visible=false;},
    frame(time,camera,focus){
      const t=reduced?4.9:time,portrait=camera.aspect<.9;
      const orbit=ease(t/7.6),angle=gate.yaw+(orbit-.5)*.41;
      const distance=portrait?Math.max(8.9,4.69/camera.aspect):7.3+orbit*1.65;
      camera.position.set(gate.x+sin(angle)*distance,2.06+orbit*1.71,gate.z+cos(angle)*distance);
      focus.set(gate.x,2.5+orbit*.64,gate.z);
      camera.lookAt(focus);
      draw(t,1-ease((t-6.55)/1.26));
      return time<7.9;
    },
    dispose(){
      if(disposed)return;
      disposed=true;root.removeFromParent();
      releaseGpu();onDispose?.();
    }
  };
}
