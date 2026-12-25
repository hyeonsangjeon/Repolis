// Six avenues cross five ring roads. Fit each stopping place to real, current
// lots. A crossing underneath a house gets a curved path to its garden gate.
import {workshop} from './fairground.js?v=1';

const {PI,sin,cos,hypot,atan2,abs}=Math,turn=2*PI;
const tile=[0xd2a373,0xf1c68c,0xffddae,0xedbb86,0xffe6c3];
const ink=0x224d50,honey=0xf4b046,cream=0xffe7b3,walnut=0x793e2b;

export function surveyLanes(rings,lots,compact,open,random,shelters=[]){
  const courts=[],bends=[],fields=[],fringes=[],signs=[],trails=[];
  const houses=lots.filter(b=>Number.isFinite(b._x)&&b._yard>0);
  const vacant=(x,z,r)=>houses.every(h=>(x-h._x)**2+(z-h._z)**2>(h._yard+r)**2);
  const free=(x,z,r)=>vacant(x,z,r)&&open(x,z,r);
  const byRoad=(x,z,r)=>{
    const d=hypot(x,z);
    if(rings.some(o=>abs(o.r-d)<2.98+r))return true;
    const a=atan2(z,x);
    return d<163&&abs(sin(a-PI/3*Math.round(a*3/PI))*d)<2.82+r;
  };
  function onPath(x,z,r){
    return bends.some(points=>{
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z;
        const t=Math.min(1,Math.max(0,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
        if((a.x+t*dx-x)**2+(a.z+t*dz-z)**2<(r+1.1)**2)return true;
      }
      return false;
    });
  }
  const limit=compact?183:295;
  function room(x,z,r){
    return !byRoad(x,z,r)&&free(x,z,r)&&!onPath(x,z,r)&&!trails.some(t=>t.some(([u,v])=>(x-u)**2+(z-v)**2<(r+.92)**2))&&
      !fields.some(f=>(f.x-x)**2+(f.z-z)**2<(r+f.r)**2);
  }
  // Choose the nearer walk from the two bench-free sides of each shelter.
  for(const [x,z] of shelters){
    let best=null;
    for(const side of [-1,1])for(const slant of [0,.38,-.38,.75,-.75]){
      const trail=[];
      for(let k=0;k<21;k++){
        const distance=3.55+k*.78;
        const bend=slant*(distance-3.55)+.41*sin(k*.52);
        const u=x+bend,v=z+distance*side;
        if(!vacant(u,v,.73))break;
        if(byRoad(u,v,.05)){
          if(!best||best.length>trail.length)best=trail;
          break;
        }
        trail.push([u,v,atan2(slant+.213*cos(k*.52),side)]);
      }
    }
    if(best?.length)trails.push(best);
  }
  for(const b of houses){
    const d=hypot(b._x,b._z);
    if(d<40||d>151)continue;
    const angle=atan2(b._z,b._x),size=b._yard;
    // A stone crescent meets the incoming street just inside the kerb.
    const span=Math.asin((size+2.3)/d);
    for(const side of [-1,1]){
      const steps=compact?12:17,band=[];
      for(let j=0;j<=steps;j++){
        const t=sin(PI*.5*j/steps),a=angle+side*span*t;
        const r=d-(size+1.3)*Math.sqrt(Math.max(0,1-t*t));
        const x=r*cos(a),z=r*sin(a);
        if(!open(x,z,.62)||!vacant(x,z,.54))break;
        band.push({x,z});
      }
      if(band.length===steps+1)bends.push(band);
    }
  }
  for(let i=0;i<6;i++){
    const a=i*PI/3,s=sin(a),c=cos(a);
    for(let k=0;k<rings.length;k++){
      const d=rings[k].r,x=d*c,z=d*s;
      if(!free(x,z,3.46))continue;
      courts.push({x,z,a,style:(i+k)%3});
      for(const u of [1,-1])for(const v of [-1,1]){
        const X=x+c*u*5.86-s*v*5.32,Z=z+s*u*5.86+c*v*5.32;
        if(fields.length>=limit*.34||!room(X,Z,1.85))continue;
        const yaw=atan2(x-X,z-Z);
        fields.push({x:X,z:Z,yaw,r:1.85,style:'bed',scale:.99});
        if(u===1&&v===(i%2?-1:1))signs.push({x:X,z:Z,yaw});
      }
    }
  }
  function planting(x,z,yaw,scale,style,cap=.78){
    const r=(style==='bed'?1.65:2.25)*scale;
    if(fields.length>=limit*cap||!room(x,z,r))return;
    fields.push({x,z,yaw,scale,style,r});
  }
  // A sheltered side garden, leaving the wide entrances and the sightline
  // between the two real seats open. The gate stones face the ring road.
  for(const [x,z] of shelters){
    for(const sign of [-1,1]){
      planting(x+sign*7.25,z+sign*.64,sign>0?-PI/2:PI/2,.95,sign>0?'copse':'fence');
    }
  }
  // Alternate the planted side. Bias the longer stretches towards two trees
  // of different heights so the view opens between groups, even in winter.
  for(const {r} of rings){
    const n=Math.round(turn*r/(compact?13.4:10.1));
    for(let j=0;j<n;j++){
      const a=(j+random()*.72)*turn/n,side=j%2?-1:1,d=r+side*(5.36+random()*1.78);
      planting(cos(a)*d,sin(a)*d,-a-side*PI/2,.76+.33*random(),j%4===0?'bed':j%3?'copse':'fence',.615);
    }
  }
  for(let i=0;i<6;i++){
    const a=i*PI/3,s=sin(a),c=cos(a);
    for(let j=0;j<14;j++){
      const d=23+j*10,side=(i+j)%2?1:-1;
      planting(c*d-s*side*5.62,s*d+c*side*5.62,-a+(side>0?PI:0),.85+random()*.19,j%3?'bed':'fence');
    }
  }
  // Keep generous clearings. Additional groves occupy the middle of empty
  // blocks, not porches, marked walks, or the spokes of the central plaza.
  for(let j=0;j<1180&&fields.length<limit;j++){
    const a=turn*random(),d=44+129*Math.sqrt(random());
    const x=cos(a)*d,z=sin(a)*d;
    if(fields.some(f=>(x-f.x)**2+(z-f.z)**2<71))continue;
    planting(x,z,-a,.93+random()*.58,j%6===0?'fence':'copse',1);
  }
  for(let j=0;j<(compact?225:420);j++){
    const a=j*2.4,d=36+132*random(),x=cos(a)*d,z=sin(a)*d;
    if(room(x,z,.67))fringes.push([x,z,.59+.51*random(),a]);
  }
  return {courts,bends,fields,fringes,signs,trails,shelters};
}

// A single indexed strip for all connecting paths. One flat mesh shares the
// town's light and shadow response. No transparent layers or new texture.
function paving(T,plan,group,material,compact){
  const pos=[],colors=[],indices=[],tone=new T.Color();
  function vert(x,y,z,color){
    tone.setHex(color);
    colors.push(tone.r,tone.g,tone.b);
    return pos.push(x,y,z)/3-1;
  }
  function tileFace(a,b,c,d){
    if((pos[3*b]-pos[3*a])*(pos[3*c+2]-pos[3*a+2])>(pos[3*c]-pos[3*a])*(pos[3*b+2]-pos[3*a+2])){
      indices.push(a,c,b);if(d!=null)indices.push(c,a,d);
    }else{indices.push(a,b,c);if(d!=null)indices.push(a,c,d);}
  }
  for(const band of plan.bends){
    let last;
    for(let i=0;i<band.length;i++){
      const left=band[Math.max(i-1,0)],right=band[Math.min(i+1,band.length-1)];
      const p=band[i],a=atan2(right.z-left.z,right.x-left.x);
      const edge=(w,col)=>vert(p.x-sin(a)*w,.0112,p.z+cos(a)*w,col);
      // The radial avenue sits just above these paths at the join.
      const v=[edge(-1.06,0xb9987a),edge(-.91,0xffe2b8),edge(.91,0xffe2b8),edge(1.06,0xb9987a)];
      if(last){
        for(let j=0;j<3;j++)tileFace(last[j],last[j+1],v[j+1],v[j]);
        const slabs=compact?2:3;
        const lerp=(u,t,col)=>{
          const x0=pos[last[1]*3]*(1-u)+pos[last[2]*3]*u,z0=pos[last[1]*3+2]*(1-u)+pos[last[2]*3+2]*u;
          const x1=pos[v[1]*3]*(1-u)+pos[v[2]*3]*u,z1=pos[v[1]*3+2]*(1-u)+pos[v[2]*3+2]*u;
          return vert(x0+(x1-x0)*t,.0116,z0+(z1-z0)*t,col);
        };
        for(let j=0;j<slabs;j++){
          const a=(j+.034)/slabs,b=(j+.964)/slabs,col=tile[(i*3+j*2)%5];
          tileFace(lerp(a,.052,col),lerp(b,.052,col),lerp(b,.945,col),lerp(a,.945,col));
        }
      }
      last=v;
    }
  }
  // Irregular, chamfered flagstones set in pairs lead to the two benches.
  for(const trail of plan.trails)trail.forEach(([x,z,a],j)=>{
    const c=cos(a),s=sin(a);
    for(const side of [-1,1]){
      const width=.465+sin(j*1.84)*.093*side,t=side*(.961-width);
      const k=vert(x+c*t,.025,z-s*t,tile[(j+side+5)%5]);
      for(let i=0;i<8;i++){
        const b=(i+.5)*PI/4,u=width*Math.sign(cos(b))*Math.min(1,abs(cos(b))*2);
        const v=.37*Math.sign(sin(b))*Math.min(1,abs(sin(b))*2);
        vert(x+c*(t+u)+s*v,.021,z-s*(t+u)+c*v,i%3?tile[(j+side+5)%5]:0xd6a976);
      }
      for(let i=0;i<8;i++)tileFace(k,k+1+i,k+1+(i+1)%8);
    }
  });
  for(const {x,z,a,style} of plan.courts){
    const main=[0x24716b,0x295068,0x9d4938][style],leaf=[0x63aaa0,0x75a6ae,0xc17243][style];
    const at=(r,t,h,color)=>vert(x+cos(t+a)*r,h,z+sin(t+a)*r,color);
    const ring=(r,R,n,h,brush)=>{
      for(let i=0;i<n;i++){
        const u=i*turn/n,v=(i+1)*turn/n,color=brush(i);
        tileFace(at(r,u,h,color),at(R,u,h,color),at(R,v,h,color),r?at(r,v,h,color):null);
      }
    };
    ring(0,3.94,48,.019,()=>0xad7755);
    ring(3.38,3.87,48,.022,i=>tile[i%5]);
    ring(3.15,3.38,48,.024,i=>i%3?main:cream);
    ring(3.06,3.15,48,.026,()=>honey);
    ring(1.65,3.06,48,.025,i=>i%2?0xf5dbb3:0xefd0a8);
    ring(0,1.72,32,.027,()=>ink);
    ring(.13,1.58,32,.029,i=>i%4?main:leaf);
    // Glazed leaf pairs form an eight-point wind rose, with gold veins.
    for(let i=0;i<16;i++){
      const t=i*PI/8,r=i%2?2.71:2.97,b=i%2?2.06:1.76;
      const base=at(b,t,.031,ink),tip=at(r,t,.031,honey);
      tileFace(base,at(2.4,t-.126,.031,main),tip);
      tileFace(base,tip,at(2.4,t+.126,.031,leaf));
      const p=at(.19,t,.033,cream),q=at(i%2?.94:1.53,t,.033,i%2?honey:cream);
      tileFace(p,at(.59,t-.187,.033,honey),q);
      tileFace(p,q,at(.59,t+.187,.033,0xfff8db));
    }
    ring(0,.27,12,.036,()=>honey);
  }
  if(!pos.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const path=new T.Mesh(geo,material);
  path.receiveShadow=true;path.name='Limestone and enamel';group.add(path);
}

// Three reusable planted borders. Evergreen cushions are low enough to see
// across from the saddle; the taller shapes use the foliage cutaway shader.
function border(put,style,compact){
  const fence=style==='fence',bed=style==='bed';
  if(fence){
    // A cornflower-blue nest box on the taller cedar post.
    put('box',walnut,-1.51,1.38,0,.119,1.032,.127);
    put('box',0x278997,-1.51,1.89,0,.473,.537,.428);
    put('tube',0x342422,-1.51,1.938,.223,.117,.062,.117,0,PI/2);
    put('box',cream,-1.51,1.772,.302,.07,.069,.203);
    for(const side of [-1,1])put('box',0xc44a24,-1.51+side*.156,2.213,0,.431,.093,.616,-side*.559);
    put('box',honey,-1.51,1.623,0,.572,.087,.537);
    // Cedar logs: pale end grain peeps out on the visitor's side.
    for(let j=0;j<3;j++){
      const x=.62+(j===1?.412:j===2?.211:0),y=j===2?.576:.207;
      put('tube',0x783e24,x,y,.62,.224,1.17,.224,0,PI/2);
      put('tube',0xe8a55b,x,y,1.209,.17,.015,.17,0,PI/2);
    }
    for(const x of [-1.51,0,1.51]){
      put('box',walnut,x,.492,0,.162,.99,.176);
      put('box',0xcc8640,x,.93,0,.224,.11,.231);
      put('cap',0x344f48,x,1.083,0,.178,.239,.178);
    }
    for(const y of [.39,.756])put('box',0xab6235,0,y,.018,3.12,.126,.119);
  }
  if(bed){
    for(let j=-2;j<=2;j++){
      const a=j*.276;
      put('box',tile[j+2],sin(a)*2.13,.123,cos(a)*2.13-1.4,.565,.252,.261,0,0,a);
    }
  }
  const bunches=compact?3:5;
  for(let i=0;i<bunches;i++){
    const t=i/(bunches-1)-.5,x=t*(fence?3.1:2.37);
    const z=(fence?.37:bed?-.14:.61)+.18*cos(i*2.31);
    const s=(.55+.156*sin(i*2.06))*(1-t*t*.67);
    put('bead',i%2?0x34795c:0x1b5346,x,s*.51,z,s*1.33,s,s*1.19);
    put('bead',i%2?0x729347:0x528655,x-.04,s*1.07,z+.052,s*.91,s*.61,s*.86);
    for(let j=0;j<(compact?3:6);j++){
      const a=j*2.4+i*1.15;
      const u=x+sin(a)*s*.72,w=z+.618*s*cos(a);
      const h=s*1.46+(j%3)*.066;
      const tint=fence?0xe63b48:bed?[0xffb839,0xffedef,0xf2675a][i%3]:0xe85348;
      put('gem',tint,u,h,w,.114,.119,.12);
      if(!compact&&bed)put('gem',0xffcb40,u,h+.062,w+.04,.059);
    }
  }
  // Slender purple flower spikes and the last tawny seed heads.
  for(let i=0;i<(compact?3:6);i++){
    const x=sin(i*2.41)*.251+(bed?-.9:fence?-1.32:1.27),z=cos(i*2.41)*.173+.585,h=.54+.216*cos(i*2.35);
    put('gem',0x73833d,x,h*.48,z,.041,h*.615,.073,.19*sin(i));
    put('gem',bed?0xbd8bed:0xe5b255,x-.077*sin(i),h+.098,z,.089,.174,.09,.257*sin(i));
  }
}

function marker(put){
  put('box',0x693927,0,1.29,0,.176,2.5,.176);
  put('box',ink,0,2.382,0,.267,.197,.255);
  put('gem',honey,0,2.62,0,.174,.234,.167);
  for(const side of [-1,1]){
    const y=1.842+.23*side,col=side>0?0x155952:0xa93e29;
    put('box',col,0,y,.158,1.386,.347,.14);
    put('box',col,.686*side,y,.158,.247,.247,.134,PI/4);
    for(const face of [.079,.234]){
      put('box',cream,.076*side,y,face,.894,.042,.023);
      for(const k of [-1,1])put('box',cream,.48*side,y+.046*k,face,.24,.049,.027,-.517*k*side);
      put('box',honey,-.543*side,y,face,.149,.149,.03,PI/4);
    }
  }
}

function grow(poses,T,group,geometry,mat,name,shade=false){
  if(!poses.length)return;
  const mesh=new T.InstancedMesh(geometry,mat,poses.length),pose=new T.Object3D();
  poses.forEach(([x,z,scale,angle],i)=>{
    pose.position.set(x,shade?.032:0,z);pose.rotation.y=angle;pose.scale.setScalar(scale);
    pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
  });
  mesh.name='Wayside_'+name;mesh.receiveShadow=!shade;
  mesh.computeBoundingSphere();group.add(mesh);
}

// The island and the loose stones share a vertex-coloured material in the
// factory. Give both sets of positions a colour attribute so lighting works
// even if a preceding draw used a different vertex layout.
function rootGarden(T,hero,compact,kit,group,material){
  const {ground,rocks}=hero.ground,moss=new T.Color(0x758444);
  hero.materials.ground.color.setHex(0xffffff);
  for(const mesh of [ground,rocks]){
    const g=mesh.geometry,attr=g.attributes.position,paint=new T.Color(),colors=new Float32Array(attr.count*3);
    for(let i=0;i<attr.count;i++){
      const x=attr.getX(i),z=attr.getZ(i);
      paint.setHex(mesh===rocks?0xffffff:attr.getY(i)<0?0x765039:0x965531);
      if(mesh===ground&&attr.getY(i)>0)paint.lerp(moss,Math.min(1,hypot(x,z)/5.6));
      paint.multiplyScalar(.96+.13*sin(6.3*x+2*z)).toArray(colors,3*i);
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3));
  }
  ground.updateWorldMatrix(true,false);
  const m=ground.matrixWorld.elements,x=m[12],z=m[14],rx=5.7*m[0],rz=5.7*m[10],y=m[13]+.21*m[5];
  const {put}=kit,n=compact?52:78;
  for(let i=0;i<n;i++){
    const a=i*turn/n,c=cos(a),s=sin(a),u=x+c*rx,v=z+s*rz;
    const yaw=atan2(-rz*c,-rx*s);
    const w=turn/n*hypot(s*rx,c*rz);
    put('box',tile[(i*3)%5],u,y*.48,v,w*.995,y*1.02,.612,0,0,yaw);
    put('box',i%3?0xeac493:cream,u,y+.036,v,w*.975,.126,.679,0,0,yaw);
    if(i%4===0)put('box',0xcd8b39,u+.354*c,y*.56,v+.354*s,.186,.19,.062,PI/4,0,yaw);
    const h=.39+.135*sin(a*7);
    if(cos(5*a)<-.65)continue;
    const X=u-c*.78,Z=v-s*.78;
    put('bead',i%2?0x236049:0x466831,X,y+.121,Z,.693,h,.665);
    for(let j=0;j<(compact?2:4);j++)put('gem',j%2?0xffb329:0xffe9bb,
      X+.366*cos(i+j*2.4),y+h+.073,Z+.364*sin(i+j*2.4),.133,.166,.116);
    if(i%3===1){
      const k=.63+.135*cos(i*.944);
      put('bead',0x4e773e,x+c*rx*k,y+.03,z+s*rz*k,.861,.148,.531);
      for(let j=0;j<(compact?3:6);j++){
        const a=j*2.411+i;
        put('gem',j%2?0xffb94c:0xfef3da,x+c*rx*k+.493*cos(a),y+.188,z+s*rz*k+.38*sin(a),.105,.177,.102);
      }
    }
    if(i%8===0){
      put('box',ink,u,y+.265,v,.241,.47,.239);
      put('taper',0x1ffcf61,u,y+.637,v,.176,.394,.176);
      put('cap',0x24504c,u,y+.95,v,.29,.236,.29);
    }
  }
  kit.batch(group,'Archive herb garden',material);
}

export function createCountryLanes(T,{scene,plan,material,garden,hero,compact,shadow}){
  const group=new T.Group();group.name='CountryLanes';
  const kit=workshop(T,compact),poses={bed:[],fence:[],copse:[],olive:[],cypress:[],verge:[],shade:[]};
  paving(T,plan,group,material,compact);
  for(const [x,z] of plan.shelters)for(const side of [-1,1]){
    // A narrow ribbon of boxwood, crocuses and pebbles hugging just the
    // sides of the octagon. Do not turn the edge into another closed ring.
    for(let j=-3;j<=3;j++){
      const a=j*.322+side*.14,u=x+cos(a)*side*4.19,v=z+sin(a)*side*4.19;
      const s=.62+.165*sin(3.53*j+side);
      kit.put('bead',j%2?0x33684d:0x285d50,u,.162,v,s*1.28,s*.67,s*1.32);
      kit.put('bead',0x618451,u+.201*side,.345,v+.13,s*.88,s*.46,s*.91);
      for(let i=0;i<(compact?3:7);i++){
        const b=i*2.42+j;
        kit.put('gem',i%3===0?0xffcc55:j%2?0xfc7a79:0xffefc6,u+.451*cos(b),s*.62+.11,v+.432*sin(b),.14,.159,.147);
      }
      const r=5+.211*sin(a*6);
      kit.put('bead',j%2?0xa3998f:0xc5b49a,x+side*r*cos(a),.012,z+side*r*sin(a),s*.355,s*.215,s*.29);
    }
  }
  if(plan.shelters.length)kit.batch(group,'Pavilion crocuses',material);
  if(hero)rootGarden(T,hero,compact,kit,group,material);
  plan.fields.forEach(({x,z,scale:s,yaw,style},i)=>{
    poses[style].push([x,z,s,yaw]);poses.shade.push([x,z,1.825*s,0]);
    if(style!=='copse')return;
    const c=cos(yaw),v=sin(yaw);
    poses[i%3?'olive':'cypress'].push([x-.62*s*c,z+.62*s*v,s*(i%3?1.33:1.19),yaw]);
    if(!compact||i%2)poses[i%3?'cypress':'verge'].push([x+.88*s*c,z-.88*s*v,s*(i%3?.88:1.1),yaw+.49]);
  });
  for(const style of ['bed','fence','copse','sign']){
    const items=style==='sign'?plan.signs.map(({x,z,yaw})=>[x,z,1,yaw]):poses[style];
    if(!items.length)continue;
    if(style==='sign')marker(kit.put);else border(kit.put,style,compact);
    const holder=new T.Group();
    kit.batch(holder,style,material);
    grow(items,T,group,holder.children[0].geometry,garden.trees.olive,style);
  }
  for(const kind of ['olive','cypress','verge','meadow']){
    grow(kind==='meadow'?plan.fringes:poses[kind],T,group,garden.shapes[kind],garden.trees[kind]||garden.trees.olive,kind);
  }
  if(shadow)grow(poses.shade,T,group,shadow.geometry,shadow.material,'shadow',true);
  kit.dispose();scene.add(group);
  return group;
}
