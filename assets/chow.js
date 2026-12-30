import * as THREE from 'three';
import { assembly } from './plaza.js?v=5';
import { animalParts, together } from './town-fauna.js?v=1';

// Woolly collars, a little blue tongue and a plume that curls over the back.
// Fur highlights are vertex colors. The entire town shares three sets of
// geometry, with independent joints for the head, tail and diagonal paw pairs.
export const CHOW_COATS=[
  {fur:0xffe4af,ruff:0xdb995b,bib:0xfff6dd,ears:0xbd683e,bow:0xce3444},
  {fur:0xee9146,ruff:0xaa4d24,bib:0xffd195,ears:0x84422a,bow:0x1c9290},
  {fur:0x514961,ruff:0x302c42,bib:0xb3a1a1,ears:0x2b2336,bow:0xffac28},
];

function sculpt({fur,ruff,bib,ears,bow},compact){
  const body=assembly(),head=assembly(),tail=assembly(),face=assembly(),paws=[assembly(),assembly()];
  const ink=0x261d2c,n=compact?7:9;
  function puff(batch,color,x,y,z,w,h,d,roll=0,yaw=0,count=n){
    const shape=new THREE.SphereGeometry(1,count,Math.max(4,Math.round(count*.57)));
    shape.scale(w,h,d).rotateZ(roll).rotateY(yaw);
    batch.add(shape,color,x,y,z);
  }
  puff(body,ruff,0,.52,-.063,.504,.39,.66);
  puff(body,fur,0,.61,-.09,.52,.432,.648,0,0,n+2);
  for(const side of [-1,1]){
    puff(body,fur,.319*side,.46,-.314,.214,.26,.274);
    puff(body,ruff,.335*side,.54,.278,.222,.25,.215,-.27*side);
    // Front right and rear left land together. Each pair shares a high pivot.
    for(const front of [-1,1]){
      const paw=paws[front===side?0:1],x=side*.28,z=front*.4;
      puff(paw,fur,x,-.158,z,.154,.205,.159);
      puff(paw,bib,x,-.307,z+.035,.172,.112,.205);
    }
  }
  // A curled dorsal tail, with a tuft at the tip.
  puff(tail,ruff,0,.032,-.073,.148,.194,.165);
  puff(tail,fur,.05,.175,-.024,.17,.186,.211,-.43);
  puff(tail,fur,.128,.247,.122,.157,.151,.209,-.79,.46);
  puff(tail,bib,.218,.197,.232,.112,.112,.144,-.51,.72);

  // The mane frames the cheek tufts, leaving the ears and bow visible.
  puff(head,ruff,0,-.04,-.067,.572,.533,.416,0,0,n+3);
  for(let i=0;i<10;i++){
    const a=i*Math.PI*.2,x=Math.cos(a),y=Math.sin(a);
    puff(head,y<-.35?bib:fur,x*.453,y*.429-.036,-.004,.17,.166,.213,a,0,6);
  }
  puff(head,fur,0,.038,.096,.472,.443,.372,0,0,n+5);
  for(const s of [-1,1]){
    puff(head,ears,.308*s,.399,.026,.144,.211,.137,-.326*s);
    puff(head,0xff9b8b,.312*s,.404,.092,.092,.146,.092,-.326*s);
    puff(head,fur,.307*s,-.112,.26,.199,.167,.136,-.113*s);
    puff(head,bib,.087*s,-.113,.413,.146,.127,.108);
    puff(head,bib,.188*s,.179,.415,.072,.03,.036,-.12*s,0,7);
    puff(face,ink,.192*s,.037,.437,.058,.079,.036,0,.39*s);
    puff(face,0xfffceb,.194*s-.014,.064,.471,.021,.024,.012,0,.39*s,6);
    puff(face,0xf58e7a,.291*s,-.074,.393,.062,.026,.02,0,.5*s,6);
    const smile=new THREE.CatmullRomCurve3([
      new THREE.Vector3(0,-.096,.529),new THREE.Vector3(.03*s,-.151,.528),
      new THREE.Vector3(.082*s,-.17,.515),new THREE.Vector3(.142*s,-.147,.502)]);
    face.add(new THREE.TubeGeometry(smile,6,.012,4),ink);
    puff(head,bow,.128*s,-.399,.309,.142,.088,.066,.235*s);
  }
  puff(face,ink,0,-.068,.507,.095,.065,.055);
  puff(face,0x946459,-.022,-.047,.555,.035,.014,.013,0,0,6);
  puff(face,0x6e528a,0,-.203,.476,.073,.099,.042);
  puff(face,0xb593cd,0,-.23,.492,.062,.063,.033);
  puff(head,0xffc14f,0,-.412,.36,.077,.083,.046);
  puff(head,0xffefa5,-.02,-.391,.392,.026,.023,.014,0,0,6);
  return [body,head,face,tail,...paws].map(batch=>batch.finish());
}

