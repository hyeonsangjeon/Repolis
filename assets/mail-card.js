// Printed on demand from the current WebGL frame, with an optional local caption.
const memories={
  whale:['다섯 개의 별을 모아 하늘을 헤엄쳤어요.','With five stars, we swam across the sky.'],
  cat:['고양이와 나란히 별을 셌어요.','The cat and I counted stars.'],
  bird:['세 통의 편지에 날개가 돋았어요.','Three letters grew wings.'],
  flower:['마지막 편지가 별꽃으로 피었어요.','The last letter bloomed into stars.']
};
export const captionLimit=32;
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
export function cardCaption(value=''){
  const text=value.replace(/[\s\u0000-\u001f\u007f]+/gu,' ').trim();
  const count=Array.from(segmenter?segmenter.segment(text):text).length;
  return {text,count,valid:count<=captionLimit};
}
export function defaultCaption({pattern,lang,festival}){
  const pair=festival?['세 집의 답장이 강을 밝혔어요.','Three replies lit up the river.']:
    Object.hasOwn(memories,pattern)?memories[pattern]:memories.cat;
  return pair[lang==='ko'?0:1];
}
const tau=2*Math.PI;
const cream='#fff5d6',ink='#163350',gilt='#c58b3f';
function oval(ctx,color,x,y,w,h=w,angle=0){
  ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,tau);ctx.fillStyle=color;ctx.fill();
}
function path(ctx,color,d,width=0){
  const p=new Path2D(d);
  if(width){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(p);}
  else{ctx.fillStyle=color;ctx.fill(p);}
}
function star(ctx,color,x,y,r){
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  path(ctx,color,'M0 -1 Q.08 -.08 .82 0 Q.08 .08 0 1 Q-.08 .08 -.82 0 Q-.08 -.08 0 -1');
  ctx.restore();
}

