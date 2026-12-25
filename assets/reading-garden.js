// A book exchange, birdbath and tea tables around Starlight Row's two public
// benches. Coordinates are local to the quarter. No extra lights or clocks.
const TAU=Math.PI*2, {cos,sin}=Math;
const cream=0xffefcd,honey=0xffbd59,ink=0x243848,wood=0x854636,oak=0xba673a,brass=0xe5a239,
  berry=0xec4052,pine=0x18574a,leaf=0x4c995a,mint=0x97d5b7,blue=0x2587ad,white=0xfff7e9;
const palettes={
  spring:[0xff8bb4,0xffefe1,0xa396ef,0xa6d259],
  summer:[0xffc335,0xff734d,0xa2cfff,0x7dbd44],
  autumn:[0xec622e,0xffc053,0xc34766,0xb49742],
  winter:[0xe72c47,0xfff7ef,0xffbd48,0x4c9870]
};
// Street lamps are offset from the backrests. Keep the lamp, cap and light
// together on both the four-lamp ring and the compact two-lamp layout.
export function readingLampAngle(i,n){ return TAU*i/n+.354; }

// Bake the small painted parts into a single indexed mesh per neighbourhood.
// Only the marked petals and leaves need new colours on a season change.
function craft(T,compact,material){
  const shape={
    block:new T.BoxGeometry(1,1,1), ball:new T.SphereGeometry(.5,compact?8:10,compact?5:7),
    button:new T.SphereGeometry(.5,compact?5:7,compact?3:4),
    bud:new T.IcosahedronGeometry(.5,0), diamond:new T.OctahedronGeometry(.5),
    tube:new T.CylinderGeometry(.5,.5,1,compact?8:12), cone:new T.ConeGeometry(.5,1,8),
    rim:new T.TorusGeometry(.5,.025,5,compact?16:24).rotateX(-Math.PI/2)
  };
  const transform=new T.Object3D(),basis=new T.Matrix4(),normal=new T.Matrix3(),point=new T.Vector3(),colour=new T.Color();
  let positions=[],normals=[],colors=[],indices=[],seasonal=[];
  function face(x,z,yaw){
    basis.makeRotationY(yaw);
    basis.setPosition(x,0,z);
  }
  function part(key,x,y,z,w,h,d,tint,roll=0,pitch=0,yaw=0){
    if(key==='ball' && Math.max(w,h,d)<.4)key='button';
    if(key==='bud' && (compact||Math.max(w,h,d)<.17))key='diamond';
    const source=shape[key],{position,normal:n}=source.attributes,offset=positions.length/3;
    transform.position.set(x,y,z);
    transform.rotation.set(pitch,yaw,roll,'YXZ'); transform.scale.set(w,h,d);
    transform.updateMatrix(); transform.matrix.premultiply(basis);
    normal.getNormalMatrix(transform.matrix);
    if(tint<0) seasonal.push(offset,position.count,-tint-1);
    colour.setHex(tint<0?palettes.spring[-tint-1]:tint);
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).applyMatrix4(transform.matrix);
      positions.push(point.x,point.y,point.z);
      point.fromBufferAttribute(n,i).applyNormalMatrix(normal);
      normals.push(Math.round(point.x*127),Math.round(point.y*127),Math.round(point.z*127));
      const l=tint>=0 && position.getY(i)<-.1?201:255;
      colors.push(Math.round(colour.r*l),Math.round(colour.g*l),Math.round(colour.b*l));
    }
    if(source.index) for(const j of source.index.array)indices.push(offset+j);
    else for(let i=0;i<position.count;i++)indices.push(offset+i);
  }
  function flush(geometry){
    const paint=new T.Uint8BufferAttribute(colors,3,true),marks=new Uint32Array(seasonal);
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true));
    geometry.setAttribute('color',paint); geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    positions=[]; normals=[]; colors=[]; indices=[]; seasonal=[];
    return {paint,marks,triangles:geometry.index.count/3};
  }
  function bake(parent,range){
    const geometry=new T.BufferGeometry(),data=flush(geometry);
    const mesh=new T.Mesh(geometry,material),lod=new T.LOD();
    mesh.receiveShadow=true;
    // Use a local centre so the walk's flower boxes are culled independently.
    lod.position.copy(geometry.boundingSphere.center); mesh.position.copy(lod.position).negate();
    lod.addLevel(mesh,0); lod.addLevel(new T.Group(),range,.1); parent.add(lod);
    return data;
  }
  return {face,bake,flush,compact,dispose(){for(const g of Object.values(shape))g.dispose();},
    box:part.bind(null,'block'),ball:part.bind(null,'ball'),bud:part.bind(null,'bud'),gem:part.bind(null,'diamond'),
    mound:part.bind(null,'button'),tube:part.bind(null,'tube'),cone:part.bind(null,'cone'),rim:part.bind(null,'rim')};
}

