// Only opt in identical, opaque parts made by one construction loop. A batch
// lives in its own house and LOD group, never at a frozen world position:
// growth, bobbing, picking and the shadow proxy keep following the same root.
const partKinds=new WeakMap();
export function housePart(mesh,family){
  partKinds.set(mesh,family);
  return mesh;
}

export function batchHouseParts(THREE,entry){
  const sources=[],batches=[];
  for(const group of [entry.groups.full,entry.active]){
    const families=new Map();
    for(const mesh of group.children){
      const kind=partKinds.get(mesh);
      if(!kind||!mesh.visible||mesh.layers.mask!==1||mesh.castShadow||
          mesh.material.transparent||mesh.children.some(c=>!c.userData.repolisOutline)) continue;
      const key=[kind,mesh.material.color.getHexString(),mesh.receiveShadow,mesh.renderOrder].join('/');
      if(!families.has(key)) families.set(key,[]);
      families.get(key).push(mesh);
    }
    for(const items of families.values()){
      if(items.length<2)continue;
      const first=items[0],batch=new THREE.InstancedMesh(first.geometry,first.material,items.length);
      batch.name='HouseParts_'+partKinds.get(first);
      batch.receiveShadow=first.receiveShadow;
      batch.renderOrder=first.renderOrder;
      batch.matrixAutoUpdate=false;
      for(let i=0;i<items.length;i++){
        items[i].updateMatrix();
        batch.setMatrixAt(i,items[i].matrix);
      }
      batch.computeBoundingBox();
      batch.computeBoundingSphere();
      if(!Number.isFinite(batch.boundingSphere.radius)){batch.dispose();continue;}
      group.add(batch);
      batches.push(batch);
      sources.push(...items);
    }
  }
  // Keep the individual outline LODs and the debug originals. A zero layer
  // mask excludes only the parent surface, not its independent children.
  function enable(on){
    for(const mesh of sources){
      mesh.layers.mask=on?0:1;
      mesh.matrixAutoUpdate=!on;
    }
    for(const batch of batches)batch.visible=on;
  }
  function dispose(){
    enable(false);
    // Instance buffers belong to the batch. Geometry and material are shared.
    for(const batch of batches){batch.removeFromParent();batch.dispose();}
    batches.length=sources.length=0;
  }
  enable(true);
  return {enable,dispose,parts:sources.length,draws:batches.length};
}
