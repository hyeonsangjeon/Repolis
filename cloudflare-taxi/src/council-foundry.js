// Free-topic Council. The fixture engine remains a separate, zero-model path.
import { agentName, sages } from './council-agents.js';
import { namedProjects, readCatalog } from './council-catalog.js';
import { councilGate, unavailable, DEADLINE_MS, MAX_CALLS } from './council-governor.js';
import { withTrioBudget, trioBudgetAvailable } from './trio-budget.js';
import { boundedText, maximum, tokenForProject, trioProject, usage } from './starless.js';
import config from '../../council/council.config.json' with { type: 'json' };

const notices = {
  disabled:['지금은 예시 회의만 열려 있어요.','Only example debates are available right now.'],
  unavailable:['지금은 회의를 열 수 없어요. 잠시 후 다시 시도해 주세요.','The council is unavailable. Try again later.'],
  invalid:['개인정보 없이 한 줄로 300자까지 주제를 적어 주세요.','Use a single topic of up to 300 characters without personal details.'],
  cooldown:['같은 네트워크에서는 한 시간 간격으로 토론할 수 있어요.','Allow an hour between debates on this network.'],
  daily_count:['오늘 이 네트워크의 토론 세 번을 모두 사용했어요. UTC 자정에 다시 만나요.','All three debates for this network are used. Come back at midnight UTC.'],
  busy:['회의장이 가득 찼어요. 잠시 후 다시 만나요.','The chamber is full. Try again shortly.'],
  budget:['지금은 마을의 토론 한도에 도달했어요.','The town has reached its debate limit.'],
  error:['회의가 중단되어 결론을 내리지 못했어요.','The debate ended without a verdict.'],
};

function valid(ok) { if (!ok) throw Error('council response'); }
// Agents sometimes repeat wire keys verbatim in the spoken explanation.
// Localize those words only in speech, leaving tool IDs and evidence intact.
const terms = {
  ko:{town_census:'마을 통계',archive_entry:'저장소 기록',workshop_examples:'공방 사례',evidence:'확인한 자료',transcript:'회의록'},
  en:{town_census:'town census',archive_entry:'repository record',workshop_examples:'workshop examples'},
};
const particles = {은:'는',는:'은',이:'가',가:'이',을:'를',를:'을',과:'와',와:'과',으로:'로',로:'으로'};
function spokenTerm(lang,key,particle='') {
  const label=terms[lang][key]||key;
  if(lang!=='ko'||!particle)return label+particle;
  const hasFinal=(label.charCodeAt(label.length-1)-0xac00)%28!==0;
  return label+(hasFinal===/^(은|이|을|과|으로)$/.test(particle)?particle:particles[particle]);
}
function text(value, limit, lang) {
  valid(typeof value === 'string' && value.trim() && value.length <= limit &&
    !/[<>\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value));
  const spoken = value.trim().replace(/\b(town_census|archive_entry|workshop_examples|evidence|transcript)\b(?:(은|는|이|가|을|를|과|와|으로|로)(?![가-힣]))?/g,
    (_,key,particle)=>spokenTerm(lang,key,particle));
  return spoken.length<=limit ? spoken : value.trim();
}

async function prepare(body, request, env, resolveFlags) {
  if (env.COUNCIL_LIVE_ENABLED !== 'true') return {status:unavailable('disabled')};
  const ip = request.headers.get('CF-Connecting-IP');
  if (request.headers.get('Origin') !== 'https://hyeonsangjeon.github.io' ||
      !/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '') ||
      !ip || !/^[a-fA-F0-9.:]{3,45}$/.test(ip) ||
      typeof env.COUNCIL_SALT !== 'string' || env.COUNCIL_SALT.length < 16 ||
      !/^[0-9a-f-]{36}$/i.test(env.AAD_TENANT) || !env.AAD_CLIENT_ID || !env.AAD_CLIENT_SECRET ||
      !env.TRIO_WEEK_CAP_USD || sages.length !== 3) return {status:unavailable()};
  const project = trioProject(env);
  const flags = await resolveFlags(env);
  if (!flags.ambientEnabled || !flags.playerChatEnabled) return {status:unavailable('disabled')};
  const gate = await councilGate(env,ip);
  const live = body.action === 'councilLive';
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  if (live && (!topic || topic.length > 300 || /[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(topic) ||
      (body.first !== undefined && !sages.some(s=>s.id === body.first)) ||
      Object.keys(body).some(k=>!['action','lang','topic','fp','first'].includes(k)))) return {status:unavailable('invalid')};
  valid(!request.signal.aborted);
  const available = await trioBudgetAvailable(env,maximum(false));
  const slot = await gate(live && available ? 'reserve' : 'status');
  if (!available && !slot.status.reason) slot.status.reason = 'budget';
  return {...slot,gate,topic,project,first:body.first};
}

function client(env, project, token, signal, ledger) {
  return async (id, input, allowTool) => {
    valid(!signal.aborted && ++ledger.calls <= MAX_CALLS);
    const url = project+'/agents/'+agentName(id)+'/endpoint/protocols/openai/responses?api-version=v1';
    const payload = {
      input, store:false,
      ...(id==='kronos' ? {} : {tool_choice:allowTool?'auto':'none'}),
      max_output_tokens:id==='kronos' ? 640 : Math.min(config.live_free.TOKENS_PER_TURN_MAX,640),
      ...(allowTool ? {parallel_tool_calls:false,include:['reasoning.encrypted_content']} : {}),
    };
    const hold = maximum(false);
    return withTrioBudget(env,hold,async()=>{
      valid(!signal.aborted);
      // Unknown or incomplete usage retains the maximum in both ledgers.
      ledger.used += hold;
      const r = await fetch(url,{method:'POST',redirect:'manual',signal,
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(payload)});
      const value = JSON.parse(await boundedText(r,256*1024));
      valid(!signal.aborted);
      const usedMicroUsd = usage(value,false);
      valid(usedMicroUsd !== null && value.status==='completed' && Array.isArray(value.output) &&
        value.output.every(o=>['reasoning','function_call','message'].includes(o.type)));
      ledger.used -= hold-usedMicroUsd;
      return {value,usedMicroUsd};
    });
  };
}

