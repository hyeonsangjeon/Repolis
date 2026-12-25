// Rin's Walk Home. The town owns movement, camera and calls to the Worker.
// This controller owns a single encounter and saves only the last keepsake and its local calendar day.
const MEMORY_KEY = 'repolis.starless.v1';
const KEEPSAKES = ['garden', 'record', 'sign'];
const PEOPLE = ['rin', 'nari', 'vega'];
const ACTIONS = ['inspect', 'visit', 'garden', 'record', 'home'];
const SOURCES = ['GitHub','Web IQ','Microsoft Learn'];
const ENERGY = [1, 2, 4];

function dayStamp(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

function readKeepsake(storage) {
  try {
    const raw = storage?.getItem(MEMORY_KEY);
    if (!raw || raw.length > 96) return null;
    const {day,choice} = JSON.parse(raw);
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
        dayStamp(new Date(day + 'T12:00:00')) !== day || !KEEPSAKES.includes(choice)) return null;
    return Object.freeze({choice,day});
  } catch { return null; }
}

// An undersized lantern cannot answer the letter. A larger one works but
// may leave too little energy for the others. Players can take back a light.
function letterState(used) {
  const remaining = 7 - used.reduce((total,cost)=>total+cost, 0);
  return {remaining, letter:used.length, stranded:remaining < ENERGY[used.length]};
}

function references(raw) {
  if (!Array.isArray(raw)) return [];
  const result=[];
  for (const item of raw.slice(0,3)) {
    if (typeof item?.url!=='string' || item.url.length>2048) continue;
    try {
      const url=new URL(item.url);
      if (url.protocol!=='https:' || url.username || url.password) continue;
      const title=typeof item.title==='string' ?
        item.title.slice(0,140).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim() : '';
      result.push({url:url.href,host:url.hostname,title});
    } catch { /* Skip malformed references. */ }
  }
  return result;
}

// Never trust model output as markup, navigation or arbitrary town commands.
function sceneTurns(scene) {
  if (!Array.isArray(scene?.turns) || !scene.turns.length || scene.turns.length > 10) return null;
  const turns = [];
  for (const turn of scene.turns) {
    if (!PEOPLE.includes(turn?.speaker) || !ACTIONS.includes(turn.action) ||
        typeof turn.line !== 'string' || turn.line.length > 500) return null;
    const line = turn.line.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
    if (!line) return null;
    const output={speaker:turn.speaker, line, action:turn.action};
    if (SOURCES.includes(turn.source)) output.source=turn.source;
    const citations=references(turn.citations);
    if (citations.length) output.citations=citations;
    turns.push(output);
  }
  return turns;
}

function localScene(t) {
  return [
    {speaker:'nari',action:'visit',line:t('린, 내가 이 집 앞마당을 몇 번이나 가꿨는데 안에 뭐가 있는지는 몰랐어. 같이 볼래?',
      'Rin, I’ve tended this garden for ages. I’ve never looked inside. Shall we?')},
    {speaker:'rin',action:'inspect',line:t('설계도에 길이 여러 갈래야. 질문에 맞춰 어느 AI 모델에 보낼지 고르는 장치래.',
      'Look at all the paths on this drawing. This workshop helps choose which AI model gets a question.')},
    {speaker:'nari',action:'garden',line:t('그럼 제일 큰 등불 하나만 켜 두면 어떨까? 골목 끝까지 환해지잖아!',
      'Why don’t we just light the biggest lantern? It could light up the whole street!')},
    {speaker:'vega',action:'inspect',line:t('그러면 기름이 금세 바닥날걸요. 짧은 답이면 작은 등불로도 충분할 때가 있어요.',
      'We’d soon run out of oil. For a quick answer, sometimes a little light will do.')},
    {speaker:'rin',action:'record',line:t('마침 우편함에 편지 세 통이 있어. 등불을 나눠서 오늘 안에 다 답해 볼까?',
      'There are three letters in the box. Can we share the light and answer all three tonight?')},
  ];
}

