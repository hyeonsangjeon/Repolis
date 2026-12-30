import { vapour } from './porch-air.js?v=1';
import { createQuayStudio } from './quay-studio.js?v=2';
import { townGeometry } from './town-art.js?v=2';

// Alsatian riverside. Lot centres and bearings leave the existing towpath,
// three bridge approaches, ring roads and repository doors open. Each row
// is already in local metres facing the canal (+Z).
const rows=[
  // centre x/z, bearing, number of gables, lot width, first paint
  [-130.6,-54.6,1.52,4,5.18,2],
  [-139.5,-29.2,1.125,2,5.24,6],
  [-141.9,-5.98,1.57,1,5.32,7],
  [-142.7,8.36,1.40,2,4.97,1],
  [-143.4,19,1.57,2,4.8,5],
  [-140.5,29.92,2.056,1,5.14,3],
  [-131.14,49,1.676,2,5.17,2],
  [-130.04,59.7,1.56,2,5.18,5],
  [-111.03,66.7,-1.57,5,5.36,6],
  [-111.03,-66.7,-1.57,5,5.36,0],
  [-123.18,-17.1,-1.57,3,5.03,4],
  [-115.3,84.18,-2.85,1,5.51,2]
];
const PI=Math.PI,{sin,cos}=Math,depth=1.76;
// Coloured lime plaster, weathered shutters, linen, fired clay.
const paints=[
  [0xf5b366,0x146962,0x147e7b,0x934039],
  [0xffac99,0x5c5065,0xc4384d,0x6b4048],
  [0x91c9bc,0x993d39,0xd44d43,0x9d4532],
  [0xffdfa0,0x437993,0x247c94,0x795550],
  [0xb6cbe1,0x45536a,0xab4247,0x913632],
  [0xff996b,0x165a5e,0x166655,0x844037],
  [0xffeace,0x9b3740,0xae243a,0x51455c],
  [0xe3a7b1,0x246f65,0x17645a,0x8b4436]
];
const ink=0x33232a,beam=0x64332a,oak=0xa55732,honey=0xe19c54,brass=0xfab151,ivory=0xffedc7,
  stone=0xd39774,glass=0x426066,green=0x256843,leaf=0x70a849;
const blossoms=[0xf72d52,0xff989e,0xe23238,0xffde9a];

// Indexed flat faces. Boards against a wall use one quad, while projecting
// members have real depth. A single attribute picks up dusk and snowfall.
function paintBatch(T){
  const positions=[],colors=[],signals=[],indices=[],tint=new T.Color();
  function face(color,a,b,c,d,signal=0){
    const first=signals.length;
    tint.setHex(color);
    for(const p of d?[a,b,c,d]:[a,b,c]){
      positions.push(...p); colors.push(tint.r,tint.g,tint.b); signals.push(signal);
    }
    indices.push(first,first+1,first+2);
    if(d)indices.push(first,first+2,first+3);
  }
  function panel(color,x,y,z,w,h,angle=0,signal=0){
    const dx=w*cos(angle)/2,dy=w*sin(angle)/2,tx=-h*sin(angle)/2,ty=h*cos(angle)/2;
    face(color,[x-dx-tx,y-dy-ty,z],[x+dx-tx,y+dy-ty,z],[x+dx+tx,y+dy+ty,z],[x-dx+tx,y-dy+ty,z],signal);
  }
  function box(color,x,y,z,w,h,d,signal=0){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
    panel(color,x,y,f,w,h,0,signal);
    face(color,[l,b,k],[l,b,f],[l,t,f],[l,t,k],signal);
    face(color,[r,b,f],[r,b,k],[r,t,k],[r,t,f],signal);
    face(color,[l,t,f],[r,t,f],[r,t,k],[l,t,k],signal);
    face(color,[l,b,k],[r,b,k],[r,b,f],[l,b,f],signal);
    face(color,[r,b,k],[l,b,k],[l,t,k],[r,t,k],signal);
  }
  function diamond(color,x,y,z,w,h=w,d=w,signal=0){
    const ring=[[x+w,y,z],[x,y,z+d],[x-w,y,z],[x,y,z-d]],top=[x,y+h,z],bottom=[x,y-h,z];
    for(let i=0;i<4;i++){
      const p=ring[i],q=ring[(i+1)%4];
      face(color,q,p,top,null,signal);
      face(color,p,q,bottom,null,signal);
    }
  }
  // Small reliefs use the same distance-culled, snow-aware batch as each
  // shop's flowers. The batch will compute normals for all its faces once.
  function relief(name,x,y,z){
    const g=townGeometry('V_'+name);
    if(!g)return false;
    const {position:p,color:c}=g.attributes,first=signals.length;
    for(let i=0;i<p.count;i++){
      positions.push(x+p.getX(i),y+p.getY(i),z+p.getZ(i));
      colors.push(c.getX(i),c.getY(i),c.getZ(i));signals.push(0);
    }
    for(const i of g.index.array)indices.push(first+i);
    return true;
  }
  function mesh(parent,name,material,cast=false){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('ember',new T.Float32BufferAttribute(signals,1));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const object=new T.Mesh(geo,material);
    object.name=name;object.castShadow=cast;object.receiveShadow=true;
    parent.add(object);
    positions.length=colors.length=signals.length=indices.length=0;
    return object;
  }
  return {box,panel,face,diamond,mesh,relief};
}

