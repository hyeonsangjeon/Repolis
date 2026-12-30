import * as T from 'three';
import {townGeometry} from './town-art.js?v=1';
import {createTraveler} from './traveler.js?v=compass-v5';

const robes={
  msdocs:['Vega',0x39387f,0x8988ef,'S_Tablet'],
  deepwiki:['Rigel',0x125557,0x21bcb5,'S_Chart'],
  context7:['Mira',0x84435e,0xda7891,'S_Folio'],
  huggingface:['Lyra',0x85402b,0xff9d3e,'S_Hammer']
};

// Keep the existing speaking, walking and constellation-reading joints.
// Clothing belongs to the head, hand props to the arm. Vega's chart has
// two independent pivots driven by consultTablet during a conversation.
export function dressScholar(group,kind,toon,npcFaces){
  const [name,color,accent,prop]=robes[kind];
  const hat=townGeometry('S_'+name);
  if(!hat||!townGeometry('P_BareHair')||!townGeometry(prop)||
     (kind==='msdocs'&&!townGeometry('S_Screen')))return false;
  const {model,head,armL,armR,legL,legR}=createTraveler({toon,resident:{scholar:true,color,accent}});
  group.add(model);
  group.name='Scholar · '+name;
  Object.assign(group,{_head:head,_armL:armL,_armR:armR,_legL:legL,_legR:legR});
  npcFaces.add(head.material);
  const cloth=armR.material;
  const crown=new T.Mesh(hat,cloth);
  crown.name=name+' · headdress';
  head.add(crown);
  const book=new T.Mesh(townGeometry(prop),cloth);
  book.name=name+' · trade';
  if(kind==='msdocs'){
    const screen=new T.Mesh(townGeometry('S_Screen'),new T.MeshBasicMaterial({vertexColors:true}));
    screen.name='Vega · screen';
    book.position.set(.5,1.18,.3);
    screen.position.set(.5,1.2,.36);
    book.rotation.set(-.5,0,.1);screen.rotation.copy(book.rotation);
    group.add(book,screen);
    group._tablet={book,screen};
  }else{
    book.position.set(.024,-.56,.225);
    book.rotation.set(-.28,.14,kind==='huggingface'?-.4:-.12);
    armR.rotation.x=-.29;
    armR.add(book);
  }
  return true;
}

// The original scholar has loose facial parts. The new rig puts them under
// Face inside a child group, but the tablet still lives in world-actor space.
// Borrow just the painted meshes with fresh transforms for each encounter.
export function borrowVega(body,source,lit,ink){
  if(source?._head?.name!=='Face'||!source._tablet)return null;
  let head,arm;
  const copy=original=>{
    const part=new T.Mesh(original.geometry,original.material.isMeshBasicMaterial?ink:lit);
    part.name=original.name;
    part.scale.copy(original.scale);
    part.position.copy(original.position);
    return part;
  };
  for(const part of source._head.parent.children){
    if(!part.isMesh||!['Coat','Face','Boot','Sleeve'].includes(part.name))continue;
    const clone=copy(part);
    body.add(clone);
    if(part===source._armL)arm=clone;
    if(part!==source._head)continue;
    head=clone;
    head.position.set(0,2,0);
    for(const detail of part.children){
      if(detail.isMesh&&['Expression','HairAndHat','Vega · headdress'].includes(detail.name)){
        head.add(copy(detail));
      }
    }
  }
  const book=copy(source._tablet.book),screen=copy(source._tablet.screen);
  book.position.set(.5,1.18,.3);
  screen.position.set(.5,1.2,.36);
  book.rotation.set(-.5,0,.1);screen.rotation.copy(book.rotation);
  body.name='Vega · visitor';
  body.add(book,screen);
  return {head,arm};
}
