// Replay the shipped resident engine with a manual clock and delayed local replies.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function block(start,end='\n'){
  const i=html.indexOf(start),j=html.indexOf(end,i+1);
  assert(i>=0&&j>i,start);
  return html.slice(i,j);
}
const engine=[
  block('function _socialResident('),block('function _residentSpeechLocked('),
  block('let _ambConv=', 'function _residentLoreContexts('),
  block('function _ambientAllowed()', 'function _festLine('),
  block('function _inviteHailLine(', 'function _repoReactLine('),
  block('async function _npcFetch(', 'let _resHist='),
  block('window.__npcEncounter=', 'window.__inviteState='),
  block('window.__gather=', 'window.__joinGroup='),
  block("document.addEventListener('visibilitychange',()=>{ if(document.hidden){ clearKeys();"),
].join('\n');

function fixture(ai=true){
  const calls=[],said=[],clock={elapsedTime:10},timers=new Set();
  const document={hidden:false,addEventListener(name,fn){this[name]=fn;}};
  const actors=['a','b','c'].map((id,i)=>({
    res:{id,amb:{en:['hello']}},bub:{say(text){said.push([id,text]);this.speaking=true;}},
    group:{position:{x:2*i-2,z:0,distanceTo(p){return Math.hypot(this.x-p.x,this.z-p.z);}}}
  }));
  const config={modeEnabled:true,scriptedAmbient:true,activeMin:3,maxGroup:3,hardMaxTurns:10,
    minTurns:2,maxTurns:2,gapMin:5,gapMax:7,pairCooldownMin:20,pairCooldownMax:60,
    aiEnabled:ai,ambientAiEnabled:ai,worker:'fixture'};
  const vm={clock,document,window:{},RESIDENTS_LIVE:actors,player:{position:{x:0,z:12}},LANG:'en',LOW_END:false,NPC_INVITE_CD:26,
    RES_MOVE:{talkDist:4.2,meetMax:58,groupR:20,approachMax:16},NPC_CFG:config,llmMode:'grounded',
    _sharedJoy:null,plazaTalk:null,trioTrip:null,townInputBlocked:()=>false,clearKeys(){},_hex:()=>'',_emitMetric(){},
    _npcBudget:{aiTurns:0,fallbackTurns:0},_budgetLow:()=>false,_budgetExhausted:()=>false,
    analyticsIdentity:()=>({}),AbortController,setTimeout(fn,ms){assert.equal(ms,9000);timers.add(fn);return fn;},
    clearTimeout(fn){timers.delete(fn);},
    fetch(url,{body,signal}){
      assert.equal(url,'fixture');
      return new Promise(resolve=>calls.push({body:JSON.parse(body),signal,
        async reply(data){resolve({ok:true,json:async()=>data});await new Promise(setImmediate);}}));
    }};
  const api=runInNewContext('Math.random=()=>0;\n'+engine+
    '\n({tick:_ambientTick, end:_endAmb, active:()=>_ambConv, transcript:_npcTranscript})',vm);
  function tick(t){clock.elapsedTime=t;api.tick();return api.active();}
  return {...api,vm,tick,actors,calls,said,clock,document,timers};
}

test('the last arrival starts the circle and the listeners watch the current speaker through the last line',()=>{
  const f=fixture(false),[a,,c]=f.actors;
  a.group.position.x=-4.3;c.group.position.x=4.3;
  const circle=f.tick(10);
  assert.equal(circle.phase,'approach');
  a.group.position.x=-4;
  assert.equal(f.tick(11).phase,'approach');
  c.group.position.x=4;
  assert.equal(f.tick(12).phase,'talk');
  assert.equal(f.said.length,0);
  for(const [time,id] of [[13,'a'],[18,'b'],[23,'c']]){
    f.tick(time);
    assert.equal(f.vm.window.__conv().speaker,id);
    assert.equal(f.said.at(-1)[0],id);
  }
  assert.equal(f.tick(30),circle);
  c.bub.speaking=false;
  assert.equal(f.tick(31),null);
  assert.equal(f.said.length,3);
  assert.equal(f.calls.length,0);
});

test('occupied residents cannot seed or join a gathering, and leaving before the first line prevents a request',()=>{
  for(const state of [{_meeting:true},{_commute:'home'},{_speechLockUntil:20},{_joinWalk:{}},{_joy:{}},
    {_rest:{nap:true}},{_rt:{day:{}}},{_dayStop:'breakfast'}]){
    const f=fixture();
    Object.assign(f.actors[0],state);
    assert.equal(f.tick(10).members.includes(f.actors[0]),false);
    f.actors[2].group.position.z=5;
    assert.equal(f.tick(11),null);
    assert.equal(f.calls.length,0);
  }
});

