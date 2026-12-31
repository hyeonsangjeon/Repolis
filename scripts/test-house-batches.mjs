// House parts keep independent outline decisions and share only opaque surfaces.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {housePart,batchHouseParts} from '../assets/house-batches.js';
const group=()=>({children:[],add(m){this.children.push(m);m.parent=this;}});
const full=group(),active=group(),mid=group();
const entry={groups:{full,mid},active};
let seq=0;
function part(parent,family='frame',color='fef2ac',extra={}){
  const mesh={id:++seq,geometry:{},material:{color:{getHexString:()=>color}},children:[],
    layers:{mask:1},matrixAutoUpdate:true,visible:true,receiveShadow:true,renderOrder:3,
    updateMatrix(){this.matrix={id:this.id};},...extra};
  parent.add(mesh);
  return family?housePart(mesh,family):mesh;
}
class InstancedMesh{
  constructor(geometry,material,n){Object.assign(this,{geometry,material,matrices:Array(n),disposed:0});}
  setMatrixAt(i,m){this.matrices[i]=m.id;}
  computeBoundingBox(){this.box=true;}
  computeBoundingSphere(){this.boundingSphere={radius:this.box?1:NaN};}
  removeFromParent(){this.parent.children.splice(this.parent.children.indexOf(this),1);}
  dispose(){this.disposed++;}
}
const line={userData:{repolisOutline:true},visible:false};
const a=part(full),b=part(full,'frame',undefined,{children:[line]});
const keep=[part(full,'sill'),part(full,'frame','aaa'),part(full,null),part(mid),part(mid),
  ...[{children:[{userData:{}}]},{visible:false},{layers:{mask:4}},{material:{transparent:true}},
    {castShadow:true},{receiveShadow:false},{renderOrder:4}].map(opts=>part(full,'frame',undefined,opts))];
const c=part(active),d=part(active);
const set=batchHouseParts({InstancedMesh},entry);
const batches=[full.children.at(-1),active.children.at(-1)];
assert.equal(set.parts,4);
assert.equal(set.draws,2);
assert.deepEqual(batches.map(b=>b.matrices),[[a.id,b.id],[c.id,d.id]]);
assert.equal(batches[0].material,a.material);
assert.equal(batches[0].geometry,a.geometry);
assert.equal(batches[0].renderOrder,3);
assert.equal(batches[0].receiveShadow,true);
for(const on of [true,false,true,true]){
  set.enable(on);
  for(const batch of batches)assert.equal(batch.visible,on);
  for(const mesh of [a,b,c,d]){
    assert.equal(mesh.layers.mask,on?0:1);
    assert.equal(mesh.matrixAutoUpdate,!on);
  }
  for(const mesh of keep)assert.equal(mesh.matrix,undefined);
  assert.equal(line.visible,false);
  assert.equal(b.children[0],line);
}
set.dispose();set.dispose();
assert.ok(batches.every(b=>b.disposed===1&&!b.parent.children.includes(b)));
assert.ok([a,b,c,d].every(m=>m.layers.mask===1&&m.matrixAutoUpdate));
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.ok(!html.split('\n').some(line=>line.includes('housePart(')&&line.includes('_registerStaticInstance(')),
  'a surface must have a single instance owner');
assert.match(html,/entry\.houseParts\.enable\(!originals\)/);
assert.match(html,/entry\.houseParts\.dispose\(\)/);
console.log('House batches: opt-in, transforms, outlines, isolation, restoration and disposal OK');
