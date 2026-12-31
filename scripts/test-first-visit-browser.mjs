/* Local-only browser gate. Requires an existing static server and isolated Chrome CDP endpoint.
 * REPOLIS_TEST_URL=http://127.0.0.1:8000/ BROWSER_CDP_URL=http://127.0.0.1:9222 node scripts/test-first-visit-browser.mjs
 * FIRST_VISIT_GROUP=matrix,failures,policy,viewport,regressions,atelier-chat,readable-town,exhibit,discovery,gallery,outdoor-hud and FIRST_VISIT_CASE=<comma-separated substrings> select a smaller run.
 * FIRST_VISIT_GROUP=seventh opts into the owner-town letter, delivery and cottage tests.
 * FIRST_VISIT_GROUP=mail opts into the Starlight Post boat, deliveries and return to town.
 * FIRST_VISIT_GROUP=lagoon plays all five Lagoon Games on both devices.
 * FIRST_VISIT_GROUP=graphics checks quality selection, framebuffers and WebGL recovery.
 * FIRST_VISIT_GROUP=workshop checks the journal, gazette and ride to Rémi’s workshop.
 * REPOLIS_THREE_DIR points atelier-chat, outdoor-hud, seventh, mail, lagoon, graphics and workshop to an extracted Three.js 0.160.0 npm package instead of the CDN.
 * REPOLIS_HUD_THREE_DIR remains supported for outdoor-hud.
 * FIRST_VISIT_REFERENCE=<commit SHA> replays only viewport observations against historical HTML.
 */
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { compactPublicTown, createRepositoryBlueprintDeepLink, parseRepoPortalInput, publicTownCacheKey } from '../assets/repo-portal.js';
import { createRepoRouteUrl } from '../assets/repo-route.js';
import { authorizeRepositoryAtelierRequest } from '../cloudflare-taxi/src/repository-atelier.js';
import { runReadableTownBrowserCases } from './readable-town-browser-cases.mjs';
import { activateExhibitControl, runRepositoryExhibitBrowserCases } from './repository-exhibit-browser-cases.mjs';
import { runDiscoveryBrowserCases } from './discovery-browser-cases.mjs';
import { runGalleryBrowserCases } from './gallery-browser-cases.mjs';
import { runOutdoorHudBrowserCases } from './outdoor-hud-browser-cases.mjs';
import { runSeventhBrowserCases } from './seventh-browser-cases.mjs';
import { runLagoonBrowserCases } from './lagoon-browser-cases.mjs';
import { runLanternBrowserCases } from './lantern-browser-cases.mjs';
import { runGraphicsBrowserCases } from './graphics-browser-cases.mjs';
import { runWorkshopBrowserCases } from './workshop-browser-cases.mjs';
import { runMailBrowserCases } from './mail-browser-cases.mjs';
import { exhibitDocumentFixture } from './repository-exhibit-fixtures.mjs';

const base=new URL(process.env.REPOLIS_TEST_URL||'http://127.0.0.1:8000/');
const endpoint=new URL(process.env.BROWSER_CDP_URL||'http://127.0.0.1:9222/');
for(const url of [base,endpoint]) assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname),'Failure injection is local-only');
const output=process.env.FIRST_VISIT_OUTPUT||await mkdtemp(join(tmpdir(),'repolis-first-visit-'));
await mkdir(output,{recursive:true});
const results=[],groups=(process.env.FIRST_VISIT_GROUP||'').split(',').filter(Boolean),only=process.env.FIRST_VISIT_CASE||'';
const reference=process.env.FIRST_VISIT_REFERENCE||'';
const threeDir=process.env.REPOLIS_THREE_DIR;
const hudThreeDir=process.env.REPOLIS_HUD_THREE_DIR;
assert(groups.every(group=>['matrix','failures','policy','viewport','regressions','atelier-chat','readable-town','exhibit','discovery','gallery','outdoor-hud','seventh','mail','lagoon','workshop','graphics'].includes(group)),'Unknown browser gate group');
assert(process.env.GALLERY_BASELINE!=='1'||(groups.length===1&&groups[0]==='gallery'),'Gallery baseline requires the gallery group and an untouched static server');
if(reference) assert(groups.length===1&&(groups[0]==='viewport'||(groups[0]==='readable-town'&&process.env.READABLE_BASELINE==='1')
  ||(groups[0]==='exhibit'&&process.env.EXHIBIT_BASELINE==='1')||(groups[0]==='discovery'&&process.env.DISCOVERY_BASELINE==='1'))
  &&/^[a-f0-9]{7,40}$/.test(reference),'Historical observations require a commit SHA and an explicit observation group');
const referenceHtml=reference?execFileSync('git',['show',`${reference}:index.html`],{encoding:'utf8',maxBuffer:5*1024*1024}):null;
const currentHtml=await readFile(new URL('../index.html',import.meta.url),'utf8');
const version=await (await fetch(new URL('/json/version',endpoint))).json();
const ownerCatalog=JSON.parse(await readFile(new URL('../repos.json',import.meta.url),'utf8'));
const ownerRepo=ownerCatalog.find(repo=>repo.repo==='Repolis')||ownerCatalog[0];
const atelierRepoName=new URL(ownerRepo.url).pathname.slice(1);
const target=parseRepoPortalInput('fixture-town/alpha');
const publicRepo=(name,index=0)=>({name,full_name:`fixture-town/${name}`,owner:{login:'fixture-town'},private:false,
  description:index?'Existing public repository description':null,language:'JavaScript',topics:['fixture'],archived:index===2,
  stargazers_count:20-index,forks_count:1,size:10,created_at:`${2020+index}-01-01T00:00:00Z`,pushed_at:'2026-09-01T00:00:00Z',default_branch:'main'});
const publicCatalog=['alpha','beta','archive'].map(publicRepo);
const treeItem=(path,type='blob')=>({path,type,sha:'a'.repeat(40),mode:type==='tree'?'040000':'100644',
  url:`https://api.github.com/repos/fixture-town/alpha/git/${type==='tree'?'trees':'blobs'}/${'a'.repeat(40)}`});
const tree={sha:'a'.repeat(40),url:`https://api.github.com/repos/fixture-town/alpha/git/trees/${'a'.repeat(40)}`,
  truncated:false,tree:[treeItem('src','tree'),treeItem('src/entry.js'),treeItem('README.md')]};
const probe=(instant='2026-09-08T14:00:00Z')=>`(${function(instant){
  let seed=120121122;
  Math.random=()=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; };
  const NativeDate=Date,fixed=Date.parse(instant);
  window.Date=class extends NativeDate{ constructor(...args){super(...(args.length?args:[fixed]));} static now(){return fixed;} };
  window.__browserGate={draws:0,firstDraw:null,roomCpu:[],roomIntervals:[],lastRoomFrame:null};
  window.__THREE_DEVTOOLS__=new EventTarget();
  __THREE_DEVTOOLS__.addEventListener('observe',event=>{
    const renderer=event.detail; if(!renderer.isWebGLRenderer) return;
    __browserGate.renderer=renderer; const render=renderer.render;
    renderer.render=function(scene,camera){
      const started=performance.now();
      const result=render.call(this,scene,camera);
      if(scene.children.some(child=>child.name==='RepositoryAtelier_Room')){
        if(__browserGate.roomCpu.length<180)__browserGate.roomCpu.push(performance.now()-started);
        if(__browserGate.lastRoomFrame!==null&&__browserGate.roomIntervals.length<180)__browserGate.roomIntervals.push(started-__browserGate.lastRoomFrame);
        __browserGate.lastRoomFrame=started;
      }else __browserGate.lastRoomFrame=null;
      if(scene.isScene&&camera.isPerspectiveCamera){ __browserGate.draws++; __browserGate.firstDraw??=performance.now(); __browserGate.scene=scene; __browserGate.camera=camera; }
      return result;
    };
  });
}.toString()})(${JSON.stringify(instant)});`;

class CDP{
  constructor(url){
    this.socket=new WebSocket(url); this.pending=new Map(); this.handlers=new Map(); this.sequence=0;
    this.ready=new Promise((resolve,reject)=>{ this.socket.addEventListener('open',resolve,{once:true}); this.socket.addEventListener('error',reject,{once:true}); });
    this.socket.addEventListener('message',event=>{
      const message=JSON.parse(event.data);
      if(message.id){
        const item=this.pending.get(message.id); if(!item) return;
        clearTimeout(item.timer); this.pending.delete(message.id);
        if(message.error) item.reject(new Error(JSON.stringify(message.error))); else item.resolve(message.result);
      }else for(const handler of this.handlers.get(message.method)||[]) handler(message.params);
    });
  }
  async send(method,params={}){
    await this.ready; const id=++this.sequence;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{ this.pending.delete(id); reject(new Error('CDP deadline: '+method)); },60000);
      this.pending.set(id,{resolve,reject,timer}); this.socket.send(JSON.stringify({id,method,params}));
    });
  }
  on(name,handler){ const list=this.handlers.get(name)||[]; list.push(handler); this.handlers.set(name,list); }
  async evaluate(expression){
    const result=await this.send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
    return result.result.value;
  }
  async until(expression,timeout=12000){
    const end=Date.now()+timeout;
    while(Date.now()<end){ const value=await this.evaluate(expression); if(value) return value; await delay(80); }
    throw new Error('Condition timed out: '+expression.slice(0,150));
  }
  close(){ this.socket.close(); }
}

