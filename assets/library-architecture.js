// The arcade seen from the lending stalls. The front of this model faces
// local +Z. Its parent turns it towards town, along the library's -Z axis.
import { workshop } from './fairground.js?v=2';
import { townGeometry } from './town-art.js?v=2';
const {sin,cos,PI}=Math;
const pine=0x124848,deep=0x123235,brass=0xe5a84e,gold=0xffd57c,amber=0x1ffdb77,
  teal=0x24736d,walnut=0x49281e,cedar=0x91502d,ivory=0xfff2d8,sand=0xe4cda5,red=0x9d2833;

// The one existing sign texture now carries the artwork for the reading bays.
// Four tall paintings occupy the bottom band, the frieze and fanlight the top.
const regions={
  sign:[0,0,1024,256],fan:[1024,0,512,256],
  glass:[0,256,384,768],shelf:[384,256,384,768],
  door:[768,256,384,768],folio:[1152,256,384,768]
};
function paintings(T,compact,sign,anisotropy){
  const cv=document.createElement('canvas'),r=compact?.5:1;
  cv.width=1536*r; cv.height=1024*r;
  const c=cv.getContext('2d');c.scale(r,r);
  function fill(color,x,y,w,h){ c.fillStyle=color;c.fillRect(x,y,w,h); }
  function stroke(color,width,x,y,u,v){
    c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function dot(x,y,r,color){ c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill(); }
  function frame(x,y,w,h,color,line){
    c.strokeStyle=color;c.lineWidth=line;c.strokeRect(x,y,w,h);
  }
  function shade(top,bottom){
    const g=c.createLinearGradient(0,0,0,768);g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
  }
  function draw(part,paint){
    const [x,y,w,h]=regions[part];c.save();c.translate(x,y);
    c.beginPath();c.rect(0,0,w,h);c.clip();paint(w,h);c.restore();
  }
  draw('sign',(w,h)=>{
    fill('#0f3436',0,0,w,h);
    frame(9,10,1006,236,'#f6be64',11);frame(25,26,974,204,'#deb272',3);
    const [title,...rest]=sign.split(' ');
    c.textAlign='center';c.textBaseline='middle';c.font='bold 132px Georgia, serif';
    c.fillStyle='#fff2d2';c.fillText(title,512,105,728);
    c.font='bold 59px system-ui,sans-serif';c.fillStyle='#ffd47e';c.fillText(rest.join(' '),512,190,650);
    for(const s of [-1,1]){
      const x=512+s*405;
      for(const d of [0,PI/2]){
        c.save();c.translate(x,131);c.rotate(d);c.beginPath();c.ellipse(0,0,11,d?31:56,0,0,PI*2);c.fill();c.restore();
      }
      fill('#d8aa66',512+s*243-103,187,206,5);
    }
  });
  draw('fan',()=>{
    fill('#163437',0,0,512,256);
    const fire=c.createRadialGradient(256,243,10,256,243,251);
    fire.addColorStop(0,'#f78f34');fire.addColorStop(.73,'#fff3a4');fire.addColorStop(1,'#f1a540');
    dot(256,250,233,fire);
    for(let i=0;i<=16;i++){
      const a=i/16*PI;
      stroke('#543221',6,256,250,256+233*cos(a),250-233*sin(a));
    }
    for(const radius of [239,200,121]){
      c.beginPath();c.arc(256,250,radius,PI,2*PI);c.lineWidth=9;c.strokeStyle='#453123';c.stroke();
    }
  });
  function bookcase(offset){
    fill('#563220',0,0,384,768);frame(12,10,360,748,'#d2934b',11);
    const palette=['#ca5341','#e8a243','#126060','#5b3548','#2e6083','#a43a34','#65844b','#eed5a2'];
    for(let level=0;level<8;level++){
      const y=26+level*90;
      fill('#301c18',25,y,334,79);
      let x=30;
      for(let i=0;x<341;i++){
        const k=level*11+i*3+offset, w=Math.min(355-x,15+(k*17)%19),h=46+(k*23)%32;
        const bottom=y+79;
        fill(palette[(k+level)%8],x,bottom-h,w-2,h);
        fill('#fff8cb4a',x+2,bottom-h+2,3,h-5);
        fill('#260d1360',x+w-6,bottom-h,4,h);
        if(k%4!==0){
          for(const v of [7,12,h-9])fill('#ffda88',x+2,bottom-v,w-6,2);
          if(k%2)dot(x+w/2-1,bottom-h*.55,3,'#ffe0a0');
        }
        x+=w;
      }
      fill('#d28743',21,y+79,342,4);fill('#46231b',21,y+87,342,4);
    }
  }
  draw('shelf',()=>bookcase(0));draw('folio',()=>bookcase(67));
  function portal(door){
    fill('#754126',0,0,384,768);
    for(let y=0;y<200;y+=46)fill('#c17b44',0,y,384,3);
    function arch(r,color){
      c.fillStyle=color;c.beginPath();c.arc(192,202,r,PI,2*PI);c.lineTo(192+r,768);c.lineTo(192-r,768);c.fill();
    }
    arch(192,'#341c17');arch(180,'#f3b354');arch(167,'#433127');
    arch(154,shade('#f68d36','#ffc367'));
    const fog=c.createRadialGradient(192,354,10,192,354,328);
    fog.addColorStop(0,'#fff9bc');fog.addColorStop(1,'#fcaa4a');arch(146,fog);
    for(let i=0;i<9;i++){
      const a=PI*i/8;
      stroke('#512e22',7,192,202,192+148*cos(a),202-148*sin(a));
    }
    c.beginPath();c.arc(192,202,97,PI,2*PI);c.strokeStyle='#754126';c.lineWidth=6;c.stroke();
    fill('#4b2b20',35,197,314,15);
    fill('#ffd88b',35,199,314,3);
    if(door){
      for(const x of [37,194]){
        fill('#572b1a',x,212,153,556);
        for(const y of [231,516]){
          fill('#8d4c2e',x+9,y,134,223);frame(x+16,y+7,120,208,'#d88b49',7);
          fill('#633320',x+27,y+21,98,178);
          for(let i=0;i<5;i++)fill('#7e3f23',x+30+i*19,y+23,16,174);
          if(y===231){
            fill('#ffcb65',x+29,y+19,95,180);
            for(let k=1;k<3;k++)fill('#55391e',x+26,y+19+k*59,100,7);
            fill('#573520',x+74,y+19,7,180);
          }
        }
        fill('#cf8b40',x+12,468,131,6);
      }
      fill('#e2a859',186,214,11,558);
    }else{
      for(let i=1;i<4;i++)fill('#704321',41+74*i,207,8,541);
      for(let j=0;j<5;j++)fill('#50311f',39,291+j*92,308,11);
      for(let i=0;i<9;i++){
        const h=37+18*sin(i*9);
        fill(i%2?'#b06837':'#8d3f21',49+i*32,732-h,29,h);
      }
    }
    fill('#4c291a',12,737,361,26);fill('#d99550',12,737,361,7);
  }
  draw('door',()=>portal(true));draw('glass',()=>portal(false));
  const map=new T.CanvasTexture(cv);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(anisotropy,8);
  return map;
}

// Fit the painted surfaces on the real inner walls. Keep the only label
// separate so it still participates in the town's existing sign size caps.
function gallery(T,parent,map,kit){
  const pos=[],uv=[],indices=[];
  function panel(name,x,y,z,w,h,a=0){
    const [u,v,du,dv]=regions[name],base=pos.length/3;
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      const dx=(i-.5)*w;
      pos.push(x+dx*cos(a),y+(j-.5)*h,z-dx*sin(a));
      uv.push((u+4+i*(du-8))/1536,1-(v+4+(1-j)*(dv-8))/1024);
    }
    indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  const {put}=kit;
  function bay(x,z,width,a,part){
    const h=part==='door'?10.72:9.31,ground=part==='door'?1.82:3.14;
    panel(part,x,ground+h/2,z,width,h,a);
    for(const side of [-1,1]){
      put('box',walnut,x+side*width*.5*cos(a),ground+h/2,z-side*width*.5*sin(a),.207,h+.15,.382,0,0,a);
      put('box',cedar,x,ground+h*(side+1)*.5,z,width+.391,.259,.437,0,0,a);
    }
    if(part!=='door')put('box',brass,x,ground+.163,z,width+.467,.102,.53,0,0,a);
  }
  for(const s of [-1,1]){
    const angle=s===1?0:PI;
    bay(0,s*20.592,4.86,angle,s===1?'door':'glass');
    // Share the curve of the actual arch, leaving the surrounding stone bare.
    const root=pos.length/3;
    pos.push(0,18.515,s*27.959);uv.push(1280/1536,1-250/1024);
    for(let i=0;i<=20;i++){
      const a=PI*i/20;
      pos.push(3.611*cos(a)*s,18.515+3.477*sin(a),s*27.959);
      uv.push((1280+232*cos(a))/1536,1-(250-232*sin(a))/1024);
      if(i)indices.push(root,root+i,root+i+1);
    }
    for(const u of [-1,1]){
      bay(u*4.615,s*20.59,3.55,angle,'shelf');
      bay(u*8.506,s*20.59,3.537,angle,'glass');
    }
    for(let i=0;i<8;i++)bay(s*10.581,4.5*(i-3.5),3.812,s*PI/2,i%2?(i%4===1?'folio':'shelf'):'glass');
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  const art=new T.Mesh(geo,new T.MeshBasicMaterial({map}));
  art.name='Library_Gallery';parent.add(art);
  const signGeo=new T.PlaneGeometry(14.55,3.299),coords=signGeo.attributes.uv;
  for(let i=0;i<coords.count;i++)coords.setXY(i,(4+1016*coords.getX(i))/1536,1-(4+248*(1-coords.getY(i)))/1024);
  map.userData.townSign=true;
  const sign=new T.Mesh(signGeo,art.material);sign.position.set(0,17.035,28.697);parent.add(sign);
}

function colonnade(T,parent,kit,material,compact){
  // One turned profile is repeated around all four sides. The highlights
  // and recesses are vertex colours, not extra meshes or normal maps.
  const points=[],normals=[],colors=[],indices=[],shade=new T.Color();
  const count=compact?12:16;
  const profile=[
    [1.8,1.159,deep],[2.14,1.159,deep],[2.14,1.14,brass],[2.275,1.14,brass],
    [2.43,.977,pine],[2.71,.977,pine],[2.71,1.045,sand],[2.939,1.045,sand],
    [3.177,.944,ivory],[14.455,.77,ivory],[14.455,.828,brass],[14.603,.828,brass],
    [14.603,.798,pine],[14.962,.798,pine],[14.962,.947,gold],[15.077,.947,gold],
    [15.077,.923,sand],[15.608,1.155,ivory],[15.796,1.155,sand]
  ];
  for(let j=1;j<profile.length;j++){
    const [from,r]=profile[j-1],[to,q,col]=profile[j];
    for(let i=0;i<count;i++){
      const start=points.length/3,x=i*2*PI/count,y=(i+1)*2*PI/count;
      const d=Math.hypot(q-r,to-from),s=(to-from)/d;
      for(const [angle,h,radius] of [[x,from,r],[y,from,r],[y,to,q],[x,to,q]]){
        points.push(radius*sin(angle),h,radius*cos(angle));
        normals.push(s*sin(angle),(r-q)/d,s*cos(angle));
        shade.setHex(col);
        if(j===9&&i%2)shade.multiplyScalar(.756);
        else if(j===9&&h===from)shade.multiplyScalar(.894);
        colors.push(shade.r,shade.g,shade.b);
      }
      indices.push(start,start+1,start+2,start,start+2,start+3);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [name,array] of [['position',points],['normal',normals],['color',colors]])
    geo.setAttribute(name,new T.Float32BufferAttribute(array,3));
  geo.setIndex(indices);
  const shafts=new T.InstancedMesh(geo,material,38),matrix=new T.Matrix4();
  shafts.name='Library_Colonnade';shafts.castShadow=true;shafts.receiveShadow=true;
  let n=0;
  function place(x,z){
    shafts.setMatrixAt(n++,matrix.makeTranslation(x,0,z));
    kit.put('box',pine,x,16.016,z,2.417,.443,2.417);
    kit.put('box',brass,x,15.822,z,2.298,.096,2.298);
  }
  for(let i=0;i<8;i++)for(const s of [-1,1])place(-15+i*30/7,27*s);
  for(let j=1;j<12;j++)for(const s of [-1,1])place(15*s,4.5*(j-6));
  parent.add(shafts);
}

function pediment(put,side,compact,folio){
  const width=16.5,angle=Math.atan2(5.2,width),slant=Math.hypot(5.2,width);
  const z=28*side;
  // Raised bands alongside the pitch of the original roof.
  for(const s of [-1,1]){
    const roll=-angle*s;
    put('box',pine,8.25*s,21.51,z,slant+.22,.627,1.029,roll);
    put('box',brass,8.25*s,21.308,z+side*.547,slant+.102,.106,.164,roll);
    put('box',gold,8.25*s,21.819,z+side*.415,slant+.492,.115,.258,roll);
    if(!compact)for(let i=0;i<16;i++){
      const u=(i+.5)/16;
      put('box',sand,width*s*u,23.378-u*5.2,z+side*.034,.597,.347,.61,roll);
    }
    // A gilded laurel curves outwards from the open book.
    for(let j=0;j<9;j++){
      const u=j/8;
      put('gem',j%2?gold:brass,s*(4.075+u*5.911),19.156+.5*u,.344*side+z,.221,.579-u*.252,.163,-s*(.4+.622*u));
      put('gem',j%2?teal:pine,s*(4.39+u*5.911),18.977+.52*u,.316*side+z,.168,.427,.143,-s*1.895);
    }
    for(let i=0;i<5;i++){
      put('box',pine,s*(8.243+i*1.756),16.998,z,.921,1.263,.242);
      put('gem',brass,s*(8.243+i*1.756),17.009,z+.156*side,.258,.472,.166);
    }
  }
  // The fanlight is bordered by a voussoir ring.
  for(let i=0;i<20;i++){
    const a=(i+.5)*PI/20;
    put('box',i%2?brass:gold,3.611*cos(a),18.515+3.477*sin(a),z+.072*side,.575,.212,.292,a-PI/2);
  }
  // The carved version carries the open book on the ridge.
  if(!folio)for(const s of [-1,1]){
    put('box',walnut,s*1.061,19.389,z+.233*side,2.219,1.783,.221,s*.202);
    put('box',brass,s*1.061,19.425,z+.356*side,2.134,1.698,.136,s*.202);
    put('box',ivory,s*1.061,19.483,z+.443*side,1.993,1.554,.131,s*.202);
    for(let j=0;j<4;j++)put('box',j===3?red:cedar,s*1.035,18.992+j*.313,z+.535*side,j===3?.93:1.444,.071,.036,s*.202);
  }
  if(!folio)put('box',red,0,19.279,z+.577*side,.162,1.757,.136);
  // Short portico pendants in the spaces between the hanging standards.
  for(const x of [-12.857,-4.286,4.286,12.857]){
    put('box',walnut,x,14.359,z-side*.757,.106,3.66,.113);
    put('cap',pine,x,12.532,z-side*.757,.691,.547,.691);
    put('taper',amber,x,11.654,z-side*.757,.465,1.3,.465);
    for(const sign of [-1,1])put('box',walnut,x+sign*.342,11.654,z-side*.416,.079,1.375,.078,-sign*.088);
    put('tube',brass,x,11.027,z-side*.757,.482,.181,.482);
    put('gem',brass,x,10.768,z-side*.757,.212,.392,.212);
  }
}

function trim(put,compact,folio){
  // The reading gallery has a coffered eave and dark oak pilasters.
  put('box',pine,0,14.158,0,21.533,2.937,41.374);
  for(const s of [-1,1]){
    for(const [y,color,h] of [[2.39,walnut,1.126],[2.951,brass,.114],[13.031,cedar,.267],[13.47,brass,.137],[15.472,cedar,.445]]){
      put('box',color,0,y,s*20.719,21.587,h,.533);
      put('box',color,s*10.768,y,0,.485,h,41.366);
    }
    for(let j=0;j<9;j++)put('box',walnut,s*10.713,8.784,4.5*(j-4),.42,13.89,.406);
    for(let j=0;j<5;j++)put('gem',gold,(j-2)*4.425,14.4,s*20.742,.432,.477,.176);
    for(let j=0;j<9;j++)put('gem',gold,s*10.789,14.4,(j-4)*4.463,.159,.443,.464);
    for(const [y,color,height,width] of [[16.237,brass,.224,2.65],[16.482,teal,.279,2.285],[18.481,brass,.153,2.221],[18.688,pine,.328,2.597]]){
      put('box',color,0,y,s*27,33.355,height,width);
      put('box',color,s*15,y,0,width,height,55.81);
    }
    for(let i=-15;i<=15;i++){
      put('box',i%2?pine:teal,15.987*s,17.425,1.743*i,.354,1.475,.835);
      put('gem',brass,s*16.179,17.428,1.743*i,.128,.436,.269);
    }
    // Patinated standing-seam metal with copper ridge and gutter caps.
    for(let j=0;j<=(compact?14:27);j++){
      const z=-27.9+55.8*j/(compact?14:27);
      put('box',0x44877a,8.25*s,21.705,z,17.311,.132,.148,-s*Math.atan2(5.2,16.5));
    }
    put('box',pine,s*16.436,18.805,0,.462,.603,57.223);
    put('box',brass,s*16.647,18.685,0,.183,.141,57.265);
    pediment(put,s,compact,folio&&s===1);
  }
  put('box',brass,0,24.39,0,.734,.38,57.209);
  put('box',pine,0,24.574,0,.496,.178,57.239);
  put('tube',brass,0,24.786,26.4,.424,.249,.424);
  put('gem',gold,0,25.393,26.4,.548,.771,.548);
  for(const h of [15.483,18.595])put('box',brass,0,h,28.454,14.975,.292,.635);
  for(const x of [-7.41,7.41])put('box',pine,x,17.024,28.467,.298,3.179,.563);
  for(const s of [-1,1]){
    put('tube',brass,s*.325,6.341,20.893,.131,.523,.131);
    put('bead',gold,s*.327,6.341,21.003,.159);
    // Deep garnet stair runner, with embroidered edges and brass nosings.
    for(let i=0;i<3;i++){
      const z=31.4-i*1.7,top=.6*(i+1);
      if(s===1){
        const run=i===2?7.42:1.699;
        put('box',red,0,top+.018,z-run/2,3.46,.048,run);
        put('box',red,0,top-.287,z+.018,3.46,.616,.054);
        put('box',brass,0,top+.046,z,3.674,.073,.126);
      }
      put('box',gold,1.531*s,top-.282,z+.047,.094,.591,.041);
      const run=i===2?7.42:1.699;
      put('box',gold,1.531*s,top+.05,z-run/2,.093,.019,run);
      put('box',brass,0,top-.139,s*z,30+2+(2-i)*3.4,.098,.072);
    }
  }
}

export function dressLibrary(T,parent,{compact,material,sign,anisotropy}){
  const kit=workshop(T,compact),hall=new T.Group();
  hall.rotation.y=PI;parent.add(hall);
  gallery(T,hall,paintings(T,compact,sign,anisotropy),kit);
  colonnade(T,hall,kit,material,compact);
  const folio=townGeometry('L_Folio'),lintel=townGeometry('L_Lintel'),arch=townGeometry('L_Arcade');
  if(folio&&lintel){
    kit.stamp(folio,0,24.55,26.4);
    kit.stamp(lintel);
    for(let j=-3;j<=3;j++)kit.stamp(arch,j*30/7,13.911,27.32);
  }
  trim(kit.put,compact,folio&&lintel);
  kit.batch(hall,'Library_CopperAndOak',material);
  kit.dispose();
}
