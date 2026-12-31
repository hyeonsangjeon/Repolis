// All celebration boundaries are Korea Standard Time, even on a visiting device.
// No timers. A background tab may miss a cue, but will never replay a queue of them.
export function plazaCalendar(ms) {
  const d=new Date(ms+9*3600000);
  const month=d.getUTCMonth()+1,day=d.getUTCDate(),hour=d.getUTCHours();
  const second=d.getUTCMinutes()*60+d.getUTCSeconds(),year=d.getUTCFullYear();
  const farewell=month===12&&day>=30, welcome=month===1&&day<=3;
  const remaining=month===12&&day===31&&hour===23?3600-second:0;
  const midnight=welcome&&day===1&&hour===0;
  return {active:farewell||welcome,year,day,hour,second,welcome,remaining,
    valentine:month===2&&day===14,finale:midnight&&second<60,
    hourly:welcome&&second<30, key:[year,month,day,hour].join('-')};
}

const numerals=[
  '01110 10001 10001 10001 10001 10001 01110','00100 01100 00100 00100 00100 00100 01110',
  '01110 10001 00001 00010 00100 01000 11111','11110 00001 00001 01110 00001 00001 11110',
  '00010 00110 01010 10010 11111 00010 00010','11111 10000 10000 11110 00001 00001 11110',
  '01110 10000 10000 11110 10001 10001 01110','11111 00001 00010 00100 01000 01000 01000',
  '01110 10001 10001 01110 10001 10001 01110','01110 10001 10001 01111 00001 00001 01110',
];
export function skyDigits(value) {
  const digits=String(value),points=[];
  for(let n=0;n<digits.length;n++) numerals[digits[n]].split(' ').forEach((row,y)=>{
    for(let x=0;x<5;x++)if(row[x]==='1')points.push([n*7+x-(digits.length*7-3)/2,3-y]);
  });
  return points;
}
const {sin,cos,PI,min,max}=Math, TAU=2*PI;
function smooth(t) {t=max(0,min(1,t));return t*t*(3-2*t);}
const gold=[1,.56,.115],rose=[1,.115,.25],milk=[1,.85,.52],ice=[.38,.84,1],iris=[.7,.35,1];
const shades=[rose,gold,ice,milk,iris];