// Hand-drawn stamps match the town's bun, straw hat, astronomer's hat and red scarf.
function portrait(speaker) {
  const [background,coat,hair,skin] = ({
    rin:['#b9e1c7','#197466','#713823','#efad83'],
    nari:['#ffe1a1','#b45b27','#874323','#ffc69c'],
    vega:['#bacce6','#353e80','#382821','#f3cc9e'],
    cheese:['#ffdc98','#bd3526','#de7526','#ffbd61'],
  })[speaker];
  const cat = speaker==='cheese';
  const hat = {
    rin:'<circle cx="44" cy="12" r="9" fill="#733d29"/><path d="M34 15q4 -4 12 1" fill="none" stroke="#f3cd66" stroke-width="3"/>',
    nari:'<path d="M13 25Q13 7 31 7T51 25" fill="#dda647"/><path d="M13 16q14 3 38 0v6H13z" fill="#9d472d"/><ellipse cx="32" cy="23" rx="30" ry="5" fill="#ffd870"/><path d="M49 20q-10 -7 -3 -9q7 -4 3 9q9 -10 10 -2t-10 2" fill="#227754"/>',
    vega:'<path d="M10 24L34 2 54 24" fill="#252c67"/><path d="M18 16l29 0 6 6H12" fill="#4e75a5"/><ellipse cx="32" cy="23" rx="31" ry="5" fill="#252953"/><path d="M32 10l2 6 5 1-5 1-2 6-2-6-5-1 5-1z" fill="#ffe7a4"/>',
    cheese:'<path d="M10 29L9 8l17 10M54 29l1-21-17 10" fill="#ffa943"/><path d="M13 22v-9l9 6M51 22v-9l-9 6" fill="#bd6238"/><path d="m24 17 3 6m5-8v7m7-5-2 6" stroke="#d56f23" stroke-width="4" stroke-linecap="round"/>',
  }[speaker];
  const glasses = speaker==='vega' ? '<g fill="none" stroke="#383544" stroke-width="1.8"><circle cx="23" cy="35" r="7"/><circle cx="41" cy="35" r="7"/><path d="M30 35h4"/></g>' : '';
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+
    '<rect width="64" height="64" fill="'+background+'"/><path fill="'+coat+'" d="M6 67q4-19 26-19t26 19"/>'+
    '<ellipse cx="32" cy="33" rx="24" ry="23" fill="'+hair+'"/><ellipse cx="32" cy="35" rx="22" ry="20" fill="'+skin+'"/>'+
    (cat ? '<ellipse cx="32" cy="45" rx="16" ry="10" fill="#fff1d4"/><path fill="#c02d21" d="M12 50q20 10 40 0v8l-4 1 7 8H44l-4-7q-18 1-28-2z"/>' :
      '<path d="M10 37C0 5 56 0 54 32Q40 29 28 18Q24 27 10 37" fill="'+hair+'"/><path d="m24 54 8 7 8-7q-8 3-16 0" fill="#fffae7"/>')+hat+
    '<path d="M23 34v3M41 34v3" stroke="#30231d" stroke-width="4" stroke-linecap="round"/>'+glasses+
    '<path d="M29 44q3 3 6 0" fill="none" stroke="#722e23" stroke-width="1.8" stroke-linecap="round"/>'+
    '<path d="M15 41h4M45 41h4" stroke="#ec866a" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/></svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

const STYLE = `
#starlessEpisode { --pine:#12494d; --ink:#38291f; --russet:#923f24;
  --edge: max(12px,env(safe-area-inset-right),env(safe-area-inset-left));
  --foot:max(18px,env(safe-area-inset-bottom)); --cap:max(12px,env(safe-area-inset-top));
  position:fixed; inset:auto var(--edge) var(--foot); margin:0 auto; color:var(--ink);
  width:min(535px,calc(100% - 2 * var(--edge))); max-width:none;
  max-height:calc(100vh - var(--foot) - var(--cap)); max-height:calc(100dvh - var(--foot) - var(--cap));
  background:linear-gradient(120deg,#fffbed,#fff4dc); padding:15px 19px 16px;
  font:inherit; font-size:16px; border-radius:19px; border:1px solid #f9dd9d;
  box-shadow:0 0 0 2px #745436,0 0 0 4px #ffebbc,0 10px 34px #18140861;
  overflow:auto; overscroll-behavior:contain; touch-action:pan-y; box-sizing:border-box;
  word-break:keep-all; overflow-wrap:anywhere; text-align:left; line-height:1.45;
}
#starlessEpisode::backdrop { background:linear-gradient(#12374308 40%,#0b22374d) }
#starlessEpisode * { box-sizing:border-box; margin:0; }
#starlessEpisode button { cursor:pointer; color:inherit; border:0; background:none; font:inherit; font-weight:750;
  padding:7px 12px; min-height:44px; min-width:44px; border-radius:14px; touch-action:manipulation; }
#starlessEpisode button:focus-visible { outline:3px solid #ad4a22; outline-offset:2px }
#starlessEpisode button:active { transform:translateY(1px) }
#starlessEpisode .se-close { border-radius:50%; font-size:22px; color:#725437; line-height:1; margin:-5px -7px -5px auto; }
#starlessEpisode .se-close:hover { background:#79522615 }
#starlessEpisode .se-top, #starlessEpisode .se-foot, #starlessEpisode .se-intro { display:flex; align-items:center; gap:12px }
#starlessEpisode .se-top { gap:7px }
#starlessEpisode .se-face { width:52px; height:52px; flex:none; border-radius:50%; box-shadow:0 0 0 2px #fff8e7,0 0 0 3px #b68239; background-size:cover; }
#starlessEpisode .se-speaker { font:700 23px/1.15 Georgia,"AppleMyungjo",serif; color:var(--pine) }
#starlessEpisode .se-note { font-size:12px; font-weight:700; color:#7b482c; line-height:1.4 }
#starlessEpisode .se-refs { color:var(--pine); font-size:14px }
#starlessEpisode .se-refs summary { cursor:pointer; width:fit-content; font-weight:700; padding:12px 0; min-height:44px }
#starlessEpisode .se-refs a { display:block; padding:10px 6px; color:inherit; text-underline-offset:3px; min-height:44px }
#starlessEpisode .se-refs a:focus-visible, #starlessEpisode .se-refs summary:focus-visible { outline:2px solid #ad4a22; outline-offset:1px }
#starlessEpisode .se-body { font-size:17px; line-height:1.5; margin:12px 0; user-select:text; -webkit-user-select:text }
#starlessEpisode .se-foot { justify-content:space-between; gap:10px }
#starlessEpisode .se-button { background:var(--pine); color:#fffbea; padding:8px 18px; margin-left:auto; font-size:15px; box-shadow:inset 0 -3px #09282950 }
#starlessEpisode .se-button:hover { background:#226367 }
#starlessEpisode .se-stamp { width:32px; height:23px; border:1px solid #97503a; border-radius:4px; transform:rotate(-8deg); position:relative;
  background:linear-gradient(32deg,transparent 46%,#ba814f 47% 50%,transparent 51%) left/50% 100% no-repeat,linear-gradient(-32deg,transparent 46%,#ba814f 47% 50%,transparent 51%) right/50% 100% no-repeat,#ffe7bc }
#starlessEpisode .se-stamp::after { content:""; position:absolute; inset:8px auto auto 10px; background:#aa3527; border-radius:50%; width:9px; height:9px; border:1px solid #ec9971 }
#starlessEpisode .se-lights { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin:14px 0 }
#starlessEpisode .se-lamp, #starlessEpisode .se-keepsake { background:#fffcf4; border:1px solid #d8b880;
  box-shadow:0 2px #e2ceaa; text-align:left; padding:10px; font-size:15px; }
#starlessEpisode .se-lamp { text-align:center; padding:9px 3px; line-height:1.3 }
#starlessEpisode .se-keepsake { text-align:left; display:flex; align-items:center; gap:10px; width:100%; margin-top:10px; padding:10px 12px; }
#starlessEpisode .se-keepsake::after { content:"›"; margin-left:auto; color:var(--pine); font-size:22px; }
#starlessEpisode .se-lamp:not(:disabled):hover, #starlessEpisode .se-keepsake:hover { border-color:#0f6b62; background:#f1fbef; box-shadow:0 2px #2d6555 }
#starlessEpisode .se-lamp:disabled { opacity:.52; cursor:default }
#starlessEpisode .se-dots { display:flex; gap:4px; align-items:center; margin-top:6px }
#starlessEpisode .se-dots i { width:12px; height:12px; background:#fec85c; border-radius:50%; box-shadow:inset 0 0 0 1px #aa6c26,inset 0 3px 0 #ffedbb }
#starlessEpisode .se-dots i.empty { background:transparent; box-shadow:inset 0 0 0 1px #b19f88 }
#starlessEpisode .se-icon { display:block; width:25px; height:28px; border-radius:7px; margin:4px auto 7px; position:relative;
  background:radial-gradient(ellipse at center 75%,#fff4bb 12%,#ffffff4f 35%,transparent 60%),var(--lamp);
  border:2px solid #674831; box-shadow:0 0 10px var(--lamp),inset 2px 2px 0 #fff6c6a3; }
#starlessEpisode .se-icon::before, #starlessEpisode .se-icon::after { content:""; display:block; position:absolute; border-radius:2px }
#starlessEpisode .se-icon::before { width:13px; top:-9px; left:2px; height:6px; border:2px solid #674831; border-bottom:0; border-radius:8px 8px 0 0 }
#starlessEpisode .se-icon::after { width:25px; height:4px; background:#674831; left:-2px; bottom:-3px }
#starlessEpisode .se-tip { color:var(--russet); font-size:14px; font-weight:650 }
#starlessEpisode .se-undo { text-decoration:underline; font-size:14px; color:var(--pine); white-space:nowrap }
#starlessEpisode[data-stage=trail] { background:#103738f2; color:#fff6d8; padding:9px 12px 9px 14px;
  border-radius:40px; width:max-content; max-width:calc(100% - 2 * var(--edge)); top:calc(68px + var(--cap)); bottom:auto; z-index:19;
  box-shadow:0 2px 11px #0a262c4d,inset 0 0 0 4px #ffffff13; font-weight:700; font-size:14px }
#starlessEpisode[data-stage=trail] .se-face { width:38px; height:38px }
#starlessEpisode[data-stage=trail] .se-close { color:#ffebae }
@media (max-width:550px),(max-height:500px) {
  #starlessEpisode { padding:12px 14px; --foot:max(11px,env(safe-area-inset-bottom)); }
  #starlessEpisode .se-face { width:43px; height:43px }
  #starlessEpisode .se-body { font-size:16px; margin:10px 0 }
  #starlessEpisode .se-speaker { font-size:20px }
  #starlessEpisode .se-lamp { font-size:14px }
}
@media (prefers-reduced-motion:no-preference) {
  #starlessEpisode[open] { animation:starless-in .2s ease-out }
  @keyframes starless-in { from { opacity:.6; transform:translateY(6px) } }
}
`;

// One request per explicit play. Closing or hiding the tab retires its token,
// so a late response cannot replace an offline scene or a subsequent run.
export function createStarlessEpisode({lang='ko', loadScene, onStage=()=>{}, onClose=()=>{},
  storage, house={}, host=globalThis, now=()=>new Date()}={}) {
  const doc = host.document;
  if (storage === undefined) {
    try { storage=host.localStorage; } catch { storage=null; }
  }
  let memory=readKeepsake(storage), stage='', panel, previousFocus, style, session;
  let request, turns, live, cursor, used;
  const t=(ko,en)=>lang==='ko'?ko:en;
  const name=who=>({rin:t('린','Rin'), nari:t('나리','Nari'), vega:t('베가','Vega')})[who];
  const title=()=>t('별 없는 집','The House Without Stars');

  function add(parent,tag,cls,text) {
    const el=doc.createElement(tag);
    if (cls) el.className=cls;
    if (text != null) el.textContent=text;
    parent.append(el);
    return el;
  }
  function button(parent,cls,label,action,run) {
    const el=add(parent,'button',cls,label);
    el.type='button';
    el.dataset.ep=action;
    el.onclick=()=>{ if (el.isConnected && !el.disabled) run(); };
    return el;
  }
  function closeButton(parent) {
    const b=button(parent,'se-close','×','close',close);
    b.setAttribute('aria-label',t('이야기 닫기','Close story'));
  }
  function face(parent,speaker) {
    const el=add(parent,'span','se-face');
    el.setAttribute('aria-hidden','true');
    el.style.backgroundImage=portrait(speaker);
  }
  function header(label,speaker,subtitle) {
    panel.replaceChildren();
    const top=add(panel,'div','se-top');
    const intro=add(top,'div','se-intro');
    if (speaker) face(intro,speaker);
    else add(intro,'span','se-stamp');
    const caption=add(intro,'div');
    add(caption,'div','se-note',subtitle);
    add(caption,'h2','se-speaker',label);
    closeButton(top);
    return caption;
  }
  function actionRow(note,action,label,run) {
    const foot=add(panel,'div','se-foot');
    add(foot,'span','se-note',note);
    return button(foot,'se-button',label,action,run);
  }
  function present(next,focus,detail) {
    stage=next;
    panel.dataset.stage=stage;
    panel.scrollTop=0;
    if (!panel.open) panel.showModal();
    focus?.focus({preventScroll:true});
    if (detail) onStage(stage,detail);
  }
  function fallback() {
    if (!request) return;
    request.abort();
    request=null;
    turns=localScene(t);
    live=false;
    if (stage==='turn' && cursor===-1) opening(false);
  }
  function cancelRequest() {
    request?.abort();
    request=null;
  }
  async function fetchTurns() {
    const controller=new AbortController();
    request=controller;
    const timer=host.setTimeout(()=>{ if (request===controller) fallback(); },60000);
    controller.signal.addEventListener('abort',()=>host.clearTimeout(timer),{once:true});
    try {
      const scene=await loadScene({signal:controller.signal,memory});
      if (request!==controller) return;
      const valid=sceneTurns(scene);
      if (!valid || doc.hidden) return fallback();
      request=null;
      turns=valid;
      live=scene.live===true;
      if (stage==='turn' && cursor===-1) opening(false);
    } catch {
      if (request===controller) fallback();
    } finally { host.clearTimeout(timer); }
  }
  function opening(notify) {
    let line=house.stars===0 ?
      t('치즈가 이 집 문 앞에서 걸음을 멈췄어. 지붕에 별 하나 없는데 창문이 참 환하네.',
        'Cheese stopped at this door. There isn’t a single star on the roof, yet the windows glow.') :
      t('치즈가 따뜻한 창가를 찾았네. 오늘은 이 집의 첫 이야기를 함께 읽어 볼까?',
        'Cheese found a warm windowsill. Shall we read the first chapter of this house together?');
    if (memory && memory.day < dayStamp(now())) line=({
      garden:t('우리 함께 켜 둔 정원등, 여기서도 보이지? 치즈가 벌써 그 아래에 와 있어.',
        'See the lamp we lit together? Cheese has already found a spot underneath it.'),
      record:t('지난번에 쓴 책을 빌려 왔어. 책갈피에 끼워 둔 꽃도 아직 그대로야.',
        'I borrowed the book we wrote together. The pressed flower is still there.'),
      sign:t('우리가 세운 안내판, 치즈가 제일 먼저 읽으러 왔나 봐.',
        'Cheese beat us here. I think he wanted to be the first to read our sign.'),
    })[memory.choice];
    const showViews=house.trafficKnown===true && Number.isSafeInteger(house.views) && house.views>=0;
    const fact=showViews ? t('기록된 조회 '+house.views+'회',house.views+' recorded views') : t('린의 수첩','Rin’s notebook');
    header(name('rin'),'rin',title()+'  ·  '+fact);
    add(panel,'p','se-body',line);
    const b=request ?
      actionRow(t('세 주민이 조사 중이에요…','The three are investigating…'),'offline',t('기본 이야기 읽기','Read offline'),fallback) :
      actionRow(live?t('Foundry 주민 대화','Foundry dialogue'):t('기본 이야기','Scripted story'),'next',t('대화 듣기','Listen in'),nextTurn);
    present('turn',b,notify?{speaker:'rin',action:'inspect',line}:null);
  }
  function nextTurn() {
    if (request || !turns || cursor>=turns.length-1) return;
    const turn=turns[++cursor], last=cursor===turns.length-1;
    header(name(turn.speaker),turn.speaker,turn.source ? title()+'  ·  '+turn.source : title());
    add(panel,'p','se-body',turn.line);
    // Only materialize destinations once the visitor explicitly opens the sources.
    if (turn.citations) {
      const refs=add(panel,'details','se-refs');
      add(refs,'summary',null,t('참고 자료','Sources')+' ('+turn.citations.length+')');
      refs.ontoggle=()=>{
        if (!refs.open || refs.children.length>1) return;
        for (const ref of turn.citations) {
          const link=add(refs,'a',null,(ref.title ? ref.title+' · ' : '')+ref.host+' ↗');
          link.href=ref.url;
          link.target='_blank';
          link.rel='noopener noreferrer nofollow';
          link.referrerPolicy='no-referrer';
        }
      };
    }
    const mode=live?t('Foundry 주민 대화','Foundry dialogue'):t('기본 이야기','Scripted story');
    const b=actionRow(mode+'  ·  '+(cursor+1)+' / '+turns.length,last?'letters':'next',
      last?t('편지 열기','Open the letters'):t('다음','Next'),last?()=>letters():nextTurn);
    present('turn',b,{speaker:turn.speaker,line:turn.line,action:turn.action});
  }
  function letters(feedback='') {
    const {remaining,letter,stranded}=letterState(used);
    const questions=[
      t('도서관 문에 적힌 개관 시간을 읽어 줄래요?', 'Could you read the opening time on the library door?'),
      t('두 여행자의 긴 일기에서 서로 닮은 이야기를 찾아 줄래요?', 'Can you compare two long travel diaries and tell me what they have in common?'),
      t('눈으로 막힌 길을 피해 일곱 집을 모두 들르는 가장 짧은 배달길을 짜 줄래요?', 'Can you plan the shortest delivery route to seven houses, avoiding the snowed-in roads?'),
    ];
    const cap=header(t('편지','Letter')+' '+(letter+1)+' / 3',null,t('남은 에너지 ','Energy ')+remaining+' / 7');
    const dots=add(cap,'div','se-dots');
    dots.setAttribute('aria-hidden','true');
    for(let i=0;i<7;i++) add(dots,'i',i<remaining?'':'empty');
    add(panel,'p','se-body',questions[letter]);
    const lights=add(panel,'div','se-lights');
    const labels=[t('읽기','Read'),t('비교','Compare'),t('계획','Plan')];
    let focus;
    for (const [i,cost] of ENERGY.entries()) {
      const b=button(lights,'se-lamp',null,'lamp-'+cost,()=>{
        if (cost<ENERGY[letter]) {
          letters(t('조금 더 밝은 등불이 필요해요. 에너지는 그대로예요.','Try a brighter lantern. No energy was spent.'));
          return;
        }
        used.push(cost);
        if (used.length===3) choose();
        else letters();
      });
      b.disabled=cost>remaining;
      const icon=add(b,'span','se-icon');
      icon.style.setProperty('--lamp',['#60b996','#5f97ca','#ad7bce'][i]);
      add(b,'span',null,labels[i]+' · '+cost);
      b.setAttribute('aria-label',labels[i]+t(' 등불, 에너지 ',' lantern, energy ')+cost);
      if (!focus && !b.disabled) focus=b;
    }
    const foot=add(panel,'div','se-foot');
    const tip=stranded ? t('남은 빛이 부족해요. 앞선 편지에 더 작은 등불을 써 봐요.',
      'Too little light left. Try a smaller lantern on an earlier letter.') :
      feedback || t('등불 하나를 골라요. 밝을수록 에너지를 더 써요.','Choose a lantern. Brighter lights cost more energy.');
    add(foot,'div','se-tip',tip);
    if (used.length) {
      const undo=button(foot,'se-undo',t('한 수 뒤로','Undo'),'undo',()=>{used.pop();letters();});
      if (stranded) focus=undo;
    }
    present('letters',focus,stage==='letters'?null:{});
  }
  function choose() {
    header(t('어떤 선물을 남길까?','What shall we leave?'),'rin',t('답장 세 통을 보냈어요','Three letters answered'));
    add(panel,'p','se-body',t('다음에 이 집을 찾을 사람이 길을 잃지 않도록, 우리도 뭔가 남겨 두자.',
      'Let’s leave something for the next person who finds this house.'));
    const labels=[t('나리와 정원등 켜기','Light a garden lamp with Nari'),
      t('린과 책 한 권 남기기','Write a book with Rin'),t('베가와 안내판 세우기','Put up a sign with Vega')];
    let first;
    KEEPSAKES.forEach((choice,i)=>{
      const b=button(panel,'se-keepsake',null,choice,()=>finish(choice));
      face(b,['nari','rin','vega'][i]);
      add(b,'span',null,labels[i]);
      if (!first) first=b;
    });
    present('choice',first,{});
  }
  function finish(choice) {
    memory=Object.freeze({choice,day:dayStamp(now())});
    let saved=false;
    try { storage.setItem(MEMORY_KEY,JSON.stringify(memory)); saved=true; } catch { /* Page-only memory. */ }
    const line=({
      garden:t('길모퉁이에서도 우리 불빛이 보여. 이제 치즈도 혼자 찾아오겠네.',
        'You can see our light from the corner. Even Cheese can find his way now.'),
      record:t('첫 장에는 오늘 일을 썼어. 마지막 장은 비워 뒀어. 이 집에 또 어떤 일이 생길지 모르니까.',
        'I wrote about us on the first page. I left the last one blank. Who knows what happens here next?'),
      sign:t('베가가 팻말에 이렇게 썼어. “오늘의 질문에 꼭 맞는 등불을 찾아 드립니다.”',
        'Vega wrote, “Come inside. We’ll find just the right light for your question.”'),
    })[choice];
    header(name('rin'),'rin',t('린의 퇴근길','Rin’s Walk Home'));
    add(panel,'p','se-body',line);
    const b=actionRow(saved?t('이 기기에 선택을 기록했어요','Choice saved on this device'):
      t('이번 방문 동안만 기억해요','Saved for this visit only'),'finish',t('집으로','Head home'),close);
    present('end',b,{choice});
  }
  function close() {
    if (!stage) return;
    stage='';
    cancelRequest();
    session.abort();
    if (panel.open) panel.close();
    panel.remove();
    style.remove();
    panel=style=session=used=turns=null;
    onClose();
    if (previousFocus?.isConnected && !previousFocus.closest?.('[inert]')) previousFocus.focus?.({preventScroll:true});
    previousFocus=null;
  }
  function start(opts={}) {
    if (stage || !doc || doc.hidden || doc.getElementById('starlessEpisode')) return false;
    if (opts.lang==='ko'||opts.lang==='en') lang=opts.lang;
    session=new AbortController();
    const {signal}=session;
    previousFocus=doc.activeElement;
    live=false;
    cursor=-1;
    used=[];
    turns=null;
    style=add(doc.head,'style',null,STYLE);
    panel=add(doc.body,'aside','se-intro');
    panel.id='starlessEpisode';
    panel.dataset.stage=stage='trail';
    panel.setAttribute('aria-label',title());
    const row=add(panel,'div','se-intro');
    face(row,'cheese');
    add(row,'span',null,t('치즈를 따라 골목으로 가요','Follow Cheese into the alley'));
    closeButton(row);
    doc.addEventListener('visibilitychange',()=>{ if (doc.hidden) fallback(); },{signal});
    host.addEventListener('pagehide',close,{signal});
    doc.addEventListener('keydown',e=>{
      if (e.isComposing || e.keyCode===229 || e.defaultPrevented) return;
      if (e.key==='Escape') { e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) close(); }
      else if (stage!=='trail' && e.repeat && (e.key==='Enter'||e.key===' ')) e.preventDefault();
    },{signal,capture:true});
    if (typeof loadScene==='function') fetchTurns();
    else turns=localScene(t);
    onStage(stage,{});
    return true;
  }
  function arrive() {
    if (stage!=='trail' || doc.hidden) return false;
    panel.remove();
    panel=add(doc.body,'dialog');
    panel.id='starlessEpisode';
    panel.setAttribute('aria-label',title());
    panel.setAttribute('aria-live','polite');
    panel.addEventListener('cancel',e=>{ e.preventDefault(); close(); },{signal:session.signal});
    opening(true);
    return true;
  }
  return {start,arrive,close,get active(){return !!stage;},get stage(){return stage;},get memory(){return memory;}};
}