function riverPaint(T,material,night,snow,dusk,time){
  const painted=material.clone();
  painted.side=T.DoubleSide;
  painted.customProgramCacheKey=()=>'petite-venise-v2';
  painted.onBeforeCompile=shader=>{
    material.onBeforeCompile(shader);
    shader.uniforms.canalTime=time;
    shader.uniforms.canalNight=night;
    shader.uniforms.canalSnow=snow;
    shader.uniforms.canalDusk=dusk;
    shader.vertexShader='attribute float ember; uniform float canalSnow,canalTime; varying float vEmber;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      vEmber=ember>=2.?0.:max(0.,ember);
      vColor.rgb=mix(vColor.rgb,vec3(.86,.908,.995),clamp(-ember*canalSnow,0.,1.));
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(ember>=3.){
        // The lower edge billows, but remains sewn to the canopy.
        transformed.z+=max(0.,2.142-position.y)*.22*sin(canalTime*2.1+position.x*1.76);
      }else if(ember>=2.){
        float breath=canalTime*1.31+modelMatrix[3].z;
        transformed.x+=.024*sin(.67*breath);
        transformed.y+=.013*sin(breath);
      }
    `);
    shader.fragmentShader='uniform float canalNight,canalDusk; varying float vEmber;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float evening=max(canalNight,canalDusk*.88);
      outgoingLight+=vec3(1.48,.65,.185)*vEmber*(.068+1.04*evening);
      outgoingLight+=diffuseColor.rgb*vec3(.168,.109,.079)*(.8+.52*evening);
      #include <opaque_fragment>
    `);
  };
  return painted;
}

function planter(batch,x,y,z,width,n,seed){
  const {box,diamond}=batch;
  box(oak,x,y,z,width,.186,.227);
  for(let i=0;i<n;i++){
    const j=i+seed,u=x+width*((i+.5)/n-.5),v=z+.073+.038*sin(i*2.8);
    diamond(i%2?green:leaf,u,y+.132,v,width*.732/n,.156,.171);
    diamond(blossoms[j%4],u+.038*cos(j),y+.227+.055*sin(j*2),v+.079,.109,.109,.102);
  }
}