function answer(response) {
  const parts = response.output.filter(o=>o.type!=='reasoning');
  valid(parts.length===1 && parts[0].type==='message' && parts[0].role==='assistant' &&
    parts[0].content?.length===1 && parts[0].content[0].type==='output_text');
  return JSON.parse(parts[0].content[0].text);
}

async function debate(input,lang,invoke,emit) {
  const order = sages.map(s=>s.id);
  const context = {lang,topic:input.topic,namedProjects:namedProjects(input.topic),transcript:[],evidence:[]};
  emit({phase:'convocation',topic:input.topic,summoned:order});
  // An open floor, then a nomination-only rebuttal round. No one can take
  // over the session, and a sage can hand the debate to the chair early.
  let next = input.first || order[0], rounds = 0;
  for (let round=1; round<=2 && next!=='kronos'; round++) {
    const waiting = new Set(order);
    rounds = round;
    while (waiting.size) {
      if (round===2 && !waiting.has(next)) break;
      const sage = waiting.has(next) ? next : waiting.values().next().value;
      waiting.delete(sage);
      const available = round===1 && waiting.size===0 ? order.filter(id=>id!==sage) : [...waiting];
      const prompt = JSON.stringify({...context,round,available});
      let response = await invoke(sage,prompt,round===1);
      const outputs = response.output.filter(o=>o.type!=='reasoning');
      if (round===1 && outputs.length===1 && outputs[0].type==='function_call') {
        const call = outputs[0];
        valid(call.status === 'completed');
        const result = readCatalog(sage,call,lang);
        const evidence = {sage,tool:call.name,text:result};
        context.evidence.push(evidence);
        emit({phase:'tool',...evidence});
        // Stateless Responses continuation. Only this speaker sees its opaque
        // reasoning items and call ID. No arbitrary calls or hosted tools.
        response = await invoke(sage,[{role:'user',content:prompt},...response.output,
          {type:'function_call_output',call_id:call.call_id,output:result}],false);
      }
      const reply = answer(response);
      valid(reply.next==='kronos' || (order.includes(reply.next) && reply.next!==sage));
      const turn = {round,sage,text:text(reply.text,config.live_free.CLAMP_CHARS,lang)};
      context.transcript.push(turn);
      emit({phase:'turn',...turn});
      next = reply.next;
      if (round===2 && next==='kronos') break;
    }
  }
  const result = answer(await invoke('kronos',JSON.stringify(context),false));
  valid(typeof result.confidence==='number' && result.confidence>=0 && result.confidence<=1);
  emit({phase:'verdict',verdict:text(result.verdict,600,lang),basis:text(result.basis,600,lang),
    signature:text(result.signature,180,lang),confidence:result.confidence,unverified:true});
  return {phase:'done',endedBy:next==='kronos'?'chair':'round_limit',rounds};
}

export async function handleCouncil(body,request,env,cors,resolveFlags) {
  const lang = body.lang==='en'?'en':'ko';
  const notice = reason => (notices[reason]||notices.unavailable)[lang==='en'?1:0];
  const session = await prepare(body,request,env,resolveFlags).catch(()=>({status:unavailable()}));
  const headers = {...cors,'Cache-Control':'no-store, no-transform'};
  if (body.action==='councilStatus') return Response.json(session.status,{headers});

  const controller = new AbortController();
  const abort = ()=>controller.abort();
  const encoder = new TextEncoder();
  let cancelled = false;
  const stream = new ReadableStream({
    async start(sink) {
      const emit = event => {
        if (!request.signal.aborted && !cancelled) sink.enqueue(encoder.encode('data: '+JSON.stringify(event)+'\n\n'));
      };
      const ledger = {calls:0,used:0};
      let done;
      const timer = setTimeout(abort,DEADLINE_MS);
      request.signal.addEventListener('abort',abort,{once:true});
      if (request.signal.aborted) abort();
      try {
        emit({phase:'quota',...session.status});
        if (!session.lease) {
          const reason = session.status.reason;
          const message = notice(reason);
          emit({phase:'notice',reason,text:message,notice:message});
          done = {phase:'done',endedBy:'blocked',reason};
        } else {
          valid(!controller.signal.aborted);
          const token = await tokenForProject(env,controller.signal);
          const invoke = client(env,session.project,token,controller.signal,ledger);
          done = await debate(session,lang,invoke,emit);
        }
      } catch (error) {
        const blocked = !ledger.used && /^trio_budget_/.test(error?.message);
        if (blocked) {
          const message = notice('budget');
          emit({phase:'notice',reason:'budget',text:message,notice:message});
          done = {phase:'done',endedBy:'blocked',reason:'budget'};
        } else {
          emit({phase:'error',message:notice('error')});
          done = {phase:'done',endedBy:'error'};
        }
      } finally {
        clearTimeout(timer);
        request.signal.removeEventListener('abort',abort);
        if (session.lease) {
          const final = await session.gate('finish',session.lease,ledger.used).catch(()=>null);
          emit({phase:'quota',...(final?.status || unavailable())});
        }
        emit(done);
        try { sink.close(); } catch { /* Reader cancelled. */ }
      }
    },
    cancel() { cancelled = true; abort(); },
  });
  return new Response(stream,{headers:{...headers,'Content-Type':'text/event-stream; charset=utf-8'}});
}