function fledgling(a,x,y,z,s,turn,coat,breast){
  const {ball,cone,bud}=a;
  const piece=(shape,u,v,w,dx,dy,dz,color,pitch=0)=>{
    shape(x+s*(u*cos(turn)+w*sin(turn)),y+s*v,z+s*(w*cos(turn)-u*sin(turn)),
      dx*s,dy*s,dz*s,color,0,pitch,turn);
  };
  piece(ball,0,.42,0,.82,.78,.76,coat);
  piece(ball,0,.365,.142,.71,.625,.56,breast);
  piece(ball,0,.646,.044,.81,.62,.72,coat);
  piece(ball,0,.568,.197,.776,.542,.496,cream);
  piece(cone,0,.552,.478,.169,.199,.143,honey,Math.PI/2);
  piece(bud,0,.934,-.055,.206,.241,.288,coat,-.63);
  piece(bud,-.069,.929,-.092,.152,.183,.271,coat,-.81);
  piece(bud,0,.395,-.411,.26,.239,.53,coat,.42);
  for(const side of [-1,1]){
    piece(ball,side*.147,.047,.068,.134,.092,.199,brass);
    piece(ball,side*.367,.361,-.029,.194,.354,.45,coat,.49);
    piece(ball,side*.183,.611,.404,.093,.115,.065,ink);
    piece(bud,side*.172,.638,.436,.035,.043,.03,white);
    piece(bud,side*.243,.536,.378,.098,.058,.047,0xfa8d73);
  }
}

function blossom(a,x,y,z,r,tint){
  const count=a.compact?5:7;
  for(let j=0;j<count;j++){
    const angle=j*TAU/count;
    a.bud(x+sin(angle)*r*.51,y,z+cos(angle)*r*.51,r*.79,r*.43,r*1.05,tint,0,-.32,angle);
  }
  a.bud(x,y+r*.18,z,r*.79,r*.56,r*.79,0xffb637);
}

function waterGarden(a){
  const {box,face,ball,bud,tube,rim}=a;
  // A low glazed basin, its celadon rim just above the original rosette.
  face(0,0,3.93);
  tube(0,.816,0,.69,.877,.69,0xd5a677);
  tube(0,1.026,0,.89,.196,.89,brass);
  ball(0,1.253,0,1.825,.377,1.825,0x317675);
  tube(0,1.374,0,1.82,.187,1.82,0x4b9792);
  rim(0,1.337,0,1.795,1.54,1.795,honey);
  tube(0,1.47,0,1.77,.046,1.77,0x62c9dc);
  rim(0,1.489,0,1.82,1.77,1.82,cream);
  for(const r of [.29,.54]) rim(.211,1.497,.09,r,.38,r,0xc5f5f4);
  for(const r of [-.32,.28]) ball(r,1.499,-.29,.27,.031,.237,0x439665);
  blossom(a,-.39,1.537,-.29,.147,-1);
  fledgling(a,-.853,1.535,.024,.747,1.003,0x397fa8,0xffbb5e);
  fledgling(a,.784,1.527,-.293,.591,-.83,0xde6539,0xffdd82);
  for(let i=0;i<12;i++){
    const angle=i*TAU/12;
    face(0,0,angle);
    box(0,1.39,.914,.068,.068,.022,cream,Math.PI/4);
    face(1.37*sin(angle),1.37*cos(angle),angle);
    bud(0,.678,0,.599,.701,.753,leaf);
    for(const side of [-1,1])bud(side*.24,.906,.081,.445,.107,.285,-4,side*.52);
    blossom(a,0,1.042,.059,.283,-(1+i%3));
    face(2.479*sin(angle+.135),2.479*cos(angle+.135),angle+.135);
    for(const side of [-1,1]){
      bud(side*.104,.551,.018,.333,.163,.171,pine,side*.392);
      bud(side*.062,.667,.086,.117,.14,.121,-1);
      if(!a.compact)bud(side*.194,.604,.11,.105,.127,.128,-3);
    }
    if(!a.compact)blossom(a,.13,.686,-.224,.148,-2);
  }
}

