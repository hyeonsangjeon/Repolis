// A view across the valley at blue hour. The caller places this 800×500
// painting in the shared atlas. The moon and clock fit between the mullions.
export function drawAtelierValley(ctx){
  ctx.save();
  ctx.beginPath(); ctx.rect(0,0,800,500); ctx.clip();
  function gradient(y,h,...colors){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function rect(color,x,y,w,h){ ctx.fillStyle=color; ctx.fillRect(x,y,w,h); }
  function shape(color,...points){
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.fillStyle=color; ctx.fill();
  }
  function disk(color,x,y,r){
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
  }
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'#ffbf6700'); rect(g,x-r,y-r,2*r,2*r);
  }
  function star(x,y,s){
    const b=s*.2;
    shape('#fff4bf',x,y-s,x+b,y-b,x+s*.75,y,x+b,y+b,x,y+s,x-b,y+b,x-s*.75,y,x-b,y-b);
  }

  rect(gradient(0,298,'#172462','#4252a0','#ba76ac','#ff9b83','#ffdd95'),0,0,800,500);
  for(let i=1;i<104;i++){
    const x=(i*131)%800,y=(i*i*13+47*i)%186;
    if(Math.hypot(x-503,y-102)>57) disk(i%3?'#fff8e0ab':'#fff7dd',x,y,1+i%4*.33);
  }
  for(const [x,y,r] of [[144,116,8],[251,142,5],[325,62,8],[445,93,5],[562,55,6],[646,121,10],[711,152,6]]) star(x,y,r);
  shape('#ffe2c9b0',227,114,350,78,229,111);
  star(228,113,5);
  glow(503,102,135,'#ffd292bc'); glow(503,102,72,'#ffde81d1');
  disk(gradient(56,92,'#fffde0','#ffde8d'),503,102,46);
  for(const [x,y,r] of [[478,97,8],[492,119,4],[488,89,3],[525,78,5]]) disk('#ffd1837a',x,y,r);

  // Scalloped clouds, lit from below.
  function cloud(x,y,w,h){
    ctx.save(); ctx.translate(x,y); ctx.scale(w/200,h/45);
    ctx.beginPath(); ctx.moveTo(0,44);
    ctx.quadraticCurveTo(13,34,34,35); ctx.quadraticCurveTo(44,14,64,24);
    ctx.bezierCurveTo(77,-10,118,-2,130,26);
    ctx.quadraticCurveTo(154,16,162,36); ctx.quadraticCurveTo(184,34,200,44);
    ctx.fillStyle=gradient(0,45,'#89509990','#ffae9c','#ffdeab'); ctx.fill();
    shape('#ffc6a1a6',17,52,59,48,184,51,84,54); ctx.restore();
  }
  cloud(0,115,198,39); cloud(229,166,219,54); cloud(403,145,133,14);
  cloud(557,129,223,40); cloud(482,195,265,21); cloud(75,198,238,26);

  // Glancing light on the peaks, then overlapping pine ridges.
  shape(gradient(157,168,'#8b6298','#ec9581'),0,201,130,154,185,199,193,196,231,233,316,191,386,242,415,233,462,258,575,178,653,230,800,191,800,365,0,365);
  shape('#ffc39c',315,191,386,242,339,222,329,224,313,206,293,223);
  shape('#ffd299',575,178,536,232,539,215,513,233,526,218,495,236);
  shape(gradient(165,185,'#574482','#b06c88'),0,156,91,187,161,243,202,230,314,264,370,254,437,287,536,269,680,180,727,201,800,147,800,370,0,370);
  shape('#dd7e8d',680,180,653,222,658,204,617,230,629,212,593,234);
  function pine(x,y,h,color){
    const r=h*.25;
    shape(color,x,y-h,x+.55*r,y-h*.55,x+.32*r,y-h*.59,x+.84*r,y-h*.29,x+.49*r,y-h*.34,x+r,y,x-r,y,x-.49*r,y-h*.34,x-.84*r,y-h*.29,x-.32*r,y-h*.59,x-.55*r,y-h*.55);
  }
  for(let layer=0;layer<2;layer++){
    const color=layer?'#373862':'#68528a',step=layer?13:8;
    for(let x=0;x<815;x+=step){
      const y=320+35*layer-Math.abs(447-x)*.22+10*Math.sin(x*.028+layer);
      rect(color,x-step,y,step*2,370-y);
      pine(x,y+6,step*(2+1.5*Math.sin(11*x)),color);
    }
  }
  rect(gradient(325,175,'#ffd792','#9f6691','#32396a'),0,325,800,175);
  for(let i=0;i<48;i++) rect(i%3?'#ffc580ac':'#ffecd0',426+Math.sin(i*6.1)*36+13*Math.sin(i*47),329+i*3.8,10+i%7*6,2);
  shape('#29294f',0,278,254,318,432,330,430,354,381,362,370,381,398,396,361,427,388,477,383,500,0,500);
  shape('#29294f',800,264,511,321,470,331,503,347,554,372,510,397,529,417,508,445,536,500,800,500);
  shape('#684364',243,335,394,330,489,328,546,352,491,344,442,348,353,360);

  function cottage(x,y,s,roof,flip=false){
    ctx.save(); ctx.translate(x,y); ctx.scale(flip?-s:s,s);
    rect('#62415d',12,-45,8,28); rect('#392a4b',10,-47,12,5);
    rect('#302c51',-3,-4,33,50);
    shape('#87526a',-32,46,-32,-5,-12,-33,9,-5,9,46);
    shape(roof,-12,-33,17,-33,38,-1,10,-1);
    shape('#291f42',-40,2,-12,-37,16,2,8,2,-12,-26,-32,2);
    shape('#ffc283',-40,2,-12,-37,17,-33,-12,-32);
    rect('#3c2749',-32,17,41,3); rect('#352441',-30,-3,3,49);
    glow(-12,4,36,'#ff98399e');
    for(const [u,v] of [[-18,-6],[-22,26],[16,9]]){
      rect('#ffca60',u,v,12,15); rect('#fff2ac',u,v,12,6);
      rect('#a65039',u+5,v,2,15); rect('#ac583b',u,v+6,12,2);
    }
    ctx.restore();
  }
  for(let i=0;i<9;i++) cottage(285+i*37,320+Math.sin(i*2)*9,.5,i%2?'#87466c':'#a6505a',i%2);
  // A clock tower high above the gables.
  rect('#a66265',249,256,42,113); rect('#463055',291,256,16,113);
  shape('#2a2549',239,261,276,193,317,261);
  shape('#b64b50',239,261,276,193,284,246);
  rect('#ffd161',275,191,2,13); star(276,192,7);
  rect('#ffc269',244,258,67,3); rect('#3c2341',245,300,66,6);
  glow(270,281,44,'#ff9d46d1'); disk('#572747',270,281,17); disk('#ffe784',270,281,14);
  shape('#442038',268,270,272,270,272,280,280,286,277,287,268,282);
  for(const x of [255,266,278,295]) rect('#ffcb67',x,311,6,23);

  for(const [x,y] of [[168,277],[636,261]]) for(let i=0;i<8;i++){
    disk('#ffecd727',x+6*Math.sin(i*.8)+i*2,y-6*i,4+i);
  }
  for(const [x,y,s,c,flip] of [
    [151,326,1.05,'#924667'],[339,354,.95,'#415391',true],[560,339,1.15,'#995169'],
    [658,322,1.3,'#be5059',true],[222,382,1.38,'#b34a53'],[590,397,1.46,'#415889'],
    [115,415,1.64,'#395581'],[294,448,1.9,'#d0594f',true],[676,430,2.05,'#ae445f']
  ]) cottage(x,y,s,c,flip);
  // A stone footbridge over the river.
  ctx.beginPath();ctx.moveTo(335,401);ctx.quadraticCurveTo(446,359,554,401);
  ctx.lineTo(554,440);ctx.lineTo(511,440);ctx.bezierCurveTo(510,380,376,380,375,440);ctx.lineTo(335,440);
  ctx.fillStyle='#353058';ctx.fill();
  shape('#27274c',322,500,319,414,369,430,386,450,389,500);
  shape('#27274c',619,500,616,437,527,428,499,459,517,500);
  pine(344,490,86,'#202446'); pine(540,483,93,'#202446');
  for(let i=0;i<9;i++){
    const x=359+21*i,y=380+.002*(x-443)**2;
    rect('#4b3059',x-1.5,y-7,3,15); glow(x,y-6,15,'#ffb25eab'); disk('#ffe280',x,y-6,3.5);
  }
  for(const [x,h] of [[35,280],[94,222],[174,82],[213,48],[739,241],[789,332],[674,121],[608,92]]){
    pine(x,503,h,'#161e3d');
  }
  ctx.beginPath();
  ctx.restore();
}
