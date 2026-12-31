// Server-defined scenes. No client-supplied prompts, history, endpoints or tool parameters.
import { repositoryAtelierGitHubRequest } from './repository-atelier-grounding.js';
import { withTrioBudget } from './trio-budget.js';
import {seventhInput,seventhDecision,validSeventhLine} from '../../assets/seventh-ballot.js';
import {seventhPrompt} from './seventh.js';
import {topics} from '../../assets/town-events.js';
import {planWords} from '../../assets/resident-plans.js';
import {ballot} from '../../assets/village-dispatch.js';
import {supperYear,validSupperLine} from '../../assets/year-supper.js';

const REPO = 'hyeonsangjeon/foundry-cost-aware-model-routing';
const LEARN = 'https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-router';
const ROLES = {
  rin:  { actions:['inspect','record','visit'], source:'GitHub' },
  nari: { actions:['garden','visit','inspect'], source:'Web IQ' },
  vega: { actions:['record','visit','home'], source:'Microsoft Learn' }
};
const MODEL='gpt-5.4-mini';
const OUTPUT=640, INPUT=400000;
export const TRIO_TIMEOUT_MS=50000;
// Global standard, micro-USD/token. Round input up, never discount cached tokens.
// Reserve two full contexts for one bounded hosted search plus its continuation.
// Charge a conservative $0.05 for the one search even if the provider omits its count.
const TOOL=50000;
export const maximum = web => (web?2:1) * (INPUT + OUTPUT * 5) + (web?TOOL:0);
export function usage(r,web) {
  const u=r.usage, n=u?.input_tokens, m=u?.output_tokens;
  if(!Number.isSafeInteger(n)||n<1||n>INPUT*(web?2:1)||!Number.isSafeInteger(m)||m<1||
      m>OUTPUT*(web?2:1)||u.total_tokens!==n+m||!/^gpt-5\.4-mini(?:-\d{4}-\d{2}-\d{2})?$/.test(r.model)) return null;
  return n+5*m+(web?TOOL:0);
}
function requireValue(test,kind) { if (!test) throw Error('starless_'+kind); }
export function projectEndpoint(env) {
  const base = String(env.TRIO_FOUNDRY_ORIGIN ?? env.AOAI_ENDPOINT ?? '').match(/^https:\/\/([a-z0-9-]+)\.(?:openai\.azure\.com|services\.ai\.azure\.com)\/?$/);
  requireValue(base && env.TRIO_PROJECT==='repolis-starless','configuration');
  return 'https://'+base[1]+'.services.ai.azure.com/api/projects/'+env.TRIO_PROJECT;
}
export function trioProject(env) {
  requireValue(env.TRIO_ENABLED==='true' && env.AOAI_DEPLOYMENT===MODEL && env.TRIO_BUDGET &&
    env.MODEL_PRICE_IN_PER_1M_USD==='0.75' && env.MODEL_PRICE_OUT_PER_1M_USD==='4.5','disabled');
  return projectEndpoint(env);
}
export async function tokenForProject(env,signal) {
  requireValue(/^[0-9a-f-]{36}$/i.test(env.AAD_TENANT)&&env.AAD_CLIENT_ID&&env.AAD_CLIENT_SECRET,'identity');
  const body=new URLSearchParams({client_id:env.AAD_CLIENT_ID,client_secret:env.AAD_CLIENT_SECRET,
    scope:'https://ai.azure.com/.default',grant_type:'client_credentials'});
  const r=await fetch('https://login.microsoftonline.com/'+env.AAD_TENANT+'/oauth2/v2.0/token',
    {method:'POST',body,redirect:'manual',signal});
  requireValue(r.ok,'auth');
  const token=(await r.json()).access_token;
  requireValue(typeof token==='string'&&token.length>0,'token');
  return token;
}
export async function boundedText(r, max) {
  requireValue(r.ok && r.body && Number(r.headers.get('content-length')||0)<=max,'source');
  const reader=r.body.getReader(), decoder=new TextDecoder();
  let result='',size=0;
  try {
    for(;;){
      const {value,done}=await reader.read();
      if(done) return result+decoder.decode();
      size+=value.length;
      if(size>max){await reader.cancel();throw Error('starless_limit');}
      result+=decoder.decode(value,{stream:true});
    }
  } finally {reader.releaseLock();}
}
async function records(signal,env) {
  const opts={signal,redirect:'manual',headers:{'User-Agent':'Repolis-Starless'}};
  const [git,page]=await Promise.all([
    fetch('https://api.github.com/repos/'+REPO,repositoryAtelierGitHubRequest(env,signal))
      .then(r=>{requireValue(r.ok,'source_git_'+r.status);return boundedText(r,65536);}).then(JSON.parse),
    fetch(LEARN+'?accept=text/markdown',opts)
      .then(r=>{requireValue(r.ok,'source_learn_'+r.status);return boundedText(r,262144);})
  ]);
  requireValue(git.private===false && git.full_name===REPO && typeof git.description==='string' &&
    git.description.trim().length>0 && git.stargazers_count>=0 && Number.isSafeInteger(git.stargazers_count),'repository');
  const paragraph=page.split(/\r?\n/).find(l=>/^Model router in Microsoft Foundry/i.test(l));
  requireValue(paragraph,'learn');
  return {rin:{description:git.description.slice(0,370),stars:git.stargazers_count},
    nari:'Consult one public Web IQ result. Do not include any dialogue in the query.',
    vega:paragraph.slice(0,620)};
}
function episodePrompt(speaker,lang,memory) {
  return {
    keepsake:memory,
    scene:lang==='ko'?'저녁 골목의 창가. 작업대에 우편 편지 세 통과 등불 세 개가 있다. 편지는 글자가 아닌 우편물이다.':'Three envelopes and three lanterns sit on the workbench. Letters are paper mail.',
    cue:(lang==='ko'?{
      rin:'나리에게 이 집이 한정된 예산으로 편지를 어떻게 나눌지 직접 물어봐. 대사를 꼭 질문으로 마쳐.',
      nari:'린의 질문을 받아 정원사의 비유로 답해. 짧은 부탁에는 작은 화분만큼만 힘을 써도 될까?',
      vega:'편지 난이도에 따라 다른 등불을 고르자고 제안해. 반드시 “편지 세 통”이라고 해.'
    }:{
      rin:'Ask Nari how this house sorts letters on a tiny budget. Finish with a question mark.',
      nari:'Use English only. Answer Rin with one short sentence about a single drop of water for a tiny flower pot.',
      vega:'Invite your friends to match each of the three envelopes to the right lantern.'
    })[speaker],
  };
}

