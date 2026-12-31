// Keepsakes are composed on demand. Only the year, two public counts, the
// three supplied game frames and the optional print caption belong here.
const serif='Georgia,AppleMyungjo,Batang,"Noto Serif KR",serif';
const sans='"Apple SD Gothic Neo","Malgun Gothic",Arial,sans-serif';
const ink='#11243f',teal='#13455a',snow='#fff4dc',gold='#f6c48a',mint='#bcecd7';
const tau=2*Math.PI;

function wash(c,y,end,...colors){
  const g=c.createLinearGradient(0,y,0,end);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function path(c,color,d,width=0){
  const p=new Path2D(d);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p);}
  else{c.fillStyle=color;c.fill(p);}
}
function disc(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
}
function halo(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'#ffc98000');
  disc(c,x,y,r,g);
}
function text(c,value,x,y,font,color,max=1060){
  c.font=font;c.fillStyle=color;c.fillText(value,x,y,max);
}
function motif(c,x,y,s,draw){
  c.save();c.translate(x,y);c.scale(s,s);draw();c.restore();
}
function star(c,x,y,r,color=gold){
  motif(c,x,y,r,()=>path(c,color,'M0 -1Q.1 -.1 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.1 0 -1'));
}
function lantern(c,x,y,s){
  motif(c,x,y,s,()=>{
    halo(c,0,0,100,'#ff9b48aa');
    path(c,ink,'M-20 -22Q-28 0 -20 22H20Q28 0 20 -22Z');
    path(c,wash(c,-21,21,'#ff9560','#fff9ad','#ff9b40'),'M-17 -21Q-24 0 -17 21H17Q24 0 17 -21Z');
    path(c,gold,'M-20 -22H20M-19 22H19M0 23V34',3);
    path(c,'#b05a35','M-22 -24L0 -37L22 -24Z');
    path(c,'#b33848','M0 32L-5 54H5Z');
    disc(c,0,33,4,gold);star(c,0,0,12,'#fffef3');
  });
}
function pine(c,x,y,s){
  motif(c,x,y,s,()=>{
    path(c,ink,'M-3 0V-24H3V0');
    for(let i=0;i<3;i++){
      c.translate(0,-17);c.scale(.84,1);
      path(c,i%2?teal:'#12706c','M0 -46L-29 5Q0 16 29 5Z');
      path(c,'#cef3e9','M0 -48L-21 -10L-8 -16L0 -9L8 -16L21 -10Z');
    }
  });
}
function house(c,x,y,s,wall,roof){
  motif(c,x,y,s,()=>{
    path(c,wall,'M-37 0V-63L0 -104L37 -63V0Z');
    path(c,'#091e3e55','M37 -63L0 -104L-37 -63V-52L0 -91L37 -52Z');
    path(c,roof,'M18 -83V-103H28V-74ZM-51 -59L0 -116L51 -59H37L0 -100L-37 -59Z');
    path(c,snow,'M-49 -62L0 -116L49 -62M16 -103H30',5);
    path(c,ink,'M-7 0V-22Q0 -31 7 -22V0Z');
    for(const x of [-22,22])for(const y of [-44,-16]){
      c.fillStyle=ink;c.fillRect(x-7,y-10,14,20);
      c.fillStyle='#ffd883';c.fillRect(x-5,y-8,10,16);
      path(c,wall,'M'+x+' '+(y-8)+'v16m-5 -10h10',1.5);
      halo(c,x,y,20,'#ffbb5a88');
    }
    disc(c,0,-72,9,ink);disc(c,0,-72,6,'#ffdc80');
    star(c,0,-72,5,snow);
  });
}

// The river and its reflection run between the two banks, below the note.
function riverside(c){
  path(c,wash(c,1210,1420,'#406886','#ffad85'),'M0 1200Q300 1320 600 1275T1200 1200V1500H0Z');
  halo(c,600,1290,164,'#ff9a6e88');
  disc(c,600,1291,39,'#ffe5ab');
  path(c,'#644963','M0 1320Q275 1150 610 1330Q890 1160 1200 1270V1500H0Z');
  path(c,teal,'M0 1250Q275 1320 600 1330Q960 1250 1200 1290V1500H0Z');
  for(let i=0;i<20;i++){
    const x=35+i*59,y=1324+12*Math.cos(i*1.4);
    if(Math.abs(600-x)>57)house(c,x,y,.42+.08*(i%3),i%2?'#935967':'#346077',ink);
  }
  path(c,wash(c,1325,1500,'#e89679','#1c727f',ink),'M0 1323H1200V1500H0Z');
  for(let i=0;i<51;i++){
    const y=1326+i*3.4;
    c.fillStyle=i%3?'#ffdda695':'#fff3cc68';
    c.fillRect(591+Math.sin(i*33)*(26+i),y,10+(i*17)%31,2);
  }
  for(const mirror of [false,true]){
    c.save();if(mirror){c.translate(1200,0);c.scale(-1,1);}
    path(c,'#acd8de','M0 1320Q370 1329 536 1366Q412 1389 516 1439L600 1510H0Z');
    pine(c,390,1360,1.03);house(c,325,1360,.91,'#387384',ink);
    house(c,446,1366,.65,'#bd6461','#87394b');pine(c,487,1371,.59);
    house(c,223,1373,1.27,mirror?'#b76351':'#278583','#aa4655');
    pine(c,127,1391,1.75);pine(c,69,1393,1.04);pine(c,310,1392,.92);
    path(c,'#407897','M0 1397Q228 1330 451 1423L551 1510H0Z');
    path(c,ink,'M0 1414Q210 1389 457 1465L515 1500H0Z');
    house(c,107,1447,1.15,'#934353',ink);pine(c,182,1470,1.44);pine(c,382,1451,.78);
    c.restore();
  }
}

