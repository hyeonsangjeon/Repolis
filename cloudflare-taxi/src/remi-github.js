// Rémi's only read tool. The caller selects a public house, never the model.
// This file is also used by the town's unattended, anonymous patrol.
const OWNER = 'hyeonsangjeon';
const date = s => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s) && Number.isFinite(Date.parse(s));
const sha = s => typeof s === 'string' && /^[0-9a-f]{40}$/.test(s);
const count = n => Number.isSafeInteger(n) && n >= 0;
const publicRepo = (r, full) => r?.full_name === full && r.private === false;
function requireValue(condition) {
  if (!condition) throw Error('remi_evidence');
}

// Both size limits apply, even with chunked or compressed responses. Do
// not follow redirects for renamed repositories or return upstream errors.
async function read(url, headers, signal, max) {
  const response = await fetch(url, {method:'GET', redirect:'manual', headers, signal});
  if (!response.ok || !response.body || Number(response.headers.get('content-length') || 0) > max) {
    await response.body?.cancel();
    throw Error('remi_source');
  }
  const reader = response.body.getReader(), decoder = new TextDecoder();
  let text = '', size = 0;
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      if ((size += value.byteLength) > max) {
        await reader.cancel();
        throw Error('remi_limit');
      }
      text += decoder.decode(value, {stream:true});
    }
  } finally { reader.releaseLock(); }
}

// Compare two kinds of evidence for the *same* PR head. GitHub reports
// "pending" even for zero legacy status contexts. A partial green set is
// never a pass. A skipped or neutral run alone is not a passing test.
export function remiCI(runs, combined, head, full) {
  if (!sha(head)) return 'unknown';
  const checks = runs?.check_runs;
  const matched = Array.isArray(checks) && count(runs.total_count)
    && checks.length <= runs.total_count && checks.every(c=>c?.head_sha === head);
  const legacy = combined?.sha === head && publicRepo(combined.repository, full)
    && count(combined.total_count) && (combined.total_count === 0
      || ['success','failure','pending'].includes(combined.state));
  const state = legacy && combined.total_count ? combined.state : null;
  if (state === 'failure' || (matched && checks.some(c=>c.status === 'completed'
    && ['failure','timed_out','action_required','startup_failure'].includes(c.conclusion)))) return 'fail';
  if (!matched || checks.length !== runs.total_count || !legacy) return 'unknown';
  let pass = state === 'success', pending = state === 'pending';
  for (const c of checks) {
    if (c.status === 'completed') {
      if (c.conclusion === 'success') pass = true;
      else if (!['skipped','neutral'].includes(c.conclusion)) return 'unknown';
    } else if (['queued','in_progress','requested','waiting','pending'].includes(c.status)) pending = true;
    else return 'unknown';
  }
  return pending ? 'pending' : pass ? 'pass' : checks.length ? 'unknown' : 'none';
}

export async function inspectPublicRepo(repo, signal, {limit=5,env={}}={}) {
  requireValue(!signal.aborted && typeof repo === 'string' && /^[A-Za-z0-9_.-]{1,100}$/.test(repo)
    && !/^\.+$/.test(repo) && Number.isInteger(limit) && limit >= 1 && limit <= 5);
  const full = OWNER+'/'+repo, base = 'https://api.github.com/repos/'+full;
  const headers = {'User-Agent':'Repolis-Remi','X-GitHub-Api-Version':'2022-11-28',Accept:'application/vnd.github+json'};
  const token = env.ATELIER_GITHUB_TOKEN;
  if (token !== undefined) {
    requireValue(typeof token === 'string' && /^[\x21-\x7e]{1,4096}$/.test(token));
    headers.Authorization = 'Bearer '+token;
  }
  const get = (path,max) => read(base+path,headers,signal,max);
  const metadata = await get('',65536);
  requireValue(publicRepo(metadata,full) && metadata.visibility === 'public' && metadata.archived === false);
  const pulled = await get('/pulls?state=open&sort=updated&direction=desc&per_page='+(limit+1),1048576);
  requireValue(Array.isArray(pulled) && pulled.length <= limit+1);
  const items = [], results = new Map();
  for (const p of pulled.slice(0,limit)) {
    const number = p?.number, url = 'https://github.com/'+full+'/pull/'+number;
    requireValue(p?.state === 'open' && typeof p.draft === 'boolean' && count(number) && number>0
      && !items.some(row=>row.number===number) && p.html_url === url && publicRepo(p.base?.repo,full)
      && typeof p.title === 'string' && date(p.updated_at) && sha(p.head?.sha));
    const title = Array.from(p.title.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/gu,' ')
      .replace(/\s+/g,' ').trim()).slice(0,140).join('');
    items.push({number,title,url,dependabot:p.user?.type==='Bot' && p.user.login==='dependabot[bot]'
      && p.user.id===49699333,draft:p.draft,updatedAt:p.updated_at});
  }
  // At most two pairs in flight. Check runs may be unavailable for a fork
  // or with a limited token. Keep the PR and report its CI as unknown.
  const inspect = async head => {
    const path = '/commits/'+head;
    const [runs,combined] = await Promise.all([
      get(path+'/check-runs?filter=latest&per_page=50',512*1024).catch(()=>null),
      get(path+'/status?per_page=1',65536).catch(()=>null),
    ]);
    return remiCI(runs,combined,head,full);
  };
  for (let i=0;i<items.length;i+=2) {
    requireValue(!signal.aborted);
    await Promise.all(items.slice(i,i+2).map(async(item,j)=>{
      const head = pulled[i+j].head.sha;
      if (!results.has(head)) results.set(head,inspect(head));
      item.ci = await results.get(head);
    }));
  }
  requireValue(!signal.aborted);
  return {repo,checkedAt:new Date(Date.now()).toISOString(),items,more:pulled.length>limit};
}
