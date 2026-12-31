// Three r160 rebuilds the renderer's resource tables on context restoration.
// Release old subscriptions while the lost context still owns those tables.
// Keep the objects, pixels, scene membership and camera for the resume button.
export function releaseTownBindings(roots,targets,fullscreen,cached=[]){
  const seen=new Set();
  function drop(resource){
    if(!resource||seen.has(resource))return;
    seen.add(resource);
    resource.dispose();
  }
  function texture(value){
    // The target owns both its colour and depth attachments.
    if(value?.isTexture&&!value.isRenderTargetTexture&&!value.isDepthTexture)drop(value);
  }
  function paint(material){
    if(!material||seen.has(material))return;
    if(Array.isArray(material)){for(const m of material)paint(m);return;}
    for(const v of Object.values(material))texture(v);
    if(material.uniforms)for(const u of Object.values(material.uniforms)){
      if(Array.isArray(u?.value))u.value.forEach(texture);
      else texture(u?.value);
    }
    drop(material);
  }
  function release(object){
    if(object.isInstancedMesh)drop(object);
    drop(object.geometry);
    paint(object.material);
    paint(object.customDepthMaterial);
    paint(object.customDistanceMaterial);
    drop(object.shadow?.map);
    drop(object.shadow?.mapPass);
    texture(object.skeleton?.boneTexture);
  }
  for(const root of roots){
    if(!root)continue;
    texture(root.background);
    texture(root.environment);
    root.traverse(release);
  }
  // Some maps and geometry leave the graph when the light or pose changes.
  for(const resource of cached)drop(resource);
  for(const target of targets)drop(target);
  // All composer passes use the same FullScreenQuad triangle in r160.
  drop(fullscreen);
}
