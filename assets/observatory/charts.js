// A circular all-sky projection like a planisphere held overhead: east is left.
// The brighter symbols are real catalog entries. No artificial star positions.
import {civil,compass} from './sky.js';
const tau=Math.PI*2;
const point=s=>{const a=s.az*tau/360,r=(90-s.alt)/90*382;return [-r*Math.sin(a),-r*Math.cos(a)]};
function disk(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
}
function halo(c,x,y,r,color){
  const gradient=c.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,color);gradient.addColorStop(1,'rgba(44,144,182,0)');
  disk(c,x,y,r,gradient);
}
function gem(c,x,y,r,color){
  c.beginPath();
  for(let i=0;i<8;i++){
    const a=tau*i/8,s=i%2?r*.27:r;
    c.lineTo(x+s*Math.cos(a),y+s*Math.sin(a));
  }
  c.closePath();c.fillStyle=color;c.fill();
}
function text(c,label,x,y,size,color='#ffedc4',weight=600){
  c.fillStyle=color;c.font=weight+' '+size+'px system-ui,sans-serif';c.fillText(label,x,y);
}
function stroke(c,color,width=2){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
function plate(canvas,ko){
  const c=canvas.getContext('2d');
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,900,900);c.translate(450,450);
  c.textAlign='center';c.textBaseline='middle';
  const gradient=c.createLinearGradient(0,-400,0,400);
  gradient.addColorStop(0,'#07132d');gradient.addColorStop(.55,'#153a55');gradient.addColorStop(1,'#744761');
  disk(c,0,0,382,gradient);
  for(const r of [128,255,382,409]){
    c.beginPath();c.arc(0,0,r,0,tau);stroke(c,r<382?'#9ad8ee30':'#eac38c99',r===382?3:2);
  }
  for(let i=0;i<120;i++){
    const a=tau*i/120,x=Math.cos(a),y=Math.sin(a),d=i%10?i%5?397:393:388;
    c.beginPath();c.moveTo(x*d,y*d);c.lineTo(406*x,406*y);stroke(c,i%10?'#c8deeb8a':'#ffdda0',i%10?1:4);
    if(i%15===0){c.beginPath();c.moveTo(0,0);c.lineTo(382*x,382*y);stroke(c,'#cbe0ff26',2)}
  }
  for(let i=0;i<4;i++){
    const a=tau*i/4;
    text(c,compass(i*90,ko),-Math.sin(a)*431,-Math.cos(a)*431,32);
  }
  return c;
}
export function drawSky(canvas,data,focus,ko){
  const c=plate(canvas,ko);
  c.save();c.beginPath();c.arc(0,0,382,0,tau);c.clip();
  const paths=f=>{
    c.beginPath();
    for(const path of f.paths){
      for(let i=1;i<path.length;i++){
        const a=data.catalog[path[i-1]],b=data.catalog[path[i]];
        if(Math.min(a.alt,b.alt)<0)continue;
        c.moveTo(...point(a));c.lineTo(...point(b));
      }
    }
  };
  for(const f of data.groups){
    if(f===focus||f.lowest<0||f.id>=19)continue;
    paths(f);stroke(c,'#acdef446',2);
  }
  paths(focus);stroke(c,'#f5d8a3',4);
  for(const s of Object.values(data.catalog)){
    if(s.alt<0)continue;
    const [x,y]=point(s),on=focus.ids.includes(+s.id);
    const size=(on?11:6)-s.mag;
    if(on||s.mag<1.4)halo(c,x,y,5*size,on?'#ffae47b0':'#7cd4ff7f');
    disk(c,x,y,size,on?'#fff9c7':'#c6efff');
    if(on)gem(c,x,y,size*2.2,'#fffce4');
  }
  for(const p of data.planets){
    const [x,y]=point(p);c.beginPath();c.arc(x,y,9,0,tau);stroke(c,'#ffb48b',3);
  }
  if(data.moon.alt>0){
    const [x,y]=point(data.moon);
    halo(c,x,y,52,'#fff8d977');disk(c,x,y,17,'#0b2047');
    c.beginPath();
    const waxing=data.phase<180;
    for(let k=0;k<2;k++)for(let i=0;i<=32;i++){
      const t=(k?32-i:i)*Math.PI/32;
      c.lineTo(x+17*(waxing?1:-1)*(k?Math.cos(data.phase*tau/360):1)*Math.sin(t),y+17*Math.cos(t));
    }
    c.fillStyle='#fff4c1';c.fill();
  }
  c.restore();
}
export function writeSkyCard(source,title,sub){
  const canvas=document.createElement('canvas');
  canvas.width=1200;canvas.height=1500;
  const c=canvas.getContext('2d');
  const sky=c.createLinearGradient(0,0,1200,1500);
  sky.addColorStop(0,'#080f28');sky.addColorStop(.58,'#14384a');sky.addColorStop(1,'#261b3b');
  c.fillStyle=sky;c.fillRect(0,0,1200,1500);c.strokeStyle='#d4ad75';c.lineWidth=2;
  for(const off of [32,44])c.strokeRect(off,off,1200-off*2,1500-off*2);
  c.textAlign='center';c.textBaseline='middle';
  for(const x of [55,1145])for(const y of [55,1445])gem(c,x,y,25,'#ffcb8b');
  text(c,'✦    R E P O L I S    •    O B S E R V A T O R Y    ✦',600,130,30);
  c.drawImage(source,125,202,950,950);
  text(c,title,600,1250,58);text(c,sub,600,1352,32,'#bbe9e7');
  canvas.toBlob(blob=>{
    if(!blob)return;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);link.download='repolis-night.png';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),3000);
  },'image/png');
}
export function chartTime(data){
  return civil(data.time,data.city[4]).replace('T',' · ');
}

export function drawUniverse(canvas,repos,selected){
  const c=plate(canvas,false),coords=[];
  c.beginPath();
  for(let i=0;i<repos.length;i++){
    const a=tau*i/Math.max(1,repos.length)-tau/4;
    const radius=repos.length===1?0:repos.length>7&&i%2?176:285;
    const x=Math.cos(a)*radius,y=Math.sin(a)*radius;
    coords.push([x+450,y+450]);
    c.lineTo(x,y);
  }
  c.closePath();stroke(c,'#fac4947d',3);
  if(repos.length>1)text(c,'✧',0,0,73,'#ffdb81');
  for(const [i,[u,v]] of coords.entries()){
    const r=repos[i],s=Math.min(39,12+Math.log2(1+(r.stars||0))*4),x=u-450,y=v-450;
    halo(c,x,y,s*3,i===selected?'#ffd17a':'#80cfedbb');
    gem(c,x,y,s*1.5,i===selected?'#ffdb81':'#cefdfc');
    text(c,String(i+1),x,y+46,30,'#fff');
  }
  return coords;
}
