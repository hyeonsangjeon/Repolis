import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filmName,filmSpeaker,filmCamera} from '../assets/town-film.js';
import {localConversation} from '../assets/neighbor-talk.js';

const labels=Array.from({length:100},(_,index)=>filmName(index));
assert.equal(new Set(labels).size,labels.length);
assert(labels.every(label=>/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(label)&&label.length<=16));
const actor=text=>({group:{position:{x:7,z:8}},bub:{speaking:true,sprite:{userData:{currentLine:text}}}});
for(const setting of ['snow','night','rain','day']){
  for(const lang of ['ko','en']){
    const scene=localConversation(setting,lang);
    const cast=scene.map(turn=>actor(turn.line));
    scene.forEach(({line,speaker},index)=>{
      assert.deepEqual(filmSpeaker({cast,index}),{id:speaker,text:line});
    });
  }
}
for(const text of ['@me','github.com','https://example.org','guest_name','owner/repo','a@x.test','X'.repeat(161)]){
  assert.equal(filmSpeaker({cast:[actor(text)],index:0}),null);
}
const cast=['rin','nari','vega'].map(id=>({...actor('Hello'),id}));
const trip={cast,speaker:cast[0],opening:true,stage:'walking'};
assert.deepEqual(filmSpeaker(trip),{id:'rin',text:'Hello'});
assert.equal(filmSpeaker({...trip,live:true}),null);
assert.equal(filmSpeaker({...trip,speaker:{...actor('Hi'),id:'guest'}}),null);
const player=Object.freeze({x:0,z:0}),shot=filmCamera();
let target=null;
const move={set(x,y,z){target=[x,y,z];}};
shot.follow(player,trip,move,.025);
assert.deepEqual(target,[7,0,8]);
assert(shot.pace>0&&shot.pace<=5.5);
shot.frame(player,null,trip,390/844,.025);
assert(shot.distance>=13);
shot.manual=true;
target=null;
shot.follow(player,trip,move,.025);
assert.equal(target,null);
assert.equal(shot.pace,0);
const stalled=filmCamera();
for(let i=0;i<60;i++)stalled.follow(player,trip,move,.025);
assert(stalled.manual);
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const marker of [
  "location.search==='?film=1'&&!location.hash","FILM?capture.filmName(index)",
  "releaseBadgeTex(FILM?'':repo.release_tag)", "FILM?creatorSign(THREE,'✦'",
  "if(FILM||!RT_URL)", "function npcBootConfig(){ if(FILM)return;",
  "function tapAt(cx,cy,pointerId){\n  if(FILM)return;", "if(FILM)_scheduleCoveredDirectEntry('')",
  "if(filmTake)filmTake.caption(plazaTalk||"
])assert(html.includes(marker),marker);
console.log('Film mode: anonymous names, trusted local cast, captions, follow and exit guards passed');
