// A public sketchbook on a round stone stoop. The craftwork is static:
// one batch of joinery and one cut-tile mesh, including the tiny landscape.
import { workshop } from './fairground.js?v=2';
import { townGeometry } from './town-art.js?v=2';
const {sin,cos,PI}=Math;
const ink=0x213a40,green=0x155655,turquoise=0x25817d,cedar=0x894523,walnut=0x532c24,
  oak=0xbf7540,cream=0xffebbc,ivory=0xfff5d9,brass=0xe9a33a,light=0x1ffdb75,
  berry=0xc3273b,moss=0x407443;

function canvasMap(T,cv,anisotropy){
  const map=new T.CanvasTexture(cv);
  map.colorSpace=T.SRGBColorSpace; map.anisotropy=Math.min(8,anisotropy);
  return map;
}

// Both the English title and localized subtitle come from the existing hall sign.
export function creatorSign(T,title,anisotropy){
  const cv=document.createElement('canvas'); cv.width=960;cv.height=256;
  const ctx=cv.getContext('2d'),[name,sub]=title.split(' · ');
  ctx.fillStyle='#132e34';ctx.beginPath();ctx.roundRect(2,2,956,252,48);ctx.fill();
  const bg=ctx.createLinearGradient(0,0,0,256);
  bg.addColorStop(0,'#245d59');bg.addColorStop(1,'#10373b');
  ctx.fillStyle=bg;ctx.lineWidth=8;ctx.strokeStyle='#f6c469';
  ctx.beginPath();ctx.roundRect(12,12,936,232,38);ctx.fill();ctx.stroke();
  ctx.lineWidth=2;ctx.strokeStyle='#e8aa55';ctx.beginPath();ctx.roundRect(25,25,910,206,26);ctx.stroke();
  for(const cx of [74,886]){
    ctx.beginPath();ctx.moveTo(cx,85);ctx.quadraticCurveTo(cx+5,125,cx+29,128);
    ctx.quadraticCurveTo(cx+5,131,cx,171);ctx.quadraticCurveTo(cx-5,131,cx-29,128);
    ctx.quadraticCurveTo(cx-5,125,cx,85);ctx.fillStyle='#ffce61';ctx.fill();
  }
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff2ce';
  ctx.font='bold 92px Georgia, serif';ctx.fillText(name,480,sub?90:136,710);
  if(sub){
    ctx.fillStyle='#ffd27c';ctx.font='bold 62px system-ui, sans-serif';ctx.fillText(sub,480,177,594);
    for(const x of [174,665])ctx.fillRect(x,174,121,4);
  }
  const map=canvasMap(T,cv,anisotropy);map.userData.townSign=true;return map;
}

export function creatorBookplate(T,login,anisotropy){
  const cv=document.createElement('canvas');cv.width=512;cv.height=192;
  const ctx=cv.getContext('2d'),name=String(login||'');
  const monogram=(name.replace(/[^a-z0-9]/gi,'').slice(0,2)||'GH').toUpperCase();
  ctx.fillStyle='#81322a';ctx.fillRect(0,0,512,192);
  ctx.strokeStyle='#f0b45f';ctx.lineWidth=6;ctx.strokeRect(7,7,498,178);
  ctx.fillStyle='#ffe19c';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 67px Georgia,serif';ctx.fillText(monogram,256,64);
  for(const x of [52,325])ctx.fillRect(x,64,135,4);
  ctx.fillStyle='#fff8d9';ctx.font='800 42px system-ui,sans-serif';ctx.fillText('@'+name,256,134,444);
  return canvasMap(T,cv,anisotropy);
}