// The scarf, the fold of the envelope and the flower's heart are picked out
// separately so each postage illustration stays clear at a small size.
function tabby(ctx){
  const coat='#ffac42',stripe='#c85524',red='#ec383b';
  path(ctx,coat,'M32 54 L34 24 Q35 20 39 23 L60 40 L83 38 L103 21 Q107 19 108 25 L109 55 Q127 84 100 100 Q75 115 43 101 Q12 89 32 54');
  path(ctx,'#ff7e68','M38 46 L39 30 L52 41 Z M90 41 L103 29 L102 47 Z');
  path(ctx,stripe,'M55 40 L62 39 Q65 60 55 40 M67 39 L75 39 Q71 70 67 39 M80 39 L86 39 Q76 63 80 39 M26 65 Q46 69 25 71 M26 77 Q42 74 28 82 M114 64 Q96 69 115 70 M114 77 Q96 75 112 81');
  oval(ctx,cream,70,88,28,14);
  for(const x of [51,89]){
    oval(ctx,'#34203d',x,72,5.6,7.7);
    oval(ctx,cream,x-1.3,69,1.95);
    oval(ctx,'#ff7965',x<70?39:101,81,6,3);
  }
  path(ctx,'#8b3640','M65 81 Q70 79 75 81 Q70 90 65 81');
  path(ctx,'#5e2a32','M63 87 Q65 91 70 85 Q75 91 77 87',1.8);
  path(ctx,cream,'M19 80 L38 83 M20 90 L38 87 M102 84 L122 78 M102 88 L122 92',1.65);
  path(ctx,'#ae1b34','M92 111 Q110 106 115 96 L129 103 L122 105 L127 111 Q113 119 92 117');
  path(ctx,red,'M34 96 Q68 109 106 96 Q114 102 107 112 Q68 127 32 111 Q25 105 34 96');
  path(ctx,'#ff7460','M37 102 Q66 113 102 102',2.6);
  oval(ctx,'#ffca47',70,117,7);
  oval(ctx,cream,68,114,2);
}
function bird(ctx){
  path(ctx,'#64beeb','M60 74 Q25 50 43 20 Q51 39 70 54 L85 73 Z');
  path(ctx,'#4794cd','M58 73 Q19 87 9 116 L38 105 L25 120 L55 101 Z');
  path(ctx,'#82dfe3','M33 92 Q60 75 75 48 Q87 28 110 50 Q123 77 92 98 Q59 117 33 92');
  path(ctx,cream,'M39 97 Q80 113 91 64 Q105 52 112 57 Q116 88 94 101 Q71 117 39 97');
  path(ctx,'#ffac40','M108 51 L130 58 L111 64');
  oval(ctx,ink,96,53,4.8);oval(ctx,cream,97,51.5,1.65);
  oval(ctx,'#ff8a82',91,63,6,3);
  path(ctx,'#247db3','M76 84 Q44 101 25 68 Q9 45 16 31 Q30 48 55 50 Q78 53 76 84');
  path(ctx,'#8be5eb','M20 39 Q40 73 71 73 M25 59 Q39 81 65 80 M38 79 Q41 84 52 85',2.8);
  ctx.save();ctx.translate(111,96);ctx.rotate(.18);
  path(ctx,'#ffc24b','M-18 -14 L2 -35 L18 -14',2);
  ctx.fillStyle=cream;ctx.fillRect(-21,-15,42,29);
  path(ctx,'#bd665a','M-20 -14 L0 1 L20 -14',2.2);
  oval(ctx,'#f33a42',0,0,4);
  ctx.restore();
}
function flower(ctx){
  path(ctx,'#92dfb0','M50 133 Q70 108 68 76',5);
  path(ctx,'#39bd9e','M63 114 Q29 118 18 96 Q50 93 63 114 M61 116 Q75 92 116 94 Q92 121 61 116');
  path(ctx,'#bfe38f','M29 99 L56 111 M65 114 L98 101',2.3);
  ctx.save();ctx.translate(70,64);
  for(let i=0;i<9;i++){
    ctx.rotate(tau/9);
    oval(ctx,'#ffd982',0,-28,12,19);
    oval(ctx,'#ff8751',0,-19,5,13);
    oval(ctx,cream,0,-42,2.6,4);
  }
  oval(ctx,'#ef6232',0,0,23);
  oval(ctx,'#ffb83e',0,0,19);
  star(ctx,cream,0,0,17);
  ctx.restore();
}
function whale(ctx){
  path(ctx,'#379dcc','M77 76 Q103 92 108 60 Q91 58 92 40 Q107 44 110 53 Q115 39 130 41 Q128 58 115 60 Q112 97 79 96');
  path(ctx,'#7ed9df','M88 88 Q105 88 112 63 Q110 92 88 95');
  oval(ctx,'#45b5dc',58,76,43,34,-.1);
  path(ctx,cream,'M17 87 Q50 106 94 81 Q86 110 48 110 Q25 108 17 87');
  path(ctx,'#1b81c5','M75 87 Q88 81 100 97 Q87 101 75 87');
  for(const x of [33,63]){
    oval(ctx,ink,x,75,4.1,5.4);oval(ctx,cream,x-1,73,1.5);
    oval(ctx,'#ff9690',x+(x<48?-5:5),82,4.6,2.6);
  }
  path(ctx,ink,'M42 83 Q48 89 54 83',2);
  ctx.save();ctx.translate(46,42);ctx.rotate(-.27);
  oval(ctx,ink,0,5,19,4);
  oval(ctx,cream,0,-4,16,8);
  ctx.fillStyle=ink;ctx.fillRect(-13,-3,26,9);
  path(ctx,'#ffb42c','M-13 4 H13',2);
  star(ctx,'#ffd452',0,1,6);ctx.restore();
  for(const [x,y,r] of [[84,58,7],[77,64,2.5],[88,69,3.7],[72,54,2.1]])star(ctx,cream,x,y,r);
}
function postage(ctx,x,y,size,pattern){
  ctx.save();ctx.translate(x,y);ctx.rotate(.071);ctx.scale(size/140,size/140);ctx.translate(-70,-70);
  // Four edges cut with the same circular perforation die.
  ctx.save();ctx.beginPath();
  for(let edge=0;edge<4;edge++){
    ctx.lineTo(0,0);
    for(let i=5;i<140;i+=10)ctx.arc(i,0,2.42,Math.PI,0,true);
    ctx.lineTo(140,0);ctx.translate(140,0);ctx.rotate(tau/4);
  }
  ctx.restore();ctx.closePath();ctx.fillStyle='#fffdf1';
  ctx.shadowColor='#61370a67';ctx.shadowOffsetY=1.9;ctx.shadowBlur=5;ctx.fill();
  ctx.shadowColor='transparent';
  const night=ctx.createLinearGradient(0,8,0,132);
  night.addColorStop(0,'#172e60');
  night.addColorStop(.68,pattern==='bird'?'#ad4561':pattern==='cat'?'#147688':'#814483');
  night.addColorStop(1,'#ffb263');
  ctx.fillStyle=night;ctx.fillRect(7,7,126,126);
  ctx.beginPath();ctx.rect(10,10,120,120);ctx.clip();
  path(ctx,'#25476b','M5 119 Q44 94 87 113 Q115 105 135 99 L135 140 H5');
  path(ctx,'#143656','M5 120 Q53 105 138 123 L138 140 H5');
  for(const [u,v,r] of [[16,68,4.5],[23,22,7],[115,33,5],[71,18,3],[39,120,4],[118,75,7],[54,30,3],[91,25,4],[28,41,3]])
    star(ctx,'#ffe687',u,v,r);
  for(let i=0;i<25;i++)oval(ctx,cream,14+i*43%113,14+i*31%110,i%2?.86:1.22);
  if(pattern==='whale')whale(ctx);
  else if(pattern==='bird')bird(ctx);
  else if(pattern==='flower')flower(ctx);
  else tabby(ctx);
  ctx.strokeStyle='#ffdc7f';ctx.lineWidth=2;ctx.strokeRect(10,10,120,120);ctx.restore();
}

