import assert from 'node:assert/strict';
import { houseNews, gardenNotes } from '../assets/house-garden.js';
import { houseTrimGeometry } from '../assets/house-architecture.js';

const day='2026-12-24',stamp=Date.parse(day);
const house={created:'2026-12-15',pushed:day,release_tag:'v1',release_date:day,
  stars:1,garden:{id:27,star:day,first:day,leaves:day,thanks:day}};
const news=houseNews(house,stamp,true);
assert.deepEqual(news,{star:true,first:true,leaves:true,thanks:true,release:true,build:3,ivy:false});
assert.equal(houseNews(house,stamp,false),null);
assert.equal(houseNews(house,stamp+14*86400000,true),null);
assert.equal(houseNews({...house,archived:true},stamp,true),null);
assert.equal(houseNews({...house,_ruin:true},stamp,true),null);
assert.equal(houseNews({...house,garden:{}},stamp,true).star,false);
assert.equal(houseNews({...house,stars:0},stamp,true).first,false);
assert.equal(houseNews({created:'2026-12-25',pushed:'2020-02-31',release_date:day},stamp,true),null);
for(const [days,stage] of [[0,1],[2,1],[3,2],[6,2],[7,3],[13,3],[14,0]]){
  const now=stamp+days*86400000;
  assert.equal(houseNews({created:day},now,true)?.build||0,stage);
  const info=houseNews({...house,created:day},now,true);
  assert.equal(!!info?.leaves,days<5);
  assert.equal(!!info?.star,days<7);
  assert.equal(!!info?.release,days<14);
  assert.equal(!!info?.thanks,days<14);
}
const ivy=houseNews({pushed:day},stamp+180*86400000,true);
assert.equal(ivy.ivy,true);
assert.equal(houseNews({pushed:day},stamp+179*86400000,true),null);
assert.match(gardenNotes(news,true),/별꽃.+새잎.+꽃바구니.+감사패.+입주/);
assert.match(gardenNotes(news,false),/starflower.+leaves.+ribbon.+plaque.+neighbors/);
assert.equal(gardenNotes(null,true),'');

class Geometry {
  setAttribute(name,attr){this[name]=attr;}
  setIndex(indices){this.indices=indices;}
  computeBoundingSphere(){}
  computeVertexNormals(){}
}
class Attribute {constructor(array){this.array=array;}}
const three={BufferGeometry:Geometry,Float32BufferAttribute:Attribute,Int8BufferAttribute:Attribute,
  Uint8BufferAttribute:Attribute,Color:class {set(c){this.r=(c>>16&255)/255; this.g=(c>>8&255)/255; this.b=(c&255)/255;}}};
for(const compact of [true,false]){
  let high=0,extra=0;
  for(const [kind,roof] of Object.entries({cabin:'aframe',cottage:'gable',house:'hip',shop:'flat',tower:'shed',villa:'barrel',manor:'mansard',mansion:'gambrel'})){
    const spec={kind,roof,w:6,h:9,d:6,topW:6,topH:11,tier:1,flags:true,yardRadius:7,yardSeed:91,gardenSide:1,
      accent:0x175658,roofColor:0xc56c48,entranceColor:0xae4534,windows:{xs:[-1.5,0,1.5],rows:[4,6,8],scaleX:1,scaleY:1}};
    const base=houseTrimGeometry(three,new Geometry(),spec,compact);
    for(const garden of [news,ivy,{...news,build:2},{...news,build:1}]){
      const mesh=new Geometry();
      const detailed=houseTrimGeometry(three,mesh,{...spec,garden},compact);
      assert.equal(detailed,mesh);
      const n=mesh.position.array.length;
      const bytes=6*n+mesh.indices.length*2;
      assert.ok(mesh.position.array.every(Number.isFinite)&&mesh.color.array.length===n&&mesh.normal.array.length===n);
      assert.ok(n/3<65535&&mesh.indices.every(i=>Number.isInteger(i)&&i>=0&&i<n/3));
      assert.ok(mesh.indices.length>base.indices.length);
      high=Math.max(high,bytes);
      extra=Math.max(extra,(mesh.indices.length-base.indices.length)/3);
    }
  }
  console.log(compact?'compact':'desktop',high,'bytes at most, up to',extra,'added triangles');
  assert.ok(high<=(compact?82:144)*1024);
  assert.ok(extra<=(compact?500:600));
}
