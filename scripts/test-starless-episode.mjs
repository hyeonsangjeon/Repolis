// Replay the real story controller. The Worker, storage, local calendar, timeout and DOM are fixtures.
import assert from 'node:assert/strict';
import { createStarlessEpisode } from '../assets/starless-episode.js';

function fixture() {
  const doc=Object.assign(new EventTarget(),{hidden:false});
  const timers=new Map(), data=new Map(), stages=[], calls=[];
  const host=Object.assign(new EventTarget(),{
    document:doc,
    setTimeout(fn,ms){ timers.set(fn,ms); return fn; },
    clearTimeout(fn){ timers.delete(fn); },
  });
  class Element extends EventTarget {
    constructor(tag) {
      super();
      Object.assign(this,{tag,style:{setProperty(){}},dataset:{},children:[],textContent:''});
    }
    get isConnected(){return !!(this.parent?.isConnected || this===doc.head || this===doc.body);}
    get text(){return this.textContent+this.children.map(child=>child.text).join(' ');}
    find(check){
      if (check(this)) return this;
      for (const c of this.children) { const found=c.find(check); if (found) return found; }
    }
    append(el){ this.children.push(el); el.parent=this; }
    remove(){ this.parent.children.splice(this.parent.children.indexOf(this),1); this.parent=null; }
    setAttribute(key,value){ this[key]=value; }
    replaceChildren(){ this.children.splice(0).forEach(child=>child.parent=null); }
    focus(){ assert.ok(this.isConnected && !this.disabled); doc.activeElement=this; }
    showModal(){ assert.equal(this.tag,'dialog'); this.open=true; }
    close(){ this.open=false; }
  }
  doc.createElement=tag=>new Element(tag);
  doc.getElementById=id=>doc.body.find(c=>c.id===id);
  doc.head=new Element('head');
  doc.body=new Element('body');
  const trigger=new Element('button');
  doc.body.append(trigger);
  trigger.focus();
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const opts={
    host,storage,house:{repo:'do-not-display-private-owner',stars:0,views:183,trafficKnown:true},
    now:()=>new Date(2026,11,24,23,59),
    onStage:(stage,detail)=>stages.push({stage,...detail}),
    loadScene:args=>new Promise((resolve,reject)=>calls.push({...args,resolve,reject})),
  };
  const find=ep=>doc.body.find(el=>el.dataset.ep===ep);
  function click(ep){
    const el=find(ep);
    assert.ok(el && !el.disabled,'expected an enabled '+ep+' button');
    el.onclick();
  }
  function esc(){
    doc.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key:'Escape'}));
  }
  function visible(value){ doc.hidden=!value; doc.dispatchEvent(new Event('visibilitychange')); }
  function clean(){
    assert.equal(doc.body.children.length,1);
    assert.equal(doc.head.children.length,0);
    assert.equal(doc.activeElement,trigger);
    assert.equal(timers.size,0);
  }
  return {host,opts,doc,find,click,esc,visible,clean,calls,timers,data,stages};
}

const scene={live:true,turns:[
  {speaker:'rin',line:'Look at the roof.',action:'inspect'},
  {speaker:'nari',line:'Could we light the garden?',action:'garden'},
  {speaker:'vega',line:'Save some oil for the last letter.',action:'home'},
]};
const f=fixture();
const ep=createStarlessEpisode(f.opts);
assert.equal(ep.active,false);
assert.equal(ep.memory,null);
assert.equal(ep.arrive(),false);
f.visible(false);
assert.equal(ep.start(),false);
assert.equal(f.calls.length,0);
f.visible(true);
assert.ok(ep.start());
assert.equal(ep.stage,'trail');
assert.equal(ep.start(),false);
assert.equal(createStarlessEpisode(f.opts).start(),false);
assert.equal(f.calls.length,1);
assert.equal(f.calls[0].memory,null);
assert.deepEqual([...f.timers.values()],[60000]);
assert.ok(ep.arrive());
assert.equal(ep.arrive(),false);
assert.ok(f.find('offline'));
assert.match(f.doc.body.text,/183/);
assert.doesNotMatch(f.doc.body.text,/do-not-display/);
f.calls[0].resolve(scene);
await Promise.resolve();
assert.equal(f.timers.size,0);
assert.ok(!f.find('offline'));
for (const expected of scene.turns) {
  f.click('next');
  assert.ok(f.doc.body.text.includes(expected.line));
  assert.ok(f.doc.body.text.includes('Foundry'));
  assert.deepEqual(f.stages.at(-1),{stage:'turn',...expected});
}
f.click('letters');
assert.equal(ep.stage,'letters');
f.click('lamp-4');
assert.ok(f.find('lamp-4').disabled);
f.click('lamp-2');
assert.equal(f.doc.activeElement.dataset.ep,'undo');
assert.match(f.doc.body.text,/부족/);
f.click('undo');
f.click('undo');
assert.match(f.doc.body.text,/7 \/ 7/);
f.click('lamp-1');
f.click('lamp-1');
assert.match(f.doc.body.text,/6 \/ 7/);
f.click('lamp-2');
f.click('lamp-4');
assert.equal(ep.stage,'choice');
assert.equal(f.data.size,0);
const garden=f.find('garden');
f.click('garden');
assert.equal(ep.stage,'end');
assert.deepEqual(f.stages.at(-1),{stage:'end',choice:'garden'});
assert.deepEqual(ep.memory,{day:'2026-12-24',choice:'garden'});
assert.equal(f.data.size,1);
assert.deepEqual(JSON.parse([...f.data.values()][0]),ep.memory);
f.click('finish');
assert.equal(ep.active,false);
garden.onclick(); // retired buttons cannot reopen an encounter
f.clean();

