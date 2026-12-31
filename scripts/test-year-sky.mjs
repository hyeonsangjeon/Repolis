import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createYearSky,yearShot} from '../assets/year-sky.js';

const modes=['tree','lanterns','dawn'];
test('camera travels smoothly, anchors to this town’s tree and clears the gate before rising',()=>{
  const tree={group:{position:{x:6,z:39}}};
  for(const mode of modes)for(const portrait of [false,true]){
    const shot=p=>yearShot(mode,p,tree,portrait);
    assert.deepEqual(shot(-1),shot(0));assert.deepEqual(shot(NaN),shot(0));assert.deepEqual(shot(10),shot(1));
    let previous=shot(0);
    for(let i=1;i<=120;i++){
      const next=shot(i/120);
      for(const key of ['eye','look']){
        assert.equal(next[key].length,3);
        next[key].forEach((v,k)=>assert.ok(Math.abs(v-previous[key][k])<.65));
      }
      if(mode==='tree')assert.deepEqual([next.look[0],next.look[2]],[6,39]);
      if(mode==='lanterns'&&next.eye[1]<4.2)assert.ok(Math.hypot(next.eye[0],next.eye[2])<12.5);
      if(mode==='dawn')assert.ok(next.look[0]<next.eye[0]&&next.look[2]<next.eye[2]);
      previous=next;
    }
  }
});

// Keep the zero-build test independent of a GPU or npm. Record only the
// transforms and ownership events that make up the scene contract.
class Value{
  constructor(...data){this.set(...data);}
  set(...data){this.data=data;[this.x,this.y,this.z]=data;return this;}
  setRGB(...rgb){return this.set(...rgb);}
  setScalar(n){this.set(n,n,n);}
  length(){return Math.hypot(...this.data);}
  copy(v){return this.set(...v.data);}
  clone(){return new Value(...this.data);}
  lerpColors(a,b,t){this.set(a.x*(1-t)+b.x*t);}
}
class Resource{
  disposed=0;
  constructor(options){this.uniforms=options?.uniforms;}
  setAttribute(){}
  setXYZ(){}
  dispose(){this.disposed++;}
}
class Group{
  children=[];
  add(...objects){for(const o of objects){this.children.push(o);o.parent=this;}}
  removeFromParent(){this.parent.children.splice(this.parent.children.indexOf(this),1);}
  clear(){this.children.length=0;}
}
class Mesh extends Resource{
  visible=true;
  position=new Value();
  constructor(geo,mat){super();this.geometry=geo;this.material=mat;}
}
class Batch extends Mesh{
  instanceColor={};instanceMatrix={};isInstancedMesh=true;poses=[];
  constructor(geo,mat,n){super(geo,mat);this.limit=n;}
  setColorAt(i){assert.ok(i<this.limit);}
  setMatrixAt(i,m){assert.ok(i<this.limit&&m.data.every(Number.isFinite));this.poses[i]=m.data;}
}
class Pose{
  position=new Value();rotation=new Value();scale=new Value();quaternion=new Value();
  updateMatrix(){this.matrix={data:[this.position.x,this.position.y,this.position.z],premultiply(){}};}
}
const T={Group,Mesh,InstancedMesh:Batch,Object3D:Pose,Vector3:Value,Color:Value,
  PlaneGeometry:Resource,BufferGeometry:Resource,BufferAttribute:Resource,Float32BufferAttribute:Resource,
  MeshBasicMaterial:Resource,ShaderMaterial:Resource};
function town(compact,reduced){
  const scene=new Group(),camera={position:new Value(0,4,-13),quaternion:new Value(0,0,0,1)};
  scene.fog={color:new Value(1)};
  const sky={top:{value:new Value(2)},mid:{value:new Value(3)},bot:{value:new Value(4)},
    afterglow:{value:.23},sunArc:{value:new Value(-1,0,0,.12)}};
  const sunSky={visible:true},sun={color:new Value(5),intensity:.59};
  const hemi={color:new Value(6),groundColor:new Value(7),intensity:.15};
  const pane={position:new Value(1,2,3),geometry:{parameters:{width:1,height:2}},scale:new Value(1,1,1)};
  const buildings=[{_group:{updateWorldMatrix(){}},_windows:[pane,pane]},{}];
  const snapshot=()=>JSON.stringify([scene.fog,sky,sunSky,sun,hemi,camera,pane]);
  return {scene,snapshot,...createYearSky({T,scene,sky,sunSky,sun,hemi,camera,buildings,compact,reduced})};
}
test('one batch for all windows, bounded counts and no world or GPU ownership left on exit',()=>{
  for(const compact of [false,true]){
    const a=town(compact,false),before=a.snapshot();
    assert.equal(a.scene.children.length,0);
    a.update({mode:'tree',progress:1,count:0});
    assert.equal(a.debug().ornaments,0);
    a.update({mode:'tree',progress:1,count:999});
    assert.equal(a.debug().ornaments,compact?40:96);
    a.update({mode:'lanterns',progress:.73});
    assert.equal(a.debug().windows,2);
    assert.equal(a.debug().batches,3);
    assert.equal(a.debug().ornaments,compact?26:46);
    assert.equal(a.snapshot(),before);
    for(let i=0;i<3;i++){
      a.update({mode:'dawn',progress:.1});
      const disc=a.scene.children[2].children[0];
      const low=disc.position.y;
      a.update({mode:'dawn',progress:.8});
      assert.ok(disc.position.y>low);
      assert.notEqual(a.snapshot(),before);
      a.stop();
      assert.equal(a.snapshot(),before);
      assert.equal(a.scene.children.length,3);
      assert.ok(a.scene.children.every(g=>!g.visible));
    }
    const owned=a.scene.children.flatMap(g=>g.children.flatMap(o=>[o.geometry,o.material,...(o.isInstancedMesh?[o]:[])]));
    a.update({mode:'dawn',progress:1});
    a.dispose();a.dispose();
    a.update({mode:'tree',progress:1});
    assert.equal(a.snapshot(),before);
    assert.equal(a.scene.children.length,0);
    for(const o of owned)assert.equal(o.disposed,1);
  }
});
test('reduced motion holds the composition and keeps the window clock at real midnight',()=>{
  const a=town(true,true);
  for(const mode of modes){
    a.update({mode,progress:0});
    const first=a.scene.children.find(g=>g.visible).children[0];
    const start=JSON.stringify(first.poses||first.position);
    a.update({mode,progress:1});
    assert.equal(JSON.stringify(first.poses||first.position),start);
    if(mode==='lanterns')assert.equal(a.scene.children[1].children[2].material.uniforms.progress.value,1);
  }
  a.dispose();
});
