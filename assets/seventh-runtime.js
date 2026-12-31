import * as THREE from 'three';
import {createLetters,clueValue,reunion,gardenChoices} from './seventh-house.js?v=3';
import {keepsakeTrails,nextMorning,trailTitle,invitationName,inviteLine} from './seventh-walks.js?v=1';
import {createSeventhLights} from './seventh-lights.js?v=4';
import {mountPost,souvenirLine} from './seventh-post.js?v=5';
import {seventhDusk} from './seventh-dusk.js?v=1';
import {forgetSeventhConsultations} from './seventh-agents.js?v=1';

// The town continues to own the actor rigs, collisions, model calls, input and
// animation clock. This bridge has one optional room and three lamp slots.
export function seventhTown(api){
  const {actor,catalog,diary,homes,observatory,player,scene,renderer,compact,reduced}=api;
  const lots=new Map(catalog.map(r=>[r.repo,r]));
  const letters=createLetters({storage:api.storage,day:()=>diary.snapshot().today,publicHouse:key=>lots.has(key)});
  const lights=createSeventhLights({scene,compact,reduced,winter:api.winter,glow:api.glow});
  lights.setHearths(homes);
  const places=[];
  const desks=new Map(homes.filter(h=>h.id==='rin'||h.id==='nari').map(h=>[h.id,{x:h.porch.x,z:h.porch.z,yaw:h.rot}]));
  if(observatory)desks.set('vega',observatory);
  const ko=()=>api.lang()==='ko';
  let post,book,room=null,lastAspect=0,check=0,lastDay='',returnTrip=null,awaiting=null,mailTime=0;
  const gate=(r,side,step)=>{
    const front=new THREE.Vector3(0,0,1).applyQuaternion(r._group.quaternion);
    const pos=r._pos.clone().addScaledVector(front,r._yard+step);
    pos.x+=front.z*side;pos.z-=front.x*side;pos.y=0;
    return {x:pos.x,z:pos.z,side,yaw:Math.atan2(front.x,front.z)};
  };
  const spot=repo=>places.find(p=>p.key===repo);
  function near(p,r){return (player.position.x-p.x)**2+(player.position.z-p.z)**2<r*r;}
  function at(repo){const p=spot(repo);return !!p&&near(p,6.25);}
  let invitation=null,mailGuide=null,chosenItem=null;
  function morningPlan(b,d){
    if(api.film)return null;
    const plan=nextMorning(b,d,gardenChoices(api.houses,d,b.lights));
    if(plan?.theme==='return'){
      const gift=b.lights.find(l=>l.repo===plan.repo)?.homeward;
      if(gift)plan.homeward=gift;
    }
    return plan;
  }
  function sameInvitation(a,b){
    return !!a&&!!b&&a.kind===b.kind&&a.leader===b.leader&&a.repo===b.repo&&a.sourceDay===b.sourceDay&&a.homeward===b.homeward;
  }
  function changed(){
    book=letters.read();
    const d=diary.snapshot();
    lastDay=d.today;
    if(book.route){
      const house=lots.get(book.route.repo);
      if(house?.stars!==0||clueValue(house,book.route.kind)===null){
        book.route=null;letters.cancel();api.cancel();
      }
    }
    invitation=morningPlan(book,d);
    returnTrip=reunion(book,d);
    // They may have visited on their own. Leave the letter open, but don't
    // keep sending the group back until the traveller accepts the invitation.
    if(returnTrip&&d.memories.some(e=>e.kind==='return'&&e.repo===returnTrip.repo&&e.day===d.today))returnTrip=null;
    places.length=0;
    for(const l of [book.route,...book.lights]){
      if(!l||spot(l.repo)||places.length>=3)continue;
      const r=lots.get(l.repo);
      // Stop beside the gate, away from the letterbox and the garden lane.
      let place;
      for(const offset of [2,-2,3,-3,1.7,-1.7]){
        const slot=gate(r,offset,.94);
        const p=new THREE.Vector3(slot.x,0,slot.z);
        api.resolve(p);
        if(Math.hypot(p.x-slot.x,p.z-slot.z)<.08){place=slot;break;}
      }
      places.push({...place||gate(r,2,1.5),key:l.repo,friend:l.id,kind:l.kind,votes:l.votes,homeward:l.homeward,
        lit:book.lights.some(g=>g.repo===l.repo),active:l===book.route});
    }
    lights.setPlaces(places);
    post?.refresh();check=0;
  }
  function repel(p){
    let hit=false;
    for(const s of places){
      const x=p.x-s.x,z=p.z-s.z,d=x*x+z*z;
      if(d>=.92**2)continue;
      const scale=.92/Math.sqrt(d||1);
      p.x=s.x+(d?x*scale:.92);p.z=s.z+z*scale;hit=true;
    }
    return hit;
  }
  function guide(target,taxi){
    const p=target.home?desks.get(target.home):spot(target.repo);
    if(!p)return;
    const name=target.home?({vega:ko()?'베가의 별자리 연구실':'Vega’s star room',rin:ko()?'린의 서재':'Rin’s study',nari:ko()?'나리의 온실':'Nari’s greenhouse'})[target.home]:lots.get(target.repo).label;
    const yaw=p.yaw,dist=target.home?2.25:3.95;
    // On narrow streets the house behind the cab shortens the camera arm.
    // Step to the left for the portrait shot so the three friends fit beside
    // the lantern. Keep the drop-off inside the delivery circle.
    const portrait=taxi&&p.homeward&&innerWidth<innerHeight;
    const side=target.home?0:portrait?Math.max(-4.35,-p.side-2.15):-p.side;
    const pos=new THREE.Vector3(p.x+Math.sin(yaw)*dist+Math.cos(yaw)*side,0,p.z+Math.cos(yaw)*dist-Math.sin(yaw)*side);
    api.resolve(pos);
    if(Math.hypot(pos.x-p.x,pos.z-p.z)>(portrait?6:5)){
      pos.set(p.x,0,p.z);api.resolve(pos);
    }
    api.navigate({_seventh:true,gate:!target.home,homeward:!!p.homeward,label:name,_pos:pos,yaw:portrait?yaw-.53:yaw,
      arrived:()=>near(p,target.home?(target.home==='vega'?6:4.25):6.25)},taxi);
  }
  function openRoom(id,factory){
    if(room)return;
    chosenItem=null;
    room=factory({id,compact,reduced,host:actor(id),night:api.night()});
    const saved=book.stamps.find(s=>s.id===id&&s.kind==='room');
    if(saved)room.keep(saved.item);
    lastAspect=0;
  }
  function exitRoom(){
    if(!room)return;
    room.dispose();room=null;
    changed();api.restore();
    if(!book.route&&chosenItem){
      mailGuide=keepsakeTrails(book,lastDay).find(p=>p.kind===chosenItem)?.leader;
      if(mailGuide)mailTime=14;
    }
    chosenItem=null;
  }
  function render(dt){
    if(!room)return false;
    const aspect=innerWidth/Math.max(1,innerHeight);
    if(aspect!==lastAspect){room.resize(aspect);lastAspect=aspect;}
    room.update(dt);
    const exposure=renderer.toneMappingExposure,tone=renderer.toneMapping;
    const shadow=renderer.shadowMap.needsUpdate;
    try{
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.02;
      renderer.shadowMap.needsUpdate=false;renderer.info.reset();
      renderer.setRenderTarget(null);renderer.clear();renderer.render(room.scene,room.camera);
    }finally{
      renderer.shadowMap.needsUpdate=shadow;
      renderer.toneMapping=tone;renderer.toneMappingExposure=exposure;
    }
    return true;
  }
  function tick(dt,blocked){
    lights.tick(dt,player.position,api.night());
    if(blocked){post.nearby(hidden);check=0;return;}
    if(mailTime>0)mailTime-=dt;
    if((check-=dt)>0)return;
    check=.16;
    if(book.route&&at(book.route.repo)){
      post.nearby({type:'delivery',repo:book.route.repo,near:true});return;
    }
    if(!book.route&&mailTime>0&&mailGuide){
      post.nearby({type:'stroll',label:invitationName(mailGuide,api.lang())});return;
    }
    for(const [id,d] of desks)if(near(d,id==='vega'?6:4.25)){
      post.nearby({type:'home',id});return;
    }
    if(book.route)post.nearby({type:'delivery',repo:book.route.repo,near:false});
    else{
      const l=places.find(p=>near(p,5.6));
      post.nearby(l?{type:'lit',id:l.friend}:mailTime>0?{type:'mail'}:null);
    }
  }
  const hidden={type:'hidden'};
  changed();
  function dispatch(plan){
    if(plan.homeward&&plan.theme==='return')milestone('reply',plan.repo);
    awaiting=plan;
    api.dispatch(plan);
  }
  function extraMail(stack,card,close){
    if(api.film)return;
    const b=letters.read(),d=diary.snapshot();
    if(b.route)return;
    const lang=api.lang(),trails=keepsakeTrails(b,d.today);
    const morning=morningPlan(b,d);
    function add(plan,key){
      const label=invitationName(plan.leader,lang);
      const title=trailTitle(plan.kind,lang);
      const detail=title||inviteLine(plan,lang);
      const btn=card(stack,key,plan.morning?'☀':'✦',label,detail,()=>{
        const pending=letters.read(),now=diary.snapshot();
        if(pending.route||d.today!==now.today||
          plan.morning&&!sameInvitation(plan,morningPlan(pending,now))||
          title&&!keepsakeTrails(pending,d.today).some(p=>p.kind===plan.kind)){
          post.showInbox();return;
        }
        close();dispatch(plan);
      },!!plan.morning);
      btn.dataset.id=plan.leader;
      if(plan.morning)stack.prepend(btn);
    }
    if(morning)add(morning,'morning');
    for(const plan of trails)if(plan.kind!==morning?.kind)add(plan,'stroll-'+plan.kind);
  }
  function milestone(kind,repo){
    if(!api.film)api.homewardEvent?.({kind,id:'rin',repo});
  }
  let sharedLight=null;
  function matchingGate(gift){
    const gate=spot(gift.repo);
    return gate?.lit&&gate.homeward===gift.homeward?gate:null;
  }
  function reunionLight(gift){
    const gate=matchingGate(gift);
    if(!gate)return null;
    sharedLight=seventhDusk(THREE,{scene,gate,mark:gate.homeward,compact,reduced,shared:true,
      onDispose(){sharedLight=null;}});
    return sharedLight;
  }
  function replay(gift){
    const gate=matchingGate(gift);
    if(!gate)return;
    api.showDusk(()=>{
      // The walk's clock pauses in scenery mode. Its next tick reveals the
      // smaller pattern again if the conversation is still going.
      sharedLight?.hide();
      return seventhDusk(THREE,{scene,gate,mark:gate.homeward,compact,reduced,lang:api.lang()});
    });
  }
  post=mountPost({...api,letters,house:repo=>lots.get(repo),at,guide,dispatch,extraMail,
    open(){mailTime=0;mailGuide=null;api.open();},
    canVisit:id=>desks.has(id),openRoom,exitRoom,focus:i=>room?.focus(i),
    keep(item){chosenItem=item;room?.keep(item);},changed,
    depart:entry=>milestone('departure',entry.repo),replay,
    lit(plan){
      changed();api.cancel();api.celebrate(spot(plan.repo));dispatch(plan);
      if(plan.homeward){milestone('homecoming',plan.repo);replay(plan);}
    }
  });
  function refresh(){changed();}
  function clear(){
    mailTime=0;
    awaiting=returnTrip=null;
    forgetSeventhConsultations();
    const ok=letters.clear();
    api.cancel();changed();return ok;
  }
  function complete(plan,joined){
    if(plan.seventh||joined){
      if(joined){
        letters.walk(plan);
        if(plan.morning)letters.mark('out');
        if(plan.stop&&trailTitle(plan.kind,api.lang()))letters.mark(plan.kind);
      }
      if(plan===awaiting)awaiting=null;
      changed();
    }
  }
  function next(){
    if(awaiting)return awaiting;
    if(!returnTrip&&lastDay!==diary.snapshot().today)changed();
    return returnTrip;
  }
  function greet(id){
    if(book.lights[0]?.id===id&&returnTrip)
      return ko()?'우리가 밝힌 등불, 오늘 같이 보러 갈까요?':'Shall we go see the lantern we lit?';
    return souvenirLine(id,book,api.lang());
  }
  window.addEventListener('storage',e=>{
    if(api.film)return;
    const reset=e.key===null||e.newValue===null&&['repolis.trio.v1','repolis.seventh.v1'].includes(e.key);
    if(!reset&&e.key!=='repolis.seventh.v1')return;
    const rerouted=book.route?.repo!==letters.read().route?.repo;
    if(reset){
      mailTime=0;
      awaiting=null;
      forgetSeventhConsultations();
      api.resetTrip();
    }
    if(reset||rerouted){
      if(reset&&post.reading||post.atAddress)post.close();
      api.cancel();
    }
    changed();
  });
  function close(){if(post.reading)post.close();}
  window.addEventListener('pagehide',close);
  renderer.domElement.addEventListener('webglcontextlost',close);
  return {post,refresh,repel,tick,render,complete,greet,next,clear,reunionLight,
    morning(){
      if(api.film)return null;
      changed();
      return book.read.some(e=>e.day===lastDay&&e.code==='hello')?null:invitation;
    },
    offer(plan){
      const b=letters.read(),d=diary.snapshot();
      if(b.read.some(e=>e.code==='hello'&&e.day===d.today)||!sameInvitation(plan,morningPlan(b,d)))return false;
      letters.mark('hello');mailGuide=plan.leader;mailTime=18;check=0;
      return true;
    },
    deliver(){
      const recent=letters.read();
      if(!recent.lights.length&&!recent.route&&!recent.read.some(e=>e.code==='start'))mailTime=14;
    },
    litGates:()=>letters.read().lights.map(({id,repo})=>({id,repo})),
    get delivering(){return !!book.route;},
    get queued(){return awaiting;},
    defer(plan){awaiting=plan;},
    started(plan){
      if(plan!==awaiting)return false;
      awaiting=null;return true;
    },
    debug:()=>({book,places,inside:!!room,returnTrip,invitation,awaiting,desks:[...desks]})};
}