function roof(body,trim,x,w,y,rise,color,compact){
  const {face,box,panel}=body;
  const edge=w/2+.076,front=depth+.416,peak=y+rise,angle=Math.atan2(rise,w*.5);
  const span=Math.hypot(w*.5,rise);
  for(const s of [-1,1]){
    // Each street-facing gable has its own braces and projecting bargeboard.
    panel(ink,x+s*w*.25,y+rise*.5,front+.006,span+.32,.21,-s*angle);
    panel(oak,x+s*w*.25,y+rise*.5+.032,front+.018,span+.34,.069,-s*angle);
    panel(beam,x+s*w*.239,y+rise*.228,depth+.221,span*.445,.123,-s*angle);
    const e=x+s*edge;
    face(color,[x,peak,-front],[x,peak,front],[e,y-.11,front],[e,y-.11,-front],-.74);
    const steps=compact?4:8;
    for(let i=1;i<steps;i++){
      const line=(i/steps)*edge,b=x+s*line,v=peak-(rise+.11)*i/steps;
      trim.face(beam,[b,v+.023,-front],[b,v+.023,front],[b+s*.052,v-.043,front],[b+s*.052,v-.043,-front],-.44);
    }
  }
  box(color,x,peak+.012,0,.259,.172,front*2+.06,-.93);
  const cx=x-w*.215;
  box(beam,cx,peak-.806,-.915,.522,2.47,.565);
  box(oak,cx,peak+.364,-.915,.654,.189,.682);
  box(ink,cx,peak+.497,-.915,.561,.084,.594,-.73);
}

function windowBox(body,trim,x,y,z,shutter,index,compact){
  const {panel}=body;
  panel(ink,x,y,z,.942,1.358);
  panel(glass,x,y,z+.017,.795,1.191,0,.408+.437*(index%3!==1));
  // Cameo behind the muntins. 2 is a non-emitting silhouette; all its
  // pieces breathe together, including the book, clear of the frame.
  if(index%5===4){
    const u=x-.158,v=y-.149,q=z+.024,c=0x3d2530;
    trim.panel(c,u,v-.24,q,.295,.296,0,2);
    trim.panel(c,u,v-.021,q,.119,.11,0,2);
    trim.face(c,[u-.141,v-.102,q],[u-.067,v-.033,q],[u+.059,v-.033,q],[u+.148,v-.102,q],2);
    for(let j=0;j<9;j++){
      const a=j*PI*2/9,b=(j+1)*PI*2/9;
      trim.face(c,[u,v+.114,q],[u+.122*cos(a),v+.114+.143*sin(a),q],[u+.122*cos(b),v+.114+.143*sin(b),q],null,2);
    }
    trim.panel(c,u-.1,v+.184,q,.092,.087,.67,2);
    trim.panel(c,u+.105,v+.093,q,.072,.066,.71,2);
    trim.panel(c,x+.054,v-.174,q,.233,.094,-.45,2);
    trim.panel(c,x+.189,v-.134,q,.218,.151,.417,2);
    trim.panel(honey,x+.195,v-.073,q+.001,.225,.021,.417,2);
  }
  panel(ivory,x,y,z+.033,.049,1.194);
  panel(ivory,x,y+.118,z+.033,.796,.056);
  for(const s of [-1,1]){
    const u=x+s*.661;
    panel(shutter,u,y,z+.012,.344,1.254);
    trim.panel(ink,u,y+.409,z+.024,.325,.069);
    trim.panel(ink,u,y-.411,z+.024,.325,.069);
    if(!compact)trim.panel(honey,u,y,z+.027,.806,.037,s*1.194);
  }
  trim.box(ivory,x,y-.691,z+.044,1.134,.105,.231,-.4);
  planter(trim,x,y-.732,z+.228,1.109,compact?3:5,index);
}

