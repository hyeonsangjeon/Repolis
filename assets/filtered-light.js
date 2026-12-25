// One small, depth-tested batch for contact shade, leaves, shafts and glazing.
// Directions follow the same sun as the cached shadow map. No shadow redraws.
const {sin,cos,min,max}=Math;
export function createFilteredLight(T,{lots,homes,trees,batches,compact,reduced}){
  const limit=compact?84:192, range=compact?36:58, marks=[];
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{toward:{value:new T.Vector3()},weather:{value:1},time:{value:0}},
    vertexShader:`
      uniform vec3 toward;
      varying vec2 p;
      varying vec3 mark;
      void main(){
        p=uv*2.-1.;
        mark=instanceColor;
        vec3 pt=(instanceMatrix*vec4(position,1.)).xyz;
        float size=length(instanceMatrix[0].xyz);
        if(mark.x>2.5){
          // Two skewed edges of a fan of light. Top follows a gap in the canopy.
          float h=uv.y;
          vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
          pt=instanceMatrix[3].xyz+vec3(toward.x,0.,toward.z)*(h-.75)*size*1.4;
          pt.y+=size*h*1.84;
          pt+=right*(p.x*size*(.64-.37*h));
        }else if(mark.x>1.5){
          pt.xz-=toward.xz*size*.56;
        }
        gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      varying vec3 mark;
      uniform float time;
      uniform float weather;
      float fall(float inner,float outer,float x){return 1.-smoothstep(inner,outer,x);}
      void main(){
        float a=mark.y;
        vec3 color=vec3(.062,.043,.085);
        if(mark.x<.5){
          // A feathered band wraps the masonry and radiuses at the corners.
          vec2 edge=max(abs(p)-.61,0.);
          a*=fall(.035,.389,length(edge));
        }else if(mark.x<1.5){
          float z=.5-.5*p.y;
          float x=p.x*(1.4-.62*z)+.068*mark.z*p.y;
          float blur=.035+z*.14;
          float pane=fall(.49-blur,.49+blur,abs(x))*fall(.52-blur,.52+blur,abs(p.y));
          float muntin=smoothstep(.012,blur+.052,min(abs(x),abs(p.y)));
          float halo=fall(.05,1.,length(p));
          a*=(.45*halo+.63*pane*(.26+.74*muntin))*(1.-.34*z);
          color=mix(vec3(1.22,.33,.046),vec3(1.95,1.05,.31),halo);
        }else if(mark.x<2.5){
          vec2 q=p*vec2(6.,4.)+mark.z;
          q.x+=.45*sin(2.6*q.y+mark.z)+.16*sin(time*.65+q.x);
          q.y+=.4*cos(q.x*1.5+mark.z+time*.23);
          float gap=fall(.05,.36,length(fract(q)-.5));
          float canopy=fall(.18,.97+.064*sin(5.*q.y),length(p));
          color=mix(vec3(.039,.06,.135),vec3(1.78,1.21,.49),gap*weather);
          a*=canopy*(.8+.2*cos(2.*q.x));
        }else{
          float x=p.x+.05*sin(time*.42+mark.z);
          float streak=fall(.02,.21,abs(x-.31))+.45*fall(.015,.068,abs(x+.49));
          float v=fall(.16,1.,abs(p.y+.17));
          a*=v*(.28*fall(.0,.97,abs(x))+.75*streak);
          color=vec3(1.8,1.21,.48);
        }
        gl_FragColor=vec4(color,a);
      }`
  });
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),material,limit);
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(limit*3),3);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;mesh.count=0;mesh.name='Light through the leaves';mesh.renderOrder=1;
  const dummy=new T.Object3D();
  const put=(kind,x,z,rot,w,d,amount,home=null)=>{
    dummy.position.set(x,kind===1?.087:.057,z);
    dummy.rotation.y=rot;dummy.scale.set(w,1,d);dummy.updateMatrix();
    marks.push({kind,x,z,amount,home,seed:sin(x*91+z*13)*7,
      bound:new T.Sphere(new T.Vector3(x,0,z),max(w,d)*(kind>=2?2.1:1.38)),matrix:dummy.matrix.clone()});
  };
  function pane(x,z,a,front,side,intensity,home){
    put(1,x+cos(a)*side+sin(a)*(front+1.78),z-sin(a)*side+cos(a)*(front+1.78),a,1.19,1.88,intensity,home);
  }
  for(const home of homes){
    put(0,home.x,home.z,home.rot,3.68,3.17,.46);
    for(const s of [-1,1])pane(home.x,home.z,home.rot,2.23,s*1.28,.44,home);
  }
  for(const lot of lots){
    const spec=lot._lodSpec;
    if(!spec)continue;
    const {w,d,windows}=spec,a=lot._group.rotation.y;
    put(0,lot._x,lot._z,a,w*.72,d*.74,.38);
    if(!lot._ruin) windows.xs.forEach((side,i)=>{
      if(side&&lot._windows[i].userData.lit)pane(lot._x,lot._z,a,d/2,side,.23+lot._activity*.12);
    });
  }
  function canopy(x,z,r){
    if(r<.66)return;
    put(2,x,z,x+z,1.82*r,1.65*r,.32);
    if(!compact&&r>.88)put(3,x+.48*r,z+.68*r,0,2.14*r,1,.097);
  }
  for(const tree of trees)canopy(...tree);
  const matrix=new T.Matrix4();
  for(const b of batches){
    if(!b.isInstancedMesh||!/(?:Avenue|Wayside)_(olive|citrus)$/.test(b.name))continue;
    for(let i=0;i<b.count;i++){
      b.getMatrixAt(i,matrix);
      const m=matrix.elements;
      canopy(m[12],m[14],Math.hypot(m[0],m[2]));
    }
  }
  const frustum=new T.Frustum(),uniform=material.uniforms;
  function frame(camera,sun,sunUp,night,weather,elapsed){
    const lean=min(1.14,204/max(77,sun.y));
    uniform.toward.value.copy(sun).multiplyScalar(lean/204);
    const weatherLight=weather==='clear'?1:weather==='snow'?.57:.18;
    const day=night?0:min(1,max(0,(sunUp+.036)*5));
    uniform.weather.value=weatherLight*day;
    uniform.time.value=reduced?0:elapsed;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let n=0;
    const data=mesh.instanceColor.array;
    for(let i=0;i<marks.length&&n<limit;i++){
      const o=marks[i],dx=o.x-camera.position.x,dz=o.z-camera.position.z,d2=dx*dx+dz*dz;
      if(d2>range*range||!frustum.intersectsSphere(o.bound))continue;
      let f=o.amount*min(1,(1-d2/(range*range))*1.85);
      if(o.kind===1)f*=night?(o.home?.occupied===false?.22:1):0;
      if(o.kind===2)f*=.32+.68*day*weatherLight;
      if(o.kind===3)f*=day*weatherLight*min(1,(d2-16)/50);
      if(f<.006)continue;
      mesh.setMatrixAt(n,o.matrix);
      data[n*3]=o.kind;data[n*3+1]=f;data[n*3+2]=o.seed;n++;
    }
    mesh.count=n;mesh.visible=n>0;
    if(n)mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
  }
  return {mesh,frame};
}