function cancel(ctx,x,y,r,day){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.146);ctx.scale(r/60,r/60);
  const wax='#9e3734';
  ctx.globalAlpha=.77;ctx.strokeStyle=wax;ctx.fillStyle=wax;
  for(let i=-1;i<=1;i++){
    ctx.beginPath();ctx.moveTo(47,14*i);
    ctx.bezierCurveTo(68,14*i-13,74,14*i+13,108,14*i-3);ctx.lineWidth=1.6;ctx.stroke();
  }
  for(const radius of [46,59]){
    ctx.lineWidth=radius===59?2.7:1.35;
    ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.stroke();
  }
  ctx.font='bold 11px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const arc=(label,sign)=>{
    for(let i=0;i<label.length;i++){
      ctx.save();ctx.rotate((i-(label.length-1)/2)*.192*sign);
      ctx.fillText(label[i],0,-52*sign);ctx.restore();
    }
  };
  arc('PETITE VENISE',1);arc('POSTE',-1);
  for(const s of [-1,1])star(ctx,wax,51*s,8,5.6);
  star(ctx,wax,0,-22,15);
  path(ctx,wax,'M-26 -15 H-12 M-20 -22 H-12 M26 -15 H12 M20 -22 H12 M-29 16 H29',1.6);
  path(ctx,wax,'M-21 22 L-4 26 L19 21 L11 32 L-12 32 Z');
  ctx.font='bold 12px Georgia,serif';
  const valid=typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&
    new Date(day).toJSON()?.slice(0,10)===day;
  ctx.fillText(valid?day.replaceAll('-','.'): '✦ ✦ ✦',0,4,79);
  ctx.restore();
}

// The canvas is never mounted. Work in print units to keep borders, type
// and stamps proportional on both wide desktop and tall mobile captures.
export function paintMailCard(source,{pattern,lang,day,festival=false,caption=''}){
  if(!source?.width||!source.height)throw new Error('Empty mail frame');
  if(!Object.hasOwn(memories,pattern))pattern='cat';
  const ko=lang==='ko',tall=source.height>source.width;
  const w=1440,m=48,h=(w-2*m)*source.height/source.width,foot=tall?338:242;
  const height=m+h+foot,scale=Math.min(2048/Math.max(w,height),Math.sqrt(2100000/(w*height)));
  const print=document.createElement('canvas');
  print.width=Math.max(1,Math.floor(w*scale));print.height=Math.max(1,Math.floor(height*scale));
  const ctx=print.getContext('2d',{alpha:false});
  ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round';
  const paper=ctx.createLinearGradient(0,0,w,height);
  paper.addColorStop(0,'#ffefcd');paper.addColorStop(.55,'#fffbed');paper.addColorStop(1,'#f7e3bf');
  ctx.fillStyle=paper;ctx.fillRect(0,0,w,height);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,m,m,w-2*m,h);
  const foil=ctx.createLinearGradient(0,0,w,foot*.6);
  for(const [k,c] of [[0,'#ac6f29'],[.24,'#e1a651'],[.42,'#a66829'],[.65,'#ffcf69'],[1,'#9a5d26']])foil.addColorStop(k,c);
  ctx.strokeStyle=foil;ctx.lineWidth=3;ctx.strokeRect(m-6,m-6,w-2*m+12,h+12);
  ctx.lineWidth=1.7;ctx.strokeRect(17,17,w-34,height-34);
  for(const x of [28,w-28])for(const y of [28,height-28])star(ctx,gilt,x,y,9);
  const base=m+h,center=base+foot*.48;
  const stamp=tall?233:167;
  postage(ctx,w-m-stamp*.62,center,stamp,pattern);
  cancel(ctx,w-m-stamp*1.55,center,stamp*.38,day);
  const left=m+21,right=w-m-stamp*2.04;
  const sub=tall?37:28;
  const lineY=center-(tall?56:43);
  ctx.textBaseline='middle';
  const title=pattern==='whale'?(ko?'별고래의 밤':'STARWHALE NIGHT'):festival?(ko?'세 집의 등불 축제':'LANTERN NIGHT'):(ko?'별빛 우편선':'STARLIGHT POST');
  ctx.font='bold '+sub+'px "Apple SD Gothic Neo","Malgun Gothic",Arial,sans-serif';
  ctx.letterSpacing='5px';ctx.fillStyle='#995723';
  star(ctx,gilt,left+15,lineY,21);
  ctx.fillText(title,left+53,lineY);
  const end=left+77+ctx.measureText(title).width;
  ctx.letterSpacing='0px';ctx.strokeStyle=foil;ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(end,lineY);ctx.lineTo(right-20,lineY);ctx.stroke();
  star(ctx,gilt,right-18,lineY,8);
  const {text,valid}=cardCaption(caption);
  const line=valid&&text?text:defaultCaption({pattern,lang,festival});
  const font=size=>ko?'bold '+size+'px AppleMyungjo,Batang,"Noto Serif KR",serif':'italic '+size+'px Georgia,serif';
  const size=ko?55:62;
  ctx.font=font(size);
  if(valid&&text){
    // Keep a long dedication proportional, clear of the postmark on either aspect.
    const width=ctx.measureText(line).width;
    if(width>right-left)ctx.font=font(Math.max(24,Math.floor(size*(right-left)/width)));
  }
  ctx.fillStyle=ink;
  ctx.fillText(line,left,center+(tall?39:31),right-left);
  return print;
}