function shop(body,trim,x,w,shutter,stripe,index,compact){
  const {panel,box}=body,z=depth+.019;
  const left=x-w*.283,right=x+w*.15;
  if(trim.relief('Sign',left+.04,2.516,z+.278))
    trim.relief(index%2===0?'Florist':index%4===1?'Coffee':'Bread',left+.04,2.516,z+.278);
  // Recessed panel door, bakery display lights and alternating canvas stripes.
  panel(ink,left,1.149,z,1.279,2.312);
  panel(shutter,left,1.092,z+.011,1.084,2.111);
  panel(glass,left,1.5,z+.028,.805,.94,0,.728);
  panel(honey,left,1.532,z+.057,.784,.048);
  panel(honey,left,1.527,z+.057,.049,.933);
  trim.diamond(brass,left+.374,.954,z+.093,.072);
  trim.panel(beam,left,.511,z+.041,.779,.55);
  trim.panel(shutter,left,.511,z+.048,.696,.465);
  box(stone,left,.105,z+.284,1.415,.195,.552);
  const wall=w*.523;
  box(beam,right,1.393,z+.029,wall,1.685,.202);
  panel(glass,right,1.375,z+.142,wall-.151,1.419,0,.91);
  for(let j=-1;j<2;j++)panel(oak,right+j*wall/4,1.375,z+.168,.071,1.429);
  panel(beam,right,1.622,z+.176,wall-.163,.079);
  trim.box(honey,right,.595,z+.124,wall+.144,.152,.425);
  if(index%2===0)planter(trim,right,.754,z+.374,wall*.91,compact?5:9,index);
  else if(!trim.relief('Bakery',right,.676,z+.327)&&!compact)for(let j=-2;j<=2;j++){
    const u=right+j*.423;
    trim.box(oak,u,.84,z+.217,.331,.392,.211);
    trim.diamond(honey,u,.995,z+.216,.173,.103,.137);
  }
  const cloth=wall+.29,n=compact?7:11;
  for(let i=0;i<n;i++){
    const u=right+(i/n-.5)*cloth,v=right+((i+1)/n-.5)*cloth,col=i%2?ivory:stripe;
    body.face(col,[u,2.535,z+.011],[v,2.535,z+.011],[v,2.142,z+.952],[u,2.142,z+.952],-.095);
    panel(col,(u+v)*.5,2.054,z+.952,v-u,.176,0,3);
    trim.face(col,[u,1.966,z+.952],[(u+v)*.5,1.866,z+.952],[v,1.966,z+.952],null,3);
  }
  trim.box(ink,left-.635,2.367,z+.266,.069,.088,.591);
  trim.box(brass,left-.635,2.144,z+.54,.226,.359,.216,1.29);
  trim.box(ink,left-.635,2.36,z+.54,.342,.104,.304);
  trim.box(ink,left-.635,1.929,z+.54,.269,.084,.263);
}

// A return window, trailing geraniums and a timber lattice carry the
// street-front colours around the ends of a row, visible from the bridge.
function corner(body,trim,x,w,side,height,color,compact){
  const u=x+side*(w/2+.039);
  const front=(z,y,wide,tall,offset,col,light=0)=>{
    const a=u+side*offset;
    body.face(col,[a,y-tall*.5,z-wide*.5],[a,y-tall*.5,z+wide*.5],[a,y+tall*.5,z+wide*.5],[a,y+tall*.5,z-wide*.5],light);
  };
  front(0,1.34,3.504,2.631,.002,stone);
  front(0,1.414,2.333,1.48,.046,beam);
  front(0,1.416,2.16,1.333,.059,glass,.606);
  front(0,1.713,2.157,.069,.078,honey);
  for(const side of [-1,1])front(side*.36,1.417,.061,1.339,.071,honey);
  body.box(color,u+side*.15,2.234,.017,.372,.249,2.521);
  trim.box(oak,u+side*.17,.806,0,.349,.235,2.42);
  const count=compact?5:10;
  for(let j=0;j<count;j++){
    const z=2.22*((j+.5)/count-.5);
    trim.diamond(j%2?leaf:green,u+side*.233,.964,z,.189,.164,1.754/count);
    trim.diamond(blossoms[j%4],u+side*.269,1.121+.064*sin(j*3),z,.117);
  }
  const n=compact?7:16;
  for(let j=0;j<n;j++){
    const y=height-(j+.4)*3.822/n;
    const z=1.638+.112*sin(j*1.76);
    trim.diamond(j%3?green:leaf,u,y,z,.19,3.85/n,.255);
    if(j%3===0)trim.diamond(blossoms[j%4],u+side*.133,y+.045,z+.143,.146);
  }
  for(const k of [-1,1]){
    const z=1.623*k;
    front(z,1.32,.209,2.64,.046,beam);
    for(let j=0;j<4;j++)front(z, .279+j*.64,.269,.261,.072,ivory);
  }
}

