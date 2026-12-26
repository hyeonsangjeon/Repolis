import * as T from 'three';
import {resolveCameraObstruction} from './camera-obstruction.js?v=clearsight-v2';
import {replyBook} from './mail-route.js?v=1';
import {buildReplyMarkers} from './mail-replies.js?v=1';

// A single tab carries one walk. No extra collision shapes, mail polling,
// browser storage, model requests or external links are involved.
export function replyTrail({scene,player,compact,reduced,glow,house,resolve,water,create,blockers}){
  const book=replyBook();
  let spots=[],markers=null,tracking=false;
  // Try to leave nine metres of open street behind the traveller before
  // the usual arrival camera chooses its final angle. One probe on open roads.
  const probe={focusY:1.7,desiredY:1.5+9*Math.sin(.4),requestedDistance:9},hit={};
  function clearance(p,door){
    const angle=Math.atan2(p.x-door.x,p.z-door.z);
    probe.focusX=p.x;probe.focusZ=p.z;
    probe.desiredX=p.x+Math.sin(angle)*9*Math.cos(.4);
    probe.desiredZ=p.z+Math.cos(angle)*9*Math.cos(.4);
    return resolveCameraObstruction(probe,blockers,hit).distance;
  }
  function gate(row,i){
    const r=house(row.repo);
    const front=new T.Vector3(0,0,1).applyQuaternion(r._group.quaternion);
    const point=r._pos.clone().addScaledVector(front,r._yard+.21);
    point.y=0;
    const yaw=Math.atan2(front.x,front.z);
    const arrival=point.clone();
    let best=Infinity;
    // Aim the camera over the shoulder, not through the traveller's head.
    const marker=point.clone();
    marker.x+=front.z*.42;marker.z-=front.x*.42;
    for(const step of [2.9,3.55,1.85,4.08,1.1]){
      for(const side of [-1.26,-.56,-1.9,.84,0,-2.7,2.25,-3.4,3.2]){
        const target=point.clone().addScaledVector(front,step);
        target.x+=front.z*side;target.z-=front.x*side;
        const spot=target.clone();resolve(spot);
        const cost=target.distanceToSquared(spot)+(water(spot)?100:0)+
          (marker.distanceToSquared(spot)>5.36**2?500:0)+Math.abs(step-2.9)*.5+Math.abs(side+1.26)*.09;
        if(cost>=best)continue;
        const score=cost+9-clearance(spot,r._pos);
        if(score<best){arrival.copy(spot);best=score;}
      }
      if(best<.02)break;
    }
    // Float the reply to the right of the path. The arrival faces the
    // front door, so even a close-up keeps both beret and letter visible.
    return {i,x:marker.x,z:marker.z,yaw,repo:r.repo,label:r.label,arrival,door:r._pos};
  }
  function clear(){
    markers?.dispose();markers=null;
  }
  function finish(rows,lead){
    if(!book.finish(rows,lead))return;
    clear();spots=book.letters.map(gate);tracking=true;
  }
  function range(p){
    const dx=player.position.x-p.x,dz=player.position.z-p.z;
    return dx*dx+dz*dz;
  }
  function nearby(){
    if(!tracking)return -1;
    return spots.findIndex(p=>range(p)<5.85**2);
  }
  function stamp(i){
    return book.stamp(i,spots[i]?.repo,nearby()===i);
  }
  function guide(repo){
    const p=spots.find(s=>s.repo===repo);
    if(!p)return null;
    tracking=true;
    return {_mail:true,gate:true,label:p.label,_pos:p.arrival,door:p.door,yaw:Math.atan2(p.arrival.x-p.door.x,p.arrival.z-p.door.z),arrived:()=>range(p)<5.85**2};
  }
  function tick(time,night,hidden){
    if(!tracking)return;
    let dist=Infinity;
    for(const p of spots)dist=Math.min(dist,range(p));
    if(dist>65*65){clear();return;}
    if(!markers&&dist<50*50&&!hidden){
      markers=create(()=>buildReplyMarkers(T,{scene,compact,reduced,glow,spots}));
    }
    markers?.update(time,book.mask,night,player.position,hidden);
  }
  return {finish,book,nearby,stamp,guide,tick,hit:ray=>markers?.hit(ray,nearby()),dispose:clear,
    debug:()=>({collected:book.collected,mask:book.mask,lead:book.lead,near:nearby(),
      markers:!!markers,spots:spots.map(({x,z,yaw,repo})=>({x,z,yaw,repo}))})};
}
