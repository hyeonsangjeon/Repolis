// One reversible Scenic view, two draws. All twinkles, contrails and sparks share
// the same point buffer. The outline is the figure on the observer's planisphere.
export function makeTheatre(THREE,scene,caption,points,figure,reduced,compact){
  const origins=figure.ids.map(id=>points[id]),count=compact?12:26;
  const fade=(x)=>Math.max(0,Math.min(1,x));
  const ease=x=>fade(x)**2*(3-2*fade(x));
  const group=new THREE.Group();
  group.name='Observatory Theatre';
  const vertices=[];
  for(const line of figure.paths)for(let i=1;i<line.length;i++){
    vertices.push(...points[line[i-1]],0,...points[line[i]],0);
  }
  const lineGeo=new THREE.BufferGeometry();
  lineGeo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  const line=new THREE.LineSegments(lineGeo,new THREE.LineBasicMaterial({
    transparent:true,opacity:.82,color:0xffdb94,fog:false,depthWrite:false,blending:THREE.AdditiveBlending
  }));
  const total=origins.length*(1+(reduced?0:count));
  const geo=new THREE.BufferGeometry();
  const xyz=new THREE.BufferAttribute(new Float32Array(3*total),3);
  const energy=new THREE.BufferAttribute(new Float32Array(total),1);
  geo.setAttribute('position',xyz);geo.setAttribute('energy',energy);
  const mat=new THREE.ShaderMaterial({
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute float energy;
      varying float power;
      void main(){
        power=energy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(energy*35.,1.,58.);
      }`,
    fragmentShader:`
      varying float power;
      void main(){
        vec2 p=2.*gl_PointCoord-1.;
        float v=max(0.,1.-length(p));
        float glint=pow(v,4.)+v*pow(max(0.,1.-abs(p.x*p.y)*20.),6.)*.61;
        vec3 tint=mix(vec3(1.,.52,.2),vec3(1.,.92,.57),power*.63);
        gl_FragColor=vec4(tint,glint*power);
      }`
  });
  const sparks=new THREE.Points(geo,mat);
  sparks.frustumCulled=false;
  group.add(line,sparks);scene.add(group);
  let disposed=false;
  return {caption,frame(t,camera,focus){
    if(disposed)return false;
    const time=reduced?5:t;
    const pan=ease(time/2.4);
    camera.position.set(219-pan*2,5.5+pan*4.6,25.6);
    focus.set(203,6+pan*8.7,22);
    camera.lookAt(focus);
    const span=110*Math.tan(camera.fov*Math.PI/360);
    group.position.set(0,span*.10,-55).applyQuaternion(camera.quaternion).add(camera.position);
    group.quaternion.copy(camera.quaternion);
    group.scale.setScalar(.54*span*Math.min(1.37*camera.aspect,1));
    const dim=1-ease((time-7.5)/1.3);
    line.material.opacity=.8*dim*ease((time-2.4)/1.3);
    lineGeo.setDrawRange(0,2*Math.ceil(vertices.length/6*fade((time-2.4)/2.25)));
    let slot=0;
    for(const [i,[x,y]] of origins.entries()){
      const age=time-(.78+i/origins.length*2.35);
      const lift=ease(age/.86);
      const arrival=age-.86;
      const py=y*lift-.91*(1-lift);
      xyz.setXYZ(slot,x*lift,py,0);
      energy.setX(slot++,age<0?0:dim*(arrival<0?.6:(1.42+.45*Math.cos(Math.min(1,arrival)*3.14)+
        .22*ease(arrival)*Math.cos(i*8+time*2))));
      if(reduced)continue;
      for(let j=0;j<count;j++){
        const a=i*3+j*2.399,speed=.049+.08*(j%5)/4;
        const q=fade(arrival/2.25),r=speed*(1-(1-q)**2);
        const tail=arrival<0?j/count*.125:0;
        xyz.setXYZ(slot,x*lift+r*Math.cos(a),py+r*Math.sin(a)-q*q*.092-tail,0);
        energy.setX(slot++,age<0?0:arrival<0?.38*(1-j/count):.69*(1-q));
      }
    }
    xyz.needsUpdate=true;energy.needsUpdate=true;
    return t<9;
  },dispose(){
    if(disposed)return;
    disposed=true;group.removeFromParent();geo.dispose();mat.dispose();lineGeo.dispose();line.material.dispose();
  }};
}