function terrace(body,x,w,compact,seed){
  const n=compact?4:7,stones=[0xdbaa82,0xc89b78,0xd7a880,0xe5bb94,0xdba884];
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const a=x-w/2+w*i/n,b=x-w/2+w*(i+1)/n;
    const z=depth+j*.741;
    body.face(stones[(seed+i*3+j*2)%stones.length],[a,.022,z],[a,.022,z+.741],[b,.022,z+.741],[b,.022,z],-.371);
  }
}

function maison(body,trim,x,w,index,compact,first,last){
  const [paint,shutter,stripe,tile]=paints[index%paints.length];
  const floors=[2,1,2,2,1,2,1,2][index%8];
  const high=2.766+floors*2.313,rise=2.986+.325*cos(index*2);
  const {box,panel,face}=body;
  const front=depth+.184;
  terrace(body,x,w,compact,index);
  box(stone,x,1.36,0,w-.013,2.786,depth*2);
  box(paint,x,(high+2.67)*.5,0,w-.011,high-2.668,front*2);
  for(const s of [-1,1]){
    face(paint,[x-w/2,high,s*front],[x+w/2,high,s*front],[x,high+rise,s*front]);
    box(beam,x+s*(w/2-.097),1.344,0,.193,2.748,depth*2+.106);
    box(beam,x+s*(w/2-.088),(high+2.691)*.5,0,.175,high-2.674,front*2+.101);
    panel(beam,x,high+rise*.47,s*(front+.009),.172,rise*.942);
    // Narrow corner casements and cross braces on the exposed end walls.
    if((first&&s<0)||(last&&s>0)){
      corner(body,trim,x,w,s,high,shutter,compact);
      const side=x+s*(w/2+.013);
      for(let j=0;j<floors;j++){
        const y=3.921+j*2.313;
        for(const q of [-.903,.903]){
          box(beam,side,y,q,.063,1.395,.847);
          box(glass,side+s*.056,y,q,.073,1.229,.684,.455);
          box(ivory,side+s*.094,y,q,.042,1.224,.052);
          box(ivory,side+s*.094,y+.101,q,.042,.061,.693);
        }
      }
    }
  }
  for(let floor=0;floor<=floors;floor++){
    const y=2.766+floor*2.313;
    box(beam,x,y,0,w+.025,.192,front*2+.28);
    box(oak,x,y+.104,0,w+.031,.049,front*2+.309);
    if(floor===floors)continue;
    const cy=y+1.167;
    for(const s of [-1,1]){
      const u=x+s*w*.232;
      windowBox(body,trim,u,cy+.112,front+.039,shutter,index+2*floor+(s+1)/2,compact);
      // The rear faces the outer avenue, so keep timber and lights on both sides.
      panel(ink,u,cy,-front-.021,.967,1.344);
      panel(glass,u,cy,-front-.043,.795,1.174,0,.46);
      panel(ivory,u,cy,-front-.064,.051,1.171);
      panel(ivory,u,cy+.11,-front-.067,.801,.049);
      panel(beam,x+s*w*.43,cy,front+.012,2.332,.119,-s*1.371);
      panel(beam,x+s*w*.43,cy,-front-.014,2.332,.119,-s*1.371);
      trim.box(beam,x+s*w*.299,y-.231,front+.019,.164,.335,.197);
    }
    for(const s of [-1,1])panel(beam,x,cy,front+.008,2.307,.109,s*1.324);
    panel(beam,x,cy,-front-.018,.147,2.27);
  }
  panel(beam,x,1.105,-depth-.03,1.303,2.232);
  panel(shutter,x,1.072,-depth-.062,1.128,2.075);
  windowBox(body,trim,x,high+1.048,front+.047,shutter,index+2,compact);
  roof(body,trim,x,w,high,rise,tile,compact);
  shop(body,trim,x,w,shutter,stripe,index,compact);
}