async function atelierTransportFixture(){
  const calls=[],errors=[]; let origin,configCalls=0;
  const server=createServer((request,response)=>{
    const serve=async()=>{
      const url=new URL(request.url,origin);
      assert.equal(url.origin,origin,'the fixture cannot proxy another origin');
      const json=value=>{
        const body=JSON.stringify(value);
        response.writeHead(200,{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)});
        response.end(body);
      };
      if(url.pathname==='/__atelier_chat_fixture'){
        assert.equal(request.method,'POST');
        const chunks=[]; let bytes=0;
        for await(const chunk of request){ bytes+=chunk.length; assert(bytes<=16384,'bounded fixture request'); chunks.push(chunk); }
        const payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if(payload.npc_action==='npcConfig'){ configCalls++; return json({config:{aiEnabled:false,ambientEnabled:false,playerChatEnabled:false}}); }
        const authorized=authorizeRepositoryAtelierRequest(payload);
        assert(authorized.ok,authorized.reason); assert.equal(authorized.repoName,atelierRepoName);
        const mode=payload.question.split(' ').at(-1);
        assert(['slow','body','valid','malformed','mismatch','rate','denied','unconfigured','missing','code'].includes(mode),'known fixture question');
        const call={mode,payload:{surface:payload.surface,repoName:payload.repoName,question:payload.question,history:payload.history,lang:payload.lang},
          headersSent:false,completed:false,cancelled:false};
        calls.push(call); const started=performance.now();
        response.once('finish',()=>{ call.completed=true; call.elapsedMs=Math.round(performance.now()-started); });
        response.once('close',()=>{ if(!response.writableFinished){call.cancelled=true;call.elapsedMs=Math.round(performance.now()-started);} });
        if(mode==='slow'){
          const readyAt=performance.now()+10200;
          // A timer can wake early; the fixture must really exceed the old ten-second cutoff.
          while(performance.now()<readyAt) await delay(Math.ceil(readyAt-performance.now()));
        }
        const data={repoName:atelierRepoName,message:`Local fixture response for ${atelierRepoName}. This is not a live AI answer.`};
        if(mode==='code'){
          data.message='Clone the repo and serve it as a static site:\n```bash\ngit clone '+ownerRepo.url+'\ncd '+ownerRepo.repo
            +'\npython3 -m http.server 8000\n# open http://localhost:8000\n```\nNo installation or build step is required.\n`<unsafe>` is literal fixture text.';
          data.trace={scoped:true,ks:'GitHub public REST',sourceKind:'repository_public_documents',document:{path:'README.md'},tools:[],refs:[{name:atelierRepoName+'/README.md',
            url:ownerRepo.url+'/blob/main/README.md',snippet:'Local presentation replay, not a live model response.'}]};
        }
        if(mode==='mismatch'){data.repoName='another/repository';data.message='WRONG_REPO_MUST_NOT_REACH_UI';}
        if(['rate','denied','unconfigured'].includes(mode)){
          data.fallback=true; data.reason=mode==='rate'?'kb 429':mode==='denied'?'kb 403':'grounding not configured';
          data.message='RAW_DETAIL_MUST_NOT_REACH_UI';
        }
        if(mode==='missing'){
          data.notFound=true; data.message='RAW_UNVERIFIED_REPLY_MUST_NOT_REACH_UI';
          data.trace={scoped:true,refs:[],tools:[]};
        }
        if(mode==='body'){
          const full=JSON.stringify(data);
          response.writeHead(200,{'Content-Type':'application/json','Content-Length':Buffer.byteLength(full)});
          response.write('{"repoName":'); response.flushHeaders(); call.headersSent=true;
          const guard=setTimeout(()=>response.destroy(),40000);
          response.once('close',()=>clearTimeout(guard)); return;
        }
        call.headersSent=true;
        if(mode==='malformed'){response.writeHead(200,{'Content-Type':'application/json'});response.end('{');return;}
        return json(data);
      }
      assert.equal(request.method,'GET','only static GETs are forwarded to the existing loopback server');
      const upstreamUrl=new URL(base); upstreamUrl.pathname=url.pathname; upstreamUrl.search=url.search;
      const upstream=await fetch(upstreamUrl,{redirect:'manual',signal:AbortSignal.timeout(10000)});
      const body=Buffer.from(await upstream.arrayBuffer());
      const headers=Object.fromEntries([...upstream.headers].filter(([name])=>!['connection','keep-alive','transfer-encoding','content-encoding','content-length'].includes(name)));
      response.writeHead(upstream.status,{...headers,'Content-Length':body.length}); response.end(body);
    };
    serve().catch(error=>{errors.push(String(error));response.destroy();});
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  origin=`http://127.0.0.1:${server.address().port}`;
  return {origin,calls,errors,get configCalls(){return configCalls;},
    async close(){server.closeAllConnections();await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));}};
}

