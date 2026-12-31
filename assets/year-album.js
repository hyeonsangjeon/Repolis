import {capsule,firstLetter,koreanDay} from './year-book.js?v=1';
import {supperCanStart,supperLocal,supperLive} from './year-supper.js?v=1';

const scenes=['tree','lanterns','dawn'];
const people={remi:['레미','Rémi'],rin:['린','Rin'],nari:['나리','Nari'],vega:['베가','Vega']};
const cover='<svg viewBox="0 0 520 125" aria-hidden="true" preserveAspectRatio="xMaxYMax slice">'+
  '<defs><linearGradient id="yEvening" x2="0" y2="1"><stop stop-color="#122942"/><stop offset=".56" stop-color="#29606a"/><stop offset="1" stop-color="#f6a073"/></linearGradient>'+
  '<g id="yTown"><path d="M0 34V15l13-10 13 10v19h3V10L41 0l11 10v24h5V17L66 9l9 8v17" fill="#142e3c"/><path d="m-2 16 15-12 15 12m-1-5L41-1l13 12m1 7 11-10 11 10" fill="none" stroke="#f4ded1" stroke-width="3"/><path stroke-width="4" stroke="#ffce69" d="M9 18v5m8-5v5m19-11v5m9-5v5m-9 5v5m9-5v5m19-7v6"/></g>'+
  '<g id="yLantern"><path fill="#ff9851" d="M-5 4 Q-8-6 0-7 T5 4L2 7h-4Z"/><path fill="#ffe29d" d="M-2 6Q-5-6 0-6T2 6Z"/><path stroke="#963e32" stroke-width="2" d="M-3 6h6"/></g></defs>'+
  '<path fill="url(#yEvening)" d="M0 0h520v125H0z"/><path fill="#ffe4a7" d="M399 16a23 23 0 1 0 29 27 21 21 0 0 1-29-27"/>'+
  '<path fill="#456078" d="m0 85 80 13 50-8 45 9 77-23 47 11 65-30 60 30 65-23 31 10v51H0z"/>'+
  '<path fill="#204759" d="m0 95 68 11 70-8 72 15 92-34 56 19 83-31 79 27v31H0z"/>'+
  '<g fill="#ffe6ad"><path d="m311 27 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm145 15 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/><circle cx="274" cy="18" r="1.4"/><circle cx="432" cy="23" r="1"/><circle cx="363" cy="34" r="1.5"/><circle cx="257" cy="64" r="1.8"/></g>'+
  '<use href="#yLantern" transform="translate(336 52) scale(1.55)"/><use href="#yLantern" transform="translate(437 63)"/><use href="#yLantern" transform="translate(354 17) scale(.62)"/><use href="#yLantern" transform="translate(282 54) scale(.78)"/>'+
  '<use href="#yTown" transform="translate(251 106) scale(.58)"/><use href="#yTown" transform="translate(305 93)"/><use href="#yTown" transform="translate(390 102) scale(.74)"/><use href="#yTown" transform="translate(455 85) scale(1.3)"/>'+
  '<path fill="#142e3c" d="M0 115q165-10 280 4t240-8v16H0Z"/></svg>';