const next=createStarlessEpisode({...f.opts,lang:'en',now:()=>new Date(2026,11,25,0,1)});
assert.deepEqual(next.memory,ep.memory);
next.start();
assert.deepEqual(f.calls.at(-1).memory,next.memory);
next.arrive();
assert.match(f.doc.body.text,/lamp we lit/);
f.esc();
assert.ok(f.calls.at(-1).signal.aborted);
f.clean();
next.start();
f.calls.at(-2).resolve(scene);
await Promise.resolve();
next.arrive();
assert.ok(f.find('offline'));
const stale=f.calls.at(-1);
f.visible(false);
assert.ok(stale.signal.aborted);
assert.equal(f.timers.size,0);
f.visible(true);
assert.equal(f.calls.length,3);
stale.resolve(scene);
await Promise.resolve();
f.click('next');
assert.match(f.doc.body.text,/Scripted story/);
assert.doesNotMatch(f.doc.body.text,/Look at the roof/);
next.close();
f.clean();

{
  const g=fixture();
  const story=createStarlessEpisode({...g.opts,lang:'en'});
  story.start();
  g.calls[0].resolve({live:true,turns:[{
    ...scene.turns[1],source:'Web IQ',citations:[
      {url:'https://example.org/docs',title:'A source with a <tag>'},
      {url:'https://user@example.org',title:'user'},
      {url:'javascript:alert(1)',title:'js'},
      {url:'https://too.many.example/',title:'after limit'},
    ]
  }]});
  await Promise.resolve();
  story.arrive();
  g.click('next');
  assert.match(g.doc.body.text,/Web IQ/);
  assert.doesNotMatch(g.doc.body.text,/example.org|<tag>/);
  const refs=g.doc.body.find(el=>el.tag==='details');
  assert.equal(refs.children.length,1);
  refs.open=true; refs.ontoggle(); refs.ontoggle();
  assert.equal(refs.children.length,2);
  const link=refs.children[1];
  assert.equal(link.href,'https://example.org/docs');
  assert.equal(link.referrerPolicy,'no-referrer');
  assert.match(link.textContent,/<tag>/);
  assert.equal(link.children.length,0);
  story.close();
  g.clean();
}

for (const fail of ['offline','timeout','malformed','oversized','unavailable','unknown speaker','unknown action']) {
  const g=fixture();
  const story=createStarlessEpisode({...g.opts,lang:'en',house:{repo:'private',views:456,trafficKnown:false}});
  story.start(); story.arrive();
  assert.doesNotMatch(g.doc.body.text,/456|private/);
  const call=g.calls[0];
  if (fail==='offline') g.click('offline');
  if (fail==='timeout') [...g.timers.keys()][0]();
  if (fail==='malformed') call.resolve({});
  if (fail==='oversized') call.resolve({...scene,turns:Array(11).fill(scene.turns[0])});
  if (fail==='unavailable') call.reject(new Error('unavailable'));
  if (fail==='unknown speaker') call.resolve({...scene,turns:[{...scene.turns[0],speaker:'__proto__'}]});
  if (fail==='unknown action') call.resolve({...scene,turns:[{...scene.turns[0],action:'navigate'}]});
  await Promise.resolve();
  assert.equal(g.calls.length,1);
  assert.equal(g.timers.size,0);
  assert.match(g.doc.body.text,/Scripted story/);
  g.host.dispatchEvent(new Event('pagehide'));
  g.clean();
}

for (const choice of ['sign','record']) {
  const g=fixture();
  const story=createStarlessEpisode({...g.opts,storage:{
    getItem:()=>'{"choice":"garden","day":"2026-02-31"}',setItem:()=>{throw Error('blocked');}
  },loadScene:undefined});
  assert.equal(story.memory,null);
  story.start();
  story.arrive();
  for (let i=0;i<5;i++) g.click('next');
  g.click('letters');
  for (const cost of [1,2,4]) g.click('lamp-'+cost);
  g.click(choice);
  assert.match(g.doc.body.text,/이번 방문/);
  assert.equal(story.memory.choice,choice);
  g.click('close');
  g.clean();
}
for(let i=0;i<100;i++){
  assert.ok(ep.start());
  if (i%2) ep.arrive();
  ep.close(); ep.close();
  f.clean();
}
assert.equal(f.data.size,1);
console.log('Starless episode passed: trail, dialogue, lamps, three keepsakes, local-day memory, offline and lifecycle');