// When there is no capture the window contains a labelled paper miniature.
function miniature(c,kind){
  const dawn=kind==='dawn';
  c.fillStyle=dawn?wash(c,0,400,'#676799','#ff9b7b','#ffe9a1'):
    wash(c,0,400,ink,'#1d5c78','#b2758a');
  c.fillRect(0,0,320,440);
  for(let i=1;i<36;i++)star(c,i*67%320,i*i*37%284,2+i%6,snow);
  if(dawn){
    halo(c,160,210,156,'#fff2ae');disc(c,160,210,64,'#fff6b9');
    path(c,'#be6e70','M0 265L55 195L129 248L183 235L238 168L320 227V440H0Z');
  }
  path(c,'#32547b','M0 225L90 292L138 263L185 293L271 216L320 276V440H0Z');
  path(c,teal,'M0 290Q163 365 320 265V440H0Z');
  if(kind==='tree'){
    halo(c,160,193,145,'#fca4478a');
    path(c,ink,'M135 346Q163 311 153 177L171 142Q162 305 189 346Z');
    for(let i=0;i<11;i++){
      const x=164+(i%2?1:-1)*(12+9*i),y=86+12*i;
      path(c,gold,'M160 '+(248+6*i)+'Q160 '+(y+59)+' '+x+' '+y,4);
      for(let j=0;j<8;j++)star(c,x+Math.sin(j*12+i)*21,y+Math.cos(j*3+i)*25,6+j%5,j%3?gold:snow);
    }
    star(c,160,55,24,snow);
  }else if(kind==='lanterns'){
    for(const [x,y,r] of [[74,180,.76],[230,115,.62],[182,241,.56],[146,129,1.1],[258,206,.4]])
      lantern(c,x,y,r);
  }
  path(c,'#bbe7e1','M0 320Q160 368 320 316V440H0Z');
  pine(c,10,360,1.38);pine(c,109,351,.67);pine(c,309,350,1.21);
  house(c,61,357,.74,'#b46560','#a94348');house(c,250,363,.98,'#34748a',ink);
  path(c,ink,'M0 349Q180 406 320 340V440H0Z');
}

function frame(c,photo,kind,x,y,w,h,ko){
  const r=Math.min(w*.5,h*.34),left=x-w/2;
  function arch(d){
    c.beginPath();
    c.roundRect(left-d,y-d,w+2*d,h+2*d,[r+d,r+d,10+d,10+d]);
  }
  arch(9);c.fillStyle=ink;c.fill();c.lineWidth=2;c.strokeStyle=gold;c.stroke();
  arch(0);c.save();c.clip();
  const captured=photo?.width>0&&photo.height>0;
  if(captured){
    const scale=Math.max(w/photo.width,h/photo.height);
    c.drawImage(photo,x-photo.width*scale/2,y+(h-photo.height*scale)/2,photo.width*scale,photo.height*scale);
  }else{
    c.translate(left,y);c.scale(w/320,h/440);miniature(c,kind);
  }
  c.restore();arch(0);c.strokeStyle='#ffffd999';c.lineWidth=3;c.stroke();
  if(!captured)text(c,ko?'마을 삽화':'Illustration',x,y+h-25,'600 21px '+sans,mint);
  star(c,x,y-10,17,gold);
}

