// Five open garden shelters share a kit of cut cedar shingles, carved
// knee braces and lantern posts. Only the two real seats are interactive.
import { workshop } from './fairground.js?v=1';

const {PI,cos,sin}=Math;
const cedar=0x995130, walnut=0x592e23, maple=0xca7d47, gold=0xe99d39, honey=0x1ffd273,
  porcelain=0xffecc1, jade=0x1f6159, enamel=0x287e71, pine=0x183f38;

function shingles(T,compact,stone){
  const positions=[],colors=[],tint=new T.Color();
  function quad(a,b,c,d,color){
    positions.push(...a,...b,...c,...a,...c,...d);
    tint.setHex(color);
    for(let i=0;i<6;i++)colors.push(tint.r,tint.g,tint.b);
  }
  const tones=[0xcc662f,0xd57438,0xbf5929,0xe28649,0xc96031,0xde793a];
  const rows=compact?5:7, eave=4.08*cos(PI/8);
  for(let f=0;f<8;f++){
    const a=f*PI/4,s=sin(a),c=cos(a);
    // Stagger the cuts and raise the hips. The roof flares gently
    // outwards where the last course meets the overhanging eaves.
    const point=(u,v,h=0)=>{
      const z=eave*(1-.86*v),x=z*Math.tan(PI/8)*u;
      return [s*z+c*x,3.618+v*.91+v*v*.602+h,c*z-s*x];
    };
    for(let j=0;j<rows;j++){
      const bottom=j/rows,top=(j+1)/rows;
      const count=Math.round((compact?6:9)*(1-bottom*.86)),shift=j%2*.5;
      for(let i=0;i<count+shift;i++){
        const l=Math.max(-1,(i-shift)*2/count-1),r=Math.min(1,(i+1-shift)*2/count-1);
        const A=point(l,bottom,.061),B=point(r,bottom,.061);
        quad(A,B,point(r,top),point(l,top),tones[(f*5+i+j*2)%tones.length]);
        quad(point(l,bottom,-.016),point(r,bottom,-.016),B,A,0x813524);
        if(!compact)quad(A,point(l+.011,bottom,.064),point(l+.011,top,.003),point(l,top,.003),0xa54a25);
      }
      quad(point(-1,bottom,.146),point(-.925,bottom,.067),point(-.925,top,.067),point(-1,top,.146),0xffb958);
      quad(point(.925,bottom,.067),point(1,bottom,.146),point(1,top,.146),point(.925,top,.067),0xb95b24);
    }
    quad(point(-1,0,-.06),point(1,0,-.06),point(1,0,.027),point(-1,0,.027),maple);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const roof=new T.Mesh(g,stone);
  roof.name='Cedar shingles';
  roof.receiveShadow=true;
  return roof;
}

function roof(put,compact){
  // An octagonal clerestory and a gilded, lantern-shaped finial.
  put('cap',walnut,0,4.23,0,3.89,1.33,3.89);
  put('taper',pine,0,3.44,0,4.048,.263,4.048);
  put('cap',cedar,0,5.159,0,.795,.16,.795);
  put('taper',jade,0,5.095,0,.758,.13,.758);
  put('cap',jade,0,5.652,0,.625,.302,.625);
  put('tube',gold,0,5.788,0,.102,.206,.102);
  put('gem',honey,0,5.984,0,.159,.251,.159);
  for(let i=0;i<8;i++){
    const a=i*PI/4,s=sin(a),c=cos(a);
    const trim=(color,y,r,width,height,depth)=>put('box',color,s*r,y,c*r,width,height,depth,0,0,a);
    trim(cedar,3.372,3.572,3.049,.258,.224);
    trim(walnut,3.26,3.606,3.079,.093,.238);
    trim(gold,3.531,3.712,3.108,.053,.118);
    trim(jade,3.402,3.691,3.045,.174,.05);
    if(i%2===0){
      trim(walnut,3.266,2.18,4.865,.215,.18);
      trim(maple,3.155,2.18,4.536,.068,.191);
    }
    put('gem',gold,s*3.716,3.414,c*3.716,.223,.153,.054,0,0,a);
    put('box',walnut,s*.371,5.353,c*.371,.063,.421,.06,0,0,a);
    for(const side of [-1,1]){
      put('box',maple,side*c*1.228+s*3.717,3.353,-side*s*1.228+c*3.717,.16,.305,.105,0,0,a);
      if(!compact)put('gem',porcelain,side*c*.514+s*3.71,3.417,-side*s*.514+c*3.71,.103,.054,.03,0,0,a);
    }
  }
}

function corner(put,compact){
  // One quarter, repeated four times. Leave both axes clear for the camera.
  const p=2.18;
  put('box',cedar,p,1.848,p,.283,3.134,.283);
  put('box',maple,p,1.807,p,.302,2.144,.141);
  put('box',maple,p,1.807,p,.141,2.144,.302);
  for(const [y,r,h,color] of [[.29,.539,.32,0xc4ad87],[.54,.47,.24,walnut],[.78,.42,.285,jade],
    [.953,.442,.081,gold],[2.73,.38,.092,gold],[2.854,.417,.161,jade],[3.218,.538,.119,maple]]){
    put('box',color,p,y,p,r,h,r);
  }
  put('box',cedar,p-.397,2.89,p,.161,1.087,.189,.871);
  put('box',cedar,p,2.89,p-.397,.189,1.087,.161,0,-.871);


  // Brass and amber pendant, suspended just inside the knee brace.
  const x=p-.818,z=p-.045;
  put('tube',walnut,x,2.913,z,.027,.505,.027);
  put('cap',pine,x,2.673,z,.219,.153,.219);
  put('tube',gold,x,2.599,z,.208,.051,.208);
  put('tube',0x1ffde89,x,2.411,z,.149,.34,.149);
  put('taper',pine,x,2.196,z,.2,.119,.2);
  put('gem',gold,x,2.079,z,.073,.153,.073);

  const u=p-.444,v=p+.367;
  put('taper',0xb84b29,u,.436,v,.421,.569,.421);
  put('tube',0xe68447,u,.723,v,.443,.120,.443);
  put('tube',gold,u,.643,v,.401,.04,.401);
  const count=compact?6:9;
  for(let i=0;i<count;i++){
    const theta=i*2*PI/count,dx=sin(theta),dz=cos(theta),height=.952+.098*cos(i*4);
    put('gem',i%2?0x247647:0x579144,u+dx*.368,.813,v+dz*.368,.192,.186,.269,0,.41,theta);
    put('bead',[0xf35366,0xf6c035,0xe43352,0xffe9b5][i%4],
      u+dx*.272,height,v+dz*.272,.15,.168,.15);
    if(!compact)put('gem',0xffd447,u+dx*.35,height+.096,v+dz*.35,.071,.078,.071);
  }
  put('bead',porcelain,u,1.086,v,.157,.184,.157);
}

function deck(put){
  put('coin',0xba966e,0,.049,0,4.02,.106,4.02);
  put('coin',0xf2d6a2,0,.102,0,3.826,.061,3.826);
  put('coin',0x9c7042,0,.137,0,3.372,.027,3.372);
  for(let i=-7;i<=7;i++){
    const z=i*.415;
    put('box',i%2?0xd99d60:0xd49557,0,.138,z,2*Math.sqrt(11.05-(Math.abs(z)+.19)**2),.043,.399);
  }
  put('coin',jade,0,.16,0,.799,.011,.799);
  put('coin',gold,0,.166,0,.721,.01,.721);
  put('coin',jade,0,.173,0,.659,.009,.659);
  for(let j=0;j<4;j++)put('gem',j%2?gold:porcelain,0,.18,0,.096,.01,.612,0,0,j*PI/4);
}

// Keep the little roof lantern legible across a street while dropping
// the individual flower petals, tile lips, posts and joinery into one batch.
function silhouette(put){
  put('taper',0xe1b979,0,.071,0,4.012,.137,4.012);
  put('cap',0xc76532,0,4.343,0,4.071,1.56,4.071);
  put('taper',jade,0,3.4,0,4.071,.33,4.071);
  put('tube',honey,0,5.326,0,.414,.432,.414);
  put('cap',jade,0,5.637,0,.622,.256,.622);
  put('gem',gold,0,5.949,0,.173,.249,.173);
  for(const x of [-2.18,2.18])for(const z of [-2.18,2.18]){
    put('box',cedar,x,1.792,z,.292,3.281,.292);
    put('box',0xc24d2f,x,.62,z,.74,.995,.74);
  }
}

// A single geometry for each part, shared by all five sites. No new texture,
// material, light, per-frame allocation or shadow pass.
export function createGardenShelters(T,scene,stone,compact,sites,lights){
  const {put,batch,dispose}=workshop(T,compact);
  const top=new T.Group(),floor=new T.Group(),column=new T.Group(),far=new T.Group();
  silhouette(put); batch(far,'Distant shelter',stone);
  const light=lights.rings[2];
  const halo=new T.Sprite(light.halo),pool=new T.Mesh(lights.disc,light.pool);
  halo.position.y=5.34;halo.scale.set(3.85,3.85,1);
  pool.rotation.x=-PI/2;pool.position.y=.202;pool.scale.setScalar(.88);
  floor.add(pool);top.add(halo);
  put('tube',honey,0,5.34,0,.382,.39,.382);
  batch(top,'Roof lantern',light.bulb);
  top.add(shingles(T,compact,stone));
  roof(put,compact); batch(top,'Carved canopy',stone);
  corner(put,compact); batch(column,'Lantern and flower urn',stone);
  deck(put); batch(floor,'Garden deck',stone);
  dispose();
  const gardens=sites.map(([x,z])=>{
    const base=floor.clone(),canopy=top.clone(),corners=[];
    for(let j=0;j<4;j++){
      const post=column.clone(),angle=j*PI/2;
      post.rotation.y=angle;
      corners.push({post,x:x+2.18*(cos(angle)+sin(angle)),z:z+2.18*(cos(angle)-sin(angle))});
      base.add(post);
    }
    base.add(canopy);base.name='Garden pavilion';base.position.set(x,0,z);scene.add(base);
    const distant=far.clone();
    distant.position.set(x,0,z);scene.add(distant);
    return {x,z,base,distant,canopy,corners};
  });
  return function clearView(camera,target,active,seated){
    const dx=camera.x-target.x,dz=camera.z-target.z,dy=camera.y-target.y,span=dx*dx+dz*dz;
    const nearSq=(Math.sqrt(span)+6)**2;
    const head=target.y+(seated?.57:.91),rise=camera.y-head;
    for(const g of gardens){
      const range=compact?44:65, cutoff=range+(g.base.visible?4:0);
      g.base.visible=(g.x-camera.x)**2+(g.z-camera.z)**2+camera.y**2 < cutoff*cutoff;
      g.distant.visible=!g.base.visible;
      if(g.distant.visible)continue;
      const x=g.x-target.x,z=g.z-target.z;
      const nearby=active && x*x+z*z<nearSq;
      const t=rise>.001?Math.max(0,((g.canopy.visible?3.06:2.91)-head)/rise):2;
      const k=Math.min(1,Math.max(t,(x*dx+z*dz)/(span||1)));
      // Cut the canopy away only when the camera-to-head line crosses it.
      g.canopy.visible=!(nearby && t<1 && head+rise*k<6.45 &&
        (x-k*dx)**2+(z-k*dz)**2<18.22);
      for(const c of g.corners){
        if(!nearby){ c.post.visible=true;continue; }
        const px=c.x-target.x,pz=c.z-target.z,h=Math.min(1,Math.max(0,(px*dx+pz*dz)/(span||1)));
        c.post.visible=target.y+dy*h>3.58 || (px-h*dx)**2+(pz-h*dz)**2>.338;
      }
    }
  };
}
