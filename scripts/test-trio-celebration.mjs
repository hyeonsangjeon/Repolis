import assert from 'node:assert/strict';
import {houseNews} from '../assets/house-garden.js';
import {gardenChoices,visitPlan} from '../assets/seventh-house.js';
import {outingLines,planOuting} from '../assets/trio-life.js';
import {createTrioCelebration} from '../assets/trio-celebration.js';

const repo='paper-lane',day='2026-12-26',stamp=Date.parse(day);
const diary={today:day,memories:[]};
const catalog={
  first:{stars:1,garden:{id:12,star:day,first:day}},
  release:{release_tag:'v2',release_date:day},
  thanks:{garden:{id:12,people:4,thanks:day}}
};
function row(kind){
  const house={repo,...catalog[kind]};
  const news=house._gardenNews=houseNews(house,stamp,true);
  return {house,repo,news};
}
function noEffect(plan,house){
  // Ordinary interactions allocate no material or geometry.
  const idle=createTrioCelebration({plan,house});
  idle.tick(1/60,2);
  assert.equal(idle.gesture(),undefined);
  idle.dispose();
}
const {house:released}=row('release');
for(const kind of ['walk','lamp','return','star','build','leaves']){
  noEffect({kind,theme:'release',repo,sourceDay:day},released);
}
const firstPlan={kind:'first',theme:'first',repo,sourceDay:day};
noEffect(firstPlan,{repo,stars:1});
noEffect(firstPlan,{repo,stars:1,garden:{id:12,star:day},_gardenNews:{star:true}});
noEffect(firstPlan,{...row('first').house,stars:0});

class Surface {
  disposed=0;
  setAttribute(key,attr){this[key]=attr;}
  dispose(){this.disposed++;}
}
class Attribute {
  constructor(data,n){assert.equal(n,3);this.array=new Float32Array(data);}
  setUsage(){}
}
class Mesh {
  constructor(geometry,material){Object.assign(this,{geometry,material});}
  scale={setScalar:n=>{assert.ok(n>=0&&n<=1);}};
  quaternion={copy:q=>{assert.ok(q);}};
  position={set:(x,y,z)=>{assert.deepEqual([x,z],[15,-3]);assert.ok(y>2&&y<4);}};
}
const THREE={
  Mesh,MeshBasicMaterial:Surface,BufferAttribute:Attribute,Float32BufferAttribute:Attribute,
  BufferGeometry:Surface,Vector3:class {},Sphere:class {constructor(p,r){this.radius=r;}},
  Color:class {setHex(hex){this.r=hex>>16;this.g=hex>>8&255;this.b=hex&255;}}
};
const camera={quaternion:{}},center={x:15,z:-3};
const draws=new Set();
const scene={add:m=>draws.add(m),remove:m=>assert.ok(draws.delete(m))};
const names=new Set();
for(const kind of Object.keys(catalog)){
  const item=row(kind),{house}=item;
  const plan=planOuting({diary,news:[item],setting:'snow'});
  const [choice]=gardenChoices([item],diary);
  const asked=visitPlan(choice,'vega','news');
  assert.equal(plan.kind,kind);
  assert.equal(plan.sourceDay,day);
  assert.equal(asked.sourceDay,day);
  assert.equal(asked.kind,kind);
  noEffect({...plan,repo:'other'},house);
  noEffect({...plan,sourceDay:'2026-12-25'},house);
  for(const changed of [{archived:true},{private:true},{_ruin:true},
    {_gardenNews:houseNews(house,stamp+14*86400000,true)}, {_gardenNews:houseNews(house,stamp,false)}]){
    noEffect(plan,{...house,...changed});
  }
  for(const lang of ['ko','en']){
    const lines=outingLines(asked,lang);
    assert.deepEqual(lines.map(t=>t.speaker),['vega','rin','nari']);
    assert.ok(lines.every(t=>t.line&&t.line.length<=80));
  }
  for(const compact of [false,true])for(const reduced of [false,true]){
    const effect=createTrioCelebration({THREE,scene,plan:compact?asked:plan,house,center,compact,reduced});
    assert.equal(draws.size,1);
    const [mesh]=draws,{geometry,material}=mesh;
    names.add(mesh.name);
    const pos=geometry.position.array,colors=geometry.color.array;
    assert.ok(pos.length>0&&pos.length%9===0&&pos.length===colors.length);
    assert.ok(pos.length/9<=(compact?60:96));
    assert.ok(colors.every(Number.isFinite));
    effect.tick(1/60,0,camera);
    const firstFrame=pos.slice();
    for(let i=0;i<350;i++){
      const turn=Math.min(2,Math.floor(i/90));
      effect.tick(1/45,turn,camera);
      for(const id of ['rin','nari','vega']){
        const gesture={first:'stars',release:'visit',thanks:'thanks'}[kind];
        assert.equal(effect.gesture(id),turn===2?gesture:undefined);
      }
      for(let j=0;j<pos.length;j+=3){
        const length=pos[j]**2+pos[j+1]**2+pos[j+2]**2;
        assert.ok(length<=geometry.boundingSphere.radius**2);
      }
    }
    assert.equal(geometry.position.array,pos);
    if(reduced)assert.deepEqual(pos,firstFrame);
    else assert.notDeepEqual(pos,firstFrame);
    effect.dispose();effect.dispose();effect.tick(1/60,2,camera);
    assert.equal(draws.size,0);
    assert.equal(geometry.disposed,1);
    assert.equal(material.disposed,1);
    assert.equal(effect.gesture('rin'),undefined);
  }
}
assert.equal(names.size,3);
console.log('Trio celebrations passed (dated news only, three gestures, bounded paper batches, reduced motion and disposal)');
