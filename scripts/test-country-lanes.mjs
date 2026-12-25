import assert from 'node:assert/strict';
import {surveyLanes,terraceHeight} from '../assets/country-lanes.js';
import {paperBoatPose} from '../assets/quay-studio.js';
import {makePorchAir} from '../assets/porch-air.js';
import {seatLabel,studyCircle} from '../council/study.js';

const rings=[34,60,88,118,150].map(r=>({r}));
const shelters=[[46.75,23.4],[-54,55],[-69,-72],[89,-98],[27,74]];
function layout(lots,compact,available=()=>true){
  let seed=81784;
  return surveyLanes(rings,lots,compact,available,()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),shelters);
}
for(const compact of [false,true]){
  const empty=layout([],compact);
  assert.equal(empty.courts.length,30);
  assert.ok(empty.fields.length<=(compact?183:295));
  assert.equal(empty.trails.length,5);
  const lots=[{_x:118,_z:0,_yard:9.5},{_x:44,_z:76.21,_yard:9.99}];
  const plan=layout(lots,compact);
  assert.deepEqual(plan,layout(lots,compact));
  assert.equal(plan.bends.length,4);
  assert.equal(plan.courts.length,28);
  assert.ok(plan.signs.length>0);
  assert.ok(plan.banks.length>0&&plan.banks.length<=(compact?21:38));
  for(const b of plan.banks){
    assert.ok(terraceHeight(plan.banks,b.x,b.z)>.7);
    assert.equal(terraceHeight(plan.banks,b.x+b.s*b.r,b.z+b.c*b.r),0);
    let previous=0;
    for(let i=-100;i<=100;i++){
      const x=b.x+b.s*i*b.r*.01,z=b.z+b.c*i*b.r*.01,y=terraceHeight(plan.banks,x,z);
      assert.ok(y>=0&&y<1.15&&Math.abs(y-previous)<.099,'continuous foot and wheel height');
      previous=y;
    }
  }
  for(const {x,z,r} of [...plan.fields,...plan.banks,...plan.fringes.map(([x,z])=>({x,z,r:.67}))]){
    const d=Math.hypot(x,z);
    assert.ok(rings.every(o=>Math.abs(o.r-d)>=2.98+r));
    assert.ok(lots.every(b=>Math.hypot(x-b._x,z-b._z)>b._yard+r));
    for(const band of plan.bends){
      for(let j=1;j<band.length;j++){
        const p=band[j-1],q=band[j];
        for(const t of [0,.5,1]){
          assert.ok(Math.hypot(x-p.x-t*(q.x-p.x),z-p.z-t*(q.z-p.z))>=r+1.1,'plant obscures the curved footpath');
        }
      }
    }
  }
  const closed=layout(lots,compact,()=>false);
  assert.deepEqual([closed.bends,closed.courts,closed.fields,closed.signs,closed.fringes,closed.banks],[[],[],[],[],[],[]]);
}
assert.equal(makePorchAir(null,{reduced:true}),null);
const points=Array.from({length:161},(_,i)=>({x:0,z:-i})),pose={};
for(const index of [14,61,100,142])for(const side of [-1,1]){
  for(let i=0;i<512;i++){
    assert.equal(paperBoatPose(points,index,side,i*.125,pose),pose);
    assert.ok(pose.x*side>1.73&&pose.x*side<1.97&&Math.abs(pose.z+index)<4.11);
    assert.ok(pose.y>0&&pose.y<.075,'keel meets the actual water surface');
    assert.ok([43,80,117].every(b=>Math.abs(pose.z+b)>6),'clear of lifting bridges');
  }
}
// The study circle must not claim a live call, leak archived records or
// spend an extra seat when the visitor uses it on a local town.
const records=[{repo:'hidden',archived:true,stars:0},{repo:'example',stars:0,lang:'Python'},{repo:'catalog',stars:2,lang:'Python'}];
for(const lang of ['ko','en']){
  const reading=studyCircle(records,'example',lang,'hearsay');
  assert.equal(reading.turns[0].sage,'hearsay');
  assert.equal(new Set(reading.turns.map(row=>row.sage)).size,3);
  assert.ok(!JSON.stringify(reading).includes('hidden'));
  assert.match(reading.verdict.basis,/example.*Python/);
  assert.equal(studyCircle([],'example',lang),null);
  assert.match(seatLabel({reason:'daily_count',remaining:0},lang),/0\/3/);
  assert.doesNotMatch(seatLabel({reason:'disabled',remaining:null},lang),/3\/3/);
}
console.log('Country lanes, terrace heights, paper boats and local study checks passed');