test('slow answers and local fallbacks get a full interval after delivery and produce one turn each',async()=>{
  const f=fixture();
  const circle=f.tick(10);
  f.tick(11);f.tick(17);
  assert.equal(f.calls.length,1);
  await f.calls[0].reply({line:'first'});
  assert.equal(circle.nextAt,22);
  f.tick(21);
  assert.equal(f.calls.length,1);
  f.tick(22);f.tick(28);
  assert.equal(f.calls[1].body.speaker,'b');
  assert.deepEqual(f.calls[1].body.last,[{who:'a',text:'first'}]);
  await f.calls[1].reply({fallback:true});
  assert.deepEqual(f.said,[['a','first'],['b','hello']]);
  assert.equal(circle.nextAt,33);
  assert.equal(f.timers.size,0);
});

test('an interrupted, hidden or expired turn cannot speak or log a fallback, even between frames',async()=>{
  for(const interrupt of [
    f=>f.actors[0].group.position.x+=12,f=>f.actors[2].group.position.z+=9,
    f=>f.actors[1]._meeting=true,f=>f.actors[1]._commute='work',f=>f.actors[0]._speechLockUntil=22,
    f=>f.actors[2]._joinWalk={},f=>f.actors[2]._rt={day:{}},f=>f.actors[1]._rest={nap:true},
    f=>f.document.hidden=true,f=>f.vm.llmMode='local',f=>f.vm.townInputBlocked=()=>true,
    f=>{f.document.hidden=true;f.document.visibilitychange();f.document.hidden=false;},
    f=>f.clock.elapsedTime=20,f=>[...f.timers][0](),f=>f.tick(20)
  ])for(const data of [{line:'late'},{fallback:true}]){
    const f=fixture();
    f.tick(10);f.tick(11);
    interrupt(f);
    await f.calls[0].reply(data);
    assert.equal(f.active(),null,String(interrupt));
    assert.equal(f.said.length+f.transcript.length+f.timers.size,0,String(interrupt));
    assert.equal(f.actors[0].lastLine,undefined,'discarded fallback must not select a new line');
    assert.deepEqual(f.vm._npcBudget,{aiTurns:0,fallbackTurns:0});
  }
});

test('a visitor arriving during a pending turn cannot overwrite the delivered reply with an invitation',async()=>{
  const f=fixture(),c=f.tick(10);
  f.tick(11);
  f.vm.player.position={x:-2,z:7};
  f.vm._ambInvitePlayer(c);
  assert.equal(f.said.length,0);
  await f.calls[0].reply({line:'first'});
  f.vm._ambInvitePlayer(c);
  assert.deepEqual(f.said,[['a','first']]);
  assert(!c._invited);
  f.actors[0].bub.speaking=false;
  f.tick(15.5);
  f.vm._ambInvitePlayer(c);
  f.vm._ambInvitePlayer(c);
  assert.deepEqual(f.said,[['a','first'],['a','Come join us!']]);
  assert.equal(f.transcript.length,1);
});

test('the next speaker finishes an invitation before starting a turn',()=>{
  const f=fixture(false),c=f.tick(10);
  f.vm.player.position={x:-2,z:7};
  f.vm._ambInvitePlayer(c);
  f.tick(11);
  assert.deepEqual(f.said,[['a','Come join us!']]);
  f.actors[0].bub.speaking=false;
  f.tick(15);
  assert.equal(f.transcript.length,1);
});

test('a refused or still pending encounter never reports a line from an earlier circle',async()=>{
  const f=fixture(),debug=f.vm.window;
  assert(debug.__npcEncounter('a','b').ok);
  await f.calls[0].reply({line:'previous'});
  f.actors[0]._meeting=true;
  assert.equal(debug.__npcEncounter('a','b').ok,false);
  f.actors[0]._meeting=false;
  const next=debug.__npcEncounter('b','c');
  assert(next.ok);
  assert.equal(next.last,null);
  assert.equal(next.i,0);
  await f.calls[1].reply({line:'new'});
  assert.equal(f.transcript.at(-1).text,'new');
});

test('forced encounters still work at a distance and aborting a past circle cannot consume the new reply',async()=>{
  const f=fixture(),debug=f.vm.window;
  f.actors[1].group.position.x=30;
  assert(debug.__npcEncounter('a','b').ok);
  assert(debug.__gather(['a','b']).ok);
  assert(f.calls[0].signal.aborted);
  await f.calls[0].reply({line:'old'});
  assert(f.active().pending);
  await f.calls[1].reply({line:'new'});
  assert.deepEqual(f.said,[['a','new']]);
  assert.equal(f.transcript.length,1);
});
