import assert from 'node:assert/strict';
import {releaseTownBindings} from '../assets/town-gpu.js';

const resource=props=>({calls:0,dispose(){this.calls++;},...props});
const texture=resource({isTexture:true}),sky=resource({isTexture:true});
const color=resource({isTexture:true,isRenderTargetTexture:true});
const depth=resource({isTexture:true,isDepthTexture:true});
const target=resource({texture:color,depthTexture:depth});
const atlas=resource({isTexture:true}),bones=resource({isTexture:true});
const material=resource({map:texture,uniforms:{
  pass:{value:color},list:{value:[texture,atlas,depth,null]},size:{value:8}
}});
const geometry=resource({attributes:{position:[1,2,3]}});
const mesh=resource({isInstancedMesh:true,geometry,material:[material,null],
  skeleton:{boneTexture:bones},shadow:{map:target}});
const other={geometry,material,customDepthMaterial:material};
const quad=resource(),overnight=resource({isTexture:true}),smile=resource();
const town={background:sky,environment:sky,children:[mesh,other],traverse(fn){this.children.forEach(fn);}};
const room={traverse(fn){fn(other);}};
for(let i=1;i<=3;i++){
  releaseTownBindings([town,room,null],[null,target,target],quad,[null,texture,geometry,overnight,smile]);
  for(const r of [texture,sky,atlas,bones,target,material,geometry,mesh,quad,overnight,smile])assert.equal(r.calls,i);
  assert.equal(color.calls+depth.calls,0,'the render target owns its attachments');
  assert.equal(town.children[0],mesh);
  assert.deepEqual(mesh.geometry.attributes.position,[1,2,3]);
}
console.log('Town GPU bindings · shared scene, instancing, shader maps and targets released once per loss');