function clayTiles(T,parent,material,compact){
  const positions=[],colors=[],tint=new T.Color();
  function face(a,b,c,color){
    positions.push(...a,...b,...c);tint.setHex(color);
    for(let j=0;j<3;j++)colors.push(tint.r,tint.g,tint.b);
  }
  function quad(a,b,c,d,color){face(a,b,c,color);face(a,c,d,color);}
  const tiles=[0xd87335,0xda6c31,0xc55828,0xed8840,0xd5682b,0xc95f31];
  // Each trapezoid has a turned-down lip. Offset the courses a half tile
  // and cut the outside pieces at the four copper seams.
  const rows=compact?7:9;
  for(let side=0;side<4;side++){
    const a=side*PI/2,s=sin(a),c=cos(a);
    const point=(u,v,dy=0)=>{
      const f=1-v*.967,w=(side%2?2.23:3.34)*f,d=(side%2?3.34:2.23)*f;
      return [c*w*u+s*d,4.076+v*1.38+v*v*.47+dy,-s*w*u+c*d];
    };
    const corners=compact?10:15;
    for(let j=0;j<rows;j++){
      const low=j/rows,high=(j+1)/rows,n=Math.max(2,Math.round((side%2?.72:1)*corners*(1-low)));
      const shift=j%2?.5:0;
      for(let k=0;k<n+shift;k++){
        const l=Math.max(-1,2*(k-shift)/n-1),r=Math.min(1,2*(k+1-shift)/n-1);
        const A=point(l,low,.061),B=point(r,low,.061);
        quad(A,B,point(r,high),point(l,high),tiles[(k*7+j*3+side)%tiles.length]);
        quad(point(l,low,-.01),point(r,low,-.01),B,A,0x963c21);
        if(!compact)quad(A,point(l+.009,low,.064),point(l+.009,high,.003),point(l,high,.003),0xa94a23);
      }
    }
    for(let j=0;j<rows;j++){
      const a=j/rows,b=(j+1)/rows;
      quad(point(-1,a,.152),point(-.936,a,.072),point(-.936,b,.072),point(-1,b,.152),0xf4a650);
      quad(point(.936,a,.072),point(1,a,.152),point(1,b,.152),point(.936,b,.072),0xbc582b);
    }
  }
  // Individual boards are cut to the round edge of the podium.
  const edge=z=>Math.sqrt(8.86-z*z);
  for(let j=-7;j<=7;j++){
    const a=j*.388-.186,b=j*.388+.186;
    quad([-edge(b),.763,b],[edge(b),.763,b],[edge(a),.763,a],[-edge(a),.763,a],j%2?0xce915c:0xd79763);
  }
  // A tiny painted sunrise on the easel. All strokes share the roof batch.
  const p=(u,v,z=1.04)=>[-1.347+u,1.65+v,z];
  quad(p(-.385,-.31),p(.385,-.31),p(.385,.31),p(-.385,.31),0xffb969);
  for(let i=0;i<10;i++){
    const r=i*PI/5;
    face(p(.14,.113,1.043),p(.14+.115*cos(r),.113+.115*sin(r),1.043),p(.14+.115*cos(r+.63),.113+.115*sin(r+.63),1.043),ivory);
  }
  face(p(-.38,-.258,1.046),p(.21,-.258,1.046),p(-.11,.168,1.046),0x38707b);
  face(p(-.2,.03,1.049),p(-.02,.03,1.049),p(-.11,.172,1.049),ivory);
  face(p(-.26,-.27,1.052),p(.38,-.27,1.052),p(.28,.024,1.052),green);
  quad(p(-.385,-.31,1.055),p(.385,-.31,1.055),p(.385,-.16,1.055),p(-.385,-.104,1.055),turquoise);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Creator_Terracotta';mesh.receiveShadow=true;parent.add(mesh);
}

function bouquet(put,x,y,z,compact){
  put('taper',green,x,y+.221,z,.354,.442,.354);
  put('tube',brass,x,y+.429,z,.39,.086,.39);
  const n=compact?5:8;
  for(let i=0;i<n;i++){
    const a=i*2*PI/n,dx=sin(a),dz=cos(a),h=y+.655+.084*sin(i*4);
    put('gem',i%2?moss:0x18674d,x+.289*dx,y+.49,z+.289*dz,.243,.177,.236);
    put('bead',[berry,0xff7b59,ivory,0xfeb936][i%4],x+.298*dx,h,z+.298*dz,.125);
    if(!compact)put('gem',brass,x+.368*dx,h+.065,z+.368*dz,.067);
  }
}

