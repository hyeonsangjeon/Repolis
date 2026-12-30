// One set of Blender-painted masks for all four seasons. Red is the volume
// ramp, green catches light on the frilled edges, blue marks golden seeds.
const seasons={
  spring:[0x863e54,0xf68b9b,0xffe8df,0xffd37a],
  summer:[0x084436,0x32ac68,0xc9ec75,0xffbf2a],
  autumn:[0x762a33,0xe5612a,0xffcf3b,0xffed8c],
  winter:[0x245866,0x59b9ac,0xfbf8df,0xffce66]
};

// Pick endpoints in the living system's local coordinates, prioritizing the
// original eight load-bearing branch tips. Never change the rig or its sockets.
export function crownAnchors(colliders,compact) {
  const anchors=[];
  for(const {points} of Object.values(colliders)){
    const p=points?.at(-1);
    if(!p||p[1]<6.1||anchors.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])<1.84))continue;
    anchors.push(p);
    if(anchors.length===(compact?18:23))break;
  }
  return anchors;
}

// In each trio of boughs, reserve one for a new gold starflower, one for
// lime shoots and one for a rose-colored release blossom. The house news
// is already dated and filtered.
// Portable towns without a ledger retain their own aggregate size and glow.
export function branchNews(repos){
  const news={star:0,leaves:0,release:0};
  for(const {_gardenNews:item} of repos){
    if(!item)continue;
    for(const key of Object.keys(news))if(item[key]===true&&news[key]<6)news[key]++;
  }
  return news;
}

function foliage(T,colors,time,night,rise){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{arborColors:{value:colors},arborTime:time,arborNight:night,arborRise:rise});
    s.vertexShader='uniform vec3 arborColors[4];uniform float arborTime,arborNight,arborRise;varying vec3 arborLight;\n'+
      s.vertexShader.replace('#include <color_vertex>',`
        #include <color_vertex>
        vec3 base=instanceMatrix[3].xyz;
        float ramp=smoothstep(.125,.97,color.r);
        float edge=max(color.g,.24*smoothstep(.4,1.,color.r));
        float gold=smoothstep(.045,.32,color.b);
        float phase=base.y*2.2+base.x*.69+base.z*3.;
        float wave=1.-smoothstep(.25,2.4,abs(arborRise-base.y-position.y));
        vec3 tint=mix(arborColors[0],arborColors[1],ramp);
        tint=mix(tint,arborColors[2],min(1.,edge*.95+smoothstep(.65,1.,color.r)*.82));
        tint=mix(tint,vec3(.59,.94,.158),instanceColor.g*color.g*.75);
        tint=mix(tint,arborColors[3],gold);
        tint=mix(tint,vec3(1.,.138,.178),instanceColor.b*gold);
        vColor.rgb=tint*(.9+.147*sin(phase));
        arborLight=.16*tint+arborNight*(.16*tint+gold*vec3(1.,.53,.138)*(.87+.26*sin(arborTime*1.51+phase)));
        arborLight+=instanceColor.r*gold*vec3(1.,.69,.21)*(.77+.26*sin(phase+arborTime*1.25));
        arborLight+=wave*vec3(1.,.52,.11)*(.21+.86*edge+.88*gold);
      `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.x+=.044*sin(.93*arborTime+phase)*length(position.xz);
      `);
    s.fragmentShader='varying vec3 arborLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=arborLight;
      #include <opaque_fragment>
    `);
  };
  return mat;
}

