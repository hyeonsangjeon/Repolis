// Operator-only CLI. No default network access, tokens or agent state on disk.
// --create installs a missing definition. --pin publishes only an exact match.
// --check reads it back. --inspect <public-slug> [ko|en] runs a billable probe.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {agentName,playRemi,remiDefinition,REMI_MS} from '../cloudflare-taxi/src/remi.js';

const project = 'repolis-starless';
const az = (...args)=>execFileSync('az',[...args,'-o','tsv'],{
  encoding:'utf8',stdio:['ignore','pipe','ignore'],timeout:20000,
}).trim();
function operator() {
  const match = az('resource','list','--resource-type','Microsoft.CognitiveServices/accounts/projects',
    '--query',"[?ends_with(name,'/repolis-starless')].name").match(/^([a-z0-9-]+)\/repolis-starless$/);
  if (!match) throw Error('Select the subscription containing exactly one Repolis project');
  return {
    origin:'https://'+match[1]+'.services.ai.azure.com',
    token:az('account','get-access-token','--resource','https://ai.azure.com','--query','accessToken'),
  };
}
export function manifest() {
  const definition = remiDefinition();
  const digest = createHash('sha256').update(JSON.stringify(definition)).digest('hex');
  return {definition,metadata:{episode:'remi',digest},description:'Repolis | Rémi at the canal workshop'};
}

export async function provisionRemi(mode,identity=operator) {
  if (!['--check','--pin','--create'].includes(mode)) throw Error('Expected an explicit operator mode');
  const {origin,token} = identity();
  if (!/^https:\/\/[a-z0-9-]+\.services\.ai\.azure\.com$/.test(origin)) throw Error('Invalid project');
  const url = origin+'/api/projects/'+project+'/agents/';
  async function call(path,method='GET',body) {
    const response = await fetch(url+path+'?api-version=v1',{
      method,redirect:'error',signal:AbortSignal.timeout(30000),
      headers:{Authorization:'Bearer '+token,
        'Content-Type':method==='PATCH'?'application/merge-patch+json':'application/json'},
      body:body ? JSON.stringify(body) : undefined,
    });
    if (response.status===404 && method==='GET') return null;
    if (!response.ok) throw Error('Foundry '+method+' failed ('+response.status+')');
    return response.json();
  }
  // Guard against creating a similarly named agent in the wrong project.
  if ((await call('repolis-rin'))?.name!=='repolis-rin') throw Error('Missing town agent');
  let agent = await call(agentName);
  const spec = manifest();
  if (!agent && mode==='--create') {
    await call(agentName+'/versions','POST',spec);
    agent = await call(agentName);
  }
  const version = agent?.versions?.latest?.version;
  if (!/^[1-9]\d*$/.test(version) || agent?.name!==agentName) throw Error('Missing Rémi');
  const saved = await call(agentName+'/versions/'+version);
  const def = saved?.definition;
  if (saved?.metadata?.episode!=='remi' || saved.metadata.digest!==spec.metadata.digest
    || def?.kind!==spec.definition.kind || def.model!==spec.definition.model
    || def.instructions!==spec.definition.instructions || !isDeepStrictEqual(def.tools,spec.definition.tools))
    throw Error('Agent differs from the approved definition');
  function pinned() {
    const rules = agent?.agent_endpoint?.version_selector?.version_selection_rules;
    return rules?.length===1 && rules[0].agent_version===version && rules[0].traffic_percentage===100;
  }
  if (mode==='--pin' && !pinned()) {
    await call(agentName,'PATCH',{agent_endpoint:{version_selector:{version_selection_rules:[
      {type:'FixedRatio',agent_version:version,traffic_percentage:100},
    ]}}});
    agent = await call(agentName);
  }
  if (mode!=='--create' && !pinned()) throw Error('Endpoint is not pinned');
  return {name:agentName,version,model:def.model,tool:def.tools[0].name,pinned:pinned()};
}

// For one explicit local verification only. The operator must include the
// reported micro-USD in TRIO_VERIFICATION for this UTC week before shipping.
// No HTTP listener. Never bind a public route to this operator credential.
export async function localRemi(body,signal,onCharge) {
  if (typeof onCharge!=='function') throw Error('A verification cost recorder is required');
  const {origin,token} = operator();
  let calls=0;
  const env = {
    TRIO_FOUNDRY_ORIGIN:origin,TRIO_PROJECT:project,TRIO_ENABLED:'true',
    AOAI_DEPLOYMENT:'gpt-5.4-mini',MODEL_PRICE_IN_PER_1M_USD:'0.75',MODEL_PRICE_OUT_PER_1M_USD:'4.5',
    TRIO_BUDGET:{},
  };
  return playRemi(body,env,signal,{
    getToken:async()=>token,
    onFailure:code=>console.error(code),
    reserve:async(_env,hold,perform)=>{
      if (++calls>2) throw Error('Probe exhausted');
      let charge = hold;
      try {
        const {value,usedMicroUsd} = await perform();
        charge = usedMicroUsd;
        return value;
      } finally { onCharge(charge); }
    },
  });
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [mode,repo,lang='ko'] = process.argv.slice(2);
  try {
    if (!mode) console.log(JSON.stringify(manifest(),null,2));
    else if (mode==='--inspect') {
      await provisionRemi('--check');
      let total=0;
      try {
        const out = await localRemi({action:'remi',repo,lang},AbortSignal.timeout(REMI_MS),n=>{total+=n;});
        console.log(JSON.stringify({...out,items:out.items.map(({title,...r})=>r)},null,2));
        if (!out.live) throw Error('No verified Foundry turn');
      } finally { console.log('External verification micro-USD',total); }
    } else console.log(await provisionRemi(mode));
  } catch (error) {
    const msg = String(error.message);
    console.error(/^[A-Za-zÀ-ÿ ·()0-9-]{1,85}$/.test(msg)?msg:'Rémi operation failed');
    process.exitCode=1;
  }
}