function caption(c,value,y){
  const clean=value.replace(/[\s\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]+/gu,' ').trim();
  const chars=typeof Intl.Segmenter==='function'?
    Array.from(new Intl.Segmenter().segment(clean),s=>s.segment):Array.from(clean);
  const letters=chars.slice(0,60),line=letters.join('');
  c.font='bold 42px '+serif;
  if(c.measureText(line).width<=988){c.fillStyle=snow;c.fillText(line,600,y);return;}
  // Prefer a space close to the middle, including in mixed Korean/English notes.
  const mid=Math.ceil(letters.length/2);
  let cut=mid;
  for(let i=0;i<6;i++){
    if(letters[mid+i]===' '){cut=mid+i;break;}
    if(letters[mid-i]===' '){cut=mid-i;break;}
  }
  const rows=[letters.slice(0,cut).join('').trim(),letters.slice(cut).join('').trim()];
  const size=Math.floor(42*Math.min(1,988/Math.max(...rows.map(row=>c.measureText(row).width))));
  rows.forEach((row,i)=>text(c,row,600,y-26+i*52,'bold '+size+'px '+serif,snow,988));
}

export function yearPrint({summary,ko,photos={},postcard=false,message=''}){
  const canvas=document.createElement('canvas');
  canvas.width=1200;canvas.height=1500;
  const c=canvas.getContext('2d',{alpha:false});
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineCap='round';
  c.imageSmoothingQuality='high';
  c.fillStyle=wash(c,0,1340,'#0c1936','#10445a','#123552','#112744');
  c.fillRect(0,0,1200,1500);
  for(let i=0;i<232;i++){
    const x=56+i*211%1088,y=55+i*i*13%1177;
    if((y<345&&Math.abs(x-600)<318)||(y>848&&Math.abs(x-600)<502))continue;
    if(i%9)disc(c,x,y,1+i%3,'#fff5c288');
    else star(c,x,y,6+i%11);
  }
  for(const x of [125,1075,237,963]){
    const outer=x===125||x===1075,y=outer?208:123;
    path(c,'#d58f6e','M'+x+' 37V'+(y-20),2);
    lantern(c,x,y,outer?1.4:.84);
    star(c,x,y+112,outer?12:9);
  }
  const year=summary.year+Number(postcard);
  const title=postcard?(ko?'새해 복 많이 받으세요':'Happy New Year'):(ko?'마을의 한 해':'A Year in the Village');
  text(c,postcard?'F R O M   T H E   V I L L A G E':'W I N T E R   A L M A N A C',600,84,'bold 21px '+sans,mint);
  text(c,String(year),600,183,'bold 148px '+serif,wash(c,116,231,'#fff5bd','#fdd5a2','#e99079'));
  text(c,title,600,292,'bold 59px '+serif,snow,788);
  if(postcard){
    const photo=photos.dawn?.width&&photos.dawn.height?photos.dawn:photos.lanterns;
    const w=photo?.width&&photo.height?Math.max(332,Math.min(1010,621*photo.width/photo.height)):456;
    if(w<=820){
      for(const x of [151,1049]){
        const side=x<600?-1:1,offset=(1200-w)/2;
        lantern(c,x,536,1.2);lantern(c,600+side*(600-offset*.68),738,.71);
        if(offset>300){
          lantern(c,600+side*(600-offset*.71),425,.52);
          lantern(c,600+side*(600-offset*.36),893,.39);
        }
        star(c,600+side*(600-offset*.48),836,19);
      }
    }
    frame(c,photo,'dawn',600,360,w,621,ko);
  }else{
    const labels=ko?['세계수','자정의 등불','첫 일출']:['World Tree','Midnight Lanterns','First Sunrise'];
    ['tree','lanterns','dawn'].forEach((key,i)=>{
      const x=246+354*i,h=i===1?472:412;
      frame(c,photos[key],key,x,836-h,i===1?346:302,h,ko);
      text(c,labels[i],x,884,'bold 33px '+serif,snow,310);
    });
    const counts=[summary.count,summary.quiet];
    const stats=ko?[year+'년에 지어진 집','별 없이 복제 기록이 남은 집']:['Houses built in '+year,'Starless houses with clones'];
    for(let i=0;i<2;i++){
      const x=346+508*i;
      text(c,counts[i].toLocaleString(ko?'ko-KR':'en-US'),x,966,'bold 66px '+serif,gold,404);
      text(c,stats[i],x,1029,'600 30px '+sans,mint,481);
    }
    star(c,600,991,14,gold);
  }
  const lineY=postcard?1040:1082;
  path(c,'#e7b188','M220 '+lineY+'H566M634 '+lineY+'H980',1.6);
  star(c,600,lineY,15);
  const greeting=ko?'새해 첫 산책도 우리 같이 걸어요.':'Let’s take the first walk of the year together.';
  caption(c,message.trim()||greeting,postcard?1133:1161);
  riverside(c);
  for(const inset of [25,36]){
    c.strokeStyle=inset===25?gold:'#faddadb3';c.lineWidth=inset===25?3:1.5;
    c.beginPath();c.roundRect(inset,inset,1200-inset*2,1500-inset*2,37);c.stroke();
  }
  return canvas;
}
