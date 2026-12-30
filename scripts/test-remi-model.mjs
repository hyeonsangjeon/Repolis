// Inspect the shipped GLBs without Blender, Three.js or a network decoder.
// Actual meshopt decoding and WebGL disposal need a separate browser run.
import {inspectPaintedGlb} from './painted-glb.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const loader=read('assets/remi-model.js').toString();
const shop=read('assets/remi-workshop.js').toString();
const town=read('index.html').toString();
const house=['Workshop','Honey','Snow','ClockMinute','ClockHour','Bicycle'];
const actor=['Head','Coat','ArmL','ArmR','BootL','BootR','Wrench'];
const faces=['Eyes','Blink','Curious','Focused','Glad'];
const sorted=items=>[...items].sort();

// These are the names looked up by the runtime after import, before it
// reparents the rig and combines the five expressions into one draw range.
for(const [group,names] of Object.entries({house,actor,faces})){
  const list=loader.match(new RegExp('const\\s+'+group+'\\s*=\\s*\\[([^\\]]+)\\]'))?.[1];
  assert.ok(list,group);
  assert.deepEqual(sorted([...list.matchAll(/['"](\w+)['"]/g)].map(m=>m[1])),sorted(names),group);
}
assert.match(loader,/compact\s*\?\s*['"]canal-small\.glb['"]\s*:\s*['"]canal\.glb['"]/);
assert.match(loader,/\.setMeshoptDecoder\(MeshoptDecoder\)/);
assert.match(shop,/import\(['"]\.\/remi-model\.js\?/);
assert.ok(/createRemiWorkshop\(\{compact:SURFACE_COMPACT,[^}]*defer:true/.test(town),'deferred mobile selection');
assert.ok(/local\(1\.18,\s*5\.07\),\s*pose:'repair',\s*face:2\.06\b/.test(town),'repair mark and facing');

function verify(file,kib,limit){
  const bytes=read('assets/remi/'+file);
  const {g,accessor,triangles}=inspectPaintedGlb(bytes,file,kib,limit,2*1024*1024);
  const names=ids=>sorted(ids.map(id=>g.nodes[id].name));
  const nodes=Object.fromEntries(g.nodes.map(n=>[n.name,n]));
  assert.deepEqual(sorted(g.nodes.map(n=>n.name)),sorted([...actor,...house,...faces]));
  assert.deepEqual(names(g.scenes[g.scene].nodes),sorted([...actor,...house]));
  assert.deepEqual(names(nodes.Head.children),sorted(faces));
  for(const node of g.nodes){
    assert.ok(!node.matrix&&!node.scale&&(!node.children||node.name==='Head'),node.name);
  }
  function pivot(name,position){
    const p=nodes[name].translation??[0,0,0];
    assert.ok(position.every((x,i)=>Math.abs(x-p[i])<.0001),name+' pivot');
  }
  for(const name of faces){
    pivot(name,[0,0,0]);
    assert.equal(nodes[name].rotation,undefined);
  }
  for(const name of ['ClockHour','ClockMinute'])pivot(name,[0,4.796,3.06]);
  pivot('Bicycle',[2.35,.016,3.85]);
  assert.ok(Math.abs(nodes.Bicycle.rotation[1]-Math.sin(.32/2))<.0001,'bike yaw');
  pivot('Head',[0,1.982,0]);
  pivot('ArmR',[.448,1.402,0]);
  pivot('ArmL',[-.448,1.402,0]);
  pivot('Wrench',[.384083,.554933,-.243006]);

  // Blender samples frames 1…133 every other frame at 24 fps. The runtime
  // combines all exported channels into a single 5.5 s repair action.
  const tracks=[];
  for(const {channels,samplers} of g.animations)for(const {target,sampler} of channels){
    const {input,output,interpolation='LINEAR'}=samplers[sampler];
    assert.equal(interpolation,'LINEAR');
    const times=accessor(input,'SCALAR',5126,4);
    assert.equal(times.count,67);
    assert.ok(Math.abs(times.min[0]-1/24)<.0001&&Math.abs(times.max[0]-133/24)<.0001);
    const values=target.path==='rotation'?accessor(output,'VEC4',5122,16,true):accessor(output,'VEC3',5126,12);
    assert.equal(values.count,times.count);
    tracks.push(g.nodes[target.node].name+'.'+target.path);
  }
  assert.deepEqual(sorted(tracks),sorted(['ArmL','ArmR','Head','Coat','Wrench'].flatMap(n=>[n+'.translation',n+'.rotation'])));
  console.log(file+' passed ('+bytes.length+' bytes, '+triangles+' triangles, '+tracks.length+' repair tracks)');
}
verify('canal-small.glb',500,22000);
verify('canal.glb',900,40000);