function bistro(batch,x,z,stripe,compact){
  const {box,face,diamond}=batch;
  box(beam,x,.517,z,.134,.97,.134);
  box(honey,x,.945,z,.937,.098,.868);
  box(ivory,x,1.009,z,.502,.051,.867);
  box(stripe,x,1.155,z-.127,.136,.288,.126);
  for(const s of [-1,0,1]){
    diamond(leaf,x+.111*s,1.249,z-.12,.086,.053,.041);
    diamond(s===0?0xffbf47:0xff4877,x+.079*s,1.363-.079*s*s,z-.115,.092);
  }
  const china=batch.relief('Bistro',x,0,z);
  if(!china){
    box(ivory,x+.049,1.063,z+.211,.251,.055,.223);
    box(oak,x+.049,1.14,z+.211,.185,.107,.166);
    box(ivory,x+.049,1.203,z+.211,.193,.047,.164);
    diamond(0xcf2754,x+.049,1.261,z+.211,.061,.072,.062);
  }
  for(const s of [-1,1]){
    const u=x+s*.824;
    for(const k of [-1,1])box(beam,u,.31,z+k*.207,.393,.556,.09);
    box(oak,u+.212*s,.871,z,.084,.61,.462);
    box(stripe,u,.591,z,.541,.119,.542);
    box(stripe,u+s*.225,.989,z,.119,.232,.517);
    if(!china){
      const mug=x+.304*s;
      box(stripe,mug,1.012,z+.018,.237,.043,.23);
      box(ivory,mug,1.104,z+.018,.162,.147,.161);
      box(ink,mug,1.181,z+.018,.134,.012,.134);
      box(ivory,mug+s*.083,1.117,z+.018,.085,.075,.034);
    }
    if(!compact)for(let i=-1;i<2;i++)box(ivory,u+s*.225,.997,z+.146*i,.127,.227,.055);
  }
  box(oak,x,1.893,z-.372,.078,1.941,.089);
  const peak=[x,3.222,z-.372],point=i=>[x+cos(i*PI/6)*1.364,2.679,z-.372+sin(i*PI/6)*1.364];
  for(let j=0;j<12;j++){
    const u=point(j),v=point(j+1),col=j%2?stripe:ivory;
    face(col,u,peak,v);
    face(col,u,v,[v[0],2.53,v[2]],[u[0],2.53,u[2]]);
    if(!compact)diamond(brass,u[0],2.529,u[2],.04,.093,.04);
  }
  diamond(brass,x,3.275,z-.372,.124);
  // A hand-lettered coffee pot and chalk strokes on a sandwich board.
  const u=x-1.282,v=z+.588;
  for(const s of [-1,1])box(oak,u+s*.273,.508,v,.072,.922,.105);
  box(honey,u,.617,v,.619,.774,.107);
  batch.panel(0x19383b,u,.617,v+.058,.521,.691);
  batch.panel(ivory,u,.704,v+.068,.211,.126);
  batch.panel(ivory,u+.106,.708,v+.068,.11,.057);
  batch.panel(brass,u,.617,v+.068,.285,.026);
  for(const s of [-1,1]){
    batch.panel(ivory,u+.045*s,.834,v+.068,.017,.083,.199);
    batch.panel(ivory,u,.449+s*.044,v+.068,.31+s*.057,.023);
  }
}

function bunting(batch,west,east,z,slant){
  const {box,face,diamond}=batch;
  const point=t=>[west+(east-west)*t,5.86-1.41*sin(PI*t),z+slant*t];
  for(const t of [0,1]){
    const [x,y,v]=point(t);
    box(ink,x,y*.5,v,.096,y,.096);
    diamond(brass,x,y+.056,v,.17,.311,.17);
  }
  const n=22,colours=[0xcb3046,ivory,0x198880,brass];
  for(let j=0;j<n;j++){
    const a=point(j/n),b=point((j+1)/n),[x,y,v]=point((j+.5)/n);
    face(ink,a,b,[b[0],b[1]-.034,b[2]],[a[0],a[1]-.034,a[2]]);
    if(j%2===0)diamond(ivory,x,y-.145,v,.111,.155,.111,1.831);
    else face(colours[((j-1)/2)%4],point((j+.094)/n),point((j+.906)/n),[x,y-.602,v+.076],null,.099);
  }
}

