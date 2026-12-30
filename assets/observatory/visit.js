import {cities,observe,tonight,civil,fromCivil,compass,plate,darkAt,showerSeason,nightSlots,anchorWindow,figures} from './sky.js';
import {drawSky,drawUniverse,writeSkyCard,chartTime} from './charts.js';
import {skyConditions,skyRpc,plates} from './services.js';

const bodyKo={Venus:'금성',Mars:'화성',Mercury:'수성',Saturn:'토성',Jupiter:'목성'};
const moonKo=['삭','초승달','상현달','차오르는 달','보름달','기우는 달','하현달','그믐달'];
const moonEn=['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent'];

export function enter({root,ko,repos,ask,show,walk}){
  const tr=(k,e)=>ko?k:e,lang=ko?0:1;
  const notebook=document.createElement('section');
  notebook.append(...root.childNodes);
  notebook.className='osNotebook';notebook.hidden=true;
  const host=document.createElement('div');
  host.className='osVisit';
  root.replaceChildren(host,notebook);
  const $=id=>host.querySelector('#os'+id);
  const tabs=[tr('오늘의 하늘','Tonight'),tr('우주 도감','Album'),tr('저장소 별자리','GitHub'),tr('별빛 탐사','Trails')];
  host.innerHTML=`
    <nav aria-label="${tr('관측 메뉴','Observations')}">${tabs.map((tab,i)=>`<button type="button" aria-pressed="${!i}" data-panel="${i}">${tab}</button>`).join('')}</nav>
    <section id="osTonight">
      <div class="osRow">
        <select aria-label="${tr('관측 도시','Observation city')}" id="osCity"></select>
        <button id="osGps">${tr('내 위치 사용','Use location')}</button>
      </div>
      <div class="osRow osClock">
        <input aria-label="${tr('현지 관측 시각','Local observation time')}" type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:59" id="osTime">
        <button id="osNow">${tr('지금','Now')}</button><button id="osDusk">${tr('오늘 밤','Tonight')}</button>
      </div>
      <p class="osNote" id="osZone"></p>
      <div role="status" id="osStatus"></div>
      <div class="osDeck">
        <canvas id="osMap" width="900" height="900" role="img"></canvas>
        <div class="osFocus">
          <label for="osFigure">${tr('✧ 베가의 관측 노트','✧ VEGA’S FIELD NOTES')}</label>
          <select id="osFigure"></select>
          <strong id="osAnchor"></strong>
          <p id="osTip"></p>
          <button id="osTheatre" class="osGold">✦ ${tr('마을 하늘에 띄우기','Light the village sky')}</button>
          <button id="osCard">↓ ${tr('별빛 엽서 저장','Save a star postcard')}</button>
        </div>
      </div>
      <p class="osNote">${tr('머리 위로 올려다본 별 지도예요. 왼쪽은 동쪽, 중앙은 천정이에요. 살구색 원은 행성이에요.','Hold the chart overhead. East is left, zenith at the centre. Peach rings mark planets.')}</p>
      <div id="osBest"><strong id="osHigh"></strong> <button id="osJump">${tr('이때 보기','See then')}</button></div>
      <p class="osNote">${tr('기준별이 높이 뜨는 때를 찾았어요. 선택한 시각부터 24시간 동안 어둡고 별이 고도 10° 이상인 때를 30분 간격으로 살펴봐요.','We check the next 24 hours in 30-minute steps for the highest position of the anchor in dark skies, at least 10° above the horizon.')}</p>
      <div id="osAlmanac"></div>
      <details>
        <summary>${tr('관측 날씨 확인','Check observing conditions')}</summary>
        <p>${tr('버튼을 누르면 위도·경도를 1도 단위로 반올림해 Open-Meteo에 보냅니다. 현재부터 24시간 내의 지역 예보입니다.','On request we send latitude and longitude rounded to whole degrees to Open-Meteo for the next 24 hours.')}</p>
        <button id="osCloud">${tr('지역 예보 불러오기','Get area forecast')}</button>
        <div role="status" id="osForecast"></div>
        <a target="_blank" rel="noopener noreferrer" href="https://open-meteo.com/">Open-Meteo · CC BY 4.0 ↗</a>
      </details>
      <details>
        <summary>${tr('베가에게 물어보기','Ask Vega')}</summary>
        <p>${ask?tr('별자리 이름과 질문, 마을과 기기 식별 정보가 AI 서비스에 전달돼요. 관측 위치와 시각은 보내지 않아요. 개인정보는 적지 마세요.','The AI service receives the figure, your question, and town and browser identifiers. Observation location and time stay private. Please omit personal details.'):tr('지금은 로컬 관측 노트로 안내할게요.','Local observing notes are available in this town.')}</p>
        <form id="osAsk" ${ask?'':'hidden'}>
          <input name="question" autocomplete="off" maxlength="220" required placeholder="${tr('이 별자리는 어떻게 찾을까?','How do I find these stars?')}" aria-label="${tr('베가에게 질문','Question for Vega')}">
          <button>${tr('AI 질문하기','Ask AI')}</button>
        </form>
        <p id="osReply" role="status"></p>
      </details>
      <p class="osNote">${tr('정확한 위치와 선택 시각은 기기에서만 계산해요. 위치를 쓰면 기기 시간대를 적용합니다. 별 지도에는 구름과 지형, 빛 공해를 반영하지 않아요. 유성우 시기는 해마다 조금 달라요.','Exact location and selected time stay on this device. Location uses device time zone. The chart omits terrain, cloud and light pollution. Meteor shower dates vary annually.')} · Hipparcos / ESA · Astronomy Engine · <a href="https://science.nasa.gov/solar-system/meteors-meteorites/facts/" target="_blank" rel="noopener noreferrer">NASA ↗</a></p>
    </section>
    <section id="osAlbum" hidden>
      <h3>${tr('NASA 천체 사진','NASA sky album')}</h3>
      <p id="osRegion"></p>
      <div class="osRow">
        <select id="osObject" aria-label="${tr('천체','Subject')}"></select>
        <button id="osFetch">${tr('사진 보기','Load image')}</button>
      </div>
      <div id="osPhoto" role="status"></div>
    </section>
    <section id="osUniverse" hidden>
      <div class="osRow"><select aria-label="${tr('기술이나 언어','Topic or language')}" id="osTopic"></select>
        <select aria-label="${tr('별자리 범위','House range')}" id="osPage" hidden></select>
      </div>
      <p id="osSummary"></p>
      <div class="osDeck">
        <canvas id="osNetwork" width="900" height="900" role="img" aria-label="${tr('저장소별 스타 분포','Stars by repository')}"></canvas>
        <div class="osFocus">
          <label for="osRepo">${tr('저장소 선택','Select a project')}</label><select id="osRepo"></select>
          <strong id="osRepoName"></strong>
          <p id="osDesc"></p>
          <button class="osGold" id="osVisit">${tr('이 집으로 길 찾기','Route to this house')}</button>
          <button id="osAtlas">↓ ${tr('별자리 엽서 저장','Save star postcard')}</button>
        </div>
      </div>
      <div id="osProjects"></div>
      <p class="osNote">${tr('빛의 크기는 GitHub 스타 수를 나타내요. 선은 같은 필터로 고른 집들을 이어요.','Larger stars indicate more GitHub stars. Lines join houses matching this filter.')}</p>
    </section>`;
  const names=ko?moonKo:moonEn;
  const opt=(el,title,value)=>el.add(new Option(title,String(value)));
  const name=f=>ko?f.ko:f.en;
  const stamp=d=>d?civil(d,city[4]).slice(5).replace('T',' '):'—';
  const where=p=>compass(p.az,ko)+' '+Math.round(p.az)%360+'° · '+tr('고도 ','alt ')+Math.round(p.alt)+'°';
  let city=cities[0],data,focus,best,slots,generation=0,pending=null,disposed=false;
  function cancel(){
    generation++;
    pending?.abort();pending=null;
    $('Gps').disabled=$('Cloud').disabled=$('Fetch').disabled=$('Ask').querySelector('button').disabled=false;
    for(const el of ['Status','Forecast','Photo','Reply'])$(el).replaceChildren();
  }
  async function request(button,target,load,apply,ms=8500){
    if(pending)return;
    const turn=generation,controller=new AbortController();
    pending=controller;
    button.disabled=true;target.textContent=tr('불러오는 중…','Loading…');
    const timeout=setTimeout(()=>controller.abort(),ms);
    try{
      const response=await load(controller.signal);
      if(turn===generation&&!controller.signal.aborted)apply(response);
      else if(turn===generation)throw Error('Timed out');
    }catch{
      if(turn===generation)target.textContent=tr('연결되지 않았어요. 잠시 후 다시 시도해 주세요.','Unavailable. Please try again later.');
    }finally{
      clearTimeout(timeout);
      if(turn===generation){button.disabled=false;pending=null}
    }
  }
  function select(f){
    focus=f;
    $('Figure').value=String(f.id);
    drawSky($('Map'),data,focus,ko);
    $('Anchor').textContent=(ko?f.starKo:f.starEn)+' · '+where(f.main);
    $('Map').setAttribute('aria-label',name(f)+' · '+$('Anchor').textContent);
    best=anchorWindow(slots,f);
    $('Jump').hidden=!best||+best.when===+data.time;
    $('High').textContent=best?stamp(best.when)+' · '+where(best):
      tr('하루 안에 관측하기 좋은 시각을 찾지 못했어요.','No suitable time within a day.');
    $('Tip').textContent=f.main.alt<0?tr('기준별이 지평선 아래에 있어요. 별자리 극장에서는 전체 모양을 볼 수 있어요.','The anchor is below the horizon. The theatre can show the full figure.'):
      data.sun.alt>-6?tr('아직 하늘이 밝아요. 오늘 밤을 눌러 어두운 하늘을 찾아보세요.','The sky is bright. Try Tonight to look for darker skies.'):
      f.lowest<0?tr('일부 별은 아직 지평선 아래에 있어요.','Part of this figure is below the horizon.'):
      f.lowest<10?tr('지평선 가까이까지 트인 곳에서 찾아보세요.','Look for an open view of the horizon.'):
      tr('밝은 별을 찾아 노란 선을 따라가 보세요.','Find the bright anchor and trace the golden lines.');
  }
  function redraw(time,pin){
    cancel();
    if(!time){
      $('Status').textContent=tr('유효한 관측 시각을 선택해 주세요.','Choose a valid local date and time.');
      $('Time').value=civil(data.time,city[4]);return;
    }
    data=observe(time,city);slots=nightSlots(data);
    $('Time').value=civil(time,city[4]);$('Zone').textContent=city[4]+' · '+tr('선택한 현지 시각','Selected local time');
    $('Figure').replaceChildren();
    for(const f of data.groups)opt($('Figure'),name(f)+(f.main.alt<0?' ↓':''),f.id);
    select(data.groups.find(f=>f.id===pin)||data.groups[0]);
    const [peak,streamKo,streamEn]=showerSeason(time,city[4]);
    const dawnFirst=data.dawn&&(!data.dark||data.dawn<data.dark);
    const fields=[
      [tr('달','Moon'),names[Math.round(data.phase/45)%8]+' · '+data.lit+'% · '+where(data.moon)],
      [tr('다음 월출 / 월몰','Next rise / set'),stamp(data.rise)+' / '+stamp(data.set)],
      [tr('다음 달 위상','Next phase'),names[data.quarter*2]+' · '+stamp(data.nextPhase)],
      [tr('지평선 위 행성','Planets above horizon'),data.planets.map(p=>(ko?bodyKo[p.body]:p.body)+' · '+where(p)).join('\n')||'—'],
      dawnFirst?[tr('다음 새벽 / 어둠','Next dawn / dusk'),stamp(data.dawn)+' / '+stamp(data.dark)+' (−12°)']:
        [tr('다음 어둠 / 새벽','Next dusk / dawn'),stamp(data.dark)+' / '+stamp(data.dawn)+' (−12°)'],
      [tr('유성우 달력','Meteor season'),tr(streamKo+' 유성우 · '+peak.replace('-','월 ')+'일 무렵',streamEn+' · around '+peak+' (MM-DD)')]
    ];
    $('Almanac').replaceChildren();
    for(const [key,value] of fields){
      const row=document.createElement('div'),title=document.createElement('b'),detail=document.createElement('span');
      title.textContent=key;detail.textContent=value;row.append(title,detail);$('Almanac').append(row);
    }
  }
  for(const [i,c] of cities.entries())opt($('City'),c[lang],i);
  $('City').onchange=()=>{
    city=cities[+$('City').value]||city;
    if($('City').value!=='-1')$('City').options.length=cities.length;
    redraw(tonight(new Date(),city));
  };
  $('Time').onchange=()=>redraw(fromCivil($('Time').value,city[4]));
  $('Gps').onclick=()=>{
    cancel();
    const turn=generation;
    const failed=()=>{
      if(turn!==generation)return;
      $('Gps').disabled=false;
      $('Status').textContent=tr('위치를 찾지 못했어요. 도시를 직접 선택해 주세요.','Location unavailable. Choose a city instead.');
    };
    if(!navigator.geolocation)return failed();
    $('Status').textContent=tr('기기에서만 위치 확인 중…','Locating on this device…');
    $('Gps').disabled=true;
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(turn!==generation)return;
      city=['현 위치','Here',coords.latitude,coords.longitude,Intl.DateTimeFormat().resolvedOptions().timeZone];
      if($('City').options.length===cities.length)opt($('City'),city[lang],-1);
      $('City').value='-1';redraw(tonight(new Date(),city));
    },failed,{enableHighAccuracy:false,timeout:7500,maximumAge:60000});
  };
  $('Now').onclick=()=>redraw(new Date());
  $('Dusk').onclick=()=>redraw(tonight(new Date(),city));
  $('Jump').onclick=()=>{
    if(!best)return;
    redraw(best.when,focus.id);root.scrollTop=0;$('Figure').focus({preventScroll:true});
  };
  $('Figure').onchange=()=>{cancel();select(data.groups.find(f=>f.id===+$('Figure').value))};
  $('Theatre').onclick=()=>show(name(focus),plate(data.catalog,focus),focus);
  $('Card').onclick=()=>writeSkyCard($('Map'),name(focus),city[lang]+' · '+chartTime(data));
  $('Cloud').onclick=()=>request($('Cloud'),$('Forecast'),signal=>skyConditions(city,signal),rows=>{
    const now=Date.now();
    const best=rows.filter(r=>r.time>=now&&r.time<=now+86400000&&darkAt(new Date(r.time),city))
      .sort((a,b)=>a.cloud+a.rain-b.cloud-b.rain)[0];
    $('Forecast').textContent=best?tr('관측 후보 ','Try ')+stamp(new Date(best.time))+
      ' · '+tr('구름 ','cloud ')+best.cloud+'% · '+tr('강수 확률 ','rain ')+best.rain+'%':
      tr('어두운 시간대의 예보가 없어요.','No dark hours in this forecast.');
  });
  $('Ask').onsubmit=e=>{
    e.preventDefault();
    const q=$('Ask').elements.question.value.trim();
    if(!q||!ask)return;
    request($('Ask').querySelector('button'),$('Reply'),signal=>ask(name(focus),q,signal),
      message=>{$('Reply').textContent=message},23000);
  };
  for(const p of plates)opt($('Object'),p[lang],p[2]);
  function region(){
    const id=plates.find(p=>p[2]===$('Object').value)?.[3];
    const matching=id!==undefined&&id===focus.id;
    $('Region').textContent=(id===undefined?'':name(figures[id])+' · ')+
      (matching?tr('선택한 별자리 방향의 관측 기록이에요.','A view toward your selected figure.'):
        tr('NASA의 관측 기록을 골라보세요.','Explore NASA’s archive.'))+
      tr(' 사진 보기를 누르면 NASA에서 불러와요.',' Load image contacts NASA.');
  }
  $('Object').onchange=()=>{cancel();region()};
  $('Fetch').onclick=()=>request($('Fetch'),$('Photo'),signal=>skyRpc({
    jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'nasa_sky_plate',arguments:{id:$('Object').value}}
  },signal),reply=>{
    const p=reply.result?.structuredContent;
    if(!p)throw Error('Unavailable');
    const image=new Image(),a=document.createElement('a'),credit=document.createElement('small');
    image.alt=p.title;image.referrerPolicy='no-referrer';
    image.onerror=()=>image.remove();image.src=p.image;
    a.href=p.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent=p.title+' ↗';
    credit.textContent=p.credit.replace(/<[^>]*>/g,' ');
    $('Photo').replaceChildren(image,a,credit);
  });
  const groups=projectGroups(repos);
  for(const [i,g] of groups.entries())opt($('Topic'),g.label+' · '+g.items.length,i);
  let current=[],marks=[];
  function pick(i){
    const r=current[i];if(!r)return;
    $('Repo').value=String(i);
    $('RepoName').textContent=r.repo;
    $('Desc').textContent=[r.lang,'★ '+r.stars,r.desc?.slice(0,135)].filter(Boolean).join(' · ');
    marks=drawUniverse($('Network'),current,i);
  }
  function universe(reset){
    const g=groups[+$('Topic').value];
    if(!g)return;
    if(reset){
      $('Page').replaceChildren();$('Page').hidden=g.items.length<=12;
      for(let i=0;i<g.items.length;i+=12)opt($('Page'),(i+1)+' – '+Math.min(i+12,g.items.length),i);
    }
    const start=+$('Page').value;
    current=g.items.slice(start,start+12);
    $('Summary').textContent=tr('밝은 별부터 나열했어요. ','Brightest first. ')+(start+1)+' – '+(start+current.length)+' / '+g.items.length+tr('채',' houses');
    $('Repo').replaceChildren();$('Projects').replaceChildren();
    for(const [i,r] of current.entries()){
      opt($('Repo'),(i+1)+'. '+r.repo,i);
      const b=document.createElement('button');
      b.textContent=(i+1)+'. '+r.repo+' · ★ '+r.stars;
      b.onclick=()=>{pick(i);$('Repo').focus()};
      $('Projects').append(b);
    }
    pick(0);
  }
  $('Visit').onclick=()=>{const r=current[+$('Repo').value];if(r)walk(r)};
  $('Topic').onchange=()=>universe(true);
  $('Page').onchange=()=>universe(false);
  $('Repo').onchange=()=>pick(+$('Repo').value);
  $('Atlas').onclick=()=>writeSkyCard($('Network'),groups[+$('Topic').value].label.slice(0,29),'GitHub · '+current.length+' ✦');
  $('Network').onclick=e=>{
    const box=$('Network').getBoundingClientRect();
    const i=marks.findIndex(([x,y])=>Math.hypot(x-e.offsetX/box.width*900,y-e.offsetY/box.height*900)<64);
    if(i>=0)pick(i);
  };
  const buttons=host.querySelectorAll('nav button');
  for(const [i,b] of buttons.entries())b.onclick=()=>{
    cancel();
    for(const row of buttons)row.setAttribute('aria-pressed',String(row===b));
    $('Tonight').hidden=i!==0;$('Album').hidden=i!==1;$('Universe').hidden=i!==2;notebook.hidden=i!==3;
    if(i===1){
      // For an asterism, prefer a region containing one of its stars. If no
      // linked plate is available, offer another figure above this horizon.
      const target=focus.id===19?4:focus.id===20?0:focus.id;
      const linked=plates.find(p=>p[3]===target);
      const first=data.groups.find(f=>f.main.alt>0&&plates.some(p=>p[3]===f.id));
      $('Object').value=(linked||plates.find(p=>p[3]===first?.id)||plates[0])[2];
      region();
    }
    if(i===2){
      if(groups.length)universe(true);
      else $('Summary').textContent=tr('아직 관측할 저장소가 없어요.','No repositories available.');
      $('Network').parentElement.hidden=!groups.length;
    }
    root.scrollTop=0;
  };
  redraw(tonight(new Date(),city));
  return ()=>{
    if(disposed)return;
    disposed=true;cancel();city=null;data=null;focus=null;slots=null;best=null;
    for(const c of host.querySelectorAll('canvas'))c.width=c.height=1;
    root.replaceChildren(...notebook.childNodes);
  };
}
export function projectGroups(repos){
  const map=new Map();
  for(const r of repos.filter(r=>r.repo&&!r._isLibrary)){
    const tags=[r.lang,...(Array.isArray(r.topics)?r.topics.map(s=>'#'+s):[])].filter(Boolean);
    for(const label of new Set(tags)){
      if(!map.has(label))map.set(label,[]);
      map.get(label).push(r);
    }
  }
  return [...map].map(([label,items])=>({label,items:items.sort((a,b)=>b.stars-a.stars)}))
    .sort((a,b)=>b.items.length-a.items.length||a.label.localeCompare(b.label));
}
