import {assembly} from './plaza.js?v=4';

const navy=0x192944, blue=0x175067, teal=0x12878a, gilt=0xffba47, gold=0xffdf80;
const wine=0x832132, vermilion=0xf44633, ivory=0xffefc7, timber=0x77342d;
const lamps=[0xff6881,0xffb538,0x6edfff];
const tau=2*Math.PI,{cos,sin}=Math;

// The mail launch faces -Z. Its deck is at .45 above the waterline. The
// traveller and cat ride on root but their rigs belong to the host scene.
export function buildMailBoat(T,{scene,compact,reduced,winter}){
  const root=new T.Group(),owned=[];
  root.name='Mail launch';
  const joinery=assembly(),glass=assembly(),lens=assembly();
  const count=compact?8:12;
  function mount(geometry,material){
    const mesh=new T.Mesh(geometry,material);
    owned.push(mesh);root.add(mesh);
    return mesh;
  }
  // Group the thin wooden faces by paint before building their buffers.
  // No intermediate geometry or material per plank.
  const boards=new Map();
  function panel(color,a,b,c,d){
    if(!boards.has(color))boards.set(color,{vertices:[],indices:[]});
    const {vertices,indices}=boards.get(color),i=vertices.length/3;
    vertices.push(...a,...b,...c,...d);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function box(c,x,y,z,w,h,d,a=0){
    joinery.add(new T.BoxGeometry(w,h,d).rotateZ(a),c,x,y,z);
  }
  function oval(c,x,y,z,w,h,d,a=0){
    joinery.add(new T.SphereGeometry(1,compact?6:9,compact?4:5).scale(w,h,d).rotateZ(a),c,x,y,z);
  }
  function post(c,x,y,z,r,h,b=r,n=count){
    joinery.add(new T.CylinderGeometry(r,b,h,n),c,x,y,z);
  }
  function cord(c,r,points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    joinery.add(new T.TubeGeometry(curve,points.length*2,r,compact?4:6),c);
  }
  function diamond(c,x,y,z,r){
    joinery.add(new T.OctahedronGeometry(r).scale(.78,1,.26),c,x,y,z);
  }

  // Transverse sections of a tapered launch. Each adjacent pair of contours
  // forms one strake. The inboard return hides the deck/wall joint.
  const stations=[[0,-2.57],[.48,-2.24],[.87,-1.79],[1.11,-1.25],[1.22,-.69],
    [1.25,0],[1.25,.73],[1.19,1.44],[1.09,1.97],[.96,2.32],[.76,2.45],[0,2.45]];
  const gunwale=stations.map(([x,z])=>[-x,z]).concat(stations.slice(1,-1).reverse());
  function edge(x,z,w,h){
    return [x*w,h+Math.max(-z-1,0)**2*.079+Math.max(z-1.38,0)**2*.046,z*(1+(w-1)*.42)];
  }
  let seam=gunwale.map(([x,z])=>edge(x,z,.81,-.16));
  function band(c,w,h){
    const next=gunwale.map(([x,z])=>edge(x,z,w,h));
    for(let i=0;i<next.length;i++){
      const j=(i+1)%next.length;
      panel(c,seam[i],seam[j],next[j],next[i]);
    }
    seam=next;
  }
  band(wine,.91,.06);
  band(vermilion,.92,.105);
  band(gold,.926,.135);
  band(navy,.968,.38);
  band(gilt,.976,.405);
  band(teal,.99,.516);
  band(ivory,.997,.545);
  band(blue,1,.597);
  band(timber,1.026,.607);
  band(gilt,1.026,.65);
  band(0xffd373,1,.671);
  band(0xc86a39,.91,.671);
  band(timber,.91,.41);

  // Oak planks subdivided along their length to hold the footprints' soft
  // contact shading. No shadow maps or lights are needed on this small deck.
  const oak=[0xc37846,0xdb884c,0xd87f45,0xc06a44];
  for(let n=1;n<stations.length;n++){
    const [x0,z0]=stations[n-1],[x1,z1]=stations[n];
    const pieces=compact?2:4;
    for(let j=0;j<pieces;j++){
      const floor=(u,v,y=.45)=>{
        const z=z0+(z1-z0)*v;
        return [(x0+(x1-x0)*v)*u*.95,y,z*.982];
      };
      for(let i=0;i<10;i++){
        const a=i*.2-1,b=a+.2,v=j/pieces,w=(j+1)/pieces;
        panel(oak[i%4],floor(a,v),floor(a,w),floor(b,w),floor(b,v));
        if(i)panel(timber,floor(a,v,.451),floor(a,w,.451),floor(a+.011,w,.451),floor(a+.011,v,.451));
      }
    }
  }
  for(const [c,{vertices,indices}] of boards){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    joinery.add(g,c);
  }
  boards.clear();

  // The address on the transom is an enamel envelope and wax seal, visible
  // from the camera behind the launch without baking any lettering into it.
  box(gilt,0,.33,2.455,.78,.417,.064);
  box(blue,0,.337,2.493,.727,.37,.018);
  box(ivory,0,.335,2.514,.532,.3,.032);
  for(const s of [-1,1]){
    box(0xac5e3a,s*.124,.40,2.534,.30,.023,.013,.568*s);
    box(0xeab071,s*.164,.254,2.533,.241,.017,.012,-.54*s);
    for(let i=0;i<3;i++){
      const l=.30-.07*i;
      box(i===1?gold:gilt,s*(.407+l/2),.438-.081*i,2.47,l,.047,.04,s*.13);
    }
  }
  oval(wine,0,.306,2.55,.069,.069,.025);
  oval(vermilion,0,.318,2.567,.06,.058,.019);
  diamond(gold,0,.316,2.589,.035);

  // A pair of six-sided carriage lamps and their parcel-red bows.
  for(const side of [-1,1]){
    const x=side*1.216,z=.97;
    const stem=(color,h,r,d,b=r,n)=>post(color,x,h,z,r,d,b,n);
    stem(navy,.71,.083,.246,.128);
    stem(gilt,.803,.10,.048);
    stem(teal,1.024,.048,.452,.067);
    stem(gold,1.206,.082,.036);
    stem(navy,1.27,.181,.11,.051,6);
    stem(gold,1.346,.191,.044,.181,6);
    const angle=tau/12;
    glass.add(new T.CylinderGeometry(.196,.152,.348,6).rotateY(angle),0xffed9a,x,1.532,z);
    for(let j=0;j<6;j++){
      const a=j*tau/6+angle;
      joinery.add(new T.CylinderGeometry(.015,.017,.371,5).rotateX(.127).rotateY(a),
        navy,x+sin(a)*.181,1.535,z+cos(a)*.181);
    }
    stem(gold,1.72,.238,.044,.235,6);
    stem(teal,1.802,.102,.13,.256,6);
    stem(navy,1.901,.059,.074,.119,6);
    stem(gilt,1.955,.052,.061,.069);
    joinery.add(new T.OctahedronGeometry(.063).scale(1,1.5,1),gold,x,2.042,z);
    for(const s of [-1,1]){
      oval(vermilion,x+s*.075,1.129,z+.066,.077,.054,.031,s*.38);
      box(vermilion,x+s*.06,1.025,z+.072,.049,.184,.025,s*.47);
    }
    oval(gilt,x,1.104,z+.108,.039,.039,.022);
  }

  // Open leather postbag and a fan of stamped letters.
  box(timber,-.55,.592,1.31,.596,.28,.301);
  box(0xbc5c32,-.55,.615,1.474,.594,.231,.062);
  for(const s of [-1,1]){
    box(0x73323b,-.55+s*.196,.622,1.511,.055,.26,.03);
    box(gilt,-.55+s*.196,.652,1.53,.062,.053,.03);
  }
  for(let i=0;i<3;i++){
    const x=-.67+.113*i,y=.77-.027*i,z=1.262+.076*i,a=(1-i)*.28;
    box([ivory,0x99dfce,0xffe2ae][i],x,y,z,.407,.26,.028,a);
    box(i===1?navy:vermilion,x+.144*cos(a)-.073*sin(a),y+.144*sin(a)+.073*cos(a),z+.02,.058,.077,.018,a);
  }
  // A parcel wrapped in blue twine and a coiled line on the starboard bench.
  box(0xc87a44,.597,.59,1.307,.54,.267,.426);
  box(0xfbb75a,.597,.73,1.307,.559,.065,.45);
  box(teal,.597,.609,1.307,.059,.318,.457);
  box(teal,.597,.609,1.307,.564,.316,.078);
  for(let i=0;i<3;i++)joinery.add(new T.TorusGeometry(.122+i*.021,.014,5,16).rotateX(Math.PI/2),
    ivory,.597,.784+i*.01,1.307);

  // Floral baskets on the quarters, tucked below the passengers.
  const petals=winter?[0xf43859,ivory,0xff9b3d]:[0xff92b8,0xffcc49,0xc48cff];
  for(const side of [-1,1]){
    const x=side*.929,z=1.996;
    post(0x97482e,x,.723,z,.231,.211,.175);
    post(gilt,x,.755,z,.224,.035);
    post(teal,x,.828,z,.246,.066);
    for(let j=0;j<10;j++){
      const a=j*2.4,dy=j%2*.07;
      joinery.add(new T.OctahedronGeometry(1).scale(.102,.224,.069)
        .rotateX(1.83-dy*8).rotateY(a),j%2?0x2e9766:0x0c6452,x+.177*sin(a),.853+dy,z+.177*cos(a));
    }
    for(let j=0;j<5;j++){
      const a=j*tau/5,X=x+.184*sin(a),Y=.94+(j%2)*.05,Z=z+.177*cos(a);
      for(let k=0;k<5;k++){
        const b=k*tau/5;
        joinery.add(new T.IcosahedronGeometry(.059).scale(.81,1,.65).rotateZ(-b),
          petals[(j+(side>0?1:0))%3],X+.063*sin(b),Y+.059*cos(b),Z-.025*cos(b));
      }
      oval(gold,X,Y+.018,Z+.034,.046,.044,.034);
    }
    cord(gold,.017,[[x,.762,z],[side*1.018,.547,2.279],[side*.699,.57,2.457],[side*.523,.706,2.411]]);
    for(let j=0;j<3;j++)diamond(gold,side*(.954-.098*j),.54,2.338+.059*j,.047);
  }

  // Three brass portholes read as sockets until each delivery comes home.
  // The same masks drive the glass and its halo without adding scene nodes.
  for(let i=0;i<3;i++){
    const x=(i-1)*.356;
    post(blue,x,.723,2.335,.087,.131,.124);
    joinery.add(new T.TorusGeometry(.127,.03,6,compact?14:20),gilt,x,.856,2.35);
    joinery.add(new T.TorusGeometry(.112,.014,5,compact?14:20),gold,x,.856,2.372);
    lens.add(new T.SphereGeometry(.116,count,6).scale(1,1,.77),lamps[i],x,.856,2.36);
  }
  // Tiny enamel cut-outs distinguish the three panes even without colour.
  // Angle them towards the traveller's camera above the water.
  function inlay(g,x=0,y=0){
    joinery.add(g.rotateX(-.33),navy,x,.889+y,2.45-y*.339);
  }
  const envelope=new T.Shape();
  envelope.moveTo(-.071,-.05);envelope.lineTo(.071,-.05);
  envelope.lineTo(.071,.026);envelope.lineTo(0,-.014);envelope.lineTo(-.071,.026);
  const flap=new T.Shape();
  flap.moveTo(-.067,.048);flap.lineTo(.067,.048);flap.lineTo(0,.011);
  inlay(new T.ShapeGeometry(envelope),-.356);
  inlay(new T.ShapeGeometry(flap),-.356);
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    inlay(new T.CircleGeometry(.029,7),.044*sin(a),.044*cos(a));
  }
  const star=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*tau/10,r=i%2?.039:.086;
    if(i)star.lineTo(r*sin(a),r*cos(a));else star.moveTo(0,r);
  }
  inlay(new T.ShapeGeometry(star),.356);
  const solid=joinery.finish();
  const {position,color}=solid.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),y=position.getY(i);
    const underfoot=(X,Z)=>Math.exp(-((x-X)**2*8+(z-Z)**2*13));
    const shade=y>.449&&y<.452?1-.72*(underfoot(-.48,.25)+underfoot(.57,.1)):1;
    const warm=.41*Math.exp(-((Math.abs(x)-1.21)**2+(z-.97)**2+(y-1.51)**2)*2);
    color.setXYZ(i,color.getX(i)*(shade+warm),color.getY(i)*(shade+warm*.62),color.getZ(i)*shade);
  }
  mount(solid,new T.MeshLambertMaterial({vertexColors:true}));
  mount(glass.finish(),new T.MeshBasicMaterial({vertexColors:true}));
  const lights=mount(lens.finish(),new T.MeshBasicMaterial({vertexColors:true}));
  const glow=new T.BufferGeometry(),points=[],uv=[],indices=[];
  function halo(x,y,z,r){
    const start=points.length/3;
    points.push(x-r,y-r,z,x+r,y-r,z,x+r,y+r,z,x-r,y+r,z);
    uv.push(-1,-1,1,-1,1,1,-1,1);
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  for(const s of [-1,1])halo(s*1.216,1.58,1.218,.814);
  for(let i=0;i<3;i++)halo((i-1)*.356,.905,2.514,.431);
  glow.setAttribute('position',new T.Float32BufferAttribute(points,3));
  glow.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  glow.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(points.length),3));
  glow.setIndex(indices);
  const aura=mount(glow,new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 delta;
      varying vec3 tint;
      void main(){
        delta=uv;
        tint=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 delta;
      varying vec3 tint;
      void main(){
        float f=max(0.,1.-length(delta));
        gl_FragColor=vec4(tint, .45*f*f*f);
        #include <colorspace_fragment>
      }`
  }));
  aura.renderOrder=3;
  const paint=new T.Color();
  function fill(attribute,start,count,color){
    paint.setHex(color);
    for(let j=start;j<start+count;j++)attribute.setXYZ(j,paint.r,paint.g,paint.b);
    attribute.needsUpdate=true;
  }
  fill(glow.attributes.color,0,8,0xff912d);
  const glassColors=lights.geometry.attributes.color;
  let lastMask=-1;
  function update(time,litMask){
    if(!reduced){
      root.position.y=.024*sin(time*1.53);
      root.rotation.x=.008*sin(time*1.22);
      root.rotation.z=.011*sin(time*1.53+.67);
    }
    if(litMask===lastMask)return;
    lastMask=litMask;
    const n=glassColors.count/3;
    for(let i=0;i<3;i++){
      const on=litMask&(1<<i);
      fill(glassColors,i*n,n,on?lamps[i]:0x42657d);
      fill(glow.attributes.color,8+i*4,4,on?lamps[i]:0);
    }
  }
  function dispose(){
    root.removeFromParent();
    for(const mesh of owned){
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh.removeFromParent();
    }
    owned.length=0;
  }
  update(0,0);
  scene.add(root);
  return {root,update,dispose};
}