function joinery(put,compact,palette){
  // Stone and wood thresholds above the circular garden border.
  put('coin',oak,0,.648,0,3.16,.124,3.16);
  put('coin',cream,0,.71,0,3.15,.042,3.15);
  put('coin',cedar,0,.738,0,3.025,.027,3.025);
  // Skirt of the plinth, finished with a line of inset brass stars.
  put('coin',oak,0,.32,0,3.755,.047,3.755);
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    put('gem',i%2?brass:green,3.328*sin(a),.47,3.328*cos(a),.065,.108,.036,0,0,a);
  }
  for(const side of [-1,1]){
    for(const z of [-.65,1.45]){
      const x=side*2.25;
      put('box',green,x,.865,z,.74,.31,.74);
      put('tube',brass,x,1.06,z,.411,.117,.411);
      put('tube',cream,x,1.159,z,.38,.104,.38);
      put('tube',green,x,3.193,z,.342,.203,.342);
      put('tube',brass,x,3.311,z,.375,.087,.375);
      put('box',cedar,x,3.457,z,.83,.25,.775);
    }
    // Little brass lanterns with four ribs and a pitched cap.
    const x=2.25*side,z=1.94;
    put('box',walnut,x,2.904,1.733,.096,.115,.57);
    put('tube',brass,x,2.803,z,.057,.213,.057);
    put('cap',green,x,2.636,z,.299,.221,.299);
    put('taper',light,x,2.329,z,.215,.403,.215);
    for(const d of [-1,1])put('box',ink,x+d*.157,2.339,z+.125,.044,.453,.047,-.12*d);
    put('tube',green,x,2.102,z,.209,.108,.209);
    put('gem',brass,x,1.988,z,.083,.102,.084);
    bouquet(put,2.077*side,.734,1.992,compact);
  }
  // Eaves and dentils. The rear is finished too, for a walk around the hall.
  put('box',walnut,0,3.616,0,6.083,.206,4.097);
  put('box',turquoise,0,3.802,0,6.239,.213,4.208);
  put('box',brass,0,3.917,0,6.359,.079,4.276);
  put('box',cedar,0,4.006,0,6.646,.12,4.456);
  for(const side of [-1,1]){
    for(let i=-7;i<=7;i++)put('box',i%2?oak:cream,i*.42,3.624,side*2.047,.177,.206,.203);
    for(let i=-4;i<=4;i++)put('box',oak,side*3.013,3.626,i*.44,.24,.212,.213);
  }
  if(palette){
    put('tube',green,0,5.891,0,.306,.188,.306);
    put('tube',brass,0,6.021,0,.228,.127,.228);
    return;
  }
  // Enamel sign of the artist's guild sits above the lettering.
  put('coin',cedar,0,4.456,1.858,.619,.319,.619,0,PI/2);
  put('coin',brass,0,4.456,2.033,.588,.081,.588,0,PI/2);
  put('coin',green,0,4.456,2.087,.524,.061,.524,0,PI/2);
  put('oval',cream,-.047,4.459,2.136,.386,.295,.057,.458);
  put('bead',green,.039,4.364,2.192,.103,.091,.034);
  for(let i=0;i<4;i++){
    const a=i*.855-.307;
    put('bead',[berry,0xffaa22,0x258665,0x2370b4][i],-.047-.264*cos(a),4.477+.18*sin(a),2.198,.068,.066,.022);
  }
  put('tube',oak,.16,4.433,2.221,.04,.617,.04,-.698);
  put('tube',brass,.346,4.655,2.231,.057,.143,.057,-.698);
  put('gem',berry,.44,4.769,2.231,.082,.133,.087,-.698);
  put('tube',green,0,5.891,0,.306,.188,.306);
  put('tube',brass,0,6.021,0,.228,.127,.228);
  put('gem',light,0,6.282,0,.173,.267,.173);
}