const bookColors=[berry,mint,0xe8a438,blue,0x80465a,0xffcc85,pine];
function library(a){
  const {box,ball,gem}=a;
  // The lending box is open on both sides. Two low shelves hold slim,
  // leaning volumes and a little book silhouette under a tiled gable.
  for(const s of [-1,1]){
    box(s*.36,.36,0,.128,.723,.216,wood);
    box(s*.36,.13,0,.241,.209,.334,pine);
    box(s*.501,1.22,0,.086,1.144,.595,pine);
    box(s*.31,1.947,0,.778,.108,.857,0x236358,-s*.51);
    box(s*.311,1.91,.43,.815,.088,.059,honey,-s*.51);
    box(s*.311,1.91,-.43,.815,.088,.059,honey,-s*.51);
    box(0,1.83,s*.239,.89,.187,.054,wood);
    for(const d of [-1,1])box(d*.106,1.872,s*.283,.204,.14,.039,cream,d*.177);
    box(0,1.833,s*.319,.028,.129,.038,berry);
  }
  box(0,1.961,0,.534,.197,.412,wood);
  box(0,2.146,0,.145,.157,.914,pine);
  for(const h of [.702,1.2,1.712]){
    box(0,h,0,1.166,.085,.672,oak); box(0,h+.038,0,1.148,.033,.66,honey);
  }
  for(let row=0;row<2;row++)for(let i=0;i<6;i++){
    const x=(i-2.5)*.14, h=.267+(i*3+row)%5*.032, y=.758+row*.5+h*.5, tilt=i===5?-.218:0;
    box(x,y,0,.119,h,.399,bookColors[(i+row*2)%7],tilt);
    for(const s of [-1,1])box(x,y+h*.275,s*.204,.083,.027,.012,cream,tilt);
  }
  for(const s of [-1,1]){
    ball(s*.474,1.194,.343,.062,.06,.03,brass);
    box(s*.605,1.674,0,.213,.038,.063,brass);
    gem(s*.673,1.542,0,.14,.267,.148,honey);
    gem(s*.673,1.537,0,.166,.176,.17,0xffefa5);
  }
  fledgling(a,0,2.22,0,.535,.46,0x417d94,0xffb055);
}

function readingTable(a,tea){
  const {tube,box,ball,rim}=a;
  tube(0,.124,0,.536,.167,.536,pine);
  tube(0,.439,0,.156,.623,.156,wood);
  tube(0,.718,0,1.104,.097,1.104,oak);
  rim(0,.755,0,1.077,.728,1.077,honey);
  // Two folded pages, the ribbon, a chocolate mug and a biscuit saucer.
  for(const s of [-1,1]){
    box(-.108+s*.146,.832,.052,.314,.049,.446,tea?pine:berry,s*.18);
    box(-.108+s*.146,.866,.052,.298,.046,.409,cream,s*.18);
    for(let i=0;i<4;i++)box(-.108+s*.149,.891,-.06+i*.067,.177,.009,.013,0xbb8d68,s*.18);
  }
  box(-.108,.875,.189,.031,.013,.234,berry);
  tube(.277,.809,-.1,.268,.078,.268,cream);
  tube(.277,.934,-.1,.211,.211,.211,tea?berry:blue);
  tube(.277,1.039,-.1,.178,.012,.178,wood);
  rim(.277,1.042,-.1,.195,.342,.195,cream);
  ball(.381,.943,-.1,.139,.122,.046,cream);
  ball(.287,.782,.227,.198,.044,.207,honey);
}