// Every coat shares the same two expressions. Swapping the geometry leaves
// the other dogs' eyes and materials untouched, without a seventh draw.
const expressions=new WeakMap();

export function chowFactory(toon,compact){
  const coatMat=toon(0xffffff),inkMat=new THREE.MeshBasicMaterial({vertexColors:true});
  coatMat.vertexColors=true;
  const face=animalParts('Dog',['Face','Eyes']);
  const painted=CHOW_COATS.map((_,i)=>animalParts('Dog'+i,['Body','Head','Tail','PawL','PawR']));
  const blink=face&&painted.every(Boolean)?{shut:face[0],open:together(THREE,...face)}:null;
  const shapes=blink?painted.map(([body,head,...legs])=>[body,head,blink.open,...legs]):
    CHOW_COATS.map(coat=>sculpt(coat,compact));
  return function createChow(coat){
    const parts=shapes[CHOW_COATS.indexOf(coat)]||shapes[0],dog=new THREE.Group();
    function joint(index,parent,name,y,z){
      const mesh=new THREE.Mesh(parts[index],index===2?inkMat:coatMat);
      mesh.name=name;
      mesh.receiveShadow=true;
      mesh.position.set(0,y,z);
      parent.add(mesh);
      return mesh;
    }
    joint(0,dog,'Chow',0,0);
    const head=joint(1,dog,'Ruff',.945,.44);
    head.rotation.x=-.16;
    const faceMesh=joint(2,head,'Smile',0,0);
    if(blink)expressions.set(faceMesh,blink);
    dog.userData.head=head;
    dog.userData.tail=joint(3,dog,'Plume',.857,-.516);
    dog.userData.legs=[joint(4,dog,'Paws',.422,0),joint(5,dog,'Paws',.422,0)];
    return dog;
  };
}

export function poseChow(dog,time,walking,reduced){
  const {head,tail,legs,ph}=dog.userData;
  const face=head.children[0],blink=expressions.get(face);
  if(blink)face.geometry=!reduced&&(time+ph)%4.73>4.594?blink.shut:blink.open;
  const beat=time*11+ph;
  const step=walking&&!reduced?Math.sin(beat):0;
  const wag=reduced?0:Math.sin(time*(walking?9:5)+ph);
  tail.rotation.z=wag*(walking?.48:.34);
  tail.rotation.y=wag*.38;
  head.rotation.x=-.16+Math.abs(step)*.061;
  head.rotation.z=walking?step*.048:reduced?0:.108*Math.sin(time*2.1+ph);
  head.rotation.y=walking||reduced?0:.27*Math.sin(time*1.38+ph);
  for(let i=0;i<2;i++){
    const stride=i?-step:step;
    legs[i].position.z=stride*.124;
    legs[i].position.y=.422+Math.max(0,stride)*.097;
  }
  dog.position.y=Math.abs(step)*.038;
}
