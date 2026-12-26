import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { DIRECT_ENTRY_LIMITS, parseRepoPortalInput } from '../assets/repo-portal.js';

const HTML=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const block=name=>(HTML.match(new RegExp(`/\\*${name}:START\\*/([\\s\\S]*?)/\\*${name}:END\\*/`))||[])[1];

export async function runFirstVisitTests(check){
  const context={};
  runInNewContext(block('TOWN_SPEECH_CORE')+'\nglobalThis.api={wrapTownSpeech,layoutTownSpeech,TOWN_SPEECH_LIMITS};',context);
  const {wrapTownSpeech:wrap,layoutTownSpeech:layout,TOWN_SPEECH_LIMITS:L}=context.api;
  check(L.mobileWidth===224&&L.width===272,'match the measured mobile and desktop speech limits');
  const measure=text=>Array.from(text).length*10;
  for(const text of ['LongRepositoryNameWithoutAnySpaces','공백없는아주긴공개저장소이름입니다','word '.repeat(70),'😀'.repeat(40)]){
    const lines=wrap(text,measure,100,3);
    check(lines.length<=3&&lines.every(line=>measure(line)<=100),'speech wraps long tokens and Unicode inside the existing canvas');
  }
  check(wrap('one two',measure,70,1).join('')==='one two'&&wrap('',measure,70,3).length===0,'exact-fit and empty speech do not invent an ellipsis');
  const candidate=(id,extra={})=>({id,priority:0,distance:5,x:100,y:500,width:272,height:153,
    speaking:true,eligible:true,selected:false,lastVisibleAt:1000,...extra});
  for(const [width,height] of [[390,844],[1440,900],[390,430]]){
    const list=layout([candidate('a',{x:-90}),candidate('b',{x:width+90}),candidate('c')],width,height,1100);
    check(list.length>=1&&list.length<=2&&list.every(p=>p.x>=L.margin&&p.x+p.width<=width-L.margin&&p.y>=0&&p.y+p.height<=height),
      'fixed speech budget fits the viewport with safe gutters');
  }
  const welcome=layout([candidate('nari',{y:130,priority:4})],390,844,1100,184);
  check(welcome[0].y>=184+L.margin,'the next-day greeting stays below the welcome toast');
  const crowded=layout([candidate('a'),candidate('b'),candidate('c')],390,844,1100);
  check(crowded.length===2&&Math.abs(crowded[0].y-crowded[1].y)>=crowded[0].height+L.margin,
    'overlapping nearby speakers get distinct screen rows rather than covering each other');
  const stable=layout([candidate('new',{distance:1}),candidate('old',{selected:true}),candidate('old2',{selected:true,x:600})],1440,900,1100);
  check(stable.map(p=>p.id).join(',')==='old,old2','selected ambient speakers retain their slot despite distance reordering');
  const priority=layout([candidate('old',{selected:true}),candidate('old2',{selected:true,x:600}),candidate('engaged',{priority:3})],1440,900,1100);
  check(priority[0].id==='engaged'&&priority.length===2,'directly engaged speaker takes priority without exceeding the cap');
  const grace=layout([candidate('edge',{selected:true,eligible:false}),candidate('other'),candidate('new')],1440,900,1200);
  const expired=layout([candidate('edge',{selected:true,eligible:false}),candidate('other'),candidate('new')],1440,900,1400);
  check(grace.some(p=>p.id==='edge'&&!p.visible)&&!expired.some(p=>p.id==='edge'),'brief camera-edge crossings retain, but never draw, an offscreen slot');
  const runtime=block('TOWN_SPEECH_RUNTIME'),ui=block('TOWN_UI_RUNTIME');
  check(!/fetch\(|localStorage|sessionStorage|Math\.random|CanvasTexture|setTimeout|setInterval/.test(runtime),
    'speech presentation adds no requests, storage, RNG calls, textures, or autonomous timers');
  check(/sprite\.center\.set/.test(runtime)&&/sprite\.scale\.set/.test(runtime)&&/textContent=text/.test(runtime),
    'existing sprites carry bounded screen geometry while full original lines remain readable in the menu');
  check(/element\.inert=hidden\|\|modalOpen/.test(ui)&&/event\.key==='Escape'/.test(ui)&&/event\.key!=='Tab'/.test(ui)
    &&/closeTownPanels\(opening\.element\)/.test(ui),'one panel owns focus and input, without stealing focus from an existing modal');
  check(/visualViewport\?\.addEventListener\('resize'/.test(ui)&&/--town-ui-height/.test(HTML)
    &&/e\.type==='pointerup'&&!moveMoved/.test(HTML),'visual keyboard viewport and pointer cancellation cannot leak world actions');
  const tools=HTML.slice(HTML.indexOf('<details id="townTools"'),HTML.indexOf('<div class="badge" id="navBadge"'));
  check(['liveCount','entryCount','entryTotalCount','allCount'].every(id=>tools.includes(`id="${id}"`))
    &&/id="townTools"[\s\S]*?<summary/.test(tools),'one native disclosure retains every existing visitor counter');

  const taxiCard=HTML.slice(HTML.indexOf('function openTaxiArrivalCard(repo){'),HTML.indexOf('/* ───────── 🚕 Repo-card actions'));
  check(/#modal\.show\.taxiArrivalCard ~ #chat\s*\{ display: none; \}/.test(HTML)
    &&HTML.indexOf('id="modal"')<HTML.indexOf('id="chat"'),
    'only a shown taxi-arrival card visually suspends its sibling chat, even if a reply reopens chat');
  check(!/closeChat\(|openChat\(|cancelMarketRequest\(|queuedChatQuestions|pendingChatNpc|chatHistory\s*=|chatLog\.innerHTML\s*=/.test(taxiCard),
    'taxi card suspension never cancels a request, drains a queue, replaces history or reopens an NPC');
  check(/modal\.classList\.remove\('taxiArrivalCard'\); modal\._taxiArrivalNpc=null;/.test(HTML.slice(HTML.indexOf('function openCard(repo){'),HTML.indexOf('function refreshRepoCardLineage'))),
    'a regular card opening clears stale taxi-arrival ownership');
  const taxiCardFixture=({hidden=false,inside=false,library=false,disabled=false}={})=>{
    const classes=new Set(),chatClasses=new Set(hidden?['hidden']:[]),log=['question','answer','arrival'],queue=['pending'];
    const list=set=>({contains:key=>set.has(key),add:(...keys)=>keys.forEach(key=>set.add(key)),remove:(...keys)=>keys.forEach(key=>set.delete(key))});
    const ctx={document:{activeElement:null},activeNpc:{kind:'taxi'},modalOpen:false,chatHistory:log,queuedChatQuestions:queue,pendingChatNpc:{kind:'scholar'},
      modal:{classList:list(classes),setAttribute(){},inert:true},chatEl:{classList:list(chatClasses)},
      repositoryAtelierActive:()=>inside,clearTownInput(){},clearRepoHash(){},flushStarNudge(){},
      townFocusVisible:el=>!el.disabled,townFocusables:()=>[ctx.fallback],
      syncTownPanels:()=>{ctx.synced=true;},scrollChat:()=>{ctx.scrolled=true;},
      openCard:()=>{if(!library){classes.add('show');ctx.modalOpen=true;}},synced:false,scrolled:false};
    const focusable=id=>({id,focus:()=>{ctx.document.activeElement=id;}});
    ctx.chatText={...focusable('chatText'),disabled};ctx.menuBtn=focusable('menuBtn');ctx.fallback=focusable('chatClose');
    runInNewContext(taxiCard+'\nglobalThis.api={openTaxiArrivalCard,closeCard};',ctx);
    const npc=ctx.activeNpc,pending=ctx.pendingChatNpc;ctx.api.openTaxiArrivalCard({_isLibrary:library});
    return {ctx,classes,log,queue,npc,pending};
  };
  for(const disabled of [false,true]){
    const {ctx,classes,log,queue,npc,pending}=taxiCardFixture({disabled});
    check(classes.has('taxiArrivalCard')&&ctx.modal._taxiArrivalNpc===npc&&!ctx.chatEl.classList.contains('hidden'),
      'normal house arrival suspends presentation, not the live chat lifecycle');
    log.push('late reply');queue.push('another question');ctx.api.closeCard();
    check(!classes.has('show')&&!classes.has('taxiArrivalCard')&&ctx.modal._taxiArrivalNpc===null&&ctx.synced&&ctx.scrolled
      &&ctx.document.activeElement===(disabled?'chatClose':'chatText'),
      'closing a taxi card restores visible input focus, or a reachable control while input is disabled');
    check(ctx.chatHistory===log&&log.at(-1)==='late reply'&&ctx.queuedChatQuestions===queue&&queue.length===2
      &&ctx.pendingChatNpc===pending&&ctx.activeNpc===npc,
      'in-flight output, queued questions, pending NPC and the existing conversation survive card close');
    ctx.document.activeElement='elsewhere';ctx.api.closeCard();
    check(ctx.document.activeElement==='elsewhere','closing the already-closed card does not steal focus again');
  }
  for(const options of [{hidden:true},{inside:true},{library:true}]){
    const {ctx,classes}=taxiCardFixture(options);ctx.api.closeCard();
    check(!classes.has('taxiArrivalCard')&&!ctx.synced,'closed chat, Atelier and library paths never gain taxi-card restoration');
  }
  for(const change of ['npc','closed']){
    const {ctx}=taxiCardFixture();
    if(change==='npc')ctx.activeNpc={kind:'scholar'};else ctx.chatEl.classList.add('hidden');
    ctx.api.closeCard();check(!ctx.synced&&ctx.document.activeElement==='menuBtn',
      'a later NPC switch or explicit chat close cannot resurrect the old arrival conversation');
  }
  const taxiArrival=HTML.slice(HTML.indexOf('function arriveTaxi(repo){'),HTML.indexOf('/* ---- 🗺️ World map'));
  for(const [name,repo,explore,expected] of [
    ['house',{},false,'chat,message,taxi-card'],['explore',{},true,'card'],
    ['hub',{_zoneDest:true},false,'chat,message'],['landmark',{_landmark:'station'},false,'chat,message'],
    ['tree',{_tourTree:true},false,'tree'],['resident',{_courseResident:'r'},false,'chat'],
    ['haunt',{_courseHaunt:'r'},false,'chat'],
  ]){
    const calls=[],timers=[],ctx={ride:{},ridePostActionUntil:0,driveBar:{style:{}},model:{},_settleClearSightArrival(){},
      tour:{active:explore,mode:'explore'},performance:{now:()=>0},setTimeout:fn=>timers.push(fn),
      openChat:()=>calls.push('chat'),addMsg:()=>calls.push('message'),openCard:()=>calls.push('card'),
      openTaxiArrivalCard:()=>calls.push('taxi-card'),openWorldTreeChronicle:()=>calls.push('tree'),
      _residentLive:()=>null,courseMark:()=>false,ZONES:[],LANG:'en',t:()=>''};
    runInNewContext(taxiArrival+'\nglobalThis.arriveTaxi=arriveTaxi;',ctx);ctx.arriveTaxi(repo);timers.forEach(fn=>fn());
    check(calls.join(',')===expected,`${name} arrival keeps its own destination UI and only normal houses suspend chat`);
  }

  let keyHandler,worldActions=0;
  const keyboard={document:{activeElement:{tagName:'BODY'}},keys:{},MOVE:new Set(['Space']),
    addEventListener:(_type,handler)=>{ keyHandler=handler; },townInputBlocked:()=>false,
    undercroftActive:()=>false,undercroftTransitioning:()=>false,repositoryBlueprintOpen:()=>false,
    repositoryAtelierActive:()=>false,repositoryAtelierTransitioning:()=>false,
    nearWorldTree:false,nearNpc:false,modalOpen:false,doAct:()=>{ worldActions++; }};
  runInNewContext(HTML.slice(HTML.indexOf('const isTyping='),HTML.indexOf("addEventListener('keyup',")),keyboard);
  const summary={tagName:'SUMMARY',closest:selector=>selector.split(',').includes('summary')?summary:null};
  const nested={tagName:'SPAN',closest:selector=>selector.split(',').includes('summary')?summary:null};
  for(const target of [summary,nested,{tagName:'BUTTON'}]){
    let prevented=false; keyboard.document.activeElement=target;
    for(const code of ['Space','Enter']) keyHandler({target,code,repeat:false,preventDefault:()=>{ prevented=true; }});
    check(!prevented&&worldActions===0&&Object.keys(keyboard.keys).length===0,
      'native disclosure, nested disclosure content and buttons keep activation keys out of world controls');
    worldActions=0; keyboard.keys={};
  }
  keyboard.document.activeElement={tagName:'BODY'};
  keyHandler({target:keyboard.document.activeElement,code:'Enter',repeat:false});
  check(worldActions===1,'unowned Enter still performs the existing world action');

  const document={activeElement:null};
  function panelFixture(hidden=false){
    const classes=new Set(hidden?['hidden']:[]);
    const element={inert:hidden,attributes:{},
      classList:{contains:value=>classes.has(value),add:value=>classes.add(value),remove:value=>classes.delete(value),
        toggle:(value,on)=>on?classes.add(value):classes.delete(value)},
      setAttribute:(name,value)=>{ element.attributes[name]=value; },closest:()=>element.inert?element:null,
      getClientRects:()=>classes.has('hidden')?[]:[{}],contains:target=>target===element||target===element.control};
    element.control={hidden:false,closest:()=>element.inert?element:null,getClientRects:element.getClientRects,
      focus:()=>{ document.activeElement=element.control; }};
    element.querySelectorAll=()=>[element.control]; element.querySelector=()=>element.control;
    return element;
  }
  document.body=panelFixture(); document.activeElement=document.body;
  const menu=panelFixture(true),passport=panelFixture(true),chat=panelFixture(),trigger=panelFixture();
  const panels=[menu,passport,chat].map(element=>({element,trigger:trigger.control,close:()=>element.classList.add('hidden')}));
  const panelState={ride:null,window:{REPOLIS_ARRIVAL:{blocked:true}},document,townPanels:panels,
    panel:menu,townTools:{open:false},townPanelBackdrop:{hidden:false},
    TOWN_UI:{active:panels[2],previousFocus:trigger.control},FIRST_REPO:{active:false},modalOpen:false,
    clearTownInput:()=>{},refreshNearbyPeople:()=>{},_cacheTownLabelViewport:()=>{},flushStarNudge:()=>{ panelState.starFlushes++; },starFlushes:0,
    getComputedStyle:()=>({visibility:'visible'}),requestAnimationFrame:callback=>callback()};
  runInNewContext(ui.slice(ui.indexOf('function closeTownPanels'),ui.indexOf('const townPanelObserver'))
    +'\nglobalThis.sync=syncTownPanels;',panelState);
  passport.classList.remove('hidden');
  panelState.sync([{type:'attributes',attributeName:'class',oldValue:'hidden',target:passport}]);
  check(chat.classList.contains('hidden')&&passport.inert&&document.activeElement===document.body,
    'a deferred panel opening preserves exclusivity without taking recovery focus');
  panelState.window.REPOLIS_ARRIVAL.blocked=false; panelState.sync();
  check(panelState.TOWN_UI.active===panels[1]&&!passport.inert&&passport.attributes['aria-hidden']==='false'
    &&!panelState.townPanelBackdrop.hidden&&document.activeElement===passport.control,
    'resume reconciles a panel opened during recovery and restores its input ownership');
  panelState.window.REPOLIS_ARRIVAL.blocked=true; passport.classList.add('hidden'); panelState.sync();
  document.activeElement=document.body; panelState.window.REPOLIS_ARRIVAL.blocked=false; panelState.sync();
  check(panelState.TOWN_UI.active===null&&passport.inert&&panelState.townPanelBackdrop.hidden
    &&!document.body.classList.contains('town-panel-open')&&document.activeElement===trigger.control,
    'resume reconciles a panel closed during recovery without retaining a hidden focus trap');
  check(panelState.starFlushes===1,'only the last panel closing releases a Star invitation that waited behind it');

  panelState.ride={phase:'coming'};
  passport.classList.remove('hidden');panelState.sync();
  passport.classList.add('hidden');document.activeElement=document.body;panelState.sync();
  check(document.activeElement===document.body,'leaving by taxi preserves the world Enter action instead of refocusing the launcher');

  const catalogContext={parseRepoPortalInput};
  runInNewContext(block('FIRST_REPO_CORE')+'\nglobalThis.page=firstRepoPage;',catalogContext);
  const repo=(name,extra={})=>({repo:name,_owner:'octo',url:`https://github.com/octo/${name}`,desc:'Public description',lang:'JavaScript',topics:['topic'],...extra});
  const resolveTarget=r=>{ const target=parseRepoPortalInput(`${r._owner||'octo'}/${r.repo}`); return target.ok&&target.kind==='repo'?target:null; };
  const page=(catalog,q='',index=0)=>catalogContext.page(catalog,'octo',q,index,resolveTarget);
  const catalog=Array.from({length:15},(_,i)=>repo('repo-'+i));
  check(page(catalog).rows.length===6&&page(catalog).rows.map(row=>row.repo.repo).join(',')===catalog.slice(0,6).map(row=>row.repo).join(','),
    'first picker page has six entries in current catalog order, not a new ranking');
  check(page(catalog,'',2).rows.length===3&&page(catalog,'',99).page===2&&page(catalog,'repo-14').rows[0].target.slug==='octo/repo-14',
    'search and bounded paging reach the rest of the already loaded catalog');
  const special=[repo('same'),repo('same',{_owner:'other',url:'https://github.com/other/same'}),repo('wrong',{url:'https://github.com/other/wrong'}),
    repo('private',{private:true}),repo('landmark',{_isLibrary:true}),repo('same')];
  check(page(special).rows.length===1&&page(special).rows[0].target.slug==='octo/same',
    'same names, mismatched owner URLs, private records, landmarks and duplicates cannot misroute selection');
  const absent=page([repo('long'.repeat(25),{desc:null,topics:null,lang:'—',archived:true})]).rows[0];
  check(absent.description===''&&absent.facts.length===0&&absent.repo.archived&&absent.target.repo.length===100,
    'missing facts, archived state and long exact names are retained without fabricated claims');
  check(page([]).total===0&&page(catalog,'no-match').rows.length===0,'empty and no-match catalogs stay explicit');
  const picker=block('FIRST_REPO_RUNTIME'),intent=block('INTENT_LENS');
  check(/enterRepositoryAtelier\(current\.repo,\{autoChat:false\}\)/.test(picker)
    &&/REPOS\.includes\(item\.repo\)/.test(picker)&&/button\.type='button'/.test(picker),
    'a native picker selection revalidates catalog membership and uses the existing no-auto-chat Atelier');
  check(!/fetch\(|localStorage|sessionStorage|new THREE|track\(|StarNudge|loadContributionQuests/.test(picker)
    &&intent.indexOf('intentLensTargetRepo()')<intent.indexOf('openFirstRepoPicker()'),
    'picker adds no network, storage, scene resources or Star requests and explicit Portal targets keep precedence');

  const arrival={};
  runInNewContext(block('ARRIVAL_CORE')+'\nglobalThis.api={createArrivalState,claimArrivalEntry,stepArrival,takeArrivalAction};',arrival);
  const {createArrivalState:create,claimArrivalEntry:claim,stepArrival:step,takeArrivalAction:take}=arrival.api;
  const frame=(now,extra={})=>({now,kind:'town',inside:false,target:null,blocked:false,contextLost:false,...extra});
  const ordinary=create();
  check(step(ordinary,frame(0),DIRECT_ENTRY_LIMITS)===null&&!claim(ordinary,0),'uninitialized scenes cannot reveal or record entry');
  ordinary.initialized=true;
  check(step(ordinary,frame(10),DIRECT_ENTRY_LIMITS)===null&&step(ordinary,frame(30),DIRECT_ENTRY_LIMITS)==='reveal',
    'the ordinary intro is released only after completed scene frames');
  check(step(ordinary,frame(40),DIRECT_ENTRY_LIMITS)===null&&claim(ordinary,40)&&!claim(ordinary,41),
    'reveal and entry claims are idempotent without changing event definitions');
  const direct=create(); Object.assign(direct,{initialized:true,direct:true,target:'octo/same'});
  step(direct,frame(100),DIRECT_ENTRY_LIMITS);
  check(step(direct,frame(1299),DIRECT_ENTRY_LIMITS)===null&&step(direct,frame(1300),DIRECT_ENTRY_LIMITS)==='enter'
    &&step(direct,frame(1301),DIRECT_ENTRY_LIMITS)===null&&claim(direct,1300),
    'direct entry retains the existing initialization minimum and dispatches one entry action');
  for(const extra of [{kind:'town'},{kind:'atelier',inside:false,target:'octo/same'},
    {kind:'atelier',inside:true,target:'other/same'},{kind:'atelier',inside:true,target:'octo/same',contextLost:true},
    {kind:'atelier',inside:true,target:'octo/same',blocked:true}]){
    check(step(direct,frame(2300,extra),DIRECT_ENTRY_LIMITS)===null,'elapsed time cannot release an unready, wrong-owner, blocked, or lost-context scene');
  }
  check(step(direct,frame(2199,{kind:'atelier',inside:true,target:'octo/same'}),DIRECT_ENTRY_LIMITS)===null
    &&step(direct,frame(2300,{kind:'atelier',inside:true,target:'OCTO/same'}),DIRECT_ENTRY_LIMITS)==='reveal',
    'direct Atelier reveals only its completed exact-target interior after the existing cover minimum');
  const action=()=>true; direct.actions.push({at:500,run:action});
  check(take(direct,499,false)===null&&take(direct,900,true)===null&&direct.actions.length===1
    &&take(direct,901,false)===action&&take(direct,902,false)===null,
    'context interruptions retain the pending arrival action until an unblocked frame, without replaying it');
  const recovery=block('ARRIVAL_RECOVERY');
  check(HTML.indexOf('/*ARRIVAL_RECOVERY:START*/')<HTML.indexOf('<script src="repolis.config.js">')
    &&/setTimeout\(\(\)=>fail\('stalled'\),45000\)/.test(recovery)&&/event\.target instanceof HTMLScriptElement/.test(recovery),
    'a standalone bounded recovery UI exists before required scripts and module initialization');
  const initialization=block('TOWN_INITIALIZATION');
  check(!!initialization&&/^\s*try\s*\{/.test(initialization)
    &&!recovery.includes("addEventListener('unhandledrejection'"),
    'only owned initialization rejects readiness; unrelated host promises remain browser diagnostics');
  const failureBoundary=initialization.match(/\}catch\(error\)\{\s*window\.REPOLIS_ARRIVAL\.fail\('initialization'\);\s*throw error;\s*\}\s*$/)?.[0];
  check(!!failureBoundary&&/fail\('initialization'\)/.test(failureBoundary)&&/throw error;/.test(failureBoundary),
    'owned bootstrap errors enter recovery and are rethrown rather than swallowed');
  for(const thrown of [new Error('Owned awaited failure'),'Owned non-Error rejection']){
    const reasons=[]; let caught;
    try{
      await runInNewContext('(async()=>{try {await Promise.reject(thrown);'+failureBoundary+'})()',
        {thrown,window:{REPOLIS_ARRIVAL:{fail:reason=>reasons.push(reason)}}});
    }catch(error){ caught=error; }
    check(caught===thrown&&reasons.join(',')==='initialization',
      'owned Error and non-Error await rejections both fail once and retain the original reason');
  }
  check(/retry\.onclick=\(\)=>location\.reload\(\)/.test(recovery)&&/home\.href=url\.href/.test(recovery)
    &&/restoring&&!restored/.test(recovery)&&/inertBefore/.test(recovery)
    &&!/fetch\(|setInterval|localStorage|sessionStorage|track\(/.test(recovery),
    'recovery requires explicit navigation or a rendered-frame resume, retains focus ownership, and adds no request or storage');
  check(/window\.REPOLIS_ARRIVAL\.onResume\?\.\(\)/.test(recovery)
    &&/onResume=\(\)=>syncTownPanels\(townPanelObserver\.takeRecords\(\)\)/.test(ui),
    'explicit resume reconciles pending panel mutations through the existing shared runtime');
  check(/FIRST_ARRIVAL\.initialized=true/.test(HTML)&&/_arrivalRendered\('atelier'\)/.test(HTML)
    &&/_arrivalRendered\('town'\)/.test(HTML)&&/if\(!_claimTownEntry\(\)\) return/.test(HTML),
    'runtime uses real completed renders and one entry claim rather than a cover-release timer');
  check(/_reqFocus\.slug\.toLowerCase\(\)/.test(HTML)&&/repoPortalTarget\.slug\.toLowerCase\(\)/.test(HTML)
    &&/window\.REPOLIS_ARRIVAL\.fail\(effErr/.test(HTML),
    'focused and Portal arrivals compare exact owner/repo and keep failure behind explicit recovery');
  check(/if\(BLUEPRINT_DEEP_LINK\.ok&&blueprintDeepLinkBypass\) return;/.test(HTML),
    'Blueprint cancellation stays in the existing town without an automatic room or scan');

  let lost=true,renders=0,clears=0;
  const animation={frame:0,arrivalContextLost:false,renderer:{getContext:()=>({isContextLost:()=>lost})},
    window:{REPOLIS_ARRIVAL:{recovering:false}},requestAnimationFrame:()=>{},clearTownInput:()=>{ clears++; },
    clock:{getDelta:()=>0},REPOSITORY_ATELIER:null,UNDERCROFT:{renderInterior:false},
    _beginRenderMetrics:()=>{},_endRenderMetrics:()=>{},_renderWorldTreeFrame:()=>{ renders++; }};
  const animationStart=HTML.indexOf('function animate(){');
  runInNewContext(HTML.slice(animationStart,HTML.indexOf('  const _now=performance.now();',animationStart))
    +'\n}\nglobalThis.tick=animate;',animation);
  animation.tick();
  check(clears===1&&renders===0,'a lost WebGL context pauses the frame before its asynchronous DOM event arrives');
  renders=0; clears=0; animation.window.REPOLIS_ARRIVAL.recovering=true; animation.tick();
  check(clears===1&&renders===0,'a second loss cannot render a recovery frame through an already-lost context');
  renders=0; clears=0; lost=false; animation.tick();
  check(clears===1&&renders===1,'a live restored context can render behind the explicit Continue cover');

  const timers=new Map(); let timerId=0;
  const data={AbortController,Response,TextDecoder,SyntaxError,
    setTimeout:(fn,ms)=>{ timers.set(++timerId,{fn,ms}); return timerId; },clearTimeout:id=>timers.delete(id)};
  runInNewContext(block('ARRIVAL_DATA')+'\nglobalThis.api={fetchArrivalResponse,arrivalDataReason,ARRIVAL_DATA_LIMITS};',data);
  const {fetchArrivalResponse:load,arrivalDataReason:reason,ARRIVAL_DATA_LIMITS:limits}=data.api;
  check(limits.timeoutMs===8000&&limits.maxBytes===2*1024*1024&&limits.optionalTimeoutMs===4000,
    'boot data has fixed request/body bounds and a shorter optional-data deadline');
  let requests=0,successSignal;
  const response=await load('fixture',{},limits,async(_url,options)=>{
    requests++; successSignal=options.signal; return new Response('{"public":true}');
  });
  check((await response.json()).public&&requests===1&&timers.size===0,'successful data is consumed once and clears its deadline');
  check(!successSignal.aborted,'fully consumed successful data does not intentionally abort its request');
  for(const status of [403,429,404,500]){
    let failure;
    try{ await load('fixture',{},limits,async()=>{ requests++; return new Response('',{status}); }); }catch(error){ failure=error; }
    check(failure?.status===status&&reason(failure)===(status===404?'not_found':(status===500?'http':'rate_limit'))&&timers.size===0,
      'HTTP failures retain their status, classify rate limits, and do not retry');
  }
  check(requests===5,'status cases perform exactly one fetch each');
  let headerFailure,streamFailure,aborted=false;
  try{ await load('fixture',{}, {maxBytes:8},async(_url,options)=>{
    options.signal.addEventListener('abort',()=>{ aborted=true; });
    return new Response('small',{headers:{'content-length':'99'}});
  }); }catch(error){ headerFailure=error; }
  check(reason(headerFailure)==='oversized'&&aborted&&timers.size===0,'declared oversized bodies are aborted before consumption');
  try{ await load('fixture',{}, {maxBytes:8},async()=>new Response(new ReadableStream({
    start(controller){ controller.enqueue(new TextEncoder().encode('한국어한국어')); controller.close(); }
  }))); }catch(error){ streamFailure=error; }
  check(reason(streamFailure)==='oversized'&&timers.size===0,'stream limits count decoded bytes rather than characters or just Content-Length');
  for(const phase of ['headers','body']){
    let failure,reads=0;
    const pending=load('fixture',{},limits,async(_url,options)=>{
      if(phase==='headers') return new Promise((_resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new Error('aborted'))));
      return new Response(new ReadableStream({start(controller){
        reads++; options.signal.addEventListener('abort',()=>controller.error(new Error('aborted')));
      }}));
    });
    [...timers.values()].at(-1).fn();
    try{ await pending; }catch(error){ failure=error; }
    check(reason(failure)==='timeout'&&timers.size===0&&(phase==='headers'||reads===1),'deadline covers both a hung fetch and a hung response body');
  }
  let malformed;
  try{ const value=await load('fixture',{},limits,async()=>new Response('{')); await value.json(); }catch(error){ malformed=error; }
  check(reason(malformed)==='malformed'&&timers.size===0,'malformed JSON is explicit rather than a successful empty catalog');
  check(/if\(!Array\.isArray\(raw\)\) throw new ArrivalDataError\('malformed'\)/.test(HTML)
    &&/loadResidentManifest\(\{owner:currentUser,fetchImpl:fetchOptionalArrival\}\)/.test(HTML)
    &&/loadLoreFragments\(\{fetchImpl:fetchOptionalArrival\}\)/.test(HTML),
    'public arrays validate before cache writes and awaited optional loaders reuse the same bounded fetch');

  const homecoming=block('HOMECOMING_RUNTIME');
  check(!!homecoming,'the Homecoming runtime is one extractable block');
  const planSrc=homecoming.slice(homecoming.indexOf('function _homecomingSession(){'),homecoming.indexOf('function homecomingAfterEntry('));
  const plan=(extra={},stored=null)=>{
    const store={value:stored},context={
      HOMECOMING:{townKey:'owner:hyeonsangjeon',memory:{timelapse:false,intent:false}},HOMECOMING_SESSION_KEY:'repolis:homecoming:v1',
      sessionStorage:{getItem:()=>store.value,setItem:(_key,value)=>{ store.value=value; }},rememberHomecomingKey:(list,key)=>[...list,key],
      REPOS:[{repo:'alpha'},{repo:'library',_isLibrary:true}],cityMode:'owner',_reqFocus:null,_reqGrowth:null,REPO_ROUTE_REQUEST:{valid:false},
      BLUEPRINT_DEEP_LINK:{requested:false},FIRST_ARRIVAL:{direct:false},PLAZA_DIRECT_LINK:{ok:false},repoHashKey:()=>'',TOWN_GROWTH:{available:true},VISITOR:{returning:false},
      hasFreshness:()=>false,
      ...extra};
    runInNewContext(planSrc+'\nglobalThis.result=homecomingPlanEntry();',context); return context.result;
  };
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),none={active:false,timelapse:false,card:false};
  check(same(plan(),{active:true,timelapse:false,card:true}),'a first plain owner entry offers the intent card without a timelapse');
  check(same(plan({VISITOR:{returning:true}}),none),'returning owner visitors keep the existing welcome-back and Gazette path');
  check(same(plan({cityMode:'public',HOMECOMING:{townKey:'public:octo',memory:{timelapse:false,intent:false}}}),{active:true,timelapse:true,card:true}),
    'a first plain public-town entry plays the arrival timelapse and then offers the card');
  check(same(plan({cityMode:'public',hasFreshness:()=>true}),none)&&same(plan({hasFreshness:()=>true}),none),
    'a returning visitor whose town has Gazette news sees that news instead of a replayed arrival or card');
  check(same(plan({cityMode:'public',TOWN_GROWTH:{available:false}}),{active:true,timelapse:false,card:true}),
    'a public town without birth-year history still gets the card but no timelapse');
  check(same(plan({cityMode:'public',HOMECOMING:{townKey:'public:octo',memory:{timelapse:false,intent:false}}},
    JSON.stringify({timelapse:['public:octo'],intent:['public:octo']})),none),'the same login replays nothing in the same browser session');
  check(same(plan({cityMode:'public',HOMECOMING:{townKey:'public:octo',memory:{timelapse:false,intent:false}}},JSON.stringify({timelapse:['public:octo'],intent:[]})),none),
    'a public login shares one arrival key: once the timelapse played, the card does not return in that session');
  check(same(plan({FIRST_ARRIVAL:{direct:true},PLAZA_DIRECT_LINK:{ok:true}}),{active:false,timelapse:false,card:false,toast:true})
    &&same(plan({FIRST_ARRIVAL:{direct:true},PLAZA_DIRECT_LINK:{ok:true},VISITOR:{returning:true}}),none)
    &&same(plan({FIRST_ARRIVAL:{direct:true},PLAZA_DIRECT_LINK:{ok:true}},JSON.stringify({timelapse:[],intent:['owner:hyeonsangjeon']})),none),
    'the campaign plaza keeps its covered card-free contract and offers one guide line to new visitors once per session');
  check(same(plan({cityMode:'public',HOMECOMING:{townKey:'public:octo',memory:{timelapse:true,intent:true}},
    sessionStorage:{getItem:()=>{ throw new Error('blocked'); },setItem:()=>{ throw new Error('blocked'); }}}),none),
    'blocked session storage falls back to page memory instead of replaying');
  for(const [name,extra] of [['portal',{cityMode:'portal'}],['focus',{_reqFocus:{repo:'alpha'}}],['growth link',{_reqGrowth:2020}],
    ['route',{REPO_ROUTE_REQUEST:{valid:true}}],['blueprint',{BLUEPRINT_DEEP_LINK:{requested:true}}],['direct entry',{FIRST_ARRIVAL:{direct:true}}],
    ['repo hash',{repoHashKey:()=>'alpha'}],['landmark-only catalog',{REPOS:[{repo:'library',_isLibrary:true}]}]])
    check(same(plan(extra),none),`${name} arrivals keep their existing destination without a Homecoming interruption`);
  check(/const homecoming=homecomingPlanEntry\(\);\s*document\.getElementById\('intro'\)\.classList\.add\('hidden'\); if\(!homecoming\.active\) showEntryHint\(\);/.test(HTML)
    &&/homecomingAfterEntry\(homecoming\); \};/.test(HTML)&&HTML.indexOf('const homecoming=homecomingPlanEntry()')<HTML.indexOf("track('town_enter'"),
    'Enter stays immediate: the plan is made once before banners and acts only after the existing arrival actions');
  check(/_homecomingRemember\('timelapse'\); _queueArrivalAction\(620,\(\)=>_startArrivalTimelapse\(plan\.card\)\)/.test(homecoming)
    &&/homecomingTimelapsePlan\(TOWN_GROWTH\.milestones\.length,\{reducedMotion:REDUCED\}\)/.test(homecoming)
    &&/if\(plan\.mode==='still'\) homecomingTimelapseFinished\(\)/.test(homecoming),
    'the timelapse is remembered before it plays once, and reduced motion shows only the present frame');
  check(/id="intentCard" class="hidden" role="dialog" aria-modal="false"/.test(HTML)
    &&/_homecomingRemember\(_homecomingCardKind\(\)\);\s*if\(_homecomingBusy\(\)\) return false;/.test(homecoming)
    &&/setInterval\(\(\)=>\{ if\(_homecomingBusy\(\)\) closeIntentCard\('ignored'\); \},400\)/.test(homecoming)
    &&/clearInterval\(HOMECOMING\.cardWatch\)/.test(homecoming),
    'the intent card is non-modal, never interrupts an open panel or room, and leaves as soon as the visitor does something else');
  const trackSrc=HTML.slice(HTML.indexOf('function track(eventName, payload){'),HTML.indexOf('function trackPortal(eventName,payload){'));
  const traces=[],sent=[];
  const analytics=(fetchImpl,beacon)=>{ const context={currentUser:'octo-cat',cityMode:'public',REPOS:[{}],dataSource:'repo-api',SESSION_ID:'s',INSTANCE_ID:'i',
    instanceOrigin:()=>'external',repoPortalRequested:false,recentAnalyticsEvents:[],_DBG:false,ANALYTICS_ENDPOINT:'https://collector.test/event',
    navigator:{sendBeacon:beacon},Blob:class{ constructor(parts){ sent.push(JSON.parse(parts[0])); } },fetch:fetchImpl,Date,JSON,Object,Set,
    _homecomingTrace:(name)=>traces.push(name)};
    runInNewContext(trackSrc+'\nglobalThis.track=track;',context); return context; };
  let threw=false;
  try{
    analytics(()=>Promise.resolve({ok:false,status:400}),()=>false).track('aha_city_built',{__privacy:'homecoming',mode:'animate',count:9});
    analytics(()=>Promise.reject(new Error('offline')),()=>{ throw new Error('beacon blocked'); }).track('portal_entry',{entry:'link'});
    analytics(()=>{ throw new Error('no fetch'); },()=>false).track('intent_chosen',{__privacy:'homecoming',intent:'explore'});
  }catch(error){ threw=true; }
  const built=sent.find(event=>event.ev==='aha_city_built');
  check(!threw&&traces.length===3&&built&&!('cityUser' in built)&&!('sessionId' in built)&&!('instanceId' in built)&&built.count===9,
    'a collector that rejects unknown events, an offline beacon, or a missing fetch never breaks the town, and Homecoming events stay identity-free');
  check(/function _placeIntroLanding\(on\)/.test(HTML)&&/window\.REPOLIS_CONFIG\?\.town\?\.canonical===true/.test(HTML)
    &&/inner\.insertBefore\(introLaunch,introStartBtn\)/.test(HTML)&&/inner\.insertBefore\(introStartBtn,introLaunch\)/.test(HTML),
    'only the canonical owner landing puts the login form before the sample-city button; every ready target keeps Enter first');
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  let count=0; await runFirstVisitTests((ok,message)=>{ if(!ok) throw new Error(message); count++; });
  console.log(`First visit: ${count} checks passed`);
}