function towpaths(batch,points,compact,lamps){
  const {box,face,diamond}=batch;
  for(const s of [-1,1]){
    let previous;
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[Math.max(i-1,0)],r=points[Math.min(i+1,points.length-1)];
      const factor=s/Math.hypot(q.x-r.x,q.z-r.z),dx=(q.z-r.z)*factor,dz=(r.x-q.x)*factor;
      const at=(rad,y)=>[p.x+dx*rad,y,p.z+dz*rad];
      const strip=[3.51,3.767,4.602,5.435,6.29,6.536].map(t=>at(t,.032));
      if(previous){
        for(let j=0;j<5;j++){
          const color=j===0||j===4?(i%2?0xb68468:0xead1a6):
            [0xd2ac8a,0xe0b892,0xc99d79,0xceaa88,0xd7a888][(i+3*j)%5];
          face(color,previous[j],previous[j+1],strip[j+1],strip[j],-.426);
        }
      }
      previous=strip;
      // Clusters hug the inside of the walk, leaving stair approaches clear.
      if(i<8||i>152||[43,80,117].some(v=>Math.abs(v-i)<6))continue;
      const [x,,z]=at(3.954,0);
      if((i+s*4)%16===0){
        lamps.push([x,z,4.6]);
        box(ink,x,1.217,z,.124,2.431,.124);
        box(beam,x,.275,z,.303,.55,.303);
        box(brass,x,2.287,z,.399,.092,.399);
        box(ivory,x,2.611,z,.354,.562,.354,1.584);
        for(const side of [-1,1])box(ink,x+side*.178,2.607,z,.045,.552,.407);
        box(ink,x,2.929,z,.544,.105,.544);
        diamond(ink,x,3.047,z,.341,.241,.341);
        diamond(brass,x,3.306,z,.102);
      }else if((i+s*2)%7===0){
        box(stone,x,.423,z,.534,.767,.534);
        box(honey,x,.832,z,.644,.099,.644);
        for(let j=0;j<(compact?3:6);j++){
          const u=x+.302*cos(j*2.1),v=z+.269*sin(j*2.1);
          diamond(j%2?leaf:green,u,.986,v,.269,.273,.246);
          diamond(blossoms[(j+i)%4],u,1.144+.08*cos(j),v,.137);
        }
      }
    }
  }
}

// All pools use the shared soft stamp in one additive pass. No scene
// lights or reflection pass are needed, even with all the shops lit.
function lanternPools(T,parent,glow,lamps){
  const mat=new T.MeshBasicMaterial({map:glow,blending:T.AdditiveBlending,color:0xff9f48,
    transparent:true,opacity:0,depthWrite:false});
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,lamps.length),m=new T.Matrix4();
  const scale=new T.Vector3();
  for(let i=0;i<lamps.length;i++){
    const [x,z,size]=lamps[i];
    m.makeRotationX(-PI/2).scale(scale.set(size,size,1)).setPosition(x,.047,z);
    mesh.setMatrixAt(i,m);
  }
  mesh.name='QuayLamplight'; parent.add(mesh);
  return mesh;
}

// Project only the built facades onto the two ends of each water row once.
// The river shader breaks up the reflection. No mirror camera or target.
function reflectQuays(T,water,houses){
  const p=water.attributes.position,left=new T.BufferAttribute(new Float32Array(p.count*3),3);
  const right=new T.BufferAttribute(new Float32Array(p.count*3),3),color=new T.Color();
  for(let i=0;i<p.count;i+=2){
    for(const side of [0,1]){
      const k=i+side,u=p.getX(k),v=p.getZ(k);
      let nearest=8,match;
      for(const h of houses){
        const x=u-h.x,z=v-h.z,d=x*h.s+z*h.c;
        if(d<=0||d>nearest||Math.abs(x*h.c-z*h.s)>h.half+.47)continue;
        nearest=d;match=h;
      }
      if(!match)continue;
      color.setHex(match.color);
      const a=side?right:left;
      for(let j=i;j<i+2;j++)a.setXYZ(j,color.r,color.g,color.b);
    }
  }
  water.setAttribute('leftQuay',left);water.setAttribute('rightQuay',right);
}

