import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {definition} from './starless-foundry.mjs';
import {streetSetting,localConversation,readConversation,introduction,ownThought} from '../assets/neighbor-talk.js';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const id of ['rin','nari','vega']){
  const def=definition(id);
  assert.deepEqual(def.tools?.map(t=>t.type)??[],id==='nari'?['web_search']:[]);
  assert.match(def.instructions,/setting/);
}
for(const lang of ['ko','en']){
  for(const [weather,night,setting] of [['snow',true,'snow'],['rain',false,'rain'],['clear',true,'night'],['clear',false,'day']]){
    assert.equal(streetSetting(weather,night),setting);
    const turns=localConversation(setting,lang);
    assert.deepEqual(turns.map(t=>t.speaker),['rin','nari','vega']);
    assert.deepEqual(readConversation({live:true,turns},lang),turns);
    for(const obj of [{live:false,turns},{live:true,turns:turns.slice(1)},{live:true,turns:turns.slice().reverse()}]){
      assert.equal(readConversation(obj,lang),null);
    }
    for(const bad of [{line:'x'.repeat(lang==='ko'?56:76)},{action:'run'},{line:'<svg>'},{line:'https://example.org'},{line:'\u202eabc'}]){
      const invalid=structuredClone(turns);Object.assign(invalid[1],bad);
      assert.equal(readConversation({live:true,turns:invalid},lang),null);
    }
  }
}
const res={id:'noa',ko:{name:'노아',role:'광장 몽상가'},blurb:{ko:'저는 노아, 광장의 몽상가예요.'},bound:{repo:'garden'},greet:{ko:'어서 오세요!'}};
assert.match(introduction(res,'ko'),/몽상가.*빈터/);
assert.match(introduction(res,'ko',1),/노아.*garden/);
assert.equal(introduction(res,'ko',1,true),res.greet.ko);
assert.equal(ownThought('  my\n  walk \u202e '),'my walk');
assert.equal(ownThought('🌼'.repeat(75)),'🌼'.repeat(60));
assert.equal(ownThought('\t '),'');
// Exercise the actual request closure with synthetic scheduling and no network.
const src=html.slice(html.indexOf('async function requestPlazaLines('),html.indexOf('function updatePlazaTalk('));
for(const state of ['complete','closed','aborted','offline','local']){
  const meet={setting:'rain',lang:'en',pending:true},timers=new Set(),sent=[];
  let finish;
  const ctx={GROUNDED_DEFAULT:'https://town.invalid/',AbortController,plazaTalk:meet,readConversation,llmMode:'grounded',
    setTimeout(t){timers.add(t);return t;},clearTimeout(t){timers.delete(t);},
    fetch(url,options){sent.push([url,options]);return new Promise(r=>{finish=r;});}};
  runInNewContext(src,ctx);
  const request=ctx.requestPlazaLines(meet);
  assert.equal(sent.length,1);
  assert.deepEqual(JSON.parse(sent[0][1].body),{action:'starlight',lang:'en',setting:'rain'});
  assert.equal(sent[0][1].credentials,'omit');
  if(state==='aborted')meet.request.abort();
  if(state==='closed')ctx.plazaTalk=null;
  if(state==='local')ctx.llmMode='local';
  finish({ok:state!=='offline',json:async()=>({live:true,turns:localConversation('rain','en')})});
  await request;
  assert.equal(timers.size,0);
  assert.equal(meet.pending,false);
  assert.equal(Boolean(meet.live),state==='complete');
}
console.log('Starlight Row: weather, language, roles, local speech, request scope, late replies and cancellation passed');
