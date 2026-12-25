// Quiet space under the roots. Only the existing archive owns records,
// plaques and interactions. Even an empty room still has its tree of light.
const brass=0xc48a45, gold=0xedb960, amber=0x1ffc269, light=0x1ffedaa;
const cedar=0x825338, dark=0x362326, ivy=0x27635e, jade=0x4a9d86;
const {PI,sin,cos}=Math;

function treeSeal({box,oval,tube,pool,compact},wall){
  const y=3.63;
  // Concentric copper, brass and enamel discs set into the far wall.
  for(const [i,[r,c]] of [[3.46,cedar],[3.31,amber],[3.26,brass],[3.1,0x153843],[2.76,0x176452],[2.68,0x133438]].entries()){
    tube(0,y,wall+.06+i*.043,r,r,.08,c,0,PI*.5);
  }
  const z=wall+.43;
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    box(2.93*sin(a),y+2.93*cos(a),z,.10,i%4?.16:.28,.08,i%4?brass:light,-a);
  }
  // Roots echo the branches, with no lettering or invented archive entries.
  function line(x1,y1,x2,y2,w,tint){
    box((x1+x2)/2,y+(y1+y2)/2,z,Math.hypot(y2-y1,x2-x1)+.052,w,.092,tint,Math.atan2(y2-y1,x2-x1));
  }
  line(0,-.85,0,1.63,.21,amber);
  for(const s of [-1,1]){
    for(const sign of [-1,1]){
      line(0,.22*sign,s*.98,1.21*sign,.12,amber);
      line(s*.98,1.21*sign,s*1.63,1.21*sign,.087,amber);
      line(s*.70,.92*sign,s*.7,1.73*sign,.07,amber);
    }
    line(0,-.83,s*.74,-1.84,.115,amber);
    line(0,-.11,s*1.48,-.11,.075,amber);
    for(const [x,v,a] of [[1.76,1.34,-.73],[.84,1.84,-.62],[1.48,.57,-1.13],[1.95,.22,-1.06],[1.11,-.66,.99],[.91,-1.96,.91]]){
      oval(x*s,y+v,z+.04,.121,.273,.072,v<0?brass:0x18fdfad,a*s);
    }
  }
  for(const h of [-2.05,2.08]) box(0,y+h,z+.07,.38,.38,.086,light,PI/4);
  if(!compact) pool(0,y,z+.15,3.38,3.38,0xffdb85,.17);
}

function mosaic({box,pool,compact},length){
  const rows=Math.ceil(length/1.42),pitch=2*(length-.04)/rows;
  const slates=[0x43535a,0x536567,0x495b5b,0x555d59,0x495453,0x47595d];
  const half=-PI/2;
  for(const s of [-1,1]){
    for(let j=0;j<rows;j++){
      const z=(j+.5)*pitch-length+.04;
      for(let k=0;k<4;k++){
        box(s*(2.67+k*1.45),.007,z,1.425,.018,pitch-.029,slates[(j*7+k*5+(s+1))%6]);
      }
      box(1.60*s,.019,z,.124,.003,.124,gold,0,0,PI/4);
      if(!compact)for(const dz of [1,-1]) box(1.60*s,.019,z+dz*pitch*.25,.057,.003,.057,brass,0,0,PI/4);
    }
    for(const [x,w,color] of [[1.9,.082,brass],[1.76,.036,gold],[1.44,.07,brass],[1.30,.023,0xf6c783]]){
      box(s*x,.019,0,w,.003,length*2,color);
    }
    pool(s*6.7,.022,0,2.05,length*1.25,0x120c14,.75,half);
  }
  // Inlaid lozenges in the runner, in graduated rings. Keep the entire
  // surface below the avatar shadow so the ankles never disappear.
  box(0,.013,0,3.91,.008,length*2,0x923733);
  for(let row=0;row<rows;row++){
    const z=(row+.5)*pitch-length+.04;
    for(const [i,[side,c]] of [[1.55,0x6a2730],[1.4,brass],[1.23,0x2a5b55],[.75,ivy],[.40,gold]].entries()){
      box(0,.017+i*.0011,z,side,.0018,side,c,0,0,PI/4);
    }
    if(!compact)for(const s of [-1,1])for(const t of [-1,1]){
      box(.88*s,.02,z+.89*t,.15,.002,.32,brass,0,0,s*t*.75);
    }
  }
}