export function createPetiteVenise(T,{scene,material,compact,curve,night,snow,dusk,glow,free,block,water,reduced,colliders}){
  const time={value:0},paint=riverPaint(T,material,night,snow,dusk,time),lamps=[],mugs=[];
  const body=paintBatch(T),trim=paintBatch(T),houses=[];
  const shores=new T.Group();shores.name='PetiteVenise';scene.add(shores);
  const points=curve.getSpacedPoints(160);
  towpaths(body,points,compact,lamps);
  bunting(body,-126.63,-114.52,58.08,2.23);
  bunting(body,-126.47,-114.39,-61.34,1.85);
  bunting(body,-141.17,-127.57,-17.51,-2.31);
  body.mesh(shores,'CanalQuays',paint);
  for(const [cx,cz,a,count,w,start] of rows){
    const c=cos(a),s=sin(a),half=w*.5;
    const sites=Array.from({length:count},(_,i)=>{
      const offset=(i-(count-1)*.5)*w;
      const x=cx+offset*c,z=cz-offset*s;
      return free(x,z,half)?{x,z}:null;
    });
    for(let i=0;i<count;i++){
      if(!sites[i])continue;
      const {x,z}=sites[i],id=start+i;
      const group=new T.Group();
      group.name='AlsaceHouse';group.position.set(x,0,z);group.rotation.y=a;shores.add(group);
      maison(body,trim,0,w,id,compact,!sites[i-1],!sites[i+1]);
      const cafe=(cx===-141.9||cx===-115.3||(cx===-111.03&&i===3)||(cx===-130.6&&i===2));
      if(cafe){
        bistro(trim,.243,3.422,paints[id%8][2],compact);
        for(const k of [-1,1]){
          const u=.243+.304*k;
          mugs.push({x:x+u*c+3.44*s,y:1.181,z:z+3.44*c-u*s,phase:x+z+k,width:.042,
            alpha:.661,height:.504,drift:.06,range:compact?13:19});
        }
      }
      body.mesh(group,'AlsaceTimber',paint,true);
      const details=trim.mesh(group,'AlsaceFlowers',paint);
      lamps.push([x+s*3.077,z+c*3.077,6.15]);
      block(x,z,a,half,houses.length,cafe);
      houses.push({group,details,x,z,c,s,half,color:paints[id%8][0]});
    }
  }
  const pools=lanternPools(T,shores,glow,lamps);
  reflectQuays(T,water,houses);
  const studio=createQuayStudio(T,{parent:shores,compact,points,material,colliders});
  const steam=reduced?null:vapour(T,shores,mugs,compact);
  function update(camera,rider,seconds,paused){
    const eye=camera.position;
    if(!paused&&!reduced)time.value=seconds;
    studio.update(camera,time.value,paused);
    if(steam)steam.mesh.visible=!paused&&eye.x< -86;
    if(steam?.mesh.visible)steam.update(time.value,camera,1,false);
    pools.material.opacity=.514*Math.max(night.value,dusk.value*.79);
    pools.visible=pools.material.opacity>.005;
    for(const h of houses){
      const dx=eye.x-h.x,dz=eye.z-h.z,d2=dx*dx+dz*dz;
      h.details.visible=d2<(compact?33:54)**2;
      let clear=true;
      if(rider&&d2<729){
        const vx=eye.x-rider.x,vz=eye.z-rider.z;
        const f=Math.max(0,Math.min(1,(dx*vx+dz*vz)/(vx*vx+vz*vz||1)));
        const u=dx-f*vx,v=dz-f*vz;
        clear=Math.abs(u*h.c-v*h.s)>h.half+.95||Math.abs(u*h.s+v*h.c)>depth+1.1;
      }
      h.group.visible=clear;
    }
  }
  function release(){
    studio.release();
    shores.traverse(node=>node.geometry?.dispose());
    steam?.mesh.material.dispose();
    pools.material.dispose();
    paint.dispose();
    scene.remove(shores);
  }
  return {update,release};
}
