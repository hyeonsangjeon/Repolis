// Exercise the two actual libraries without loading a renderer or a decoder.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {completeTownKit,packPaint,townGeometry,townArtInfo} from '../assets/town-art.js';
import {inspectPaintedGlb} from './painted-glb.mjs';

assert.equal(townArtInfo().state,'idle','imports are inert');
assert.equal(townGeometry('P_Coat'),null);
// All clients, including the lazy room and boat graphs, must borrow from
// the very same module instance. A new query tag on one importer alone
// would silently give those scenes an empty library.
const assets=new URL('../assets/',import.meta.url);
const clients=['../index.html',...readdirSync(assets).filter(f=>f.endsWith('.js'))];
const sources=clients.map(file=>readFileSync(new URL(file,assets),'utf8'));
const versions=new Set(sources.flatMap(src=>[...src.matchAll(/['"](?:\.\/assets\/|\.\/)(town-art\.js[^'"]*)['"]/g)].map(m=>m[1])));
assert.equal(versions.size,1,'single town kit cache across all scenes');
const literals=new Set(sources.flatMap(src=>[...src.matchAll(/townGeometry\(['"]([A-Z]_[A-Za-z0-9]+)['"]\)/g)].map(m=>m[1])));
const verify=(compact,file,kib,limit,decodedBytes)=>{
  const bytes=readFileSync(new URL('../assets/town/'+file,import.meta.url));
  const {g,triangles}=inspectPaintedGlb(bytes,file,kib,limit,decodedBytes);
  assert.equal(g.animations,undefined);
  const parts=new Set();
  assert.equal(g.scenes.length,1);
  for(const id of g.scenes[g.scene].nodes){
    const node=g.nodes[id],{name,mesh}=node;
    // No transforms here. Runtime joints and ground anchors are in game units.
    assert.deepEqual(node,{name,mesh},name+' transform');
    assert.equal(name,g.meshes[mesh].name);
    const {POSITION}=g.meshes[mesh].primitives[0].attributes;
    const {min,max}=g.accessors[POSITION];
    assert.ok(min.every((lo,i)=>Number.isFinite(lo)&&Number.isFinite(max[i])&&lo<=max[i]),name+' bounds');
    parts.add(name);
  }
  assert.equal(parts.size,g.nodes.length);
  for(const name of literals){
    // Optional crest and tassels use the same null-safe scenery stamp.
    if(compact&&['L_WingCrest','L_Tassel'].includes(name))continue;
    assert.ok(parts.has(name),file+' missing '+name);
  }
  assert.equal(completeTownKit(parts,compact),true,file);
  assert.equal(completeTownKit(parts,!compact),false,'do not substitute other quality');
  assert.equal(parts.delete('P_Face'),true);
  assert.equal(completeTownKit(parts,compact),false,'reject missing joints');
  parts.add('P_Face.001');
  assert.equal(completeTownKit(parts,compact),false,'reject stale names even if part count matches');
  console.log(file+' passed ('+bytes.length+' bytes, '+triangles+' triangles, '+parts.size+' parts)');
  return triangles;
};
const full=verify(false,'village.glb',2304,130000,3300000);
const compact=verify(true,'village-small.glb',1440,70000,1900000);
assert.ok(compact<.6*full);

// Pack signed normals and linear RGB in six bytes per vertex. Do not
// quantize positions or carry a fourth unused color component.
class BufferAttribute{
  constructor(array,itemSize,normalized){
    Object.assign(this,{array,itemSize,normalized,count:array.length/itemSize});
  }
  getX(i){return this.array[this.itemSize*i];}
  getY(i){return this.array[this.itemSize*i+1];}
  getZ(i){return this.array[this.itemSize*i+2];}
}
const position=new BufferAttribute([1,2,3,4,5,6],3);
const attributes={position,normal:new BufferAttribute([-1,0,0,0,.8,.6],3),
  color:new BufferAttribute([.25,0,1,1,.5,.1,.9,1],4)};
packPaint({BufferAttribute},{attributes,setAttribute(k,v){attributes[k]=v;}});
assert.equal(attributes.position,position);
assert.deepEqual(attributes.normal.array,new Int8Array([-127,0,0,0,102,76]));
assert.deepEqual(attributes.color.array,new Uint8Array([64,0,255,128,26,230]));
assert.ok(attributes.normal.normalized&&attributes.color.normalized);
