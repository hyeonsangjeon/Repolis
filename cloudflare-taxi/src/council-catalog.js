// Read-only, deploy-time public snapshot. No fetch, URLs, file access or model-supplied commands.
import snapshot from '../../repos.json' with { type: 'json' };
import {openHouses} from '../../council/study.js';
import {toolName} from './council-agents.js';

const catalog = openHouses(snapshot);
// Keep the original public spelling, even for Korean particles such as "Repolis의".
const slugs = new Map(catalog.filter(r=>/^[a-z0-9_.-]{1,100}$/i.test(r.repo))
  .map(r=>[r.repo.toLowerCase(),r.repo]));
export function namedProjects(topic) {
  const tokens = topic.toLowerCase().match(/[a-z0-9_.-]+/g) || [];
  return [...new Set(tokens.map(t=>slugs.get(t)||slugs.get(t.replace(/\.+$/,''))).filter(Boolean))].slice(0,3);
}

export function readCatalog(sage, call, lang) {
  if (!toolName(sage) || call.name !== toolName(sage) || typeof call.arguments !== 'string' ||
      call.arguments.length > 256 || typeof call.call_id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(call.call_id || '')) throw Error('invalid tool');
  const args = JSON.parse(call.arguments);
  if (typeof args?.query !== 'string' || Object.keys(args).length !== 1) throw Error('invalid arguments');
  const q = args.query.trim().toLowerCase();
  const ko = lang === 'ko';
  if (call.name === 'town_census' && q === '') {
    const count = catalog.length;
    const zero = catalog.filter(r=>r.stars===0).length;
    const forks = catalog.filter(r=>r.fork===true).length;
    return ko ? `열린 집 ${count}채 · 별 없는 집 ${zero}채 · 포크한 저장소 ${forks}개`
      : `${count} active public projects · ${zero} without stars · ${forks} forked projects`;
  }
  if (!/^[a-z0-9_.+#-]{1,100}$/.test(q) || /^\.+$/.test(q)) throw Error('invalid query');
  const clean = s => typeof s === 'string' && /^[\w.\-#+ ]{1,100}$/.test(s) ? s : '—';
  if (call.name === 'archive_entry') {
    const r = catalog.find(r=>r.repo.toLowerCase()===q);
    if (r) return [clean(r.repo),clean(r.lang),clean(r.license),clean(r.release_tag),clean(r.pushed?.slice(0,10))].join(' · ');
    return ko ? '이 저장소 이름과 정확히 일치하는 기록이 없어요.' : 'No entry for that exact repository name.';
  } else if (call.name === 'workshop_examples') {
    const matches = catalog.filter(r=>[r.repo,r.lang,...(r.topics||[])].some(s=>s?.toLowerCase().includes(q))).slice(0,3);
    if (matches.length) return matches.map(r=>`${clean(r.repo)} (${clean(r.lang)})`).join(' · ');
  } else throw Error('unknown tool');
  return ko ? '공개 마을 목록에 일치하는 항목이 없어요.' : 'No matches in the public town snapshot.';
}
