import * as T from 'three';
import {resetTravelerPose,placeTravelerBag} from './traveler.js?v=compass-v4';

// Reuse only the town traveller's baked geometry. Each dock already owns
// both materials on other meshes. Skip this subtree during GPU disposal.
export function dockTraveler(traveler,lit,paint){
  const player=new T.Group();
  player.userData.lagoonBorrowed=true;
  function copy(source){
    const part=new T.Mesh(source.geometry,source.material.isMeshBasicMaterial?paint:lit);
    part.name=source.name;
    part.position.copy(source.position);part.scale.copy(source.scale);
    for(const child of source.children){
      if(child.isMesh&&['Expression','HairAndHat','Feathers'].includes(child.name))part.add(copy(child));
    }
    return part;
  }
  let left,right,head;
  for(const source of traveler.model.children){
    if(!source.isMesh||!['Coat','Face','Sleeve','Boot','Satchel','ScarfEnds'].includes(source.name))continue;
    const part=copy(source);
    player.add(part);
    if(source===traveler.armL)left=part;
    if(source===traveler.armR)right=part;
    if(source===traveler.head)head=part;
  }
  resetTravelerPose(player);
  placeTravelerBag(player,false);
  head.position.y=2.34;
  return {player,left,right,head};
}