function node(tag,text,cls){
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  if(cls)el.className=cls;
  return el;
}
function button(text,handler,cls){
  const el=node('button',text,cls);el.type='button';el.onclick=handler;return el;
}
export function mountYearAlbum({dialog,now,language,readBook,friends,play,endpoint,closeInput}){
  let ko=true,tab=0,summary,page,nav,request=null,supper=null,yearKey='',draft='',message='',printing=false;
  let canInvite=false,lastCheck=-1,letterDay='';
  const photos=Object.create(null);
  let storage;
  try{storage=window.localStorage;}catch{}
  const note=capsule(storage,now);
  const tr=(k,e)=>ko?k:e;
  function clearPhotos(){
    for(const mode of scenes){
      const cv=photos[mode];if(cv){cv.width=cv.height=0;delete photos[mode];}
    }
  }
  function photo(mode,source){
    if(!scenes.includes(mode)||!source.width||!source.height)return;
    const cv=photos[mode]||document.createElement('canvas');
    const scale=Math.min(1,960/Math.max(source.width,source.height));
    cv.width=Math.max(1,Math.round(source.width*scale));cv.height=Math.max(1,Math.round(source.height*scale));
    const ctx=cv.getContext('2d');
    if(ctx){ctx.drawImage(source,0,0,cv.width,cv.height);photos[mode]=cv;}
  }
  function cancel(){request?.abort();request=null;}
  function close(){
    cancel();draft='';dialog.close();closeInput();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('close',()=>{if(!dialog.open){page?.replaceChildren();dialog.replaceChildren();page=nav=null;}});
  window.addEventListener('pagehide',()=>{if(dialog.open)close();clearPhotos();message='';});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&request){cancel();render();}});
  function open(index=0){
    if(dialog.open)return;
    ko=language()==='ko';
    summary=readBook();
    if(yearKey!==summary.year){if(yearKey)clearPhotos();supper=null;yearKey=summary.year;}
    tab=index;
    const card=node('section'),head=node('header');
    head.innerHTML=cover;
    const title=node('h2',tr('마을 연감','Town Album'));title.id='yearTitle';
    head.append(node('small','✦   '+summary.year+'   /   '+(summary.year+1)),title);
    const x=button('×',close,'yClose');x.ariaLabel=tr('닫기','Close');head.append(x);
    nav=node('nav');page=node('div',undefined,'yPage');
    page.tabIndex=-1;
    tr(['올해의 집','송년회','편지함','사진첩'],['Houses','Supper','Letters','Prints']).forEach((text,i)=>{
      nav.append(button(text,()=>{tab=i;render();}));
    });
    card.append(head,nav,page);dialog.replaceChildren(card);render();
    dialog.showModal();
  }
  function render(){
    [...nav.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(tab===i)));
    page.replaceChildren();page.scrollTop=0;
    [houses,dinner,letters,prints][tab]();
  }
  function title(k,e){page.append(node('h3',tr(k,e)));}
  function hint(k,e){page.append(node('p',tr(k,e),'yHint'));}
  function watch(mode){
    close();
    if(!play(mode,summary))open(tab);
  }
  function chapters(){
    const strip=node('div',undefined,'yStrip');
    const labels=tr(['세계수','자정 등불','첫 일출'],['Tree','Midnight','Dawn']);
    scenes.forEach((mode,i)=>{
      const btn=button('',()=>watch(mode));btn.dataset.shot=mode;
      if(photos[mode])btn.append(photos[mode]);
      else btn.append(node('span',['❧','✧','☼'][i]));
      btn.append(node('b',labels[i]));strip.append(btn);
    });
    page.append(strip);
  }
  function houses(){
    const {count,months,quiet,house}=summary;
    title(count+'채의 집이 마을에 왔어요',count+(count===1?' house joined the town':' houses joined the town'));
    const graph=node('div',undefined,'yGraph');
    const max=Math.max(...months,1);
    months.forEach((n,i)=>{
      const bar=node('div');bar.append(node('b',n||'·'),node('i'),node('small',i+1));
      bar.children[1].style.height=2+Math.round(37*n/max)+'px';graph.append(bar);
    });
    page.append(graph);
    hint('현재 마을에 남은 공개 저장소를 만든 달별로 모았어요. 한국 시간 기준이에요.',
      'Public houses still here, by month created in Korea time.');
    if(house){
      const story=node('blockquote');
      story.append(node('strong',house.repo),node('div',tr('별이 없어도 복제 기록이 남은 '+quiet+'채 중 한 곳이에요.',
        'One of '+quiet+' houses with clone activity and no stars.')));
      page.append(story);
    }
    page.append(button(tr('▶　한 해를 따라 걷기','▶　Walk through the year'),()=>watch('all'),'yPrimary'));
    chapters();
    hint('장면을 보면 사진첩에 담겨요. 화면을 누르면 산책을 마쳐요.','Watch a scene to keep its photo. Tap to end your walk.');
  }
  function lines(turns){
    for(const {id,line} of turns){
      const row=node('p',undefined,'yVoice');row.dataset.id=id;
      row.append(node('b',people[id][ko?0:1]),node('span',line));page.append(row);
    }
  }
  function dinner(){
    title('올해의 마지막 식탁','A year-end supper');
    const result=supper?.ko===ko?supper:null;
    lines(result?.turns||supperLocal(summary,ko));
    hint('레미는 현재 공개 기록을 읽어요. 복제 수는 연간 합계나 사람 수를 뜻하지 않아요.',
      'Rémi reads the current public snapshot. Clones measure operations, without a yearly or unique-person total.');
    const live=result?.live;
    const status=node('p',request?tr('세 친구가 이야기를 나누고 있어요…','The friends are talking…'):live?
      tr('린 · 나리 · 베가  ✦  Foundry 대화','Rin, Nari & Vega  ✦  Foundry'):
      result?tr('연결이 닿지 않아 마을 대본을 읽어요.','Offline · Reading the town script'):
      tr('마을 대본','Town script'),'yStatus');status.role='status';page.append(status);
    const url=endpoint();
    canInvite=!request&&supperCanStart({summary,endpoint:url});
    if(canInvite){
      page.append(button(tr('Foundry로 세 친구 초대하기','Invite three friends via Foundry'),async()=>{
        const ctrl=request=new AbortController();render();
        const result=await supperLive({summary,ko,endpoint:url,signal:ctrl.signal});
        if(request!==ctrl||!dialog.open)return;
        request=null;supper={...result,ko};if(tab===1)render();
      },'yPrimary'));
      hint('페이지당 한 번, 장면과 언어만 전송해요.','Once per page. Only the scene and language are sent.');
    }
  }
  function letters(){
    letterDay=koreanDay(now());
    const next=summary.year+1,state=note.read();
    title('미래의 나에게','For my future self');
    hint('이 브라우저에 평문으로 한 통만 보관해요. 사이트 데이터를 지우면 사라져요. 다른 곳에 보내지 않아요.',
      'One plain text letter on this browser only. Clearing site data erases it.');
    const error=node('p',undefined,'yHint');error.role='alert';
    const failed=()=>{error.textContent=tr('저장 공간을 확인해 주세요.','Please check browser storage.');};
    if(state.state==='empty'){
      const input=node('textarea');input.placeholder=tr('내년 이맘때, 꼭 들려주고 싶은 이야기…','A thought for this time next year…');
      input.ariaLabel=tr('타임캡슐 편지','Time capsule letter');input.maxLength=240;input.rows=3;input.value=draft;
      const save=button(tr(next+'.12.31에 열도록 봉인하기','Seal until Dec 31, '+next),()=>{
        if(note.seal(input.value)){draft='';render();}else failed();
      },'yPrimary');
      input.oninput=()=>{draft=input.value;save.disabled=!draft.trim();};input.oninput();
      page.append(input,save);
    }else if(state.state==='unavailable')failed();
    else{
      if(state.state==='ready')page.append(node('blockquote',state.text));
      else if(state.state==='sealed')page.append(node('blockquote','✉　'+state.opens+tr('에 열려요 · 한국 시간',' · Opens at midnight KST')));
      else hint('편지를 읽을 수 없어요.','The stored letter could not be read.');
      const del=button(tr('편지 지우기','Delete letter'),()=>{
        if(!window.confirm(tr('이 편지를 영구히 지울까요?','Delete this letter permanently?')))return;
        if(note.erase())render();else failed();
      });page.append(del);
    }
    page.append(error);
    const letter=firstLetter(friends(),ko,now());
    title(next+'년 첫 편지',next+' · The first letter');
    if(now()<Date.UTC(next,0,1,-9))hint('새해 인사 미리 보기','A peek at New Year’s mail');
    lines(letter.greetings);
  }
  function prints(){
    title('새해 산책 사진첩','A New Year walk');
    chapters();
    hint('사진은 지금 탭에서만 남아요. 빈 자리는 마을 그림으로 채울게요.',
      'Photos stay in this tab. A town illustration fills any empty frame.');
    const input=node('input');input.placeholder=tr('사진에 남길 한 줄 (선택)','Add a line to the print (optional)');
    input.maxLength=60;input.ariaLabel=input.placeholder;input.value=message;input.oninput=()=>{message=input.value;};
    page.append(input);
    const response=node('p',undefined,'yHint');response.role='status';
    for(const postcard of [false,true]){
      const text=postcard?tr('새해 엽서 저장','Save postcard'):tr('연감 저장','Save yearbook');
      page.append(button(text+'  ↓ PNG',async()=>{
        if(printing)return;
        printing=true;
        let cv;
        try{
          const {yearPrint}=await import('./year-prints.js?v=1');
          if(!dialog.open||tab!==3)return;
          cv=yearPrint({summary,ko,photos,postcard,message:message.trim()});
          const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
          if(!dialog.open||tab!==3)return;
          if(!blob)throw Error('Print unavailable');
          const link=node('a'),url=URL.createObjectURL(blob);
          link.href=url;link.download=(postcard?'first-light-'+(summary.year+1):'town-album-'+summary.year)+'.png';
          setTimeout(()=>URL.revokeObjectURL(url),30000);link.click();
        }catch{response.textContent=tr('사진을 저장하지 못했어요.','Unable to save this picture.');}
        finally{if(cv)cv.width=cv.height=0;printing=false;}
      },postcard?'ySecondary':'yPrimary'));
    }
    page.append(response);
  }
  // NPC settings may arrive after the visitor opens the supper tab.
  // Use the existing outdoor tick. Never replace an active editor.
  function tick(ms){
    const second=Math.floor(ms/1000);
    if(!dialog.open||second===lastCheck)return;
    lastCheck=second;
    if(tab===1&&!request&&canInvite!==supperCanStart({summary,endpoint:endpoint()}))render();
    if(tab===2&&letterDay!==koreanDay(ms)&&document.activeElement?.tagName!=='TEXTAREA')render();
  }
  return {open,photo,close,tick};
}