function readingNook(a,x,yaw,tea){
  const {box,face,bud,ball}=a;
  face(x,0,yaw);
  const cloth=tea?0x36766a:0xc24243;
  // A fringed throw at the far armrest leaves the sitting anchor free.
  box(-.627,.597,.067,.368,.039,.544,cloth);
  box(-.627,.436,.337,.368,.361,.046,cloth);
  for(let i=0;i<5;i++){
    const u=-.784+i*.079;
    box(u,.234,.336,.035,.093,.041,cream);
    if(i%2===0){
      box(u,.439,.363,.022,.343,.014,honey);
      box(u,.618,.062,.022,.008,.529,honey);
    }
  }
  for(const t of [.327,.389,.562])box(-.627,t,.364,.356,.017,.016,cream);
  for(const s of [-1,1]){
    ball(s*.921,1.211,-.314,.112,.118,.117,honey);
    bud(s*.923,1.268,-.314,.061,.088,.056,brass);
  }
  face(x-.179*sin(yaw),1.751*sin(yaw)-.179*cos(yaw),yaw);
  library(a);
  face(x+.13*sin(yaw),-1.646*sin(yaw)+.13*cos(yaw),yaw);
  readingTable(a,tea);
}

function gate(a,sign){
  const {face,box,bud,gem}=a;
  face(sign.position.x,sign.position.z,sign.rotation.y);
  fledgling(a,-.883,2.764,0,.696,.42,0x32658c,0xffbf63);
  fledgling(a,-.291,2.768,0,.496,-.353,0xe47d4c,0xffe2a4);
  for(const s of [-1,1]){
    box(0,2.505,s*.116,2.95,.032,.025,honey);
    box(0,1.855,s*.116,2.95,.032,.025,honey);
    for(const j of [-1,1]){
      gem(j*1.303,2.183,s*.125,.187,.327,.06,honey);
      gem(j*1.303,2.183,s*.145,.082,.131,.058,cream);
      for(const k of [-1,1])bud(j*1.303+k*.154,2.18,s*.134,.064,.084,.03,cream);
    }
  }
}

// Small planters hang on the outside of the lamp posts. The lane, seating
// anchors and the arrival at the end of the path stay unobstructed.
function waymarks(a,walk,origin){
  for(const i of [22,36,49,73]){
    const [x,z]=walk[i],[u,v]=walk[i-1],[ex,ez]=walk[i+1];
    const yaw=Math.atan2(ex-u,ez-v);
    const side=i===22||i===49?-1:1;
    a.face(x-origin.x+side*2.41*cos(yaw),z-origin.z-side*2.41*sin(yaw),yaw);
    a.box(side*.259,1.314,0,.599,.061,.096,ink);
    a.box(side*.498,1.218,0,.073,.285,.066,ink);
    a.tube(side*.456,1.005,0,.416,.308,.416,oak);
    a.tube(side*.456,1.145,0,.481,.073,.481,honey);
    for(let j=0;j<5;j++){
      const t=TAU*j/5;
      a.bud(side*.456+.167*cos(t),1.173,.156*sin(t),.188,.236,.173,leaf,t);
      blossom(a,side*.456+.154*cos(t),1.305,.147*sin(t),.117,-(j%3+1));
    }
    if(i===36||i===73)fledgling(a,0,3.775,0,.569,-2.68,0x3e728a,0xffe2a7);
  }
}

// A crescent on one side of each gap, plus a lower drift under the trees.
// Keep the paved ring and the winding approach clear in smaller towns too.
export function gardenPockets(homes,origin,walk){
  const sites=[];
  for(let i=0;i<homes.length;i++){
    const home=homes[i],theta=Math.atan2(home.z-origin.z,home.x-origin.x)+Math.PI/homes.length;
    for(const outer of [false,true]){
      const radius=outer?22.33:15.62,side=(i%2?1:-1)*(outer?-1.5:.76);
      const x=radius*cos(theta)+side*sin(theta),z=radius*sin(theta)-side*cos(theta);
      if(walk.some(([px,pz])=>Math.hypot(x+origin.x-px,z+origin.z-pz)<4.7))continue;
      sites.push({x,z,yaw:Math.PI/2-theta,outer});
    }
  }
  return sites;
}