// One fixed point batch. World-space fountain lights use the same material
// as the distant sky, whose choreography is framed for a portrait lens too.
export function makePlazaLights(T,compact,reduced) {
  const batch=new T.BufferGeometry(),cap=compact?640:1180;
  const floats=new Float32Array(cap*8),data=new T.InterleavedBuffer(floats,8);
  data.setUsage(T.DynamicDrawUsage);
  batch.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));
  batch.setAttribute('paint',new T.InterleavedBufferAttribute(data,3,3));
  batch.setAttribute('radiusKind',new T.InterleavedBufferAttribute(data,2,6));
  const mat=new T.ShaderMaterial({
    uniforms:{resolution:{value:new T.Vector2()}},
    vertexShader:`
      attribute vec3 paint;
      attribute vec2 radiusKind;
      uniform vec2 resolution;
      varying vec3 tint;
      varying float kind;
      void main(){
        tint=paint;
        kind=radiusKind.y;
        float shortSide=min(resolution.x,resolution.y);
        if(kind<.5){
          vec4 p=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*p;
          gl_PointSize=clamp(radiusKind.x*resolution.y/max(1.,-p.z),1.,72.);
        }else{
          gl_Position=vec4(position.xy,0.,1.);
          gl_PointSize=clamp(radiusKind.x*shortSide,1.,88.);
        }
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float kind;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float f=max(0.,1.-length(p));
        float a=pow(f,3.)*2.1 + max(0.,1.-abs(p.x*p.y)*28.)*f*.55;
        if(kind>1.5){
          float h=length(max(abs(p)-vec2(.23,.41),vec2(0.)));
          a=.82*(1.-smoothstep(.07,.13,h))+f*f;
          a*=1.-.7*step(.35,abs(p.y))*step(abs(p.y),.43);
        }
        gl_FragColor=vec4(tint*a,1.);
      }`,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  });
  const mesh=new T.Points(batch,mat);
  mesh.frustumCulled=false;mesh.name='PlazaWishes';mesh.visible=false;mesh.renderOrder=4;
  let used=0,elapsed=0,lastTick=-1,calendar,sequence='',shape=[],manual=-100,duet=false,local=-100,remote=-100;
  let encore=-100, bursts=0,skyLettering=false;
  function dot(x,y,z,size,tint,power,kind=0) {
    if(power<=.005||used>=cap)return;
    const j=used++*8;
    floats[j]=x;floats[j+1]=y;floats[j+2]=z;
    floats[j+3]=tint[0]*power;floats[j+4]=tint[1]*power;floats[j+5]=tint[2]*power;
    floats[j+6]=size;floats[j+7]=kind;
  }
  function wish(source='tap',time=elapsed){
    if(source==='local')local=time;
    if(source==='remote')remote=time;
    duet=source!=='tap'&&Math.abs(local-remote)<4;
    if(source!=='remote'||duet)manual=elapsed;
    return duet;
  }
  function fountain(camera,night,christmas,scale) {
    const age=elapsed-manual,active=age<5;
    if(christmas&&!active)return; // Christmas's original, warmer batch owns the fountain
    const a=active?age:elapsed%19;
    if(a>6.2||reduced&&!active)return;
    const large=active||calendar.valentine||calendar.finale;
    const s=large?1.33:1,turn=reduced?1:smooth(a/1.45)*(1-smooth((a-4.15)/2));
    const count=Math.round((compact?42:68)*max(.66,scale));
    const e=camera.matrixWorld.elements;
    for(let j=0;j<count;j++){
      const k=j*TAU/count,u=k+.13*sin(2*k);
      const dx=1.16*sin(u)**3*s;
      const y=(13*cos(u)-5*cos(2*u)-2*cos(3*u)-cos(4*u))*.073*s;
      const b=1-turn;
      dot(dx*e[0]*turn+b*cos(k)*1.22,1.6+turn*(2.35+y+(large?.4:0))+b*sin(7*k+a),dx*e[2]*turn+b*sin(k)*1.22,
        (j%6?.32:.47)*s,night&&j%4===0?gold:rose,(reduced?1:1+.36*sin(5*a+j))*turn*(night?1:1.9));
      if(active&&duet)dot(dx*e[0]*.62,4.36+y*.62,dx*e[2]*.62,.24,milk,turn);
    }
  }
  function fireworks(t,aspect,word,scale,big) {
    const sx=min(1,1/aspect),sy=min(1,aspect);
    const count=compact?3:5,n=Math.round((compact?36:50)*max(.6,scale));
    for(let b=0;b<count;b++){
      const age=t-b*.49;
      if(age<0||age>3.5)continue;
      const x=(b%2===0?-1:1)*(.76+.044*cos(b*4));
      const y=.53+.205*sin(b*4.6+1.7),hue=shades[(b+bursts)%5];
      if(age<.72){
        for(let i=0;i<12;i++){
          const k=max(0,(age-i*.018)/.72);
          dot(x+.09*sx*(1-k),y-.69*(1-k)**2,0,.036-i*.002,milk,(1-i/12)*k,1);
        }
        continue;
      }
      for(let i=0;i<n;i++){
        const p=i*TAU/n,star=(b+bursts)%3;
        const dx=star===1?sin(p)**3:cos(p),dy=star===1?(13*cos(p)-5*cos(2*p)-2*cos(3*p)-cos(4*p))/16:sin(p);
        const radius=(star===2?.75+.25*cos(5*p):1)*(.218+.045*cos(b))*(big?1.12:1);
        for(let j=0;j<3;j++){
          const a=(age-.72)*(1-j*.146);
          if(a<0)continue;
          const r=radius*(star===0?.8+.2*cos(i*9):1)*(1-Math.exp(-a*2.05));
          const power=(1-smooth((age-1.37)/1.65))*(1-j*.29)*(.85+.28*cos(i*7+9*a));
          dot(x+dx*r*sx,y+(dy*r-.095*a*a)*sy,0,.024-.006*j,j===0&&i%4===0?milk:hue,power,1);
        }
      }
    }
    if(word&&t<7.3){
      skyLettering=true;
      if(sequence!==word){shape=skyDigits(word);sequence=word;}
      const end=smooth((t-5.2)/2);
      for(let i=0;i<shape.length;i++){
        const [x,y]=shape[i],a=t-i*.006,phase=smooth(a/1.65);
        if(a<0)continue;
        dot(.037*sx*(phase*x+(1-phase)*sin(i)*3+end*2*cos(i*7)),
          .476+sy*(.042*y*phase-.39*(1-phase)-end*.22),0,.036,i%4?gold:milk,
          (1-end)*smooth(a/.72)*(1.25+.36*sin(i+4*t)),1);
      }
    }
  }
  function update(ms,dt,camera,renderer,night,christmas,near,play,scale,playbackMs){
    elapsed+=dt;
    const tick=Math.floor(ms/1000);
    if(tick!==lastTick){lastTick=tick;calendar=plazaCalendar(ms);}
    const staged=Number.isFinite(playbackMs);
    const {active,year,second,remaining,finale,hourly}=staged?plazaCalendar(playbackMs):calendar;
    used=0;skyLettering=false;
    if(near)fountain(camera,night,christmas,scale);
    const replay=!staged&&elapsed-encore<8;
    const time=second+(staged?playbackMs:ms)%1000/1000;
    if(play&&active&&(replay||!reduced&&(near||finale||remaining&&remaining<=60||hourly))){
      const period=finale?9:hourly?14:38;
      const clock=replay?(reduced?2.75:elapsed-encore):time%period;
      bursts=replay?(year%5):Math.floor(time/period)%5;
      if(night||replay||finale||hourly||remaining&&remaining<=60){
        if(!remaining||remaining>10||replay)fireworks(clock,camera.aspect,year,scale,finale||replay);
        const count=compact?7:13;
        for(let j=0;j<count;j++){
          const a=(j*.382+(reduced?0:elapsed*.049))%1;
          dot(sin(4.17*j)+.05*sin(a*9+j),.06+.98*a,0,.028+.021*cos(j)*cos(j),gold,.82*sin(a*PI),2);
        }
      }
    }
    mesh.visible=used>0;
    if(used){
      renderer.getDrawingBufferSize(mat.uniforms.resolution.value);
      batch.setDrawRange(0,used);
      data.needsUpdate=true;
    }
    return calendar;
  }
  function releaseGpu(){batch.dispose();mat.dispose();}
  return {mesh,update,wish,releaseGpu,replay(){encore=elapsed;},stopReplay(){encore=-100;},get lettering(){return skyLettering;},get calendar(){return calendar;},
    debug:()=>({used,cap,calendar,duet,wishing:elapsed-manual<5,replay:elapsed-encore<8,year:sequence})};
}

