export const REPOSITORY_ATELIER_CHAT_LIMIT = 5;
// The existing Worker fetch budget is 25 seconds; allow transport/body overhead without extending it.
export const REPOSITORY_ATELIER_CHAT_TIMEOUT_MS = 30000;

const REPO_NAME_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?\/[A-Za-z0-9_.-]{1,100}$/;

function cleanText(value, max = 600) {
  return String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function validRepositoryAtelierRepoName(value) {
  const repoName = String(value || '');
  if (!REPO_NAME_RE.test(repoName)) return false;
  const repo = repoName.split('/')[1];
  return repo !== '.' && repo !== '..';
}

export function createRepositoryAtelierChatVisit(repoName) {
  if (!validRepositoryAtelierRepoName(repoName)) throw new TypeError('A valid owner/repo is required');
  return {
    repoName,
    calls: 0,
    history: [],
    panelOpen: false,
    autoStarted: false,
    limitShown: false,
    sequence: 0,
    controller: null,
    cancelled: false,
    lastFailure: null,
  };
}

export function setRepositoryAtelierChatPanel(visit, open) {
  if (!visit) return false;
  visit.panelOpen = open === true;
  return visit.panelOpen;
}

export function beginRepositoryAtelierChatCall(visit) {
  if (!visit || visit.cancelled || visit.calls >= REPOSITORY_ATELIER_CHAT_LIMIT) return null;
  visit.calls += 1;
  visit.sequence += 1;
  visit.lastFailure = null;
  return { sequence: visit.sequence, call: visit.calls };
}

// Read only the public card already bound to this room. Never infer commands or license terms.
export function repositoryAtelierCardFacts(repoName, repo, question) {
  if (!validRepositoryAtelierRepoName(repoName) || !repo || repo.private || repo.deleted
    || typeof repo.url !== 'string' || repo.url.toLowerCase() !== ('https://github.com/' + repoName).toLowerCase()) return null;
  const q = cleanText(question);
  const mentions = q.matchAll(/(?:^|[\s(])(?:https?:\/\/github\.com\/)?([A-Za-z0-9-]+\/[A-Za-z0-9_.-]+)/gi);
  for (const [, slug] of mentions) {
    if (slug.replace(/\.$/, '').toLowerCase() !== repoName.toLowerCase()) return null;
  }
  const fields = [];
  if (/스타|별점|\bstars?\b/i.test(q) && Number.isSafeInteger(repo.stars)) fields.push(['worldTreeStatStars', repo.stars]);
  if (/포크|\bforks?\b/i.test(q) && Number.isSafeInteger(repo.forks)) fields.push(['worldTreeStatForks', repo.forks]);
  if (/브랜치|\bbranch\b/i.test(q) && repo.default_branch) fields.push(['atelierChatBranch', repo.default_branch]);
  if (/라이[선센]스|licen[cs]e/i.test(q) && repo.license && repo.license !== 'NOASSERTION') fields.push(['atelierChatLicense', repo.license]);
  const readme = /설치|실행|사용법|어떻게\s*(?:써|쓰|사용|시작)|시작\s*방법|도커|\b(readme|docker|install(?:ation)?|run|setup|set up|get(?:ting)? started|usage|how (?:to|do I) use)\b/i.test(q);
  const overview = /무슨|무엇|뭐야|뭐고|뭔지|뭐\s*하[는니]|소개|어떤|용도|요약|\b(overview|summari[sz]e|what (?:is|does)|what's)\b/i.test(q)
    || (!readme && /설명|\bexplain\b/i.test(q));
  const language = /언어|\blanguage\b/i.test(q);
  const describe = overview && !fields.length && !language;
  if ((describe || language) && repo.lang && repo.lang !== 'Other') {
    fields.push(['atelierChatLanguage', repo.lang]);
  }
  return { description: describe ? cleanText(repo.desc, 500) : '', fields, readme };
}

export function repositoryAtelierChatResponseFailure(status, data, repoName) {
  const httpFailure = code => code === 429 ? 'rate_limited'
    : code === 401 || code === 403 ? 'access_denied'
    : code === 408 || code === 504 ? 'timeout' : 'http_error';
  if (!Number.isInteger(status) || status < 100 || status > 599) return 'invalid_response';
  if (status < 200 || status >= 300) return httpFailure(status);
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'invalid_response';
  if (typeof repoName !== 'string' || !validRepositoryAtelierRepoName(repoName)
    || typeof data.repoName !== 'string' || data.repoName.toLowerCase() !== repoName.toLowerCase()) return 'scope_mismatch';
  if (data.fallback) {
    if (data.reason === 'repository_document_http_404') return 'document_missing';
    if (data.reason === 'repository_document_oversized') return 'document_oversized';
    if (data.reason === 'grounding not configured') return 'unconfigured';
    if (typeof data.reason === 'string' && /^timeout \d+ms$/.test(data.reason)) return 'timeout';
    const kbStatus = typeof data.reason === 'string' && /^kb (\d{3})$/.exec(data.reason);
    return kbStatus ? httpFailure(Number(kbStatus[1])) : 'unavailable';
  }
  if (typeof data.message !== 'string' || !data.message.trim()) return 'invalid_response';
  return null;
}

export function appendRepositoryAtelierChatTurn(visit, role, text) {
  if (!visit || !['user', 'assistant'].includes(role)) return false;
  const cleaned = cleanText(text);
  if (!cleaned) return false;
  visit.history.push({ role, text: cleaned });
  if (visit.history.length > 12) visit.history = visit.history.slice(-12);
  return true;
}

export function repositoryAtelierChatPayload(visit, question, lang) {
  if (!visit || !validRepositoryAtelierRepoName(visit.repoName)) throw new TypeError('An active Atelier visit is required');
  const text = cleanText(question, 2000);
  if (!text) throw new TypeError('A question is required');
  const history = visit.history.slice(-9);
  const last = history.at(-1);
  if (last && last.role === 'user' && last.text === cleanText(text)) history.pop();
  const payload = {
    surface: 'repository_atelier',
    repoName: visit.repoName,
    question: text,
    history: history.slice(-8),
    lang: String(lang || '').toLowerCase().startsWith('en') ? 'en' : 'ko',
  };
  // Keep recent context within the Worker's 16 KiB envelope, including room for instance fields.
  const encoder = new TextEncoder();
  while (payload.history.length && encoder.encode(JSON.stringify(payload)).length > 14 * 1024) {
    payload.history.shift();
    if (payload.history[0]?.role === 'assistant') payload.history.shift();
  }
  return payload;
}

export function repositoryAtelierChatSnapshot(visit) {
  if (!visit) return null;
  return {
    repoName: visit.repoName,
    calls: visit.calls,
    limit: REPOSITORY_ATELIER_CHAT_LIMIT,
    historyTurns: visit.history.length,
    panelOpen: visit.panelOpen,
    autoStarted: visit.autoStarted,
    exhausted: visit.calls >= REPOSITORY_ATELIER_CHAT_LIMIT,
    cancelled: visit.cancelled,
    lastFailure: visit.lastFailure,
  };
}

export function formatRepositoryAtelierChatMessage(value) {
  const text = String(value ?? '').replace(/\r\n?/g, '\n')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = part => part.replace(/`([^`\n]+)`/g, '<code class="atelierInlineCode">$1</code>').replace(/\n/g, '<br>');
  const fences = /^```[^\n`]*\n([\s\S]*?)^```[ \t]*(?:\n|$)/gm;
  let html = '', offset = 0;
  for (const match of text.matchAll(fences)) {
    html += inline(text.slice(offset, match.index)) + '<pre class="atelierCode"><code>' + match[1] + '</code></pre>';
    offset = match.index + match[0].length;
  }
  return html + inline(text.slice(offset));
}