function camellias(a,sites){
  for(let i=0;i<sites.length;i++){
    const {x,z,yaw,outer}=sites[i];
    a.face(x,z,yaw);
    const width=outer?1.36:1;
    if(!outer){
      a.tube(0,.104,0,2.18,.15,1.239,0xdca778);
      a.tube(0,.179,0,2.008,.041,1.104,wood);
    }
    for(let j=-1;j<=1;j++){
      const cx=j*.632*width,cz=j===0?-.143:.076,top=(j===0?.774:.607)-(outer?.081:0);
      a.mound(cx,top*.551,cz,1.029*width,top*.942,.962,j===0?0x236152:0x397454);
      const n=a.compact?3:5;
      for(let k=0;k<n;k++){
        const angle=k*TAU/n+j*.52,fx=cx+cos(angle)*.241*width,fz=cz+sin(angle)*.23;
        a.gem(fx,top-.039,fz,.244,.249,.232,-(1+(i+(k===1?1:0))%3),k*.45);
        if(!a.compact) a.gem(fx+.015,top+.058,fz-.021,.115,.098,.128,cream);
      }
      if(!a.compact) a.bud(cx,top+.006,cz,.239,.213,.241,-(1+i%3));
    }
  }
}

// One instance per lamp, including its cap and base. Only a change in
// occlusion touches the tiny matrix buffers. No scene traversal or raycasts.
function lanterns(a,origin,{lampPosts,lampBulbs,lampGlows}){
  a.face(0,0,0);
  a.box(0,1.05,0,.13,2.1,.13,0x403a35);
  a.box(0,.24,0,.32,.46,.32,ink);
  a.box(0,.488,0,.295,.088,.295,brass);
  a.box(0,1.955,0,.362,.088,.362,brass);
  a.box(0,2.345,0,.461,.073,.461,ink);
  a.gem(0,2.368,0,.635,.418,.635,pine);
  a.gem(0,2.621,0,.14,.218,.14,brass);
  a.flush(lampPosts.geometry);
  lampPosts.computeBoundingSphere(); lampBulbs.computeBoundingSphere();
  const hidden=new Uint8Array(lampPosts.count);
  return function clearLamps(eye,focus){
    const x=eye.x-origin.x,z=eye.z-origin.z,vx=focus.x-eye.x,vz=focus.z-eye.z;
    const lengthSq=vx*vx+vz*vz;
    for(let i=0;i<hidden.length;i++){
      const p=lampGlows[i].position,dx=p.x-x,dz=p.z-z;
      const t=Math.max(0,Math.min(1,(dx*vx+dz*vz)/Math.max(.0001,lengthSq)));
      const gx=dx-t*vx,gz=dz-t*vz,reach=hidden[i]?.92:.75;
      const hide=eye.y+(focus.y-eye.y)*t<2.92&&gx*gx+gz*gz<reach*reach;
      if(hide===!!hidden[i])continue;
      hidden[i]=hide;
      lampGlows[i].visible=!hide;
      lampPosts.instanceMatrix.array[i*16+13]=hide?-10:0;
      lampBulbs.instanceMatrix.array[i*16+13]=hide?-10:p.y;
      lampPosts.instanceMatrix.needsUpdate=lampBulbs.instanceMatrix.needsUpdate=true;
    }
  };
}

export function createReadingGarden(T,group,{compact,material,walk,sign,addPost,lamps,homes}){
  const a=craft(T,compact,material),batches=[];
  const clearLamps=lanterns(a,group.position,lamps);
  waterGarden(a);
  addPost({x:group.position.x,z:group.position.z,r:1.28});
  for(const s of [-1,1]){
    readingNook(a,4.2*s,-s*Math.PI/2,s>0);
    addPost({x:group.position.x+s*4.379,z:group.position.z-s*1.751,r:.714});
    addPost({x:group.position.x+s*4.07,z:group.position.z+s*1.646,r:.632});
  }
  gate(a,sign.parent);
  const pockets=gardenPockets(homes,group.position,walk);
  camellias(a,pockets);
  batches.push(a.bake(group,compact?39:60));
  waymarks(a,walk,group.position);
  batches.push(a.bake(group,compact?52:69));
  a.dispose();
  let season='';
  const tint=new T.Color();
  function setSeason(next){
    if(!Object.hasOwn(palettes,next)||season===next)return;
    season=next;
    for(const {paint,marks} of batches){
      for(let i=0;i<marks.length;i+=3){
        tint.setHex(palettes[next][marks[i+2]]);
        for(let j=marks[i],end=j+marks[i+1];j<end;j++)paint.setXYZ(j,tint.r,tint.g,tint.b);
      }
      paint.needsUpdate=true;
    }
  }
  return {setSeason,clearLamps,stats:{batches:batches.length,pockets:pockets.length,triangles:batches.reduce((n,b)=>n+b.triangles,0),compact}};
}