// A short visit to the fountain using the town's existing scenery camera.
// Framing survives a rotation mid-show. The caller restores the previous sky.
export function plazaReel(caption,reduced,lights){
  lights.replay();
  return {caption,celebration:true,
    frame(time,camera,focus){
      const portrait=camera.aspect<1;
      const a=-.41+(reduced?0:.015*time),d=portrait?13:11;
      camera.position.set(Math.sin(a)*d,portrait?3.35:3.15,Math.cos(a)*d);
      focus.set(0,portrait?4:4.2,0);
      camera.lookAt(focus);
      return time<7.95;
    },
    dispose(){lights.stopReplay();}};
}

// Firework embroidery is drawn directly onto the one-off export, even if the
// visitor prefers reduced motion or takes a postcard outside of a burst.
export function stitchWishes(ctx,{width,height}){
  ctx.save();
  const r=Math.min(width,height)*.115;
  for(const side of [-1,1]){
    const x=side<0?r+49:width-r-49, y= r+56;
    const light=ctx.createRadialGradient(x,y,0,x,y,r*1.2);
    light.addColorStop(0,'#fff9c6a8');light.addColorStop(.21,'#ffbf6b5c');light.addColorStop(1,'#36104700');
    ctx.fillStyle=light;ctx.fillRect(x-r*1.2,y-r*1.2,r*2.4,r*2.4);
    ctx.shadowColor='#eb6b53';ctx.shadowBlur=9;
    for(let i=0;i<32;i++){
      const a=i*TAU/32, reach=r*(i%2?.64:1);
      const dx=cos(a)*reach,dy=sin(a)*reach;
      ctx.beginPath();ctx.strokeStyle=i%3?'#ffdf97':'#fff7d2';ctx.lineWidth=i%2?2:3;
      ctx.moveTo(x+dx*.18,y+dy*.18);
      ctx.quadraticCurveTo(x+dx*.56,y+dy*.5,x+dx*.76,y+dy*.76+r*.09);
      ctx.stroke();
      ctx.fillStyle=i%2?'#ffa3a8':'#fff4b0';ctx.beginPath();
      ctx.arc(x+dx,y+dy+r*.14,3+i%3,0,TAU);ctx.fill();
    }
  }
  ctx.restore();
}
