// No inference. Local preview unless the operator explicitly names a project and action.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {agentName,councilDefinition,sages} from '../cloudflare-taxi/src/council-agents.js';

export function definitions() {
  return [...sages.map(s=>s.id),'kronos'].map(id=>{
    const definition = councilDefinition(id);
    const digest = createHash('sha256').update(JSON.stringify(definition)).digest('hex');
    return {name:agentName(id),definition,metadata:{episode:'council',digest}};
  });
}

export async function provision(endpoint,mode,tokenProvider) {
  if (!/^https:\/\/[a-z0-9-]+\.services\.ai\.azure\.com\/api\/projects\/repolis-starless$/.test(endpoint) ||
      !['--check','--create','--revise','--pin'].includes(mode)) throw Error('Expected the Starless project and an explicit mode');
  const token = tokenProvider();
  const call = async (path,method='GET',payload) => {
    const r = await fetch(endpoint+'/agents/'+path+'?api-version=v1',{
      method,redirect:'error',signal:AbortSignal.timeout(30000),
      headers:{Authorization:'Bearer '+token,'Content-Type':method==='PATCH'?'application/merge-patch+json':'application/json'},
      body:payload ? JSON.stringify(payload) : undefined,
    });
    if (method==='GET' && r.status===404) return null;
    if (!r.ok) throw Error('Foundry '+method+' failed ('+r.status+')');
    return r.json();
  };
  for (const {name,definition,metadata} of definitions()) {
    let agent = await call(name);
    const read = async () => {
      const v = agent?.versions?.latest?.version;
      if (!/^[1-9]\d*$/.test(v)) throw Error(name+' missing a version');
      const version = await call(name+'/versions/'+v);
      if (version?.metadata?.episode!=='council') throw Error(name+' belongs to another deployment');
      return version;
    };
    const old = agent && await read();
    if ((!agent && mode==='--create') ||
        (old && mode==='--revise' && old.metadata.digest!==metadata.digest)) {
      await call(name+'/versions','POST',{definition,metadata,description:'Kronos Council | '+name});
      agent = await call(name);
    }
    const live = await read();
    const expected = definition.tools || [];
    const tools = live.definition?.tools || [];
    if (live.metadata.digest!==metadata.digest || live.definition?.kind!==definition.kind ||
        live.definition.model!==definition.model || live.definition.instructions!==definition.instructions ||
        tools.length!==expected.length || tools.some((tool,i)=>!isDeepStrictEqual(tool,expected[i]))) {
      throw Error(name+' differs from its reviewed definition');
    }
    const version = agent.versions.latest.version;
    const pinned = () => {
      const rules = agent?.agent_endpoint?.version_selector?.version_selection_rules;
      return rules?.length===1 && rules[0].agent_version===version && rules[0].traffic_percentage===100;
    };
    if (mode==='--pin' && !pinned()) {
      await call(name,'PATCH',{agent_endpoint:{version_selector:{version_selection_rules:[
        {type:'FixedRatio',agent_version:version,traffic_percentage:100},
      ]}}});
      agent = await call(name);
    }
    if (['--check','--pin'].includes(mode) && !pinned()) throw Error(name+' needs a reviewed version pin');
    console.log(name,version,pinned()?'pinned':'unpublished');
  }
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  if (process.argv.length===2) console.log(JSON.stringify(definitions(),null,2));
  else await provision(process.argv[2],process.argv[3],()=>execFileSync('az',[
    'account','get-access-token','--resource','https://ai.azure.com','--query','accessToken','-o','tsv',
  ],{encoding:'utf8'}).trim());
}