export function createArbor(T,hero,part,season,compact,reduced,night,growth,repos){
  const crown=part('W_Crown'),glass=part('W_Drop'),runnel=part('W_Spring');
  if(!crown||!glass||!runnel)return null;
  const {runtime,root,materials}=hero,living=runtime.nodes['living-system'];
  const anchors=crownAnchors(runtime.colliders,compact);
  const time={value:0},rise={value:-4};
  const colors=seasons.winter.map(()=>new T.Color());
  function plant(name){
    (seasons[name]||seasons.winter).forEach((tone,i)=>colors[i].setHex(tone));
  }
  plant(season);
  const leaves=new T.InstancedMesh(crown,foliage(T,colors,time,night,rise),anchors.length);
  const lanterns=new T.InstancedMesh(glass,new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb432}),anchors.length);
  leaves.name='WorldTree_Rosettes';
  lanterns.name='WorldTree_Wishes';
  const pose=new T.Object3D(),pigment=new T.Color(),news=branchNews(repos);
  anchors.forEach(([x,y,z],i)=>{
    // The lowest shelves extend outwards. Air between them leaves the
    // original gold veins and the hanging bulbs legible from both sides.
    const r=(i<9?1.58:1.17)+.18*Math.cos(i*4.7)+.15*growth.repositorySignal;
    pose.position.set(x,y+.185,z);
    pose.scale.set(r,r*.95,r);
    pose.rotation.set(.09*Math.sin(i),i*2.4,.17*Math.cos(i));
    pose.updateMatrix();leaves.setMatrixAt(i,pose.matrix);
    leaves.setColorAt(i,pigment.setRGB(
      i%3===0&&i<news.star*3?1:0,
      i%3===1&&i<news.leaves*3?1:0,
      i%3===2&&i<news.release*3?1:0
    ));
    pose.position.set(x+.12,y+.18,z+.05);
    pose.scale.set(1.15,1.17+.42*Math.sin(1.64*i)+.18*growth.starSignal,1.15);
    pose.rotation.set(0,i*2.4,0);
    pose.updateMatrix();lanterns.setMatrixAt(i,pose.matrix);
  });
  living.add(leaves,lanterns);
  // Keep the spring on the island, outside the lifted and scaled branch rig.
  const spring=new T.Mesh(runnel,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  spring.name='WorldTree_WishingSpring';root.add(spring);
  // The source moss has instance paint but no mesh color. Multiplication by
  // missing vertex paint makes the moss black in the full town render.
  // Unsubdivided moss frees 13,200 triangles for the much larger new crown.
  const moss=runtime.meshes.moss;
  if(moss){
    moss.geometry.dispose();
    moss.geometry=new T.IcosahedronGeometry(.085,0);
  }
  materials.moss.vertexColors=false;
  materials.moss.color.setHex(0xe3ed9e);
  materials.moss.emissive.setHex(0x154129);
  materials.moss.emissiveIntensity=.38;
  materials.ground.color.setHex(0x768e53);
  const bark=materials.bark;
  const prepare=bark.onBeforeCompile;
  bark.customProgramCacheKey=()=>'arbor-wood-1';
  bark.onBeforeCompile=(s,r)=>{
    prepare.call(bark,s,r);
    s.uniforms.arborRise=rise;
    s.vertexShader='uniform float arborRise;varying float arborSap;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      float height=(modelMatrix*vec4(transformed,1.)).y;
      arborSap=1.-smoothstep(1.,5.5,abs(height-arborRise*2.64));
    `);
    s.fragmentShader='varying float arborSap;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=arborSap*vec3(1.,.42,.036)*(.43+.57*diffuseColor.r);
      #include <opaque_fragment>
    `);
  };
  let start=-100,finaleSeen=false;
  function celebrate(){if(!reduced)start=time.value;}
  function tick(t,finale){
    if(!reduced)time.value=t;
    if(finale&&!finaleSeen)celebrate();
    finaleSeen=finale;
    const age=time.value-start;
    rise.value=age<6.7?age*3-1:-4;
    lanterns.material.emissiveIntensity=(.18+night.value*(.64+.125*Math.cos(time.value*2.13)))*growth.energyGain+(age<6.7?.56:0);
  }
  function releaseGpu(){
    leaves.dispose();lanterns.dispose();
    moss?.dispose();moss?.geometry.dispose();
    // The kit releases all shared buffers. The three seasonal materials
    // are owned here and rebuilt lazily by WebGL after context recovery.
    for(const obj of [leaves,lanterns,spring])obj.material.dispose();
  }
  return {plant,tick,celebrate,releaseGpu,news};
}