// These are the only four street settings. Never insert caller text into a cue or tool query.
const STREET = {
  day:   {ko:'한낮, 꽃수레를 지나 공동 정원까지 이어진 별무늬 돌길.',en:'Daylight on the star tiles past the flower cart to the shared garden.'},
  night: {ko:'밤, 작은 집들의 창가와 정원 길에 불빛이 하나씩 켜진다.',en:'At night, cottage windows and garden lamps light up along the lane.'},
  snow:  {ko:'겨울, 눈발 사이로 별무늬 산책길과 작은 집들의 처마가 보인다.',en:'Winter snow drifts past the cottage eaves and starry paving stones.'},
  rain:  {ko:'비 오는 날, 작은 집 처마 끝에서 공동 정원으로 빗방울이 떨어진다.',en:'Raindrops fall from the cottage eaves into the shared garden.'},
};
function streetPrompt(speaker,lang,setting) {
  const ko=lang==='ko';
  const scene=ko
    ? '중앙 광장에서 만난 친구들과 여행자가 별빛 주거구역 이야기를 나눈다. '+STREET[setting].ko+' 그 동네에 가면 볼 수 있는 작은 풍경으로 대화를 이어가. 검색하지 말고 행동을 직접 골라. 대사는 한국어 55자 이내로.'
    : 'Friends and a traveler meet in the Town Square to talk about Starlight Row. '+STREET[setting].en+' Share a small detail worth a walk there. Do not search. Choose your own action. Speak in English, at most 75 characters.';
  const cue=(ko?{
    rin:'오늘 수첩에 그려 두고 싶은 풍경 하나를 콕 짚어 나리에게 물어봐. 물음표로 끝내.',
    nari:'린이 본 것에 정원사만 알아챌 법한 디테일을 장난스럽게 하나 덧붙여 줘.',
    vega:'나리에게 방금 그걸 여행자와 같이 보러 가자고 다정하게 권해. 꼭 “여행자”를 넣고 물음표로 끝내.',
  }:{
    rin:'Ask Nari about one tiny detail you could sketch in your notebook. End with a question mark.',
    nari:'Answer Rin with one playful detail a gardener would notice about the discovery.',
    vega:'Ask Nari to bring the traveler along to see that discovery together. Include “traveler” and end with a question mark.',
  })[speaker];
  return {setting,scene,cue};
}
function spoken(speaker, r, lang, street) {
  const role=ROLES[speaker];
  requireValue(/^gpt-5\.4-mini(?:-\d{4}-\d{2}-\d{2})?$/.test(r?.model),'model');
  requireValue(r?.status==='completed' && Array.isArray(r.output),'incomplete');
  const search=r.output.filter(item=>item.type==='web_search_call');
  const web=!street && speaker==='nari';
  requireValue(web?search.length===1 && search[0].status==='completed':!search.length,'tool');
  const parts=r.output.filter(o=>o.type==='message'&&o.role==='assistant')
    .flatMap(o=>o.content).filter(p=>p?.type==='output_text');
  const text=parts.map(p=>p.text).join('\n').trim();
  const match=text.match(/^([a-z]+)\s*\n([\s\S]+)$/);
  requireValue(match && role.actions.includes(match[1]),'intent');
  const line=match[2].replace(/\[([^\]]*)\]\(https?:\/\/[^)]+\)/g,'').replace(/【[^】]*】|\(\s*\)|[\uE200-\uE206][^\uE201]*\uE201/g,'')
    .replace(/\s+/g,' ').trim();
  requireValue(line.length>2 && line.length<=200 && !/https?:|www\.|[<>@]|hyeonsang|wingnut|foundry-cost-aware|[\u202a-\u202e\u2066-\u2069]/i.test(line),'speech');
  requireValue(lang==='ko' ? /[가-힣]/u.test(line) :
    /[A-Za-z]/u.test(line) && !/[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(line), 'language');
  // Each exchange is between these three residents. Ground the vocative in the previous turn.
  const addressee=lang==='ko' ? {rin:'나리',nari:'린',vega:'나리'} : {rin:'Nari',nari:'Rin',vega:'Nari'};
  requireValue(line.startsWith(addressee[speaker]+(lang==='en'?',':speaker==='nari'?'아,':'야,')), 'addressee');
  if(street){
    requireValue(!r.output.some(o=>/_call$/.test(o.type)) && !parts.some(p=>p.annotations?.length) &&
      !/https?:|www\./i.test(text),'tool');
    // If an older pinned agent returns the workshop puzzle, keep it out of the street and cache.
    requireValue(line.length<=(lang==='ko'?55:75) &&
      !/편지|봉투|우편|작업대|모델|라우팅|예산|인공지능|\b(?:letters?|envelopes?|mail|workbench|models?|routing|budget|AI)\b/i.test(line),'street');
    if(speaker!=='nari') requireValue(/[?？]$/.test(line),'question');
    if(speaker==='vega') requireValue(lang==='ko'?line.includes('여행자'):/\btravell?er\b/i.test(line),'invitation');
    return {speaker,action:match[1],line,source:'Foundry',citations:[]};
  }
  const citations=speaker==='rin'?[{title:'GitHub',url:'https://github.com/'+REPO}]:
    speaker==='vega'?[{title:'Microsoft Learn',url:LEARN}]:[];
  if(speaker==='nari') {
    for(const a of [...parts.flatMap(p=>p.annotations||[]), ...(search[0].action?.sources||[])]) {
      if(!['url_citation','url'].includes(a.type)||typeof a.url!=='string'||!/^https:\/\//i.test(a.url)||a.url.length>1024) continue;
      let u; try {u=new URL(a.url);} catch {continue;}
      if(u.protocol!=='https:'||u.username||u.password||citations.some(c=>c.url===u.href)) continue;
      citations.push({title:String(a.title||u.hostname).slice(0,120),url:u.href});
      if(citations.length===3) break;
    }
    requireValue(citations.length,'citation');
  }
  return {speaker,action:match[1],line,source:role.source,citations};
}

// Eight language/weather slots for the square, two seasonal supper slots
// and separate bounded sets for anonymous choices. Never replay a partial scene.
const streetScenes=new Map();
const seventhScenes=new Map(),planningScenes=new Map();

// Rémi's local introduction stays in the browser. Every eligible house has
// the same anonymous clue. No request can supply a name, figure or prompt.
export function playSupper(body,env,signal,deps){
  const year=supperYear(Date.now()),lang=body.lang;
  requireValue(year!==null&&body.action==='yearSupper'&&Object.keys(body).length===2&&
    ['ko','en'].includes(lang),'input');
  const project=trioProject(env);
  requireValue(!signal.aborted,'aborted');
  return cachedWalk(streetScenes,'supper/'+year+'/'+lang,env,project,signal,()=>
    dispatch({action:'yearSupper',lang,setting:'night'},env,signal,project,deps));
}

function supperPrompt(speaker,lang){
  const ko=lang==='ko';
  const scene=ko
    ?'광장 송년 저녁상. 레미가 그해 생긴 집 이야기를 꺼냈어. 지붕엔 별이 없지만 코드가 복제된 흔적은 있어. 저 집에 줄 새해 선물을 고르자. 집 이름, 숫자, 기록, 인기, 누가 왔는지, 과거 일은 말하지 마. 검색 없이 한국어 한 문장, 45자 이내.'
    :'Year-end supper in the square. Rémi points out a new, starless house with a trace of copied code. Choose a New Year gift. No names of houses, numbers, facts about visitors, popularity or past events. No tools. One English sentence under 70 characters.';
  const cue=ko?{
    rin:'나리에게 올해 수첩 마지막 장에 저 집의 어떤 작은 풍경을 그릴지 물어봐. 물음표로 끝내.',
    nari:'린이 말한 풍경에 장난스럽게 답하며 새해에 심을 꽃을 약속해.',
    vega:'나리가 고른 꽃을 보러 여행자와 새해 첫 산책을 가자고 물어봐. “여행자”를 꼭 넣고 물음표로 끝내.'
  }:{
    rin:'Ask Nari what to sketch on the last page of the year. End with ?',
    nari:'Answer Rin about the sketch with a playful promise to plant a flower.',
    vega:'Invite the traveler to see that flower on a New Year walk. Include traveler. End with ?'
  };
  return {setting:'night',scene,cue:cue[speaker]};
}
// The mechanic's report is reduced to a single public category. No repo name,
// untrusted PR title, private notebook or player-supplied prompt goes to the trio.
export async function playPlanning(body,env,signal,deps){
  const {lang,setting,topic}=body;
  requireValue(body.action==='villageMeeting'&&Object.keys(body).length===4&&
    ['ko','en'].includes(lang)&&Object.hasOwn(STREET,setting)&&typeof setting==='string'&&topics.includes(topic),'input');
  const project=trioProject(env);
  requireValue(!signal.aborted,'aborted');
  return cachedWalk(planningScenes,[lang,setting,topic].join('/'),env,project,signal,()=>
    dispatch({action:'starlight',lang,setting},env,signal,project,deps,null,topic));
}
// Scheduled job only. Let the same three calls set the paper's lead with the
// verbs they already use to make promises. No public HTTP request can send
// this extra context. A disposable meeting never replays a cached street scene.
export async function playEditorial(body,env,signal,{kinds,yesterday},deps){
  requireValue(body.action==='villageMeeting'&&body.lang==='ko'&&body.setting==='day'&&
    Array.isArray(kinds)&&kinds.length>0&&kinds.length<=3&&kinds[0]===body.topic&&
    new Set(kinds).size===kinds.length&&kinds.every(k=>planWords.events.includes(k))&&
    (yesterday===null||planWords.goals.includes(yesterday)),'input');
  const project=trioProject(env);
  requireValue(!signal.aborted,'aborted');
  return dispatch({action:'starlight',lang:'ko',setting:'day'},env,signal,project,deps,null,
    body.topic,{kinds,yesterday});
}
function planningPrompt(speaker,lang,setting,topic,turns,desk){
  const places={repair:'the workshop clock',garden:'the canal flower bed',sky:'the unlit stars over the roof',
    record:'an unfinished page in the village journal',ci:'a red check on the workshop board',
    pr:'a proposed change awaiting a look',bot:'a parcel of replacement parts from the update bot',
    merge:'a change just joined to the house',first:'the first star over a roof',
    thanks:'a thank-you flower',release:'a new release ribbon',commit:'a new leaf by the door'};
  const cue={
    rin:'Propose a concrete plan for the hint. Ask Nari. Choose record for a drawing or inspect to visit the workshop.',
    nari:'Reply directly to Rin. You may agree, or suggest a different plan. Choose garden to plant, visit to join, inspect to check the workshop.',
    vega:'Resolve any disagreement. Invite the traveler to the agreed spot in a question. Choose record to chart the stars, visit to join or home to wait.'
  }[speaker];
  if(desk){
    const titles=Object.fromEntries(Object.entries(ballot(speaker,desk.kinds)).map(([verb,kind])=>[verb,places[kind]]));
    const recall={garden:'tended flowers',repair:'mended lanterns',record:'filled a notebook',sky:'charted stars'};
    const prompt={
      rin:'Pick a detail worth a sketch. Ask Nari a question about it.',
      nari:'Answer Rin about that detail. You may prefer a different story and offer a reason.',
      vega:'Consider their votes. You decide a tie. Answer Nari and invite the traveler in a question.'
    }[speaker];
    return {setting,scene:STREET[setting][lang],yesterday:recall[desk.yesterday]||null,
      choices:titles,earlierChoices:turns.map(t=>ballot(t.speaker,desk.kinds)[t.action]).map(k=>places[k]),
      cue:'Choose the lead story for our morning paper. Your first-line action votes for its paired detail. '+
        'Two matching votes win. If our friends did something yesterday you may recall it. '+
        prompt+' Korean. No tools. Never claim an inspection or repair was completed.'};
  }
  return {setting,scene:STREET[setting][lang],hint:places[topic],cue:cue+' Use the requested language. No tools. No claims of completed work.',
    earlierChoices:turns.map(t=>t.action)};
}
const STREET_TTL=12*60*1000;
export async function playTrio(body,env,signal,deps) {
  const {action,lang,memory,setting}=body;
  const street=action==='starlight';
  const keys=['action','lang',street?'setting':'memory'];
  requireValue(['ko','en'].includes(lang) && Object.keys(body).length===keys.length && keys.every(k=>Object.hasOwn(body,k)) && (street
    ? typeof setting==='string' && Object.hasOwn(STREET,setting)
    : action==='starless' && [null,'garden','record','sign'].includes(memory)),'input');
  const project=trioProject(env);
  requireValue(!signal.aborted,'aborted');
  if(!street) return dispatch(body,env,signal,project,deps);
  return cachedWalk(streetScenes,lang+'/'+setting,env,project,signal,
    ()=>dispatch(body,env,signal,project,deps));
}

export async function playSeventh(body,env,signal,deps){
  const choice=seventhInput(body);
  requireValue(choice,'input');
  const project=trioProject(env);
  requireValue(!signal.aborted,'aborted');
  const {lang,setting}=choice;
  return cachedWalk(seventhScenes,JSON.stringify(choice),env,project,signal,async()=>{
    const walk=await dispatch({action:'starlight',lang,setting},env,signal,project,deps,choice);
    const decision=seventhDecision(walk.turns,choice);
    requireValue(decision,'intent');
    return decision;
  });
}

async function cachedWalk(cache,key,env,project,signal,start){
  const cap=env.TRIO_WEEK_CAP_USD;
  const prior=cache.get(key);
  if(prior?.project===project && prior.cap===cap && prior.until>Date.now()){
    const scene=prior.scene ?? await prior.pending;
    requireValue(!signal.aborted,'aborted');
    return structuredClone(scene);
  }
  // Collapse simultaneous arrivals. Never retain an HTTP response, token or failed promise.
  if(!prior&&cache.size>=12){
    // Never displace an in-flight request. Reuse the local story on overload.
    const oldest=Array.from(cache).find(([,v])=>v.scene||v.until<=Date.now());
    requireValue(oldest,'busy');
    cache.delete(oldest[0]);
  }
  const slot={project,cap,until:Date.now()+TRIO_TIMEOUT_MS,pending:start()};
  cache.set(key,slot);
  try {
    const scene=await slot.pending;
    requireValue(!signal.aborted,'aborted');
    slot.scene=structuredClone(scene);
    slot.until=Date.now()+STREET_TTL;
    return scene;
  } finally {
    delete slot.pending;
    if(!slot.scene && cache.get(key)===slot) cache.delete(key);
  }
}

// Exactly three bounded dispatches per fresh exchange, each taking the preceding public dialogue.
async function dispatch({action,lang,memory,setting},env,signal,project,{getToken=tokenForProject,readRecords=records}={},choice=null,topic=null,desk=null) {
  const supper=action==='yearSupper',street=action==='starlight'||supper;
  const stageError=step=>error=>{
    if(/^(starless_|trio_budget_)[a-z0-9_]+$/.test(error?.message)) throw error;
    throw Error('starless_'+step+'_unavailable');
  };
  const [token,evidence]=await Promise.all([
    getToken(env,signal).catch(stageError('identity')),
    street?null:readRecords(signal,{ATELIER_GITHUB_TOKEN:env.ATELIER_GITHUB_TOKEN}).catch(stageError('evidence')),
  ]);
  const turns=[];
  for (const speaker of Object.keys(ROLES)) {
    const web=!street && speaker==='nari';
    // The provisioner pins each agent endpoint. This route needs only Agent Consumer.
    const endpoint=project+'/agents/repolis-'+speaker+'/endpoint/protocols/openai/responses?api-version=v1';
    const payload={
      store:false, max_output_tokens:OUTPUT,
      ...(web?{max_tool_calls:1,tool_choice:'required',include:['web_search_call.action.sources']}:
        street && speaker==='nari'?{tool_choice:'none'}:{}),
      input:JSON.stringify({lang,record:evidence?.[speaker],
        earlier:turns.map(({speaker,line})=>({speaker,line})),
        address:lang==='ko' ? (speaker==='nari'?'반드시 “린아,”로 대사를 시작해.':'반드시 “나리야,”로 대사를 시작해.') :
          (speaker==='nari'?'Start the spoken line with “Rin,”':'Start the spoken line with “Nari,”'),
        ...(topic?planningPrompt(speaker,lang,setting,topic,turns,desk):choice?seventhPrompt(choice,speaker,turns,STREET[setting][lang]):
          supper?supperPrompt(speaker,lang):street?streetPrompt(speaker,lang,setting):episodePrompt(speaker,lang,memory)),
      })};
    requireValue(!signal.aborted,'aborted');
    const turn=await withTrioBudget(env,maximum(web),async()=>{
      requireValue(!signal.aborted,'aborted');
      const response=await fetch(endpoint,{method:'POST',redirect:'manual',signal,headers:{
        Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(payload)});
      if(!response.ok){
        // Report only the public Azure operation identifier, never the provider's message or principals.
        const reason=await response.json().catch(()=>null);
        const denied=String(reason?.error?.message||'').match(/Microsoft\.CognitiveServices\/accounts\/([A-Za-z0-9/._-]+)\/(?:action|read|write)/i);
        const op=denied?denied[0].toLowerCase().replace(/[^a-z0-9]/g,'_').slice(0,130):'';
        const code=String(reason?.error?.code||'').toLowerCase();
        throw Error('starless_provider_'+speaker+'_'+response.status+'_'+(/^[a-z0-9_]{1,38}$/.test(code)?code:'other')+'_'+op);
      }
      const data=JSON.parse(await boundedText(response,256*1024));
      return {value:spoken(speaker,data,lang,street),usedMicroUsd:usage(data,web)};
    }).catch(stageError(speaker));
    if(choice)requireValue(validSeventhLine(turn.line,speaker,lang),'speech');
    if(supper)requireValue(validSupperLine(turn.line,speaker,lang),'speech');
    turns.push(turn);
  }
  requireValue(!signal.aborted,'aborted');
  return {live:true,turns};
}
