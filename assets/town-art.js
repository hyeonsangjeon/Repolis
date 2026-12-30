// One immutable, page-scoped library for all towns, guests and room clones.
// Importing this module is inert (the headless game rules also import it).
const shapes = new Map();
let startup, state = 'idle', source = '', bytes = 0;

// One missing pivot could leave a character without a face or a moving limb.
// Check the entire kit before binding any of it, including on stale caches.
const families={
  A: 'CatBody CatEars CatEyes CatFace CatPaws CatTail CatYawn Dog0Body Dog0Head Dog0PawL Dog0PawR Dog0Tail Dog1Body Dog1Head Dog1PawL Dog1PawR Dog1Tail Dog2Body Dog2Head Dog2PawL Dog2PawR Dog2Tail DogEyes DogFace GoldBody GoldEyes GoldWing MapleBody MapleEyes MapleFace MaplePaws MapleTail RedBody RedEyes RedFace RedPaws RedTail SkyBody SkyEyes SkyWing',
  C: 'Apron Bay Crown Door Easel Enamel Gable Hex Hip Lamp Library Oculus Pots Scope Wayfinder auri jun kai mira nari noa rin sol star tae',
  D: 'Festoon',
  H: 'Arc Awning Lace Enamel Fanlight Filigree Loggia Parapet Pendant',
  L: 'Arcade Dial DomeRib Folio Hearsay Kronos Lintel Livewire Olddoc Orrery Palette',
  M: 'Apples Cart Cask Crock Well',
  O: 'Alidade Dial Scope Seeds',
  P: 'BareHair Boot Coat Curious DriverCoat Eyes Face Gentle Hat Pack Plume Polaris Sleeve SmallEyes SmallFace StillCoat StillHat Tails TownBoot TownCoat TownSleeve auri jun kai mira nari noa rin sol tae',
  S: 'Chart Folio Hammer Lyra Mira Rigel Screen Tablet Vega',
  T: 'Autumn Bench Bike Blossom Citrus Column Crank Cypress Lamp Meadow Olive Postbox Wheel Winter',
  V: 'Bakery Beret Bistro Blossoms Bread Canvas Coffee Cork Creel Duckling Florist Gunwale Lamp Mallard Newel Paddle Parquet Rod Rosette Sign',
  W: 'Crown Drop Spring',
  X: 'Cab Glass Wheel',
};
const common=Object.entries(families).flatMap(([prefix,parts])=>
  parts.split(' ').map(part=>prefix+'_'+part));
const full=common.concat('C_Abacus C_Flue C_Scales C_Specimen C_Toolbox L_Tassel L_WingCrest'.split(' '));

export function completeTownKit(parts,compact) {
  const names=compact?common:full;
  return names.length===parts.size&&names.every(name=>parts.has(name));
}

export function townGeometry(name) {
  return shapes.get(name) || null;
}

// Release renderer bindings only at context loss or final page teardown.
// Reuse the decoded vertex buffers on restore, without another download.
export function releaseTownGpu(){
  for(const geometry of shapes.values())geometry.dispose();
}

export function townArtInfo() {
  let buffers=0,triangles=0;
  for(const geometry of shapes.values()){
    for(const a of [geometry.index,...Object.values(geometry.attributes)])buffers+=a.array.byteLength;
    triangles+=geometry.index.count/3;
  }
  return {state,source,bytes,buffers,triangles,parts:[...shapes.keys()]};
}

// Quantize paint and normals only. Keeping positions in floating point lets
// the same joints and attachment points work at both export qualities.
export function packPaint(T,geometry) {
  const {normal,color}=geometry.attributes;
  const normals=new Int8Array(normal.count*3),paint=new Uint8Array(color.count*3);
  for(let i=0,k=0;i<normal.count;i++){
    normals[k]=Math.round(127*normal.getX(i));paint[k++]=Math.round(255*color.getX(i));
    normals[k]=Math.round(127*normal.getY(i));paint[k++]=Math.round(255*color.getY(i));
    normals[k]=Math.round(127*normal.getZ(i));paint[k++]=Math.round(255*color.getZ(i));
  }
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  geometry.setAttribute('color',new T.BufferAttribute(paint,3,true));
}

export function prepareTownArt(T,compact) {
  return startup??=prepare(T,compact);
}

async function prepare(T,compact) {
  state='loading';
  source=compact?'village-small.glb':'village.glb';
  const request=new AbortController();
  let timer;
  const load=async()=>{
    const url=new URL('./town/'+source+'?v=2',import.meta.url);
    const [{GLTFLoader},{MeshoptDecoder},data]=await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),
      fetch(url,{credentials:'omit',signal:request.signal}).then(r=>{
        if(!r.ok)throw Error('Town model unavailable');
        return r.arrayBuffer();
      })
    ]);
    request.signal.throwIfAborted();
    const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,'');
    const pending=new Map(),materials=new Set(),geometries=new Set();
    try{
      gltf.scene.traverse(mesh=>{
        if(!mesh.isMesh)return;
        const g=mesh.geometry;
        materials.add(mesh.material);
        geometries.add(g);
        const {position,normal,color}=g.attributes;
        if(!g.index||!position||!color||!normal||color.count!==position.count||
            normal.count!==position.count||!position.count||!g.index.count||pending.has(mesh.name))
          throw Error('Invalid town part '+mesh.name);
        packPaint(T,g);
        g.userData.townPart=mesh.name;
        pending.set(mesh.name,g);
      });
      request.signal.throwIfAborted();
      if(!completeTownKit(pending,compact))throw Error('Incomplete town library');
      for(const [name,g] of pending)shapes.set(name,g);
      bytes=data.byteLength;
      state='ready';
    }finally{
      for(const m of materials)m.dispose();
      if(state!=='ready')for(const g of geometries)g.dispose();
    }
  };
  // Never swap a visible avatar or a collider during a walk. Slow or
  // unavailable optional art leaves the original meshes for this visit.
  try{
    await Promise.race([load(),new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error('Town model timeout')),3500);
    })]);
  }catch{
    request.abort();
    state='fallback';
  }finally{clearTimeout(timer);}
}