function study(put,compact){
  // Louvered back, bookshelves and a round leaded window.
  put('box',walnut,0,2.093,-1.65,5.276,2.84,.503);
  for(let i=-7;i<=7;i++)put('box',i%2?0x317373:0x2e686b,i*.345,2.143,-1.918,.332,2.764,.059);
  for(const s of [-1,1]){
    put('box',oak,0,2.139,-1.643+s*.308,1.802,2.808,.152);
    const z=-1.655+s*.436;
    put('coin',green,0,2.155,z,.849,.127,.849,0,PI/2);
    put('coin',brass,0,2.155,z+s*.073,.773,.053,.773,0,PI/2);
    put('coin',light,0,2.155,z+s*.112,.709,.034,.709,0,PI/2);
    for(const roll of [0,PI/2])put('box',walnut,0,2.155,z+s*.137,.066,1.497,.055,roll);
    const x=s*1.66;
    for(let j=0;j<4;j++){
      const y=1.085+.543*j;
      put('box',oak,x,y,-1.182,1.506,.09,.522);
      for(let k=0;k<8;k++){
        const u=x+(k-3.5)*.167,h=.31+.144*(.5+.5*sin(k*2+j*5));
        put('box',[berry,turquoise,brass,0x395672,0xb55935,0x86a861][(k+j*3)%6],u,y+.045+h/2,-1.21,.145,h,.359);
        if(!compact&&k%2)put('box',cream,u,y+.177,-1.026,.146,.033,.028);
      }
    }
  }
  // The open album rests on a sloped top, with a fabric bookmark.
  put('box',walnut,0,1.128,.856,1.628,.748,.698);
  put('box',brass,0,.82,.852,1.739,.105,.851);
  put('box',oak,0,1.493,.827,1.782,.161,.954);
  put('box',green,0,1.665,.822,1.698,.116,.873,0,.324);
  for(const side of [-1,1]){
    put('box',ivory,.376*side,1.749,.822,.745,.107,.777,.071*side,.324);
    for(let j=0;j<4;j++){
      const d=j*.12-.188;
      put('box',0xbf9e7b,.376*side,1.841-.324*d,.822+d,j===3?.297:.498,.009,.024,.071*side,.324);
    }
  }
  put('box',berry,0,1.812,.851,.067,.025,.866,0,.324);
  put('box',berry,0,1.549,1.26,.067,.28,.032);
  // Field easel on the left, paint pots and brushes to the right.
  for(const side of [-1,1])put('box',cedar,-1.347+side*.224,1.409,.893,.084,1.36,.095,side*.23);
  put('box',oak,-1.347,1.787,.861,.084,1.224,.093);
  put('box',cream,-1.347,1.65,.958,.858,.74,.126);
  put('box',brass,-1.347,2.011,1.021,.237,.106,.11);
  put('box',walnut,-1.347,1.252,1.044,.953,.083,.157);
  put('box',walnut,1.334,1.164,.844,.598,.772,.616);
  put('box',oak,1.334,1.533,.845,.814,.12,.781);
  put('taper',turquoise,1.395,1.807,.862,.231,.433,.231);
  put('tube',brass,1.395,2.035,.862,.246,.064,.246);
  for(let j=-1;j<=1;j++){
    const roll=-j*.298,h=j===0?.597:.46,x=1.395+j*.096;
    put('tube',oak,x-sin(roll)*h/2,2.024+cos(roll)*h/2,.864,.032,h,.032,roll);
    put('tube',brass,x-sin(roll)*h,2.024+cos(roll)*h,.864,.069,.118,.069,roll);
    put('gem',[berry,green,0x286bbc][j+1],x-sin(roll)*(h+.123),2.024+cos(roll)*(h+.123),.864,.083,.138,.082,roll);
  }
}

export function furnishCreatorHall(T,parent,material,compact){
  const kit=workshop(T,compact);
  const palette=kit.stamp(townGeometry('L_Palette'),0,.135,.173);
  if(palette){
    const tassel=townGeometry('L_Tassel');
    for(const x of [-2.858,2.858])for(const z of [-1.815,1.815]){
      kit.stamp(tassel,x,3.512,z,z<0?PI:0);
    }
  }
  joinery(kit.put,compact,palette);
  study(kit.put,compact);
  kit.batch(parent,'Creator_Studio',material);
  kit.dispose();
  clayTiles(T,parent,material,compact);
}
