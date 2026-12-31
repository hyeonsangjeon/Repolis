import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { TOWN_LABEL_LIMITS } from '../assets/town-labels.js';

// Exercise the shipped join, interpolation and hit-test paths without a socket or renderer.
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const block=(from,to)=>html.slice(html.indexOf(from),html.indexOf(to,html.indexOf(from)));
const point=(x=0,y=0,z=0)=>({x,y,z,set(x,y,z){ Object.assign(this,{x,y,z}); }});
const peers=new Map(),player={position:point(),visible:true},camera={position:point(0,3,10)};
camera.near=.1;
camera.matrixWorldInverse={elements:{2:0,6:0,10:1,14:-10}};
camera.projectionMatrix={elements:{5:2}};
const viewport={width:1366,height:840,mobile:false};
const sprite=y=>({position:point(0,y),scale:point()});
let inside=false,underground=false;
const context={
  canalGarden:{deckHeight:pos=>pos.x===-130?.81:0},landscape:{banks:[]},terraceHeight:()=>0,
  FERRIS_POS:{x:160,z:-58,length:()=>Math.hypot(160,58)},CAROUSEL_POS:{x:180,z:-80},
  scenic:null,peers,player,camera,model:{visible:true},GROWTH_REPLAY:{active:false},STARLESS:{session:null},isNight:false,
  TOWN_LABEL_LIMITS,TOWN_LABEL_VIEWPORT:viewport,
  makePeerAvatar:()=>({position:point(),rotation:point(),visible:true,_nameTag:sprite(3.72)}),scene:{add(){}},
  repositoryAtelierActive:()=>inside,undercroftActive:()=>underground,guestId:()=>'self',
  _registerWorldTreeOccluderGroup(){},lerpA:a=>a,clock:{elapsedTime:0},rtSock:null,rtSendT:0,
  REDUCED:false,poseTraveler(_model,_l,_r,_ll,_lr,stride){assert.ok(Number.isFinite(stride));}
};
runInNewContext([
  block('function walkingSurface(','function _updateSessionFootprints('),
  block('function peerObscuresTraveler(','function removePeer('),
  block('function peerAtScreen(','function worldTreeAtScreen('),
  block('function _realtimeExteriorPose(','function rtConnect('),
  block('function rtTick(','\nrtConnect();')
].join('\n'),context);
const tick=()=>context.rtTick(1/60);
context.addPeer({id:'guest',color:0,x:0,z:0});
const peer=peers.get('guest'),group=peer.group;
assert.equal(group.visible,false,'same spawn hides the whole guest before the first frame');
assert.equal(context.peerAtScreen({intersectObject(){assert.fail('hidden guest took a tap');}}),null);
player.position.x=1.48; tick();
assert.equal(group.visible,false,'small changes near the boundary keep a hidden guest hidden');
player.position.x=1.7; tick();
assert.equal(group.visible,true);
player.position.x=1.48; tick();
assert.equal(group.visible,true,'a visible neighbor does not flicker at the boundary');
assert.equal(context.peerAtScreen({intersectObject:()=>[{distance:1}]}).id,'guest');

