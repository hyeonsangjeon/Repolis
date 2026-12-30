import * as T from 'three';
import {assembly} from './plaza.js?v=5';
import {makeSkiff} from './lagoon-row-boat.js?v=3';

const {sin,cos,PI}=Math,turn=2*PI;
const clamp=f=>Math.min(1,Math.max(0,f));
const ease=f=>{const v=clamp(f);return v*v*(3-2*v);};
const start=1.5,step=4.32,width=.91;
const gold=0xffc34a,brass=0xff9e33,cream=0xffefd1,teal=0x048c88,red=0xe53750,blue=0x103755;

// Mooring pairs bend with the course. The last pair supports a string of
// swallow-tails and the daisy crest from Nari's hat.
function regatta(group,route,compact){
  const body=assembly(),lamps=assembly(),ripples=assembly(),n=compact?8:12;
  const post=(c,x,y,z,r,h,r2=r)=>body.add(new T.CylinderGeometry(r,r2,h,n),c,x,y,z);
  const first=1,last=route.length-1;
  for(let i=first;i<=last;i++){
    const final=i===last,z=start-i*step-(final?2.37:0),x=route[i]*width;
    for(const s of [-1,1]){
      const X=x+s*(final?4.15:4.29),accent=s<0?teal:red;
      ripples.add(new T.CircleGeometry(.439,n).rotateX(-PI/2),blue,X,.013,z);
      ripples.add(new T.RingGeometry(.52,.548,2*n).rotateX(-PI/2),cream,X,.017,z);
      for(let k=0;k<3;k++){
        ripples.add(new T.CircleGeometry(1,n).rotateX(-PI/2).scale(.28-.06*k,1,.07-.012*k),
          k===1?gold:accent,X+.048*(k%2),.021,z+.457+.166*k);
      }
      post(blue,X,.032,z,.371,.16,.327);
      post(gold,X,.134,z,.38,.061);
      post(accent,X,.265,z,.247,.21,.355);
      post(cream,X,.411,z,.19,.086,.249);
      post(blue,X,.49,z,.133,.079,.19);
      post(gold,X,.555,z,.148,.061);
      if(!final){
        post(blue,X,.646,z,.069,.164);
        lamps.add(new T.OctahedronGeometry(.173).scale(1,1.49,1),0xffe165,X,.835,z);
        if(i%2)continue;
        post(gold,X,1.135,z,.03,.736);
        const g=new T.ConeGeometry(.214,.61,4).rotateZ(-PI*.5*s).scale(1,1,.127);
        body.add(g,accent,X+s*.32,1.253,z);
        continue;
      }
      post(blue,X,2.391,z,.085,3.93,.139);
      for(let j=0;j<7;j++){
        post(j%2?accent:cream,X,j*.492+.823,z,.122,.419);
        post(gold,X,j*.492+1.054,z,.133,.058);
      }
      post(gold,X,4.25,z,.199,.138);
      lamps.add(new T.OctahedronGeometry(.324).scale(1,1.58,1),cream,X,4.72,z);
      for(let k=-1;k<=1;k++){
        body.add(new T.BoxGeometry(.62,.183,.057).rotateZ(.2*s),k===0?cream:accent,X+s*.365,3.96+.181*k,z);
      }
    }
    if(!final)continue;
    const marks=[];
    for(let j=-8;j<=8;j++){
      const X=j*.517,Y=3.674+.036*X*X;
      marks.push(new T.Vector3(x+X,Y,z));
      if(j===-8||j===8)continue;
      if(j===0){
        body.add(new T.CylinderGeometry(.461,.487,.153,18).rotateX(PI/2),gold,x,Y,z);
        body.add(new T.CylinderGeometry(.409,.391,.17,18).rotateX(PI/2),blue,x,Y,z+.023);
        for(let k=0;k<5;k++){
          const a=k*turn/5;
          lamps.add(new T.SphereGeometry(1,7,4).scale(.093,.166,.038).rotateZ(-a),cream,
            x+.174*sin(a),Y+.174*cos(a),z+.124);
        }
        lamps.add(new T.SphereGeometry(.135,8,5),gold,x,Y,z+.153);
      }else{
        const tail=new T.Shape();
        tail.moveTo(-.211,0);tail.lineTo(.211,0);tail.lineTo(.21,-.549);
        tail.lineTo(0,-.39);tail.lineTo(-.21,-.549);
        body.add(new T.ShapeGeometry(tail).rotateZ(.069*X),[teal,cream,red,brass][(j+8)%4],x+X,Y,z);
        lamps.add(new T.OctahedronGeometry(.078).scale(.82,1.47,.55),cream,x+X,Y-.149,z+.02);
      }
    }
    body.add(new T.TubeGeometry(new T.CatmullRomCurve3(marks),24,.03,5),gold);
  }
  group.add(new T.Mesh(body.finish(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  group.add(new T.Mesh(lamps.finish(),new T.MeshBasicMaterial({vertexColors:true})));
  group.add(new T.Mesh(ripples.finish(),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.49,depthWrite:false})));
}

// Bands of foam curl out of the bow. Drive, release and recovery use the
// same clock as the strokes. No particles are retained across beats.
function waterEffects(trail,compact,reduced){
  // A small strip at water level paints the contact shadow and the broken
  // gold reflections of the lamps. It never samples another render target.
  const foam=new T.Mesh(new T.PlaneGeometry(7.6,7.5).rotateX(-PI/2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:{value:0},speed:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xz+vec2(0.,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float time,speed;
      void main(){
        float z=p.y;
        float a=sin(17.*z+3.*p.x+2.*time)+.6*sin(35.*z+6.*p.x-3.*time);
        float x=abs(p.x)+.047*a;
        float r=length(vec2(x*.84,z*.56));
        float shadow=.75*(1.-smoothstep(.89,1.61,r));
        vec3 ink=vec3(.018,.032,.114);
        float light=(1.-smoothstep(.03,.25,abs(x-1.04+.062*a)))*smoothstep(1.37,1.75,z);
        light*=1.-smoothstep(1.7,3.27,z);
        float beam=light*smoothstep(-.56,1.28,a);
        ink=mix(ink,vec3(1.,.47,.074),beam);
        float flash=smoothstep(.66,1.,sin(41.*r+2.*a-4.*time));
        float ripple=flash*(1.-smoothstep(.07,.58,abs(r-1.17)));
        float crest=abs(x-(1.38+.29*z+.047*a));
        float wave=(1.-smoothstep(0.,.51,crest))*smoothstep(-1.59,.26,z)*(1.-smoothstep(2.,4.55,z));
        float spray=wave*(.23+.7*smoothstep(-.05,.92,sin(crest*58.+a+time*5.)));
        float foam=.4*ripple+speed*spray;
        float alpha=max(shadow+.32*beam,foam);
        gl_FragColor=vec4(mix(ink,vec3(.58,.98,1.),min(1.,foam*1.6)),alpha);
        #include <colorspace_fragment>
      }`
  }));
  foam.position.set(0,.018,1);trail.add(foam);
  if(reduced)return null;
  const splash=new T.InstancedMesh(new T.IcosahedronGeometry(.055),
    new T.MeshBasicMaterial({color:0xfff9dd}),compact?12:22);
  splash.frustumCulled=false;
  const ring=new T.Mesh(new T.RingGeometry(.92,1,28).rotateX(-PI/2),
    new T.MeshBasicMaterial({color:0xd1fffa,transparent:true,depthWrite:false}));
  const other=ring.clone();
  other.material=ring.material.clone();
  trail.add(splash,ring,other);
  const at=new T.Object3D();
  let count=0;
  function spray(s,t){
    const ripple=s<0?ring:other;
    ripple.visible=t>.08&&t<.94;
    if(!ripple.visible)return;
    const f=(t-.08)/.86;
    const x=s*2.94,z=.171+f*2.87;
    ripple.position.set(x,.033,z);
    ripple.scale.setScalar(.24+.849*f);ripple.material.opacity=.64*(1-f);
    for(let j=0;j<splash.instanceMatrix.count/2;j++){
      const v=(f-(j%4)*.089)*1.85;
      if(v<0||v>=1)continue;
      const angle=j*2.655,r=.18+v*(j%3*.29+.49),size=(1-v)*(.85+.27*(j%3));
      at.position.set(x+sin(angle)*r,4*v*(1-v)*(.237+.165*(j%4)),z+cos(angle)*r*.82);
      at.rotation.z=-.69*cos(angle);
      at.scale.set(size,size*1.39,size);at.updateMatrix();
      splash.setMatrixAt(count++,at.matrix);
    }
  }
  return (a,b,speed,time)=>{
    foam.material.uniforms.time.value=time;
    foam.material.uniforms.speed.value=speed;
    splash.material.color.setHex(speed>1.01?0xffcb2d:0xfff9dd);
    count=0;spray(-1,a);spray(1,b);
    splash.count=count;splash.instanceMatrix.needsUpdate=count>0;
  };
}

// Two small sprays of golden and coral stars for the finish. Draw only
// during the final glide, above the lamps and clear of the crew.
function festival(parent,compact){
  const shape=new T.Shape();
  for(let i=0;i<8;i++){
    const a=i*turn/8,r=i%2?.35:1;
    if(i)shape.lineTo(sin(a)*r,cos(a)*r);else shape.moveTo(0,r);
  }
  const stars=new T.InstancedMesh(new T.ShapeGeometry(shape),
    new T.MeshBasicMaterial({side:T.DoubleSide}),compact?14:32);
  const at=new T.Object3D(),inks=[gold,cream,0xff7084,0x86ffff];
  for(let i=0;i<stars.count;i++)stars.setColorAt(i,new T.Color(inks[i%4]));
  stars.visible=false;stars.frustumCulled=false;parent.add(stars);
  return seconds=>{
    stars.visible=seconds>.32;
    if(!stars.visible)return;
    for(let i=0;i<stars.count;i++){
      const a=i*2.4,f=clamp((seconds-.32-.17*(.5+.5*cos(a)))/.94);
      const radius=(.055+.052*(.5+.5*cos(3.51*a)))*sin(PI*f);
      const rise=4*f*(1-f)*(1.05+.6*cos(2.38*a));
      at.position.set((i%2?1:-1)*(1.14+f*(1.16+.78*sin(a))),1.31+rise-.54*f,.97+.417*sin(7*a));
      at.scale.set(radius,radius*1.34,radius);at.rotation.z=-2*f+a;at.updateMatrix();
      stars.setMatrixAt(i,at.matrix);
    }
    stars.instanceMatrix.needsUpdate=true;
  };
}

export function rowStage(api,race){
  const {group,camera,compact,reduced}=api;
  const launch=new T.Group();
  group.add(launch);
  regatta(group,race.route,compact);
  const {boat,left,right}=makeSkiff(launch,compact);
  const wake=waterEffects(launch,compact,reduced);
  // A floating trunk blocks the *other* path. The arrow always points
  // toward the navigable lane and remains the only input required.
  if(race.level>=4){
    const wood=assembly();
    for(const i of (race.level===5?[2,4,5]:[2,4])){
      const x=(2*race.route[i]-race.route[i+1])*width,z=start-(i+1)*step;
      wood.add(new T.CylinderGeometry(.27,.22,1.95,10).rotateZ(PI/2),0x813829,x,.082,z);
      for(const side of [-1,1]){
        wood.add(new T.CylinderGeometry(.226,.226,.054,10).rotateZ(PI/2),0xffca74,x+.99*side,.082,z);
        wood.add(new T.CylinderGeometry(.284,.284,.15,10).rotateZ(PI/2),0xf6a443,x+.695*side,.082,z);
      }
      wood.add(new T.CylinderGeometry(.083,.15,.51,7).rotateZ(.63),0x6b382b,x-.17,.32,z);
    }
    group.add(new T.Mesh(wood.finish(),new T.MeshLambertMaterial({vertexColors:true})));
  }
  const finish=reduced?null:festival(launch,compact);
  const times=[-10,-10],dirs=[0,0];
  function stroke(player,dir){
    times[player-1]=race.time;dirs[player-1]=dir;
  }
  let time=0,leg=0,from=0,distance=0;
  function pose(row,time,age,dir,cheer){
    const f=clamp(age/.74);
    const dip=ease(f/.176)*(1-ease((f-.579)/.21));
    const sweep=-.318+.582*ease((f-.077)/.527)-.582*ease((f-.689)/.311);
    const lean=-.458*(sweep+.012);
    row(time,dip,sweep,lean,dir,cheer);
  }
  function frame(dt,tail){
    if(!reduced)time+=dt;
    const i=race.progress,t=race.time+tail;
    // A late stroke can be followed immediately by an early one. Carry
    // forward the actual boat position so the camera never jumps a gate.
    if(leg!==i){from=distance;leg=i;}
    const boosted=race.last==='perfect'||race.streak>=3;
    if(!reduced)distance=from+(leg-from)*ease((t-race.moveAt)/Math.min(race.period*.87,boosted?.71:.97));
    const gate=Math.floor(distance),u=distance-gate,prev=race.route[gate];
    const dir=(race.route[gate+1]??prev)-prev,speed=sin(PI*u);
    const x=width*(prev+dir*ease(u)),z=start-distance*step;
    launch.position.set(x,0,z);
    launch.rotation.y=-.229*dir*speed;
    const a=t-times[0],b=t-times[1];
    const cheer=race.won&&!reduced?sin(PI*clamp((tail-.476)/.627)):0;
    if(!reduced){
      boat.position.y=.024*sin(2.66*time)+speed*.038;
      boat.rotation.z=.009*sin(1.49*time)+dir*speed*.041;
      boat.rotation.x=.009*cos(1.63*time)+.028*speed;
      wake(a,b,speed*(boosted?1.45:1),time);
      if(race.won)finish(tail);
    }
    pose(left,time,reduced?9:a,dirs[0],cheer);
    pose(right,time,reduced?9:b,dirs[1],cheer);
    // Frame the whole oar span even in portrait. The seats stay level in
    // the chase view and the world moves only in response to a matched pair.
    const portrait=clamp((1.18-camera.aspect)/.71);
    const fov=52+14*portrait;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
    const dist=Math.max(6.52,3.62/Math.tan(fov*PI/360)/camera.aspect);
    const pitch=.155+.084*portrait;
    camera.position.set(x,.83+.27*portrait+dist*Math.tan(pitch),z+dist);
    camera.rotation.set(-pitch,0,0);
  }
  return {frame,stroke};
}
