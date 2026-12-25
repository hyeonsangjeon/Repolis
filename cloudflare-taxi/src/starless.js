// Server-defined episode. No client-supplied prompts, history, endpoints or tool parameters.
import { repositoryAtelierGitHubRequest } from './repository-atelier-grounding.js';
import { withTrioBudget } from './trio-budget.js';

const REPO = 'hyeonsangjeon/foundry-cost-aware-model-routing';
const LEARN = 'https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-router';
const ROLES = {
  rin:  { actions:['inspect','record','visit'], source:'GitHub' },
  nari: { actions:['garden','visit','inspect'], source:'Web IQ' },
  vega: { actions:['record','visit','home'], source:'Microsoft Learn' }
};
const MODEL='gpt-5.4-mini';
const OUTPUT=640, INPUT=400000;
// Global standard, micro-USD/token. Round input up, never discount cached tokens.
// Reserve two full contexts for one bounded hosted search plus its continuation.
// Charge a conservative $0.05 for the one search even if the provider omits its count.
const TOOL=50000;
const maximum = web => (web?2:1) * (INPUT + OUTPUT * 5) + (web?TOOL:0);
function usage(r,web) {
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
async function tokenForProject(env,signal) {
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
async function boundedText(r, max) {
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
function spoken(speaker, r, lang) {
  const role=ROLES[speaker];
  requireValue(/^gpt-5\.4-mini(?:-\d{4}-\d{2}-\d{2})?$/.test(r?.model),'model');
  requireValue(r?.status==='completed' && Array.isArray(r.output),'incomplete');
  const search=r.output.filter(item=>item.type==='web_search_call');
  requireValue(speaker==='nari'?search.length===1 && search[0].status==='completed':!search.length,'tool');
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

// Exactly three bounded dispatches per play, each taking the preceding public dialogue.
export async function playTrio(body,env,signal,{getToken=tokenForProject,readRecords=records}={}) {
  const {lang,memory}=body;
  requireValue(Object.keys(body).every(k=>['action','lang','memory'].includes(k)) &&
    body.action==='starless' && ['ko','en'].includes(lang) && [null,'garden','record','sign'].includes(memory),'input');
  requireValue(env.TRIO_ENABLED==='true' && env.AOAI_DEPLOYMENT===MODEL && env.TRIO_BUDGET &&
    env.MODEL_PRICE_IN_PER_1M_USD==='0.75' && env.MODEL_PRICE_OUT_PER_1M_USD==='4.5','disabled');
  const project=projectEndpoint(env);
  const stageError=step=>error=>{
    if(/^(starless_|trio_budget_)[a-z0-9_]+$/.test(error?.message)) throw error;
    throw Error('starless_'+step+'_unavailable');
  };
  const [token,evidence]=await Promise.all([getToken(env,signal).catch(stageError('identity')),readRecords(signal,{ATELIER_GITHUB_TOKEN:env.ATELIER_GITHUB_TOKEN}).catch(stageError('evidence'))]);
  const turns=[];
  for (const speaker of Object.keys(ROLES)) {
    const web=speaker==='nari';
    // The provisioner pins each agent endpoint. This route needs only Agent Consumer.
    const endpoint=project+'/agents/repolis-'+speaker+'/endpoint/protocols/openai/responses?api-version=v1';
    const payload={
      store:false, max_output_tokens:OUTPUT,
      ...(web?{max_tool_calls:1,tool_choice:'required',include:['web_search_call.action.sources']}:{}),
      input:JSON.stringify({lang,keepsake:memory,record:evidence[speaker],
        earlier:turns.map(({speaker,line})=>({speaker,line})),
        scene:lang==='ko'?'저녁 골목의 창가. 작업대에 우편 편지 세 통과 등불 세 개가 있다. 편지는 글자가 아닌 우편물이다.':'Three envelopes and three lanterns sit on the workbench. Letters are paper mail.',
        address:lang==='ko' ? (speaker==='nari'?'반드시 “린아,”로 대사를 시작해.':'반드시 “나리야,”로 대사를 시작해.') :
          (speaker==='nari'?'Start the spoken line with “Rin,”':'Start the spoken line with “Nari,”'),
        cue:(lang==='ko'?{
          rin:'나리에게 이 집이 한정된 예산으로 편지를 어떻게 나눌지 직접 물어봐. 대사를 꼭 질문으로 마쳐.',
          nari:'린의 질문을 받아 정원사의 비유로 답해. 짧은 부탁에는 작은 화분만큼만 힘을 써도 될까?',
          vega:'편지 난이도에 따라 다른 등불을 고르자고 제안해. 반드시 “편지 세 통”이라고 해.'
        }:{
          rin:'Ask Nari how this house sorts letters on a tiny budget. Finish with a question mark.',
          nari:'Use English only. Answer Rin with one short sentence about a single drop of water for a tiny flower pot.',
          vega:'Invite your friends to match each of the three envelopes to the right lantern.'
        })[speaker]})};
    requireValue(!signal.aborted,'aborted');
    const turn=await withTrioBudget(env,maximum(web),async()=>{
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
      return {value:spoken(speaker,data,lang),usedMicroUsd:usage(data,web)};
    }).catch(stageError(speaker));
    turns.push(turn);
  }
  return {live:true,turns};
}