player.position.x=0;
peer.tz=group.position.z=5; tick();
assert.equal(group.visible,false,'guest stands between camera and traveler');
camera.position.y=12; tick();
assert.equal(group.visible,true,'overhead camera sees over the guest');
camera.position.y=3;
peer.tz=group.position.z=-5; tick();
assert.equal(group.visible,true,'a distant visitor behind the traveler remains visible');
context.scenic={planetarium:{annual:true}};
player.visible=false;tick();
assert.equal(group.visible,false,'visitor and name are excluded from album captures');
context.scenic=null;player.visible=true;tick();
assert.equal(group.visible,true,'visitor returns after the album');
// A pitched camera puts a rising emote at a different depth than its nameplate.
const tag=group._nameTag,emote=group._peerEmote=sprite(4.93);
const row=camera.matrixWorldInverse.elements;
row[6]=.6;row[10]=.8;row[14]=-9.8;
peer.tx=group.position.x=3;peer.tz=group.position.z=7;
for(const width of [1366,390]){
  viewport.width=width;tick();
  assert.equal(group.visible,true,'a visitor beside the camera remains tappable');
  const cap=width===390?TOWN_LABEL_LIMITS.mobileHeight:TOWN_LABEL_LIMITS.height;
  for(const [s,limit] of [[tag,cap],[emote,cap*1.75]]){
    const depth=9.8-.6*s.position.y-.8*group.position.z;
    assert.ok(Math.abs(s.scale.y*viewport.height/depth-limit)<1e-8,'projected sprite keeps its legible CSS cap');
  }
  assert.ok(Math.abs(tag.scale.x/tag.scale.y-2.46/.692)<1e-8);
  assert.equal(emote.scale.x,emote.scale.y);
}
row[6]=0;row[10]=1;row[14]=-10;
peer.tx=group.position.x=0;peer.tz=group.position.z=-30;tick();
assert.equal(tag.scale.x,2.46,'backing away restores the original tag size');
assert.equal(emote.scale.y,1.2,'backing away restores the emote without drift');
group._peerEmote=null;
inside=true;
context.addPeer({id:'late',color:0,x:0,z:0});
const late=peers.get('late');
assert.equal(late.group.visible,false,'join while indoors waits for exterior coordinates');
inside=false; late.tx=4; tick();
assert.equal(late.group.visible,false,'interpolated guest still overlaps despite a clear target');
assert.equal(late.group.position.x,.72);
assert.ok(late.stride>0,'an approaching visitor takes a step while hidden');
for(let i=0;i<20;i++) tick();
assert.equal(late.group.visible,true,'moving away restores the guest without rejoining');
for(let i=0;i<50;i++) tick();
assert.equal(late.stride,0,'a stopped visitor returns to rest');
context.GROWTH_REPLAY.active=true; player.visible=false; tick();
assert.equal(late.group.visible,false,'replay keeps visitors hidden');
context.GROWTH_REPLAY.active=false; player.visible=true; tick();
assert.equal(late.group.visible,true);
assert.equal(peers.size,2);
assert.equal(late.tx,4);
context.STARLESS.session={}; player.visible=false;
context.syncPeerVisibility(group);
context.addPeer({id:'story',x:9,z:0});
assert.equal(group.visible,false,'the episode camera does not pick up an existing guest');
assert.equal(peers.get('story').group.visible,false,'joins during the episode also stay off stage');
context.STARLESS.session=null; player.visible=true; tick();
assert.equal(peers.get('story').group.visible,true,'the same guest is restored after the story');
// A reconnect must not place the traveler at indoor coordinates in other townspeople's views.
context.model.rotation=point(0,.1);
context.REPOSITORY_ATELIER={snapshot:{playerPosition:point(3,0,7),modelRotation:point(0,2.8)}};
context.UNDERCROFT={snapshot:{playerPosition:point(-4,0,6),modelRotation:point(0,-2.8)}};
inside=true;
assert.deepEqual({...context._realtimeExteriorPose()},{x:3,z:7,yaw:2.8});
inside=false; underground=true;
assert.deepEqual({...context._realtimeExteriorPose()},{x:-4,z:6,yaw:-2.8});
underground=false;
assert.deepEqual({...context._realtimeExteriorPose()},{x:0,z:0,yaw:.1});
context.addPeer({id:'walk',x:-130,z:0});
const walker=peers.get('walk');
assert.equal(walker.group.position.y,.81,'joining on a bridge lifts the whole visitor');
for(const [x,z,y] of [[180,-75,.91],[160,-51,.53],[34,0,0]]){
  walker.tx=walker.group.position.x=x;walker.tz=walker.group.position.z=z;
  tick();tick();
  assert.equal(walker.group.position.y,y,'the visitor and shadow follow the deck and return to ground without drift');
}
console.log('Peer visibility: spawn, camera, tap, motion, room return and replay passed');
