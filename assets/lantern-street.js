// Each lit lot owns at most three small batches. The house itself stays
// untouched so switching LOD, touring a different town or clearing the book
// never has to reconstruct a window or a shared facade material.
import {gardenGate,littleWhale,readGardenNote} from './lantern-walk.js?v=1';
import {lanternTown} from './lantern-market.js?v=1';
import {paper,workshop,paperLamp} from './lantern-crafts.js?v=1';

function decorate(h,lot,code,compact){
  const {w,d,windows,yardRadius:r}=lot._lodSpec;
  const kit=workshop(compact);
  const gold=0xfebe57,jade=0x0c5658,cream=0xffe4a8,berry=0xdb5544,ink=0x643935;
  const port=paper[h.index],colors=h.index===1?[0xff8433,0xf26f99]:[0x9ee9ff,0xffc64c,0xff7b43];
  // The daily catalog grows small arrangements. Clones are operations,
  // not visitors, and no growth signal ever writes back to GitHub.
  kit.place(0,0,0);
  const z=d*.5+.2;
  const panes=windows.rows.slice().reverse().flatMap(y=>windows.xs.map(x=>({x,y})));
  for(const {x,y} of panes.slice(0,h.windows)){
    const dx=windows.scaleX,dy=windows.scaleY;
    for(const a of [-1,1])for(const b of [-1,1])
      kit.box(b===-1?0xffbd62:0xffdf94,x+.225*dx*a,y+.259*dy*b,z-.033,.37*dx,.43*dy,.022,0,true);
    kit.glow(0xffb55d,x,y,z+.01,.97*dy);
  }
  const span=Math.min(w*.41,2.8),height=Math.max(2.94,windows.rows.at(-1)-.59*windows.scaleY);
  for(let i=0;i<3;i++){
    const x=(i-1)*span,y=height+Math.abs(i-1)*.31;
    if(i>0)kit.stick(ink,.023,[x-span,height+Math.abs(i-2)*.31,z+.49],[x,y,z+.49]);
    kit.stick(ink,.04,[x,y,z-.17],[x,y,z+.55]);
    paperLamp(kit,x,y-.17,z+.49,.235,code?colors[code[i]]:port);
  }
  // The brass sign hangs inside the existing curb, clear of the gate.
  const side=lot._lodSpec.gardenSide||1,offset=Math.min(2.26,r*.5);
  kit.place(side*offset,0,Math.sqrt(r*r-offset*offset)-.57);
  kit.post(ink,0,1.03,0,.06,2.06);
  kit.post(gold,0,2.01,0,.1,.13);
  kit.bud(cream,0,2.17,0,.106,.18,.106,true);
  kit.box(gold,0,1.53,0,1.3,.6,.12);
  kit.box(jade,0,1.53,.06,1.23,.52,.066);
  for(let i=0;i<3;i++)kit.bud(code?colors[code[i]]:port,(i-1)*.34,1.53,.115,.09,.162,.042,true);
  if(h.cue==='release'||h.cue==='first'||h.cue==='star')paperLamp(kit,0,2.53,0,.2,0xffbd45);
  kit.box(berry,0,.44,0,1.38,.36,.53);
  kit.box(cream,0,.62,0,1.47,.08,.58);
  for(let j=0;j<h.blooms;j++){
    const x=h.blooms===1?0:(j/(h.blooms-1)-.5)*1.11,y=.85+(j%2)*.13;
    kit.stick(jade,.02,[x,.55,.11],[x,y,.16]);
    kit.bud(0x59a668,x+.06,.74,.12,.145,.068,.08);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      kit.bud(j%2?0xff9c57:port,x+.091*Math.cos(a),y+.091*Math.sin(a),.18,.073,.073,.063);
    }
    kit.bud(gold,x,y,.231,.066,.066,.035,true);
  }
  const model=kit.finish('Lantern house · '+h.index);
  model.position.copy(lot._pos);model.quaternion.copy(lot._group.quaternion);
  return model;
}

export function lanternStreet(api){
  const {catalog,scene,compact,houses}=api;
  const town=lanternTown(api),fronts=new Map();
  let whale=null,following=false;
  function companion(book){
    following=book.companion&&book.visits.some(i=>fronts.has(i));
    if(following&&!whale){
      whale=littleWhale(compact,api.reduced);
      scene.add(whale.root);
    }
    if(whale&&!following)whale.root.visible=false;
  }
  function near(player){
    let place=null,best=4.6**2;
    for(const stop of fronts.values()){
      const d=stop.gate.distanceToSquared(player);
      if(d<best){place=stop;best=d;}
    }
    return place;
  }
  function remove(i){
    const model=fronts.get(i)?.model;
    if(!model)return;
    model.removeFromParent();model.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});fronts.delete(i);
  }
  function setBook(book){
    town.setLit(book.lit.length,book);
    for(const h of houses){
      const i=h.index;
      if(!book.lit.includes(i)){remove(i);continue;}
      const code=book.local[i],key=code?.join('')||'-';
      if(fronts.get(i)?.key===key)continue;
      remove(i);
      const lot=catalog.find(x=>x.repo===h.repo);
      if(!lot?._lodSpec?.windows)continue;
      const model=decorate(h,lot,code,compact);
      model.visible=false;scene.add(model);fronts.set(i,{model,key,gate:gardenGate(lot),h});
    }
    companion(book);
  }
  function update(camera,dt,hidden){
    town.update(camera,dt,hidden);
    for(const {model} of fronts.values()){
      model.visible=!hidden&&camera.position.distanceToSquared(model.position)<(compact?54:85)**2;
    }
  }
  return {setBook,update,companion,near,readGardenNote,stop:i=>fronts.get(i),
    follow(player,camera,t,dt,hidden){if(following)whale.follow(player,camera,t,dt,hidden);},
    stamps:()=>({following,visible:!!whale?.root.visible,
      gates:[...fronts.values()].map(({h,gate})=>({id:h.index,x:gate.x,z:gate.z,yaw:catalog.find(r=>r.repo===h.repo)._group.rotation.y}))}),
    parade:town.parade,stopParade:town.stopParade,frameParade:town.frameParade,status:()=>({...town.status(),houses:[...fronts.keys()]}),
    dispose(){whale?.dispose();town.dispose();for(const i of fronts.keys())remove(i);}};
}