async function session(test){
  let fixture=null;
  const localThreeDir=['atelier-chat','seventh','mail','lagoon','workshop','graphics'].includes(test.group)?threeDir:test.group==='outdoor-hud'?threeDir||hudThreeDir:null;
  const browser=new CDP(version.webSocketDebuggerUrl),context=await browser.send('Target.createBrowserContext');
  const tab=await browser.send('Target.createTarget',{url:'about:blank',browserContextId:context.browserContextId});
  const tabs=await (await fetch(new URL('/json/list',endpoint))).json();
  const page=new CDP(tabs.find(item=>item.id===tab.targetId).webSocketDebuggerUrl);
  if(test.exhibitReadme==='deferred')page.exhibitPaused=new Promise(resolve=>{page.exhibitOnPause=resolve;});
  const errors=[],networkErrors=[],requests=[],requestInfo=[],interceptionErrors=[],fixtureFailures=[],requestUrls=new Map(); let failedRequests=0;
  await page.send('Page.enable'); await page.send('Runtime.enable'); await page.send('Network.enable'); await page.send('Log.enable');
  page.on('Runtime.exceptionThrown',event=>errors.push(event.exceptionDetails.exception?.description||event.exceptionDetails.exception?.value||event.exceptionDetails.text));
  page.on('Runtime.consoleAPICalled',event=>{ if(event.type==='error') errors.push(event.args.map(arg=>arg.description||arg.value).join(' ')); });
  page.on('Log.entryAdded',event=>{ if(event.entry.level==='error') networkErrors.push({source:event.entry.source,text:event.entry.text,url:event.entry.url||null}); });
  page.on('Network.requestWillBeSent',event=>{ requests.push(event.request.url); requestInfo.push({url:event.request.url,method:event.request.method}); requestUrls.set(event.requestId,event.request.url); });
  page.on('Network.loadingFailed',event=>{
    if(fixture&&requestUrls.get(event.requestId)===fixture.origin+'/__atelier_chat_fixture') fixtureFailures.push({error:event.errorText,cancelled:!!event.canceled});
  });
  const fulfill=(event,status,body,contentType='application/json',extraHeaders=[])=>page.send('Fetch.fulfillRequest',{requestId:event.requestId,responseCode:status,
    responseHeaders:[{name:'Content-Type',value:contentType},{name:'Access-Control-Allow-Origin',value:'*'},
      {name:'Access-Control-Allow-Headers',value:'accept,x-github-api-version'},{name:'Access-Control-Allow-Methods',value:'GET,OPTIONS'},...extraHeaders],
    body:(Buffer.isBuffer(body)?body:Buffer.from(typeof body==='string'?body:JSON.stringify(body))).toString('base64')});
  const intercept=async event=>{
    const url=new URL(event.request.url),fail=test.failure;
    if(test.group==='gallery'&&url.hostname==='cards.gallery.test') return fulfill(event,200,
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><rect width="600" height="300" fill="#172e44"/><path d="M80 228V135l44-42 46 42v93zm88 0V102l55-52 55 52v126zm108 0V148l43-44 44 44v80zm86 0V113l51-47 51 47v115zm100 0v-70l33-34 34 34v70z" fill="#86d9c3"/></svg>',
      'image/svg+xml');
    if(test.incompleteTown&&url.origin===base.origin&&/\/assets\/town\/village(-small)?\.glb$/.test(url.pathname)){
      // Keep a decodable binary with one incorrect name. This exercises
      // atomic fallback after parsing, including the deferred material cleanup.
      const bytes=await readFile(new URL('../assets/town/'+url.pathname.split('/').at(-1),import.meta.url));
      const name='"name":"P_Coat"';
      const offset=bytes.indexOf(name);
      assert(offset>0&&offset<20+bytes.readUInt32LE(12));
      bytes.write('"name":"P_Test"',offset);
      return fulfill(event,200,bytes,'model/gltf-binary');
    }
    if(test.emptyOwner&&url.origin===base.origin&&url.pathname===new URL('repos.json',base).pathname) return fulfill(event,200,[]);
    if(['opengraph.githubassets.com','avatars.githubusercontent.com'].includes(url.hostname)
        ||(['outdoor-hud','seventh','mail','lagoon','workshop','graphics'].includes(test.group)&&url.hostname==='repository-images.githubusercontent.com')){
      const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a7ioAAAAASUVORK5CYII=','base64');
      return fulfill(event,200,pixel,'image/png');
    }
    if(referenceHtml&&url.origin===base.origin&&url.pathname===base.pathname) return fulfill(event,200,referenceHtml,'text/html');
    if(test.bootstrapReject&&url.origin===base.origin&&url.pathname===base.pathname){
      const anchor="const OWNER = window.REPOLIS_CONFIG?.town?.owner || 'hyeonsangjeon';";
      assert(currentHtml.includes(anchor),'owned bootstrap failure fixture has an exact module anchor');
      const rejection=test.bootstrapReject==='string'?"'Local test: owned bootstrap rejection'":"new Error('Local test: owned bootstrap rejection')";
      return fulfill(event,200,currentHtml.replace(anchor,`await Promise.reject(${rejection});\n${anchor}`),'text/html');
    }
    if(test.failPath&&url.pathname.endsWith(test.failPath)&&(!test.retry||failedRequests===0)){
      failedRequests++;
      if(fail==='hung-module'||fail==='hung-static') return;
      if(fail==='malformed-static') return fulfill(event,200,'{');
      return fulfill(event,404,{message:'Local test: missing resource'});
    }
    if(url.hostname==='api.github.com'){
      if(event.request.method==='OPTIONS') return fulfill(event,204,'');
      if(test.rounds&&url.href==='https://api.github.com/repos/hyeonsangjeon/Repolis/pulls/42'){
        assert.equal(event.request.method,'GET');
        assert(!Object.keys(event.request.headers).some(name=>/authorization|cookie|referer/i.test(name)));
        return fulfill(event,200,{base:{repo:{full_name:'hyeonsangjeon/Repolis',private:false,visibility:'public'}},
          number:42,title:'Fixture <em>Winter wheels</em>',html_url:'https://github.com/hyeonsangjeon/Repolis/pull/42',
          state:'open',merged:false,additions:41,deletions:7,changed_files:3,updated_at:test.instant});
      }
      if(url.pathname.endsWith('/readme')){
        assert(test.exhibitReadme,'README access requires an explicit document fixture');
        assert(!Object.keys(event.request.headers).some(name=>/authorization|cookie/i.test(name)),'README requests are anonymous, never credential-bearing');
        const kind=test.exhibitReadme,repoName=url.pathname.slice('/repos/'.length,-'/readme'.length),ref=url.searchParams.get('ref');
        if(kind==='timeout'||kind==='pending') return;
        if(kind==='deferred'){
          page.exhibitRelease=()=>fulfill(event,200,exhibitDocumentFixture(repoName,ref));
          page.exhibitOnPause();
          return;
        }
        if(kind==='redirect') return fulfill(event,302,'','application/json',[{name:'Location',value:'https://blocked.invalid/repolis-document'}]);
        if(/^(404|403|429)$/.test(kind)) return fulfill(event,Number(kind),{message:'Injected public README failure'});
        if(kind==='malformed') return fulfill(event,200,'{');
        if(kind==='oversized') return fulfill(event,200,' '.repeat(128*1024+1));
        const data=exhibitDocumentFixture(repoName,ref,kind);
        if(kind==='mismatch') data.html_url='https://github.com/another/repository/blob/main/README.md';
        return fulfill(event,200,data);
      }
      if(fail&&fail.startsWith('api-')&&(!test.retry||failedRequests===0)){
        failedRequests++;
        if(fail==='api-hung') return;
        if(fail==='api-malformed') return fulfill(event,200,'{');
        if(fail==='api-shape') return fulfill(event,200,{message:'Not a catalog'});
        if(fail==='api-oversized') return fulfill(event,200,' '.repeat(2*1024*1024+1));
        return fulfill(event,Number(fail.slice(4)),{message:'Local test: public API failure'});
      }
      if(test.slow&&!failedRequests){ failedRequests++; await delay(1800); }
      if(url.pathname.includes('/git/trees/')){
        if(test.group==='discovery'){
          const repoRoot=url.pathname.split('/git/trees/')[0];
          const items=[treeItem('src','tree'),...Array.from({length:12},(_,i)=>[treeItem(`src/area-${i}`,'tree'),...Array.from({length:8},(_,j)=>treeItem(`src/area-${i}/module-${j}.js`))]).flat()];
          return fulfill(event,200,{...tree,url:`https://api.github.com${repoRoot}/git/trees/${tree.sha}`,
            tree:items.map(item=>({...item,...(item.type==='blob'?{size:20}:{}),url:`https://api.github.com${repoRoot}/git/${item.type==='tree'?'trees':'blobs'}/${item.sha}`}))});
        }
        return fulfill(event,200,tree);
      }
      if(url.pathname.startsWith('/users/')) return fulfill(event,200,test.empty?[]:(test.partial?[...publicCatalog,...Array(97).fill(null)]:publicCatalog));
      if(test.mismatched) return fulfill(event,200,{...publicRepo('alpha'),full_name:'wrong-owner/alpha',owner:{login:'wrong-owner'}});
      return fulfill(event,200,{...publicRepo('alpha'),...test.repoOverrides});
    }
    if(test.group==='gallery'&&url.origin!==base.origin&&url.hostname!=='cdn.jsdelivr.net'){
      return page.send('Fetch.failRequest',{requestId:event.requestId,errorReason:'BlockedByClient'});
    }
    if(url.hostname==='cdn.jsdelivr.net'&&localThreeDir){
      const path=url.pathname.match(/^\/npm\/three@0\.160\.0\/((?:build|examples\/jsm)\/(?:[\w-]+\/)*[\w.-]+\.js)$/)?.[1];
      assert(path,'Local replay serves only the pinned Three.js modules');
      return fulfill(event,200,await readFile(join(localThreeDir,path)),'text/javascript');
    }
    if(['atelier-chat','seventh','mail','lagoon','workshop','graphics'].includes(test.group)&&url.origin!==base.origin&&url.origin!==fixture?.origin){
      const pinnedCdn=url.hostname==='cdn.jsdelivr.net'&&url.pathname.startsWith('/npm/three@0.160.0/');
      if(!pinnedCdn) return page.send('Fetch.failRequest',{requestId:event.requestId,errorReason:'BlockedByClient'});
    }
    if(test.group==='outdoor-hud'&&url.origin!==base.origin&&url.hostname!=='cdn.jsdelivr.net'){
      return page.send('Fetch.failRequest',{requestId:event.requestId,errorReason:'BlockedByClient'});
    }
    return page.send('Fetch.continueRequest',{requestId:event.requestId});
  };
  page.on('Fetch.requestPaused',event=>{ intercept(event).catch(error=>interceptionErrors.push(String(error))); });
  await page.send('Fetch.enable',{patterns:[{urlPattern:'*api.github.com/*'},{urlPattern:'*opengraph.githubassets.com/*'},{urlPattern:'*avatars.githubusercontent.com/*'},...(test.failPath?[{urlPattern:'*'+test.failPath+'*'}]:[]),
    ...(['gallery','outdoor-hud','atelier-chat','seventh','mail','lagoon','workshop','graphics'].includes(test.group)?[{urlPattern:'*'}]:[]),
    ...(referenceHtml||test.bootstrapReject?[{urlPattern:base.origin+base.pathname+'*',resourceType:'Document'}]:[])]});
  await page.send('Network.setBlockedURLs',{urls:['*workers.dev*']});
  await page.send('Emulation.setDeviceMetricsOverride',{width:test.mobile?390:1440,height:test.mobile?844:900,deviceScaleFactor:1,mobile:!!test.mobile});
  await page.send('Emulation.setTouchEmulationEnabled',{enabled:!!test.mobile});
  if(test.exhibitReadme) await browser.send('Browser.grantPermissions',{browserContextId:context.browserContextId,origin:base.origin,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
  if(test.reduced) await page.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  if(test.atelierTransport) fixture=await atelierTransportFixture();
  const stored=test.stored||(test.direct?(test.lang==='ko'?'en':'ko'):test.lang);
  const seedLanguage=`localStorage.setItem('repolisLang','${stored}');`;
  let source=probe(test.instant)+'\n'+(test.group==='gallery'?"if(!localStorage.getItem('repolisLang')) ":'')+seedLanguage;
  if(test.group==='gallery') source+=`\n{
    const observer=new MutationObserver(()=>{
      const loading=document.getElementById('loadingText');
      if(!loading) return;
      const lang=document.documentElement.lang;
      __browserGate.boot={lang,text:loading.querySelector('[data-boot-lang="'+lang+'"]')?.textContent||loading.textContent};
      observer.disconnect();
    });
    observer.observe(document,{childList:true,subtree:true});
    if(location.pathname.endsWith('/gallery.html')){
      let config;
      Object.defineProperty(window,'REPOLIS_CONFIG',{get:()=>config,set:value=>{
        config={...value,services:{...value.services,card:'https://cards.gallery.test/'}};
      }});
    }
  }`;
  if(test.publicCache){
    const age=test.publicCache==='stale'?7*60*60*1000:0;
    source+=`\nlocalStorage.setItem(${JSON.stringify(publicTownCacheKey('fixture-town'))},
      ${JSON.stringify(JSON.stringify(compactPublicTown(publicCatalog,'fixture-town',Date.parse('2026-09-08T14:00:00Z')-age)))});`;
  }
  if(fixture) source+=`\n{
    let config;
    Object.defineProperty(window,'REPOLIS_CONFIG',{configurable:true,get:()=>config,set:value=>{
      config=Object.freeze({...value,services:Object.freeze({...value.services,grounded:${JSON.stringify(fixture.origin+'/__atelier_chat_fixture')}})});
    }});
  }`;
  if(test.rounds){
    const {advancePlans,planDay}=await import('../assets/resident-plans.js');
    const {bookKey}=await import('../assets/town-daybook.js');
    const now=Date.parse(test.instant),day=planDay(now),repo='Repolis';
    const state=advancePlans(null,now,{weather:'snow',events:[
      {day,repo,number:42,kind:'ci'},{day,repo,number:16,kind:'bot'},
      {day:planDay(now-86400000),repo,number:42,kind:'pr'}
    ]});
    source+='\nlocalStorage.setItem('+JSON.stringify(bookKey)+','+JSON.stringify(JSON.stringify({state,personal:true}))+');';
  }
  if(test.lowEnd) source+="\nObject.defineProperty(navigator,'hardwareConcurrency',{get:()=>4});Object.defineProperty(navigator,'deviceMemory',{get:()=>4});";
  if(test.failure==='webgl') source+=`\nconst nativeContext=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/i.test(type)?null:nativeContext.call(this,type,...args);};`;
  if(test.hostRejection) source+=`\n{
    const observer=new MutationObserver(()=>{
      if(!window.REPOLIS_ARRIVAL) return;
      observer.disconnect(); window.__browserGate.hostRejectionInjected=true;
      Promise.reject('Local test: unrelated host permission probe');
    });
    observer.observe(document,{childList:true,subtree:true});
  }`;
  try{ await page.send('Page.addScriptToEvaluateOnNewDocument',{source}); }
  catch(error){ if(fixture) await fixture.close(); throw error; }
  return {page,errors,networkErrors,requests,requestInfo,interceptionErrors,fixture,fixtureFailures,
    async close(){
      page.close();
      try{ await browser.send('Target.disposeBrowserContext',context); }
      finally{ browser.close(); if(fixture) await fixture.close(); }
    }};
}

const visible=id=>`(()=>{const el=document.getElementById('${id}');if(!el)return false;const s=getComputedStyle(el);return !el.hidden&&!el.classList.contains('hidden')&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.01;})()`;
const inside="document.body.classList.contains('atelier-active')&&!document.getElementById('atelierFade').classList.contains('blocking')";
const outside="!document.body.classList.contains('atelier-active')&&!document.getElementById('atelierFade').classList.contains('blocking')";
const apiRequests=s=>s.requestInfo.filter(item=>item.method==='GET'&&new URL(item.url).hostname==='api.github.com').map(item=>item.url);
const treeRequests=s=>apiRequests(s).filter(url=>url.includes('/git/trees/'));
async function click(page,id){ await page.evaluate(`document.getElementById('${id}').click()`); }
async function snapshot(page){
  return page.evaluate(`({
    lang:document.documentElement.lang,ready:document.getElementById('loading')?.dataset.ready||false,
    blocked:window.REPOLIS_ARRIVAL?.blocked,reason:document.getElementById('cityError')?.dataset.reason||null,
    message:document.getElementById('ceMsg')?.textContent,blueprintStatus:document.getElementById('atelierBlueprintStatus')?.textContent,focus:document.activeElement?.id,
    gallery:location.pathname.endsWith('/gallery.html')||undefined,
    city:window.__city?.(),portal:window.__repoPortal?.(),
    entries:window.__events?.().filter(event=>event.ev==='town_enter').length,
    pageLoads:window.__events?.().filter(event=>event.ev==='page_load').length,
    firstDraw:window.__browserGate?.firstDraw,
    resources:window.__browserGate?.renderer?{...__browserGate.renderer.info.memory,programs:__browserGate.renderer.info.programs.length}:null,
    services:window.REPOLIS_CONFIG?.services
  })`);
}
async function screenshot(page,name){
  const image=await page.send('Page.captureScreenshot',{format:'jpeg',quality:72});
  await writeFile(join(output,name+'.jpg'),Buffer.from(image.data,'base64'));
}
async function ready(page){
  await page.until("document.getElementById('loading')?.dataset.ready==='true'||window.REPOLIS_ARRIVAL?.blocked",55000);
  assert.equal(await page.evaluate('REPOLIS_ARRIVAL.blocked'),false,JSON.stringify(await snapshot(page)));
}
async function assertOneEntry(page){
  await click(page,'startBtn'); await click(page,'startBtn');
  assert.equal(await page.evaluate("__events().filter(event=>event.ev==='town_enter').length"),1,'repeated activation cannot duplicate entry');
  assert.equal(await page.evaluate("__events().filter(event=>event.ev==='page_load').length"),1,'one page load per document');
}
async function run(test,work){
  if((groups.length&&!groups.includes(test.group))||(only&&!only.split(',').some(selector=>test.name.includes(selector.trim())))) return;
  const s=await session(test); let result;
  try{
    if(test.group==='gallery') await s.page.send('Page.bringToFront');
    await s.page.send('Page.navigate',{url:new URL(test.query||'',s.fixture?s.fixture.origin+base.pathname:base).href});
    const evidence=await work(s,test);
    const state=await snapshot(s.page);
    assert.equal(state.lang,test.lang,'initial language matches the route or existing language preference');
    assert.equal(s.requests.filter(url=>url.includes('workers.dev')).length,0,'no upstream service traffic');
    if(s.fixture){
      assert.deepEqual(state.services,{grounded:s.fixture.origin+'/__atelier_chat_fixture',realtime:'',analytics:'',card:''},'only the exact task-owned loopback fixture is enabled');
      assert.deepEqual(s.fixture.errors,[],'fixture failures are not hidden');
    }else if(state.services){
      assert(Object.entries(state.services).every(([key,value])=>!value
        ||(test.group==='gallery'&&state.gallery&&key==='card'&&value==='https://cards.gallery.test/')),
      'localhost optional services stay closed apart from the gallery card fixture');
    }
    assert.equal(s.interceptionErrors.length,0,JSON.stringify(s.interceptionErrors));
    if(!test.failure){
      if(test.hostRejection){
        assert.equal(s.errors.length,1,'exactly the injected host rejection remains visible');
        assert(s.errors[0].includes('Local test: unrelated host permission probe'),'no application exception is hidden by the host fixture');
      }else assert.deepEqual(s.errors,[]);
      assert.deepEqual(s.networkErrors,[]);
    }
    result={name:test.name,group:test.group,ok:true,emulation:{mobile:!!test.mobile,lowEnd:!!test.lowEnd,reduced:!!test.reduced},
      state,requests:s.requests.length,apiRequests:apiRequests(s),preflights:s.requestInfo.filter(item=>item.method==='OPTIONS').length,
      consoleErrors:s.errors,resourceErrors:s.networkErrors,evidence};
    if(s.fixture) result.fixture={kind:'local HTTP fixture, not live AI',calls:s.fixture.calls,configCalls:s.fixture.configCalls,nativeFailures:s.fixtureFailures};
    console.log(JSON.stringify({name:test.name,ok:true,requests:result.requests,apiRequests:result.apiRequests.length,expectedErrors:s.errors.length+s.networkErrors.length}));
  }catch(error){
    result={name:test.name,group:test.group,ok:false,error:String(error),state:await snapshot(s.page),consoleErrors:s.errors,resourceErrors:s.networkErrors};
    await screenshot(s.page,'failed-'+test.name);
    console.error(JSON.stringify(result)); throw error;
  }finally{
    if(result){ results.push(result); await writeFile(join(output,'results.json'),JSON.stringify({browser:version.Browser,at:new Date().toISOString(),base:base.href,reference:reference||null,results},null,2)); }
    await s.close();
  }
}

for(const mobile of [false,true]) for(const lang of ['en','ko']){
  const suffix=`${lang}-${mobile?'mobile':'desktop'}`;
  for(const kind of ['default','launch','plaza','public','portal','atelier','blueprint','route','focus','growth']){
    const queries={
      default:'',launch:'?launch=1',plaza:`?view=plaza&lang=${lang}`,public:'?user=fixture-town',
      portal:'?repo=fixture-town/alpha&user=wrong-town',atelier:`?repo=fixture-town/alpha&view=atelier&lang=${lang}`,
      blueprint:new URL(createRepositoryBlueprintDeepLink(target,'src/entry.js',base.href)).search,
      route:new URL(createRepoRouteUrl('fixture-town',['alpha','beta'],base.href,'hyeonsangjeon')).search,
      focus:'?user=fixture-town&focus=beta&ref=repo-portal',growth:'?user=fixture-town&growth=2020'
    };
    await run({name:`${kind}-${suffix}`,group:'matrix',kind,query:queries[kind],lang,mobile,direct:['plaza','atelier'].includes(kind)},async(s,test)=>{
      const {page}=s; await ready(page);
      assert(await page.evaluate('__browserGate.firstDraw>0'),'a real scene has been rendered');
      if(!test.direct){
        assert(await page.evaluate(visible('intro')),'ordinary links retain confirmation');
        if(kind==='launch') assert.equal(await page.evaluate('document.activeElement.id'),'introUser','launch input receives focus after readiness');
        assert.equal(treeRequests(s).length,0,'Blueprint remains unrequested at confirmation');
        await click(page,kind==='blueprint'?'introBlueprintLoad':'startBtn');
      }
      if(['portal','atelier','blueprint','focus'].includes(kind)){
        await page.until(inside);
        const expected=kind==='focus'?'fixture-town/beta':'fixture-town/alpha';
        assert.equal(await page.evaluate("document.getElementById('atelierPortalGithub').href"),'https://github.com/'+expected);
        if(kind==='blueprint'){
          await page.until("document.querySelectorAll('#atelierBlueprintOutline [data-blueprint-index]').length>0||document.getElementById('atelierBlueprintStatus').dataset.tone==='error'");
          assert(await page.evaluate("document.querySelectorAll('#atelierBlueprintOutline [data-blueprint-index]').length>0"),JSON.stringify(await snapshot(page)));
          assert.equal(treeRequests(s).length,1,'explicit confirmation starts exactly one Tree request');
          assert((await page.evaluate("document.querySelector('#atelierBlueprintOutline [aria-current=\"true\"]')?.textContent")).includes('entry.js'),'Blueprint restores the exact shared path');
          await click(page,'atelierBlueprintClose');
        }else assert.equal(treeRequests(s).length,0);
        await assertOneEntry(page);
        await click(page,'atelierExit'); await page.until(outside);
        assert.equal(await page.evaluate('__city().user'),'fixture-town','exit retains the loaded town owner');
      }else{
        await assertOneEntry(page);
        if(kind==='route'){
          await page.until(visible('repoRouteHud'));
          await click(page,'repoRouteHudClose');
          assert.equal(await page.evaluate("document.getElementById('repoRouteHud').classList.contains('hidden')"),true);
        }else if(kind==='growth'){
          await page.until(visible('growthReplay'));
          await click(page,'growthClose');
          await page.until("document.getElementById('growthReplay').classList.contains('hidden')");
        }
      }
      if(['public','portal','atelier','focus','route','growth'].includes(kind)) assert.equal(apiRequests(s).length,1,'one existing public data request');
      assert.equal(await page.evaluate('REPOLIS_ARRIVAL.blocked'),false);
    });
  }
  await run({name:`blueprint-cancel-${suffix}`,group:'matrix',query:new URL(createRepositoryBlueprintDeepLink(target,'src/entry.js',base.href)).search,lang,mobile},async(s)=>{
    await ready(s.page); await click(s.page,'introBlueprintTown'); await delay(1300);
    assert.equal(await s.page.evaluate("document.body.classList.contains('atelier-active')"),false,'Enter town instead must not enter the exhibition');
    assert.equal(treeRequests(s).length,0,'cancelling Blueprint performs no scan');
    await assertOneEntry(s.page);
  });
}

const failures=[
  {name:'owned-bootstrap-error',bootstrapReject:'error',failure:'bootstrap',query:'?view=plaza&lang=en',direct:true},
  {name:'owned-bootstrap-string',bootstrapReject:'string',failure:'bootstrap',query:'?view=plaza&lang=ko',lang:'ko',direct:true,mobile:true},
  {name:'required-script',failure:'script',failPath:'/scholars.js',query:'?view=plaza&lang=en',direct:true},
  {name:'required-module',failure:'module',failPath:'/assets/repo-route.js',query:'?view=plaza&lang=ko',direct:true,lang:'ko',mobile:true},
  {name:'module-watchdog',failure:'hung-module',failPath:'/assets/repo-route.js',query:'?launch=1'},
  {name:'optional-static',failure:'optional',failPath:'/council/council.config.json',optional:true},
  {name:'optional-deadline',failure:'hung-static',failPath:'/data/lore/fragments.json',optional:true,lang:'ko',mobile:true},
  {name:'catalog-malformed',failure:'malformed-static',failPath:'/repos.json'},
  {name:'catalog-missing',failure:'static',failPath:'/repos.json',lang:'ko',mobile:true},
  {name:'webgl-unavailable',failure:'webgl',query:'?repo=fixture-town/alpha&view=atelier&lang=en',direct:true},
  ...[403,429,404].flatMap(status=>[
    {name:`public-${status}`,failure:`api-${status}`,query:'?user=fixture-town',lang:'ko',mobile:true},
    {name:`portal-${status}`,failure:`api-${status}`,query:`?repo=wrong-town/${ownerRepo.repo}`,home:status===404}
  ]),
  {name:'api-deadline',failure:'api-hung',query:'?repo=fixture-town/alpha',lang:'ko'},
  {name:'api-malformed',failure:'api-malformed',query:'?user=fixture-town'},
  {name:'api-invalid-shape',failure:'api-shape',query:'?user=fixture-town',lang:'ko',mobile:true},
  {name:'api-oversized',failure:'api-oversized',query:'?repo=fixture-town/alpha',mobile:true},
  {name:'explicit-retry',failure:'api-429',query:'?repo=fixture-town/alpha&view=atelier&lang=ko',lang:'ko',direct:true,retry:true},
  {name:'mismatched-owner',failure:'mismatched',query:'?repo=fixture-town/alpha',mismatched:true},
  {name:'missing-focus',failure:'target',query:'?user=fixture-town&focus=missing&dbg=1',enteredFailure:true,mobile:true,lang:'ko'},
  {name:'empty-public',failure:'empty',query:'?user=fixture-town',empty:true,mobile:true}
];
for(const failure of failures) await run({lang:'en',...failure,name:failure.name,group:'failures'},async(s,test)=>{
  const {page}=s;
  if(test.optional){
    await ready(page); await click(page,'startBtn'); await assertOneEntry(page); return;
  }
  if(test.enteredFailure){ await ready(page); await click(page,'startBtn'); }
  await page.until('window.REPOLIS_ARRIVAL?.blocked',55000);
  const state=await snapshot(page);
  assert.equal(await page.evaluate("document.getElementById('loading').style.display"),'none','failure does not leave a loading cover');
  assert(state.message.length>20,'failure has actionable explanatory text');
  assert.equal(state.focus,'arrivalRetry','recovery owns keyboard focus');
  const ax=await page.send('Accessibility.getFullAXTree');
  assert(ax.nodes.some(node=>!node.ignored&&node.role?.value==='alertdialog'&&node.name?.value),'recovery is a named accessibility dialog');
  assert(await page.evaluate("[...document.querySelectorAll('#ceActions button,#ceActions a')].every(el=>{const r=el.getBoundingClientRect();return r.width>=44&&r.height>=44})"),'recovery tap targets are at least 44px');
  const contrast=await page.evaluate(`(()=>{
    const rgb=value=>(value.match(/[\\d.]+/g)||[]).map(Number);
    const luminance=values=>values.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
    const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
    const card=rgb(getComputedStyle(document.querySelector('#cityError .ceCard')).backgroundColor);
    const background=card.slice(0,3).map(v=>v*(card[3]??1)),retry=getComputedStyle(document.getElementById('arrivalRetry'));
    return {body:ratio(rgb(getComputedStyle(document.getElementById('ceMsg')).color),background),
      primary:[...retry.backgroundImage.matchAll(/rgba?\\([^)]+\\)/g)].map(match=>ratio(rgb(retry.color),rgb(match[0])))};
  })()`);
  assert(contrast.body>=4.5&&contrast.primary.length===2&&contrast.primary.every(ratio=>ratio>=4.5),'recovery text passes contrast even over a black backdrop');
  await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',modifiers:8});
  await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',modifiers:8});
  assert.equal(await page.evaluate('document.activeElement.id'),'arrivalHome','reverse Tab stays in recovery');
  const destination=await page.evaluate("document.getElementById('arrivalHome').href");
  assert.equal(new URL(destination).search,`?view=plaza&lang=${test.lang}`,'explicit default preserves language and removes failed target');
  if(test.query?.includes('repo=')){
    const slug=new URLSearchParams(test.query).get('repo');
    assert.equal(await page.evaluate("document.getElementById('arrivalGithub')?.href"),'https://github.com/'+slug,'original GitHub stays exact');
  }
  if(test.enteredFailure) assert.equal(await page.evaluate("document.getElementById('arrivalGithub').href"),'https://github.com/fixture-town/missing');
  if(test.name==='module-watchdog') assert.equal(state.reason,'stalled');
  if(test.bootstrapReject) assert.equal(state.reason,'initialization','owned rejected awaits retain explicit startup recovery');
  if(test.name==='api-deadline') assert.equal(state.reason,'timeout');
  if(test.name==='api-oversized') assert.equal(state.reason,'oversized');
  await delay(250);
  if(await page.evaluate("typeof __events==='function'")){ await click(page,'startBtn'); assert.equal(await page.evaluate("__events().filter(e=>e.ev==='town_enter').length"),test.enteredFailure?1:0,'failed links cannot force or repeat an entry'); }
  assert.equal(await page.evaluate("document.body.classList.contains('atelier-active')"),false,'same-named fallback never opens a wrong-owner room');
  if(['portal-429','required-module','webgl-unavailable'].includes(test.name)) await screenshot(page,'arrival-'+test.name);
  if(test.retry){
    const original=await page.evaluate('location.href');
    await click(page,'arrivalRetry'); await page.until("!document.getElementById('cityError')||!window.REPOLIS_ARRIVAL?.blocked");
    await ready(page); await page.until(inside);
    assert.equal(await page.evaluate('location.href'),original,'retry preserves the exact original route');
    assert.equal(apiRequests(s).length,2,'only explicit retry adds a second request');
    await assertOneEntry(page);
  }else if(test.home){
    await click(page,'arrivalHome'); await page.until("location.search.startsWith('?view=plaza')");
    await ready(page); await assertOneEntry(page);
  }
});

async function openAtelierChat(page){
  await ready(page); await click(page,'startBtn');
  const entered=await page.evaluate(`__atelierEnter(${JSON.stringify(ownerRepo.repo)},{autoChat:false})`);
  assert(entered.ok,'the existing room entry accepts the current public repository');
  await page.until(inside);
  assert.equal(await page.evaluate("document.getElementById('atelierPortalGithub').href"),ownerRepo.url);
  await page.evaluate("__atelierAction('ask')");
  await page.until("document.activeElement.id==='chatText'");
}
async function chatState(page){
  return page.evaluate(`({
    atelier:window.__repositoryAtelier?.(),counter:document.getElementById('atelierChatCount').textContent,focus:document.activeElement.id,
    inputDisabled:document.getElementById('chatText').disabled,sendDisabled:document.getElementById('chatSend').disabled,
    bots:[...document.querySelectorAll('#chatLog .msg.bot')].map(el=>el.textContent),
    overflow:[...document.querySelectorAll('#chatLog .msg')].some(el=>el.scrollWidth>el.clientWidth+1),
    chatBox:(()=>{const r=document.getElementById('chat').getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}})()
  })`);
}
async function submitChatText(page,text){
  await page.evaluate("document.getElementById('chatText').value='';document.getElementById('chatText').focus()");
  await page.send('Input.insertText',{text});
  await click(page,'chatSend');
}
async function submitChat(page,mode){
  const lang=await page.evaluate('document.documentElement.lang');
  await submitChatText(page,(lang==='ko'?'로컬 확인 fixture: ':'Local fixture: ')+mode);
}
function assertChatBounds(state,mobile){
  assert.equal(state.overflow,false,'the complete error text wraps inside the chat');
  const box=state.chatBox;
  assert(box.left>=0&&box.top>=0&&box.right<=(mobile?390:1440)+1&&box.bottom<=(mobile?844:900)+1,'the chat remains inside the viewport');
}
function assertChatLayout(state,mobile){
  assertChatBounds(state,mobile);
  assert.equal(state.atelier.render.exteriorCalls,0,'chat keeps the exterior paused');
}
for(const mobile of [false,true]) for(const lang of ['en','ko']) await run({
  name:`atelier-chat-code-${lang}-${mobile?'mobile':'desktop'}`,group:'atelier-chat',query:'?dbg=1',
  lang,mobile,lowEnd:mobile,reduced:mobile,atelierTransport:true
},async s=>{
  const {page}=s; await openAtelierChat(page); await submitChat(page,'code');
  await page.until("document.querySelector('#chatLog .atelierCode code')?.textContent.includes('python3 -m http.server 8000')");
  const displayed=await page.evaluate(`(()=>{
    const code=document.querySelector('#chatLog .atelierCode code'),refs=document.querySelector('#chatLog .refsBlock');
    refs.open=true;
    return {code:code.textContent,literal:document.querySelector('#chatLog .atelierInlineCode')?.textContent,
      provenance:document.querySelector('#chatLog .traceBody')?.textContent,
      unsafe:!!document.querySelector('#chatLog unsafe'),links:[...refs.querySelectorAll('a')].map(a=>a.href)};
  })()`);
  assert(displayed.code.includes('git clone '+ownerRepo.url+'\ncd '+ownerRepo.repo+'\n'));
  assert.equal(displayed.literal,'<unsafe>'); assert.equal(displayed.unsafe,false);
  assert.deepEqual(displayed.links,[ownerRepo.url+'/blob/main/README.md']);
  assert(displayed.provenance.includes((lang==='ko'?'공개 문서':'Public document')+': README.md'));
  assert(!/MCP/.test(displayed.provenance),'direct document provenance does not claim an MCP call');
  const state=await chatState(page); assertChatLayout(state,mobile);
  assert.equal(s.fixture.calls.length,1); assert.equal(state.atelier.chat.calls,1);
  return {displayed,overflow:state.overflow,calls:state.atelier.chat.calls};
});

for(const mobile of [false,true]) for(const lang of ['en','ko']) await run({
  name:`atelier-chat-flow-${lang}-${mobile?'mobile':'desktop'}`,group:'atelier-chat',query:'?dbg=1',
  lang,mobile,lowEnd:mobile,reduced:mobile,atelierTransport:true
},async(s,test)=>{
  const {page}=s; await openAtelierChat(page);
  if(test.lowEnd) assert.equal(await page.evaluate('__perf().tier.lowEnd'),true);
  if(test.reduced) assert.equal(await page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"),true);
  const before=await chatState(page);
  await submitChat(page,'slow'); await click(page,'chatSend');
  await click(page,'chatClose');
  await page.until("document.activeElement.id==='atelierExit'");
  await page.evaluate("__atelierAction('ask')");
  assert.equal((await chatState(page)).atelier.chat.calls,1,'reopening a pending conversation cannot start another call');
  await click(page,'chatClose');
  await page.until("document.querySelector('#chatLog')?.textContent.includes('This is not a live AI answer.')",16000);
  assert.equal(await page.evaluate("document.getElementById('chat').classList.contains('hidden')"),true,'a late reply cannot reopen a closed panel');
  assert.equal((await chatState(page)).atelier.chat.historyTurns,2,'the closed panel still retains the visit reply');
  await page.evaluate("__atelierAction('ask')"); await page.until("document.activeElement.id==='chatText'");
  const slow=await chatState(page);
  assert.equal(slow.atelier.chat.calls,1); assert.equal(slow.atelier.chat.lastFailure,null);
  assert.equal(s.fixture.calls.length,1);
  assert(s.fixture.calls[0].completed&&s.fixture.calls[0].elapsedMs>=10200,
    JSON.stringify({completed:s.fixture.calls[0].completed,elapsedMs:s.fixture.calls[0].elapsedMs}));
  assert.equal(slow.focus,'chatText','completion returns focus to the active input');
  const turns=[];
  for(const [mode,failure] of [['malformed','invalid_response'],[lang==='ko'?'denied':'rate',lang==='ko'?'access_denied':'rate_limited'],
    ['mismatch','scope_mismatch'],['unconfigured','unconfigured']]){
    await submitChat(page,mode);
    await page.until(`__repositoryAtelier().chat.lastFailure===${JSON.stringify(failure)}`);
    const state=await chatState(page); assertChatLayout(state,mobile);
    assert(!state.bots.join(' ').includes('MUST_NOT_REACH_UI'),'invalid or raw backend details never enter the transcript');
    turns.push({mode,failure,calls:state.atelier.chat.calls,messages:state.bots.slice(-2)});
  }
  const exhausted=await chatState(page);
  assert.equal(exhausted.atelier.chat.calls,5); assert(exhausted.inputDisabled&&exhausted.sendDisabled);
  assert.deepEqual(exhausted.atelier.resources,before.atelier.resources,'chat outcomes allocate no additional room resources');
  await click(page,'chatSend'); await click(page,'chatClose'); await page.evaluate("__atelierAction('ask')");
  await delay(120);
  assert.equal(s.fixture.calls.length,5,'the sixth submission and panel reopen stay request-free');
  assert(s.fixture.calls.every(call=>call.payload.repoName===atelierRepoName&&call.payload.lang===lang));
  assert(s.fixture.calls.every(call=>!JSON.stringify(call.payload.history).includes('MUST_NOT_REACH_UI')));
  assert.deepEqual(s.fixtureFailures,[],'completed native responses are not cancelled');
  await screenshot(page,test.name);
  await click(page,'atelierExit'); await page.until(outside);
  assert.equal(await page.evaluate('__repositoryAtelier().chat'),null,'room exit releases visit state');
  assert((await page.evaluate(`__atelierEnter(${JSON.stringify(ownerRepo.repo)},{autoChat:false})`)).ok);
  await page.until(inside); await page.evaluate("__atelierAction('ask')");
  assert.equal((await chatState(page)).atelier.chat.calls,0,'room re-entry, not panel reopen, resets the five-call budget');
  await submitChat(page,'valid');
  await page.until("document.querySelector('#chatLog')?.textContent.includes('This is not a live AI answer.')");
  assert.equal(s.fixture.calls.length,6,'the new visit starts exactly one explicit call');
  await click(page,'atelierExit'); await page.until(outside);
  return {slow:{calls:slow.atelier.chat.calls,elapsedMs:s.fixture.calls[0].elapsedMs},turns,resources:before.atelier.resources,
    exhausted:{counter:exhausted.counter,inputDisabled:exhausted.inputDisabled,sendDisabled:exhausted.sendDisabled},reentryCalls:1};
});
for(const mobile of [false,true]) for(const lang of ['en','ko']) await run({
  name:`atelier-chat-no-source-${lang}-${mobile?'mobile':'desktop'}`,group:'atelier-chat',query:'?dbg=1',
  lang,mobile,lowEnd:mobile,reduced:mobile,atelierTransport:true
},async(s,test)=>{
  const {page}=s; await openAtelierChat(page);
  const resources=(await chatState(page)).atelier.resources;
  await submitChat(page,'missing');
  await page.until("__repositoryAtelier().chat.lastFailure==='not_found'");
  const missing=await chatState(page); assertChatLayout(missing,mobile);
  assert.equal(missing.atelier.chat.calls,1); assert.equal(missing.atelier.chat.historyTurns,1);
  assert.equal(missing.focus,'chatText'); assert(!missing.inputDisabled&&!missing.sendDisabled);
  assert(missing.bots.at(-1).includes(lang==='ko'?'공개 근거를 확인하지 못했어요':'could not verify public sources'));
  assert(!missing.bots.join(' ').includes('RAW_UNVERIFIED_REPLY_MUST_NOT_REACH_UI'));
  assert.equal(await page.evaluate("document.querySelectorAll('#chatLog .traceWrap').length"),0,'a failed answer has no general-knowledge attribution');
  await screenshot(page,test.name);
  await click(page,'chatClose');
  await page.until("document.activeElement.id==='atelierExit'");
  await page.evaluate("__atelierAction('ask')");
  await page.until("document.activeElement.id==='chatText'");
  const reopened=await chatState(page);
  assert.equal(reopened.atelier.chat.calls,1); assert.equal(reopened.atelier.chat.historyTurns,1);
  assert.equal(s.fixture.calls.length,1,'reopening a no-source reply does not retry it');
  await submitChat(page,'valid');
  await page.until("document.querySelector('#chatLog')?.textContent.includes('This is not a live AI answer.')");
  const recovered=await chatState(page); assertChatLayout(recovered,mobile);
  assert.equal(recovered.atelier.chat.calls,2); assert.equal(recovered.atelier.chat.historyTurns,3);
  assert.equal(recovered.atelier.chat.lastFailure,null);
  assert.deepEqual(recovered.atelier.resources,resources);
  await click(page,'atelierExit'); await page.until(outside);
  return {missing:{calls:missing.atelier.chat.calls,historyTurns:missing.atelier.chat.historyTurns,message:missing.bots.at(-1)},
    reopenedCalls:reopened.atelier.chat.calls,recovered:{calls:recovered.atelier.chat.calls,historyTurns:recovered.atelier.chat.historyTurns},resources};
});
for(const mode of ['timeout','exit']) for(const lang of ['en','ko']) await run({
  name:`atelier-chat-${mode}-${lang}`,group:'atelier-chat',query:'?dbg=1',lang,mobile:lang==='ko',
  lowEnd:lang==='ko',reduced:lang==='ko',atelierTransport:true
},async(s,test)=>{
  const {page}=s; await openAtelierChat(page); await submitChat(page,'body');
  await delay(250); assert.equal(s.fixture.calls.length,1); assert(s.fixture.calls[0].headersSent);
  assert.equal((await chatState(page)).atelier.chat.calls,1);
  const pendingContext=mode==='timeout'&&lang==='ko';
  if(pendingContext){
    await page.evaluate("__browserGate.contextControl=__browserGate.renderer.getContext().getExtension('WEBGL_lose_context');__browserGate.contextControl.loseContext()");
    await page.until('REPOLIS_ARRIVAL.blocked'); await delay(150);
    await page.evaluate('__browserGate.contextControl.restoreContext()');
    await page.until("!!document.getElementById('arrivalResume')");
  }
  let state;
  if(mode==='timeout'){
    await page.until("__repositoryAtelier().chat.lastFailure==='timeout'",33000);
    if(pendingContext){
      assert.equal(await page.evaluate('REPOLIS_ARRIVAL.blocked'),true,'chat completion cannot dismiss context recovery');
      assert.equal(await page.evaluate('document.activeElement.id'),'arrivalResume','a late timeout cannot steal recovery focus');
      await click(page,'arrivalResume'); await page.until('!REPOLIS_ARRIVAL.blocked');
      await page.until("document.activeElement.id==='chatText'");
    }
    state=await chatState(page); assertChatLayout(state,test.mobile);
    assert.equal(state.atelier.chat.calls,1); assert.equal(state.focus,'chatText');
    assert(!state.inputDisabled&&!state.sendDisabled,'a bounded failure leaves the remaining four calls available');
    assert(state.bots.at(-1).includes(lang==='ko'?'제한 시간':'time limit'));
    await screenshot(page,test.name);
  }else{
    await click(page,'atelierExit'); await page.until(outside);
    assert.equal(await page.evaluate('__repositoryAtelier().chat'),null);
  }
  await delay(150);
  assert(s.fixture.calls[0].cancelled&&!s.fixture.calls[0].completed,'the native body was closed before completion');
  assert.deepEqual(s.fixtureFailures,[{error:'net::ERR_ABORTED',cancelled:true}],'exactly the intended pending request is cancelled');
  const cancellation={...s.fixture.calls[0]};
  if(mode==='timeout'){await click(page,'atelierExit');await page.until(outside);}
  assert((await page.evaluate(`__atelierEnter(${JSON.stringify(ownerRepo.repo)},{autoChat:false})`)).ok);
  await page.until(inside); await page.evaluate("__atelierAction('ask')");
  const reset=await chatState(page);
  assert.equal(reset.atelier.chat.calls,0); assert.equal(reset.atelier.chat.lastFailure,null); assert.deepEqual(reset.bots,[]);
  await submitChat(page,'valid');
  await page.until("document.querySelector('#chatLog')?.textContent.includes('This is not a live AI answer.')");
  assert.equal((await chatState(page)).atelier.chat.calls,1);
  await click(page,'atelierExit'); await page.until(outside);
  return {mode,simulatedContextLoss:pendingContext,cancellation,timeoutMessage:state?.bots.at(-1),resetCalls:reset.atelier.chat.calls};
});
for(const mobile of [false,true]) for(const lang of ['en','ko']) await run({
  name:`atelier-chat-disabled-${lang}-${mobile?'mobile':'desktop'}`,group:'atelier-chat',query:'?dbg=1',lang,mobile
},async(s,test)=>{
  await openAtelierChat(s.page);
  for(let index=0;index<3;index++) await submitChat(s.page,'valid');
  const state=await chatState(s.page);
  assert.equal(state.atelier.chat.calls,0,'disabled services never spend started-call quota');
  assert.equal(state.atelier.chat.lastFailure,null,'disabled is not misclassified as an upstream failure');
  assert.equal(s.requestInfo.filter(request=>request.method==='POST').length,0,'the standard review copy makes no backend requests');
  assert(state.bots.at(-1).includes(lang==='ko'?'비활성화':'disabled'));
  assert.equal(await s.page.evaluate("document.querySelector('#chatLog [data-atelier-readme]')===null"),true,'generic unsupported questions offer no README action');
  assertChatLayout(state,mobile);
  await click(s.page,'atelierExit'); await s.page.until(outside);
  return {calls:state.atelier.chat.calls,message:state.bots.at(-1)};
});

for(const lang of ['ko','en']){
  const mobile=lang==='ko', name=`atelier-chat-exhibit-${lang}-${mobile?'mobile':'desktop'}`;
  const description='Alpha is a fixture tool for indexing exhibition labels.';
  const questions=mobile?['이 레포는 뭐야?','실행 방법은?']:
    ['What does this repository do?','How do I run it?'];
  const decoy=mobile?`${atelierRepoName} 레포는 뭐야?`:`What does ${atelierRepoName} do?`;
  const disabledNotice=mobile?'이 마을은 AI가 비활성화되어 있어요. 전시된 공개 정보로만 답할 수 있어요.':
    'AI is disabled in this town. I can only use the public facts on display.';
  await run({name,group:'atelier-chat',query:`?repo=${target.slug}&view=atelier&lang=${lang}`,lang,mobile,direct:true,
    repoOverrides:{description},exhibitReadme:'source'},async s=>{
    const {page}=s;
    const readmeButton='#chatLog .msg.bot:last-child button[data-atelier-readme]';
    const readmeUrl=`https://api.github.com/repos/${target.slug}/readme?ref=main`;
    const sourceUrl=`https://github.com/${target.slug}/blob/main/README.md`;
    const readmeRequests=()=>s.requestInfo.filter(request=>new URL(request.url).pathname.endsWith('/readme')&&request.method==='GET');
    const ask=async question=>{
      const count=(await chatState(page)).bots.length;
      await submitChatText(page,question);
      await page.until(`document.querySelectorAll('#chatLog .msg.bot').length===${count+1}`);
      assert.equal(await page.evaluate("[...document.querySelectorAll('#chatLog .msg.me')].at(-1)?.innerText.trim()"),question);
      const state=await chatState(page);
      assertChatBounds(state,mobile);
      assert.match(state.counter,/\b0\/5\b/,'local card facts and handoff do not spend AI quota');
      assert(!state.inputDisabled&&!state.sendDisabled);
      return state.bots.at(-1);
    };
    await ready(page); await page.until(inside);
    const exhibit=await page.evaluate(`({repo:document.querySelector('#atelierRepoName').innerText.trim(),
      description:document.querySelector('#atelierPurposeText').innerText.trim(),
      github:document.querySelector('#atelierPortalGithub').href,viewport:[innerWidth,innerHeight]})`);
    assert.deepEqual(exhibit,{repo:target.slug,description,github:`https://github.com/${target.slug}`,viewport:mobile?[390,844]:[1440,900]});
    assert.equal((await snapshot(page)).services.grounded,'','the actual backend is disabled, not replaced with a chat fixture');
    assert.deepEqual(apiRequests(s),[`https://api.github.com/repos/${target.slug}`],'entry reads only the exact public metadata fixture');
    const entryRequests=s.requestInfo.length;
    await activateExhibitControl(page,'#atelierExhibitAsk',mobile); await page.until("document.activeElement.id==='chatText'");
    assert.deepEqual((await chatState(page)).bots,[],'entry does not start an automatic chat');
    const overview=await ask(questions[0]);
    const shown=await page.evaluate("[...document.querySelectorAll('#chatLog .msg.bot')].at(-1).innerText.split('\\n').map(line=>line.trim())");
    assert(shown.includes(exhibit.description),'the displayed chat description matches the exact exhibit as a complete line');
    assert(overview.includes(exhibit.repo)&&!overview.includes(atelierRepoName),'the card reply identifies only the visited repository');
    assert.equal(await page.evaluate("document.querySelector('#chatLog [data-atelier-readme]')===null"),true,'overview offers no README action');
    await screenshot(page,name+'-overview');
    const fallback=await ask(decoy);
    assert.equal(fallback,disabledNotice,'an unsupported request about another repository shows only the disabled-AI notice');
    assert.equal(await page.evaluate("document.querySelector('#chatLog [data-atelier-readme]')===null"),true,'unsupported question offers no README action');
    await screenshot(page,name+'-disabled-fallback');
    const runReply=await ask(questions[1]);
    const buttonLabel=await page.evaluate(`document.querySelector(${JSON.stringify(readmeButton)})?.innerText.trim()`);
    assert(buttonLabel?.includes('README'),'run question presents a README action in its chat reply');
    assert(!runReply.includes('fixture-command --public'),'no command appears before the README is requested');
    await screenshot(page,name+'-before-click');
    const unopened=await chatState(page);
    assert.equal(await page.evaluate("document.querySelector('#atelierExhibitPanel').hidden"),true,'asking does not open the README panel');
    assert.deepEqual(s.requestInfo.slice(entryRequests),[],'opening chat and asking all three questions starts no network requests');
    assert.equal(await page.evaluate("document.querySelectorAll('#chatLog .traceWrap,#chatLog .refsBlock,#chatLog .atelierCode').length"),0,
      'local replies do not claim model or document sources or invent commands');
    await activateExhibitControl(page,readmeButton,mobile);
    await page.until(`${visible('atelierExhibitPanel')}&&document.querySelector('#atelierExhibitContent code')&&document.activeElement.id==='atelierExhibitClose'`);
    const opened=await page.evaluate(`({repo:document.querySelector('#atelierExhibitRepo').innerText.trim(),
      title:document.querySelector('#atelierExhibitTitle').innerText.trim(),
      code:document.querySelector('#atelierExhibitContent code')?.textContent,
      source:document.querySelector('#atelierExhibitContent [data-exhibit-readme]')?.href,
      focus:document.activeElement.id,chatClosed:document.querySelector('#chat').classList.contains('hidden'),
      counter:document.querySelector('#atelierChatCount').textContent})`);
    assert.equal(opened.repo,exhibit.repo); assert.equal(opened.title,buttonLabel);
    assert.equal(opened.source,sourceUrl); assert.equal(opened.code,'fixture-command --public\n');
    assert.equal(opened.focus,'atelierExhibitClose'); assert.equal(opened.chatClosed,true);
    assert.equal(opened.counter,unopened.counter,'reading a public README does not spend chat quota');
    assert.deepEqual(readmeRequests(),[{url:readmeUrl,method:'GET'}]);
    const afterClick=s.requestInfo.slice(entryRequests);
    assert(afterClick.every(({url,method})=>url===readmeUrl&&['GET','OPTIONS'].includes(method)),
      'explicit README activation can only request the exact public document, not chat or unrelated sources');
    await screenshot(page,name+'-readme');
    await click(page,'atelierExhibitClose'); await click(page,'atelierExit'); await page.until(outside);
    return {exhibit,questions,overview,runReply,disabledFallback:{question:decoy,answer:fallback},
      requestsBeforeClick:[],requestsAfterClick:afterClick,readme:opened,counter:unopened.counter};
  });
}

for(const mobile of [false,true]) for(const lang of ['en','ko']) await run({
  name:`host-rejection-${lang}-${mobile?'mobile':'desktop'}`,group:'regressions',
  query:`?view=plaza&lang=${lang}`,lang,mobile,direct:true,hostRejection:true
},async(s)=>{
  await ready(s.page);
  assert.equal(await s.page.evaluate('__browserGate.hostRejectionInjected'),true,'the host rejection ran before readiness');
  assert.equal(await s.page.evaluate('REPOLIS_ARRIVAL.blocked'),false,'an unrelated host promise cannot poison a rendered plaza');
  assert.equal(await s.page.evaluate("document.getElementById('intro').classList.contains('hidden')"),true);
  await assertOneEntry(s.page);
});

for(const variant of [
  {name:'slow-public',query:'?user=fixture-town&dbg=1',slow:true},
  {name:'low-end',query:'?dbg=1',lowEnd:true},
  {name:'reduced-mobile',query:'?dbg=1',lowEnd:true,reduced:true,mobile:true,lang:'ko'},
  {name:'context-pending-direct',query:'?repo=fixture-town/alpha&view=atelier&lang=en',direct:true,pendingContext:true},
  {name:'context-town',query:'?dbg=1',context:true},
  {name:'context-chat',query:'?dbg=1',context:true,chat:true},
  {name:'context-atelier-mobile',query:'?repo=fixture-town/alpha&dbg=1',context:true,mobile:true,lang:'ko'}
]) await run({lang:'en',...variant,name:variant.name,group:'policy'},async(s,test)=>{
  const {page}=s;
  if(test.pendingContext){
    await page.until("typeof __events==='function'&&__events().some(e=>e.ev==='town_enter')&&!document.body.classList.contains('atelier-active')");
    assert.equal(await page.evaluate("document.getElementById('loading').dataset.ready"),undefined);
    await page.evaluate("__browserGate.contextControl=__browserGate.renderer.getContext().getExtension('WEBGL_lose_context');__browserGate.contextControl.loseContext()");
    await page.until('REPOLIS_ARRIVAL.blocked'); await delay(700);
    await page.evaluate('__browserGate.contextControl.restoreContext()');
    await page.until("!!document.getElementById('arrivalResume')");
    await click(page,'arrivalResume'); await ready(page); await page.until(inside);
    assert.equal(await page.evaluate("document.getElementById('atelierPortalGithub').href"),'https://github.com/fixture-town/alpha');
    await assertOneEntry(page); await click(page,'atelierExit'); await page.until(outside); return;
  }
  await ready(page); await click(page,'startBtn');
  if(test.slow){
    // The public arrival timelapse owns movement after loading. Use its
    // real skip action and wait for the handoff before testing a walk.
    await page.until(visible('growthSkip'));
    await click(page,'growthSkip');
    await page.until("__homecoming().cardOpen&&document.getElementById('growthReplay').classList.contains('hidden')");
    await click(page,'intentCardSkip');
  }else if(test.name.includes('atelier')) await page.until(inside); else await delay(900);
  if(test.chat){
    await page.evaluate("__talk('deepwiki')");
    await page.until("document.activeElement.id==='chatText'&&!document.getElementById('chatText').disabled");
    await page.send('Input.insertText',{text:'Keep this draft through context restoration.'});
  }
  const before=await page.evaluate('({pose:__pos(),perf:__perf(),sceneObjects:(()=>{let n=0;__browserGate.scene.traverse(()=>n++);return n})()})');
  if(test.lowEnd) assert.equal(before.perf.tier.lowEnd,true,'emulated hardware takes the existing LOW_END path');
  if(test.reduced) assert.equal(await page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"),true);
  if(test.context){
    await page.evaluate("__browserGate.contextControl=__browserGate.renderer.getContext().getExtension('WEBGL_lose_context');__browserGate.contextControl.loseContext()");
    await page.until("document.getElementById('cityError').dataset.reason==='context_lost'&&REPOLIS_ARRIVAL.blocked");
    await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW',windowsVirtualKeyCode:87});
    await delay(150);
    await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW',windowsVirtualKeyCode:87});
    assert.deepEqual(await page.evaluate('__pos()'),before.pose,'lost context cannot move the player');
    await page.evaluate("__browserGate.contextControl.restoreContext()");
    await page.until("!!document.getElementById('arrivalResume')");
    assert.equal(await page.evaluate('REPOLIS_ARRIVAL.blocked'),true,'restored rendering waits for explicit resume');
    assert.deepEqual(await page.evaluate('__pos()'),before.pose,'restored cover preserves player position');
    await screenshot(page,'arrival-'+test.name);
    await click(page,'arrivalResume'); await page.until('!REPOLIS_ARRIVAL.blocked');
    assert.equal(await page.evaluate('(()=>{let n=0;__browserGate.scene.traverse(()=>n++);return n})()'),before.sceneObjects,'context restoration reuses the existing scene');
    if(test.chat){
      assert.equal(await page.evaluate("document.getElementById('chatText').value"),'Keep this draft through context restoration.');
      assert.equal(await page.evaluate('document.activeElement.id'),'chatText','resuming returns focus to the interrupted input');
      assert.equal(await page.evaluate("__npc().active"),'deepwiki','resuming keeps the same conversation');
    }
    if(test.name.includes('atelier')){ await click(page,'atelierExit'); await page.until(outside); }
  }else{
    await page.evaluate('document.activeElement.blur()');
    await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW',windowsVirtualKeyCode:87});
    await delay(200);
    await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW',windowsVirtualKeyCode:87});
    assert.notDeepEqual(await page.evaluate('__pos()'),before.pose,'actual player movement works after readiness');
  }
  await assertOneEntry(page);
});

for(const mobile of [false,true]) for(const lang of ['en','ko']) for(const kind of ['disclosure-keys','context-tour-panel','context-closed-chat']) await run({
  name:`${kind}-${lang}-${mobile?'mobile':'desktop'}`,group:'regressions',query:'?dbg=1',lang,mobile,kind
},async(s,test)=>{
  const {page}=s; await ready(page); await click(page,'startBtn'); await delay(900);
  const press=async(key,code,virtualKey)=>{
    const text=code==='Enter'?'\r':(code==='Space'?' ':'');
    await page.send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:virtualKey,text,unmodifiedText:text});
    await page.send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:virtualKey});
  };
  if(test.kind==='disclosure-keys'){
    for(const [key,code,virtualKey] of [[' ','Space',32],['Enter','Enter',13]]){
      await page.evaluate(`document.querySelector('#townTools summary').focus();
        __browserGate.activationPrevented=null;
        addEventListener('keydown',event=>{__browserGate.activationPrevented=event.defaultPrevented;},{once:true})`);
      await press(key,code,virtualKey); await delay(100);
      assert.equal(await page.evaluate('__browserGate.activationPrevented'),false,'world controls do not consume disclosure activation');
      assert.equal(await page.evaluate("document.getElementById('townTools').open"),true,`native disclosure opens with ${code}`);
      assert.equal(await page.evaluate("document.getElementById('chat').classList.contains('hidden')&&!document.getElementById('modal').classList.contains('show')"),true,'disclosure activation cannot also open a world interaction');
      await press('Escape','Escape',27);
      await page.until("!document.getElementById('townTools').open");
      assert.equal(await page.evaluate("document.activeElement===document.querySelector('#townTools summary')"),true);
    }
  }else{
    await page.evaluate('__tourStart()');
    if(test.kind==='context-tour-panel'){
      await page.evaluate("for(let i=0;i<10&&__tour().kind!=='passport';i++) __tourNext()");
      assert.equal(await page.evaluate('__tour().kind'),'passport','the existing delayed Passport tour step is scheduled');
    }else{
      await page.evaluate("document.getElementById('taxiBtn').focus();__talk('deepwiki')");
      await page.until("document.activeElement.id==='chatText'");
    }
    await page.evaluate("__browserGate.contextControl=__browserGate.renderer.getContext().getExtension('WEBGL_lose_context');__browserGate.contextControl.loseContext()");
    await page.until('REPOLIS_ARRIVAL.blocked');
    if(test.kind==='context-tour-panel'){
      await page.until("!document.getElementById('passport').classList.contains('hidden')");
      assert.equal(await page.evaluate("document.getElementById('passport').inert"),true,'a delayed panel cannot steal recovery focus');
    }else{
      await page.until("document.getElementById('chat').classList.contains('hidden')");
      await page.evaluate('__tourEnd()');
    }
    await page.evaluate('__browserGate.contextControl.restoreContext()');
    await page.until("!!document.getElementById('arrivalResume')");
    await click(page,'arrivalResume'); await page.until('!REPOLIS_ARRIVAL.blocked'); await delay(120);
    if(test.kind==='context-tour-panel'){
      assert.equal(await page.evaluate("!document.getElementById('passport').inert&&document.getElementById('passport').contains(document.activeElement)"),true,'Continue gives the deferred panel focus and input ownership');
      assert.equal(await page.evaluate("document.body.classList.contains('town-panel-open')"),true);
      await press('Escape','Escape',27); await page.until("document.getElementById('passport').classList.contains('hidden')");
      await page.evaluate('__tourEnd()');
    }
    assert.equal(await page.evaluate("document.body.classList.contains('town-panel-open')"),false,'a closed panel cannot retain the backdrop or block world input after Continue');
    assert.equal(await page.evaluate("document.getElementById('chat').inert"),true);
    await page.until("!!document.activeElement.getClientRects().length&&!document.activeElement.closest('[inert],.hidden')");
    await page.evaluate('document.activeElement.blur()');
    const before=await page.evaluate('__pos()');
    await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW',windowsVirtualKeyCode:87});
    await delay(200);
    await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW',windowsVirtualKeyCode:87});
    assert.notDeepEqual(await page.evaluate('__pos()'),before,'world movement is restored after the last panel closes');
  }
  await assertOneEntry(page);
});

