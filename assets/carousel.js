import { workshop } from './fairground.js?v=1';

const {PI,sin,cos}=Math,tau=PI*2;
const ink=0x273044,emerald=0x10565c,amber=0xc47724,brass=0xffbf43,light=0x1ffdc7b,
  berry=0xbe2044,silk=0xffefce,cream=0xfff3de,rose=0xf59281,mahogany=0x662e2b;
const liveries=[
  [cream,0xdb7039,berry],[0xce6839,0x572635,0x199ca3],
  [0xffcd74,cream,0x3660a2],[0x496274,0x1b2141,berry],
  [cream,0x25435b,0x148b8d],[0x99523c,0xffc36b,0x9c3060],
  [0xf5b393,0x9d3f40,0x106d69],[0xadcbd0,cream,0xae2a48]
];

// Paint a single fitted roof, split at the colour seams. Each silk panel
// bulges slightly between the golden ribs. Its underside faces the riders.
function tent(T,parent,material){
  const points=[],indices=[],colors=[],tone=new T.Color(),n=32;
  const hoops=[[.24,7.904],[1.28,7.056],[3.02,6.141],[4.94,5.42],[6.75,4.973]];
  for(let i=0;i<n;i++){
    const base=points.length/3;
    tone.setHex(i%2===0?silk:0xde3147);
    for(const [r,h] of hoops){
      for(let j=0;j<3;j++){
        const a=(i+j*.5)*tau/n;
        points.push(sin(a)*r,h+(j===1?.072:0),cos(a)*r);
        colors.push(tone.r,tone.g,tone.b);
      }
    }
    for(let row=0;row<hoops.length-1;row++){
      for(let k=0;k<2;k++){
        const a=base+row*3+k;
        indices.push(a,a+3,a+1,a+1,a+3,a+4);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices); g.computeVertexNormals();
  const canvas=material.clone();canvas.side=T.DoubleSide;
  const roof=new T.Mesh(g,canvas);roof.name='Carousel_Silk';parent.add(roof);
}

function pony(put,[coat,hair,saddle],index,compact){
  const muzzle=coat===cream?0xffd6ae:0xffe4ba;
  put('oval',coat,-.032,0,0,.79,.405,.396,.077);
  put('oval',coat,.554,.469,0,.294,.66,.295,-.445);
  put('oval',coat,.86,.958,0,.462,.428,.407,-.25);
  put('oval',muzzle,1.206,.826,0,.312,.244,.356,-.195);
  put('bead',mahogany,1.243,.666,0,.161,.041,.16,-.05);
  // Carved ears and curls, with a rosette on the browband.
  for(let i=0;i<5;i++){
    put('bead',hair,.253+i*.071,.395+i*.181,0,.155,.195,.267,-.51);
  }
  for(const side of [-1,1]){
    put('gem',coat,.74,1.418,side*.194,.137,.265,.12,.322,side*.27);
    put('gem',rose,.783,1.429,side*.241,.089,.161,.081,.322,side*.27);
    put('bead',hair,.639,1.246,side*.155,.221,.156,.195,-.312);
    put('bead',ink,1.422,.891,side*.17,.043,.054,.041);
    put('bead',ink,1.015,1.024,side*.368,.076,.096,.047);
    put('gem',0x1ffffff,1.044,1.058,side*.408,.028,.035,.017);
    put('bead',rose,.916,.865,side*.386,.092,.042,.018);
    put('box',saddle,.706,1.003,side*.37,.068,.435,.042,.304);
    put('bead',brass,.733,.983,side*.409,.085,.085,.043);
    if(!compact){
      put('gem',saddle,.733,.983,side*.45,.048,.054,.014);
      put('bead',hair,.573,1.056,side*.301,.155,.219,.068,-.476);
    }
    // A velvet saddle cloth with scalloped braid, leather and brass stirrup.
    put('bead',brass,-.09,.152,side*.369,.388,.315,.081);
    put('bead',saddle,-.09,.185,side*.396,.354,.291,.062);
    put('box',mahogany,-.09,.116,side*.455,.067,.447,.022);
    put('gem',brass,-.09,-.101,side*.467,.09,.104,.042);
    put('gem',light,-.302,.141,side*.442,.041,.078,.03);
    // Staggered legs, one forward knee raised above the deck.
    for(const front of [true,false]){
      const x=front?.485:-.509,z=side*.21;
      const step=side*(index%2?1:-1),dx=front?.178*step:-.127*step;
      const y=front&&step===1?-.496:-.731;
      put('bead',coat,x,-.219,z,.183,.238,.13);
      put('tube',coat,x+dx*.5,(y-.217)*.5,z,.098,Math.hypot(dx,y+.217),.103,Math.atan2(dx,-y-.217));
      put('tube',cream,x+dx,y+.061,z,.107,.141,.107);
      put('tube',mahogany,x+dx+.009,y-.036,z,.124,.113,.124);
    }
  }
  put('bead',hair,.946,1.301,0,.28,.145,.328,-.395);
  put('bead',hair,1.109,1.223,.082,.207,.116,.252,-.592);
  put('bead',hair,-.842,.164,0,.334,.177,.158,.156);
  put('bead',hair,-1.116,.016,0,.327,.177,.134,.703);
  put('bead',hair,-1.323,-.151,0,.258,.12,.108,.073);
  put('bead',brass,-.771,.164,0,.076,.191,.183);
  put('bead',saddle,-.102,.363,0,.404,.103,.383);
  put('bead',mahogany,-.155,.429,0,.356,.096,.351);
}

// Two strings of festoon lamps behind the ponies. Their pots double as
// soft boundaries, leaving the front of the ride open to the plaza.
function garland(put,compact){
  const pots=[],cord=(x)=>4.75-.94*(1-(x-6)**2/36);
  for(const side of [-1,1]){
    for(const i of [0,12]){
      if(!i&&side<0)continue;
      const x=side*i,z=i?-5:-10;
      pots.push({x,z});
      put('tube',emerald,x,2.48,z,.088,4.97,.088);
      put('bead',light,x,5.04,z,.209);
      put('cap',emerald,x,5.293,z,.252,.217,.252);
      put('taper',berry,x,.399,z,.81,.802,.81);
      put('tube',brass,x,.781,z,.848,.108,.848);
      for(let j=0;j<(compact?5:9);j++){
        const a=j*tau/(compact?5:9),u=x+.55*sin(a),v=z+.55*cos(a);
        put('bead',j%2?0x306941:0x358442,u,.828,v,.425,.371,.46);
        put('gem',[cream,rose,brass][j%3],u,1.131,v,.19,.22,.192);
      }
    }
    const yaw=Math.atan2(side*12,5);
    for(let i=0;i<12;i++){
      const w=i+.5,x=side*w,z=-10+w*5/12,dh=cord(i+1)-cord(i);
      const length=Math.hypot(dh,13/12);
      put('tube',mahogany,x,(cord(i)+cord(i+1))/2,z,.029,length+.017,.029,Math.atan2(-side,dh),Math.asin(5/12/length));
      if(i%2)put('bead',light,x,cord(w)-.122,z,.123,.17,.122);
      else put('gem',[berry,brass,emerald][i%3],x,cord(w)-.244,z,.055,.397,.301,0,.12,yaw);
    }
  }
  return pots;
}

export function buildCarouselRide(T,root,material,r,compact){
  const kit=workshop(T,compact),{put,batch}=kit,spin=new T.Group(),horses=[];
  root.add(spin);
  function band(color,y,radius,height){put('coin',color,0,y,0,radius,height,radius);}
  band(mahogany,.421,6.478,.794);
  band(brass,.141,6.53,.125);
  band(emerald,.479,6.491,.522);
  band(brass,.735,6.507,.091);
  band(silk,.833,6.425,.112);
  band(amber,.887,6.217,.014);
  band(0xfcd39a,.894,6.048,.012);
  band(0xe5a769,.901,5.641,.013);
  band(silk,.908,5.536,.012);
  for(let i=0;i<32;i++){
    const a=i*tau/32;
    put('gem',i%2===0?berry:emerald,5.855*sin(a),.902,5.855*cos(a),.125,.021,.165,0,0,a);
    put('gem',brass,6.485*sin(a),.472,6.485*cos(a),.129,.166,.067,0,0,a);
  }
  const pots=garland(put,compact);
  batch(root,'Carousel_Deck',material);
  tent(T,spin,material);
  band(emerald,3.295,.933,4.81);
  for(const [y,radius] of [[1,1.23],[1.33,1.05],[4.62,1.08],[4.88,1.23],[5.12,1.46]]){
    band(brass,y,radius,.148);
  }
  band(berry,4.775,6.733,.394);
  band(emerald,4.516,6.563,.118);
  band(brass,5.014,6.796,.139);
  band(amber,4.585,6.792,.099);
  for(let i=0;i<32;i++){
    const a=i*tau/32,x=sin(a),z=cos(a);
    put('bead',brass,x*6.618,4.56,z*6.618,.713,.343,.202,0,0,a);
    put('bead',i%2===0?berry:emerald,x*6.67,4.588,z*6.67,.651,.304,.214,0,0,a);
    put('gem',light,x*6.89,4.572,z*6.89,.107,.167,.044,0,0,a);
    if(i%4===0){
      put('tube',brass,x*.967,3.02,z*.967,.077,3.28,.077);
      put('bead',0x439aaa,x*.965,3,z*.965,.297,1.127,.133,0,0,a);
      put('box',amber,x*3.702,4.453,z*3.702,.12,.076,5.572,0,0,a);
      const radius=r*.82;
      put('tube',brass,x*radius,2.932,z*radius,.053,4.09,.053);
      for(const y of [1.03,4.458])put('bead',light,x*radius,y,z*radius,.143,.262,.143);
    }
  }
  put('oval',brass,0,7.67,0,.692,.411,.692);
  band(emerald,8.001,.431,.227);
  band(light,8.132,.455,.091);
  put('gem',brass,0,8.643,0,.391,.599,.391);
  put('bead',light,0,9.278,0,.175);
  batch(spin,'Carousel_Crown',material);

  const bulbMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.85,depthWrite:false});
  for(let i=0;i<32;i++){
    const a=(i+.5)*tau/32;
    put('bead',0xffeda4,6.784*sin(a),4.76,6.784*cos(a),.099);
    if(i%4===0)put('bead',0xffde89,1.23*sin(a),4.171,1.23*cos(a),.139);
    if(i%2)put('bead',0xffdd81,5.631*sin(a),4.439,5.631*cos(a),.076);
  }
  batch(spin,'Carousel_Marquee',bulbMat);
  for(let i=0;i<liveries.length;i++){
    const a=i/liveries.length*tau;
    const g=new T.Group();g.position.set(cos(a)*r*.82,2.2,sin(a)*r*.82);g.rotation.y=PI/2-a;
    spin.add(g);
    pony(put,liveries[i],i,compact);
    batch(g,'Carousel_Pony_'+i,material);
    horses.push({grp:g,base:2.2,ph:a});
  }
  kit.dispose();
  return {spin,horses,bulbMat,pots};
}