function sconces(kit,length){
  const {box,pool,tube,oval,compact}=kit;
  const pairs=Math.ceil(length/3.2);
  for(let row=0;row<pairs;row++){
    const z=(row+.5)*length*2/pairs-length;
    for(const s of [-1,1]){
      // Chiselled stone piers behind the actual archive plaques.
      box(7.73*s,3.5,z,.42,7,.64,cedar);
      for(const [y,w,h,c] of [[.32,.58,.64,dark],[2.55,.56,.12,brass],[4.66,.59,.22,cedar],[4.87,.65,.12,brass]]){
        box(7.68*s,y,z,w,h,.94,c);
      }
      for(const step of [-1,1]){
        box(s*7.54,3.64,z+step*.34,.065,1.9,.052,gold);
        box(s*6.6,5.34,z+step*.41,.18,2.83,.17,cedar,.78*s);
        for(let j=0;j<(compact?2:4);j++){
          oval(s*(6.94-j*.21),4.98+j*.25,z+step*.41,.102,.282,.1,j%2?ivy:jade,s*(j%2?1.29:.28));
        }
      }
      // Lamp cages and the local wash are baked into shared batches.
      const x=6.28*s;
      box(s*6.97,4.62,z,1.6,.115,.14,brass);
      box(x,4.31,z,.058,.66,.058,brass);
      tube(x,3.63,z,.265,.20,.68,light);
      tube(x,4.04,z,.085,.38,.25,brass);
      tube(x,3.24,z,.317,.135,.146,brass);
      for(const dz of [-.244,.244]) box(x,3.63,z+dz,.048,.72,.045,cedar);
      pool(x-.29*s,3.62,z,1.8,1.86,0xffb04b,.61,0,PI*.5);
      pool(x,3.62,z+.32,1.14,1.24,0xffbc4d,.57);
      pool(x*.76,.023,z,3.51,3.81,0xffb351,.43,-PI/2);
      pool(7.37*s,3.64,z,3.5,2.9,0xe99846,.62,0,PI*.5);
    }
  }
}

export function furnishRootHall(kit,length,records,plinthZ){
  const {box,oval,tube,pool}=kit;
  mosaic(kit,length);
  treeSeal(kit,-length);
  sconces(kit,length);
  // Narrow gilt frame on the return door, arch keystone and warm threshold.
  const door=length-.55;
  box(0,2,door+.32,3.6,4,.11,0x17433e);
  for(let j=-4;j<=4;j++) box(j*.35,2,door+.243,.322,4,.065,j%2?ivy:0x31635b);
  for(const s of [-1,1]){
    box(s*1.56,2,door-.12,.048,4,.14,amber);
    box(s*.8,2.08,door+.1,1.56,.107,.1,brass);
    oval(s*.28,1.83,door,.1,.1,.1,light);
    for(const y of [.33,3.85]) box(s*1.8,y,door,.56,.17,.59,brass);
    box(s*7.78,.29,0,.38,.58,length*2,dark);
    box(s*7.74,2.65,0,.43,.18,length*2,brass);
    box(s*7.78,4.85,0,.38,.24,length*2,cedar);
  }
  box(0,.21,-length+.2,16,.42,.4,cedar);
  box(0,4.13,door-.28,.51,.51,.11,light,PI/4);
  pool(0,.023,door-1.38,3,3,0xffbf64,.57,-PI/2);
  for(const p of records){
    const s=Math.sign(p.x);
    box(6.93*s,.64,p.z,.96,.12,2.2,cedar);
    box(6.47*s,.65,p.z,.06,.055,2.22,brass);
    for(const dz of [-1,1]) {
      box(6.82*s,1.55,p.z+dz*.965,.11,1.21,.108,brass);
      box(6.82*s,1.55+dz*.55,p.z,.11,.094,2.04,brass);
      if(!kit.compact)box(6.78*s,1.55,p.z+dz*.54,.085,.084,.41,dark);
    }
    box(6.78*s,1.55,p.z,.074,.345,.345,dark,0,PI/4);
    box(6.74*s,1.55,p.z,.04,.16,.16,amber,0,PI/4);
  }
  // The unoccupied plinth stays bare beneath the seal, clear of the main aisle.
  if(!records.length){
    tube(0,.48,plinthZ,1.29,1.33,.059,amber);
    pool(0,.023,plinthZ,2.2,2.2,0x111a21,.76,-PI/2);
  }
  kit.finish();
}