for(const mobile of [false,true]) for(const lang of ['en','ko']) await run({
  name:`mixed-speech-${lang}-${mobile?'mobile':'desktop'}`,group:'viewport',query:'?dbg=1',lang,mobile,lowEnd:mobile,reduced:mobile
},async(s,test)=>{
  const {page}=s;
  if(reference) await page.until("typeof __setPerfPose==='function'&&__browserGate.draws>1");
  else await ready(page);
  await click(page,'startBtn'); await delay(1000);
  await page.evaluate("__perfActivity(true);__sky(.38);__setPerfPose({x:0,z:0,yaw:Math.PI,pitch:.42,dist:13,modelVisible:true})");
  await delay(700);
  const line=lang==='ko'?'아주긴공개저장소이름에도줄바꿈이필요합니다. 이 마을의 공개 정보를 읽고 궁금한 레포를 골라 보세요. 원래 문장은 읽기 메뉴에서도 확인할 수 있어요.':
    'A very long public repository name: extraordinarilylongpublicrepositorynamewithoutspaces. Read the existing public facts and choose a repository. The original sentence remains available to read.';
  const population=await page.evaluate(`(()=>{
    __freezeWorldForExposure(true); const p=__browserGate; p.speakers=[];
    p.scene.traverse(g=>{
      if(g._bub) p.speakers.push({id:'scholar-'+p.speakers.length,kind:'scholar',group:g,bubble:g._bub});
      const tag=g.children.find(child=>child._res?._live?.group===g);
      if(tag) p.speakers.push({id:tag._res.id,kind:'resident',group:g,bubble:tag._res._live.bub});
    });
    let index=0;
    for(const speaker of p.speakers){
      speaker.group.position.set(-2.7+(index%5)*1.4,0,-8.5+Math.floor(index/5)*2.8); speaker.group._bt=999;
      speaker.bubble.say(${JSON.stringify(line)},speaker.kind==='scholar'?'deepwiki':'#9375a5'); index++;
    }
    return {residents:p.speakers.filter(s=>s.kind==='resident').length,scholars:p.speakers.filter(s=>s.kind==='scholar').length};
  })()`);
  assert(population.residents>=3&&population.scholars>=2,'fixture uses multiple real resident and scholar factories');
  const observations=[];
  for(const angle of [0,.8,Math.PI,0]){
    await page.evaluate(`__setPerfPose({x:0,z:0,yaw:Math.PI+${angle},pitch:.42,dist:13,modelVisible:true});__freezeWorldForExposure(false)`);
    await delay(650); await page.evaluate('__freezeWorldForExposure(true);__perfReset()'); await delay(900);
    const state=await page.evaluate(`(()=>{
      const p=__browserGate,c=p.camera,visible=p.speakers.filter(s=>s.bubble.sprite.visible&&s.bubble.sprite.material.opacity>.08);
      const boxes=visible.map(s=>{
        const sprite=s.bubble.sprite,v=sprite.position.clone();sprite.getWorldPosition(v);
        const depth=-v.clone().applyMatrix4(c.matrixWorldInverse).z;v.project(c);
        const scale=sprite.scale.clone();sprite.getWorldScale(scale);
        const width=scale.x*c.projectionMatrix.elements[5]*innerHeight/(2*depth),height=width*scale.y/scale.x;
        return {id:s.id,kind:s.kind,x:(v.x+1)*innerWidth/2-sprite.center.x*width,y:(1-v.y)*innerHeight/2-(1-sprite.center.y)*height,
          width,height,line:sprite.userData.currentLine};
      });
      const frames=__perfHistory(60),median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
      const geometries=new Set(),materials=new Set();let objects=0;
      p.scene.traverse(o=>{objects++;if(o.geometry)geometries.add(o.geometry);for(const m of [].concat(o.material||[]))materials.add(m)});
      return {boxes,nearby:document.getElementById('nearbySpeechText')?.textContent||'',camera:c.position.toArray(),
        perf:__perf(),frameSamples:frames.length,renderMedian:median(frames.map(f=>f.renderMs)),cadenceMedian:median(frames.map(f=>f.cadenceMs)),
        scene:{objects,geometries:geometries.size,materials:materials.size}};
    })()`);
    if(observations.length) assert(state.camera.some((n,i)=>Math.abs(n-observations.at(-1).camera[i])>.1),'camera rotation changes the actual rendered viewpoint');
    const clipped=state.boxes.filter(b=>b.x<0||b.y<0||b.x+b.width>(mobile?390:1440)||b.y+b.height>(mobile?844:900));
    if(!reference){
      assert(state.boxes.length<=2&&clipped.length===0,'mixed speech remains capped and inside the rotated viewport');
      for(const box of state.boxes) assert(box.width<=(mobile?224:272)+.01,'world-space scale respects the screen ceiling');
      if(state.boxes.length===2){
        const [a,b]=state.boxes;
        assert(a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y,'selected bubble rectangles never overlap');
      }
      for(const box of state.boxes) assert(state.nearby.includes(box.line),'the complete selected line remains available as DOM text');
    }
    observations.push({angle,clipped:clipped.length,...state});
    if(observations.length<=2) await screenshot(page,`${reference?'before':'after'}-${test.name}-${observations.length===1?'near':'rotated'}`);
  }
  const transitions=[];
  if(!reference){
    const readable=observations.at(-1).boxes.find(box=>box.line)?.line;
    assert(readable&&observations.some(state=>state.boxes.some(box=>box.kind==='resident')),'nearby resident dialogue is actually displayed');
    await click(page,'menuBtn'); await page.evaluate("document.querySelector('#wayfindingTools > summary')?.click();document.getElementById('nearbySpeech').open=true");
    const ax=await page.send('Accessibility.getFullAXTree');
    assert(ax.nodes.some(node=>!node.ignored&&node.name?.value?.includes(readable)),'complete dialogue is exposed in the accessibility tree');
    await page.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
    await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'});
    await page.evaluate("__talk('deepwiki')");
    await page.until("document.activeElement.id==='chatText'&&!document.getElementById('chatText').disabled");
    await page.send('Input.insertText',{text:'Keep this draft while graphics change.'});
    assert.equal(await page.evaluate("document.getElementById('chatText').value"),'Keep this draft while graphics change.','the focused chat receives the draft');
    const camera=await page.evaluate('__cam()'),position=await page.evaluate('__pos()');
    for(const force of ['balanced','lean','full','auto']){
      const governor=await page.evaluate(`__visualGovernor(${JSON.stringify(force)})`); await delay(180);
      assert.equal(await page.evaluate("document.getElementById('chatText').value"),'Keep this draft while graphics change.');
      assert.equal(await page.evaluate('document.activeElement.id'),'chatText');
      assert.equal(await page.evaluate("__npc().active"),'deepwiki');
      assert.equal(await page.evaluate('__browserGate.speakers.some(s=>s.bubble.sprite.visible)'),false,'chat owns the view over ambient speech');
      transitions.push({force,tier:governor.tier});
    }
    await page.send('Input.dispatchMouseEvent',{type:'mousePressed',x:mobile?25:900,y:260,button:'left',buttons:1,clickCount:1});
    await page.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:mobile?100:1050,y:310,button:'left',buttons:1});
    await page.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:mobile?100:1050,y:310,button:'left',buttons:0,clickCount:1});
    await delay(120);
    assert.deepEqual(await page.evaluate('__pos()'),position,'pointer gestures behind chat cannot move the player');
    const after=await page.evaluate('__cam()');
    for(const key of ['camDist','camPitch','camYaw']) assert.equal(after[key],camera[key],'chat cannot leak a camera drag');
    assert.equal(await page.evaluate("__repositoryAtelier().state"),'outside','chat cannot click through into a repository room');
  }
  return {population,observations,transitions,historicalObservation:!!reference};
});
await runReadableTownBrowserCases({run,ready,click,screenshot,delay,inside,outside,output});
await runRepositoryExhibitBrowserCases({run,ready,click,screenshot,delay,inside,outside,output});
await runDiscoveryBrowserCases({run,ready,click,screenshot,delay,inside,outside,ownerRepo});
await runGalleryBrowserCases({run,ready,click,screenshot,delay,apiRequests});
await runOutdoorHudBrowserCases({run,ready,click,screenshot,inside,outside});
if(groups.includes('seventh')) await runSeventhBrowserCases({run,ready,click,screenshot});
if(groups.includes('lagoon')){
  const tools={run,ready,activate:activateExhibitControl,screenshot};
  await runLagoonBrowserCases(tools);
  await runLanternBrowserCases(tools);
}
if(groups.includes('graphics')) await runGraphicsBrowserCases({run,ready,activate:activateExhibitControl,screenshot});
if(groups.includes('workshop')) await runWorkshopBrowserCases({run,ready,activate:activateExhibitControl,screenshot,ownerCatalog});
if(groups.includes('mail')) await runMailBrowserCases({run,ready,activate:activateExhibitControl,screenshot,ownerCatalog});
assert(results.length>0,'No browser scenarios matched the requested selector');
console.log(`First-visit browser gate: ${results.length} passed; evidence: ${output}`);
