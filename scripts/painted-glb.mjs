// Both Blender exports are self-contained, vertex-painted glTF 2.0 triangle
// lists. Inspect binary layout here. Decoding is covered in the browser.
import assert from 'node:assert/strict';

const ext='EXT_meshopt_compression';
const sorted=items=>[...items].sort();

export function inspectPaintedGlb(bytes,file,kib,limit,decodedBytes){
  assert.ok(bytes.length<kib*1024,file+' exceeds '+kib+' KiB');
  const u32=offset=>bytes.readUInt32LE(offset);
  assert.equal(bytes.toString('ascii',0,4),'glTF');
  assert.equal(u32(4),2);
  assert.equal(u32(8),bytes.length);
  assert.equal(u32(12)%4,0);
  assert.equal(bytes.toString('ascii',16,20),'JSON');
  const end=20+u32(12),g=JSON.parse(bytes.toString('utf8',20,end));
  assert.equal(u32(end+4),0x004e4942,'BIN chunk');
  const bin=bytes.subarray(end+8);
  assert.equal(u32(end),bin.length);
  assert.equal(bin.length%4,0);
  assert.equal(g.asset.version,'2.0');
  assert.deepEqual(g.extensionsRequired,[ext]);
  assert.deepEqual(g.extensionsUsed,[ext]);
  for(const key of ['images','textures','materials','skins','cameras'])assert.equal(g[key]?.length??0,0,key);
  assert.equal(g.buffers.length,2);
  assert.ok(g.buffers.every(b=>!('uri' in b)),'no external files or data URIs');
  assert.equal(g.buffers[0].byteLength,bin.length);
  // Buffer 1 only describes decoded output. Its bytes are never fetched.
  assert.equal(g.buffers[1].extensions[ext].fallback,true);
  assert.ok(g.buffers[1].byteLength<decodedBytes,'decoded buffer budget');
  function inBounds(view,size){
    const offset=view.byteOffset??0;
    assert.ok(Number.isInteger(offset)&&offset>=0&&Number.isInteger(view.byteLength)&&
      view.byteLength>0&&offset+view.byteLength<=size,file+' buffer bounds');
  }
  for(const view of g.bufferViews){
    const packed=view.extensions?.[ext];
    assert.equal(view.buffer,packed?1:0);
    inBounds(view,g.buffers[view.buffer].byteLength);
    if(packed){
      assert.equal(packed.buffer,0);
      inBounds(packed,bin.length);
      assert.equal(packed.count*packed.byteStride,view.byteLength);
      // meshopt identifies vertex and triangle streams in the high nibble.
      assert.equal(bin[packed.byteOffset??0]>>4,packed.mode==='TRIANGLES'?0xe:0xa,'meshopt stream');
    }
  }
  function accessor(id,type,componentType,stride,normalized=false){
    const a=g.accessors[id],v=g.bufferViews[a.bufferView];
    assert.deepEqual([a.type,a.componentType,a.normalized??false],[type,componentType,normalized],file+' accessor '+id);
    assert.ok(Number.isInteger(a.count)&&a.count>0&&!a.sparse);
    assert.equal(a.byteOffset??0,0);
    assert.equal(a.count*stride,v.byteLength);
    const packed=v.extensions?.[ext];
    if(packed){
      assert.equal(packed.count,a.count);
      assert.equal(packed.mode,componentType===5123&&!normalized?'TRIANGLES':'ATTRIBUTES');
    }
    return a;
  }
  assert.equal(g.meshes.length,g.nodes.length);
  assert.equal(new Set(g.nodes.map(n=>n.mesh)).size,g.nodes.length);
  let triangles=0;
  for(const node of g.nodes){
    const {primitives}=g.meshes[node.mesh];
    assert.equal(primitives.length,1,node.name);
    const {attributes,indices,mode=4}=primitives[0];
    assert.equal(mode,4,'triangle list');
    assert.deepEqual(sorted(Object.keys(attributes)),['COLOR_0','NORMAL','POSITION']);
    const vertices=accessor(attributes.POSITION,'VEC3',5126,12).count;
    assert.equal(accessor(attributes.NORMAL,'VEC3',5126,12).count,vertices);
    assert.equal(accessor(attributes.COLOR_0,'VEC4',5123,8,true).count,vertices);
    const count=accessor(indices,'SCALAR',5123,2).count;
    assert.equal(count%3,0);
    triangles+=count/3;
  }
  assert.ok(triangles<limit,file+' has '+triangles+' triangles');
  return {g,accessor,triangles};
}
