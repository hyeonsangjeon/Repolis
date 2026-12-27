import {seoulDay} from './lantern-protocol.js?v=1';
import {cardCaption,captionLimit} from './mail-card.js?v=3';
import {weeklyJournal,games,kinds,weekSlots,jpeg} from './lantern-journal.js?v=2';
export {clearLanternAlbum} from './lantern-journal.js?v=2';

function framePhoto(source){
  if(!source?.width||!source.height)return '';
  const photo=document.createElement('canvas');
  try{
    for(const [max,quality] of [[960,.86],[720,.76],[480,.66]]){
      const scale=Math.min(1,max/Math.max(source.width,source.height));
      photo.width=Math.max(1,Math.round(source.width*scale));
      photo.height=Math.max(1,Math.round(source.height*scale));
      const ctx=photo.getContext('2d',{alpha:false});
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(source,0,0,photo.width,photo.height);
      const data=photo.toDataURL('image/jpeg',quality);
      if(jpeg(data))return data;
    }
  }catch{/* A lost or unreadable frame must never overwrite an earlier shot. */}
  finally{photo.width=photo.height=1;}
  return '';
}

const dayAt=(week,i)=>new Date(Date.parse(week)+86400000*i).toISOString().slice(0,10);
const colors=['#ea6d53','#e4a036','#2ab69b','#e87cb1','#41aadd','#ed8150','#e0b335'];
const serif='Georgia,AppleMyungjo,Batang,"Noto Serif KR",serif';
const sans='"Apple SD Gothic Neo","Malgun Gothic",Arial,sans-serif';
const navy='#18355a',gold='#d9993e',paper='#fff4ce';
const daysOfWeek=ko=>ko?['월','화','수','목','금','토','일']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function stamp(ctx,x,y,size,color,symbol,jump=false){
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  ctx.lineWidth=2;ctx.strokeStyle='#ffdea0';ctx.fillStyle='#ffdc8a';
  ctx.beginPath();ctx.arc(0,-27,9,Math.PI,Math.PI*2);ctx.stroke();
  ctx.fillRect(-14,-29,28,11);ctx.fillRect(-14,20,28,9);
  ctx.beginPath();ctx.ellipse(0,0,25,25,0,0,2*Math.PI);
  ctx.fillStyle=color;ctx.fill();ctx.stroke();
  ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,28);ctx.lineTo(0,42);ctx.stroke();
  ctx.beginPath();ctx.arc(0,36,3,0,2*Math.PI);ctx.fillStyle='#ffd678';ctx.fill();
  ctx.fillStyle=paper;ctx.beginPath();
  if(jump){
    ctx.lineWidth=4;ctx.strokeStyle=paper;ctx.moveTo(-16,7);
    if(symbol){ctx.quadraticCurveTo(-8,-17,0,7);ctx.quadraticCurveTo(8,-17,16,7);}
    else ctx.quadraticCurveTo(0,-24,16,7);
    ctx.stroke();ctx.beginPath();
  }else if(symbol===0){
    ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(6,-3,13,0,Math.PI*2);
  }else if(symbol===1){
    for(let j=0;j<10;j++){
      const r=j%2?7:16,a=j*Math.PI/5;
      ctx.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
    }
  }else{
    ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.beginPath();
    for(let j=0;j<8;j++){
      ctx.rotate(Math.PI/4);ctx.moveTo(0,13);ctx.lineTo(0,17);
    }
    ctx.strokeStyle=paper;ctx.lineWidth=3;ctx.stroke();ctx.beginPath();
  }
  ctx.fill();ctx.restore();
}
function fit(ctx,image,x,y,w,h,crop=false){
  // Only miniatures are centre-cropped. The postcard keeps the complete frame.
  // The same image is also mounted as a tiny button thumbnail. Its CSS size
  // must never influence either the preview or the exported print.
  const scale=(crop?Math.max:Math.min)(w/image.naturalWidth,h/image.naturalHeight);
  const dw=scale*image.naturalWidth,dh=scale*image.naturalHeight;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.drawImage(image,x+(w-dw)*.5,y+(h-dh)*.5,dw,dh);
  ctx.restore();
}
export function printFormat(hero){
  const portrait=Boolean(hero&&hero.naturalHeight>hero.naturalWidth*1.12);
  return portrait?{portrait,width:1000,height:1540}:{portrait,width:1500,height:1100};
}
// A folded week of seven snapshots. The print uses the same composition as
// the preview, at a higher resolution, without touching the 3D render target.
function paintWeek(canvas,{week,days,images,selected,ko,caption,houseNames},preview){
  const day=days[selected],hero=images[selected];
  const {portrait,width:printWidth,height:printHeight}=printFormat(hero);
  const scale=preview?.5:1;
  const width=printWidth*scale,height=printHeight*scale;
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  if(preview)canvas.dataset.aspect=portrait?'portrait':'wide';
  const ctx=canvas.getContext('2d',{alpha:false});
  const page=portrait?2310:1100,field=page-454;
  ctx.save();ctx.scale(width/1500,height/page);
  ctx.imageSmoothingQuality='high';
  const text=(s,font,x,y,width,color=navy,align='center')=>{
    ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.fillText(s,x,y,width);
  };
  const rect=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const outline=(color,x,y,w,h,n=2)=>{ctx.strokeStyle=color;ctx.lineWidth=n;ctx.strokeRect(x,y,w,h);};
  const stock=ctx.createLinearGradient(0,0,1500,page);
  stock.addColorStop(0,'#f8e3bb');stock.addColorStop(.5,'#fffae9');stock.addColorStop(1,'#fbe7bf');
  rect(stock,0,0,1500,page);
  outline(gold,17,17,1466,page-34);
  text('REPOLIS   ✦   PETITE VENISE','bold 25px Georgia',48,54,445,'#804022','left');
  text(ko?'일곱 밤의 등불 축제':'THE LANTERN RELAY','bold 31px '+serif,750,54,430);
  text(week+'   —   '+dayAt(week,6),'bold 25px Georgia',1452,54,370,'#804022','right');

  const sky=ctx.createLinearGradient(0,90,0,90+field);
  for(const [n,c] of [[0,'#132347'],[.4,'#534675'],[.78,'#ee9c80'],[.8,'#59648d'],[1,'#183354']])sky.addColorStop(n,c);
  rect(sky,48,90,1404,field);
  for(let i=0;i<240;i++){
    const x=66+i*349%1368,y=107+(i*i*51%470)*field/646;
    if(i%9===0)text('✦',22+'px Georgia',x,y,22,'#ffe698');
    else rect('#fff8c6aa',x,y,3,3);
  }
  ctx.save();ctx.translate(0,field-646);
  for(let i=0;i<27;i++){
    const x=48+i*52,h=50+i*33%91;
    rect('#153756',x,612-h,52,h);
    ctx.fillStyle='#153756';ctx.beginPath();ctx.moveTo(x,613-h);ctx.lineTo(x+26,578-h);ctx.lineTo(x+52,613-h);ctx.fill();
    for(let j=0;j<3;j++){
      rect('#ffc674',x+7+j*14,638-h,7,12);
      rect('#ffcf8277',x+7+j*13,630+(i+j)*13%89,13,3);
    }
  }
  ctx.restore();
  const w=hero?Math.min(1404,field*hero.naturalWidth/hero.naturalHeight):850;
  const margin=(1404-w)/2;
  // Hang each lantern fully inside the remaining sky beside a photograph.
  const count=margin>=240?3:margin>=130?2:margin>=75?1:0;
  for(let i=0;i<count;i++)for(const side of [-1,1]){
    const x=750+side*(w/2+margin*(i+.5)/count),y=90+field*([.18,.43,.28][i]+side*.035);
    const size=Math.min(2.3,margin/count/64);
    ctx.strokeStyle='#ffe489';ctx.beginPath();ctx.moveTo(x,90);ctx.lineTo(x,y-size*30);ctx.stroke();
    stamp(ctx,x,y,size,colors[(i+side+selected+7)%7],day.signal?.[i]??i,day.house===1);
  }
  if(hero){
    const h=Math.min(field,1404*hero.naturalHeight/hero.naturalWidth);
    fit(ctx,hero,48,90,1404,field);
    outline('#fff2c9',750-w/2,90+(field-h)/2,w,h,4);
  }else{
    const mark=day.signal;
    for(let i=0;i<3;i++)stamp(ctx,548+202*i,248+(i%2)*56,2.2,colors[(i+selected)%7],mark?.[i]??i,day.house===1);
    text(houseNames?.[day.house]||(ko?'별빛 이어달리기':'A relay of lanterns'),
      'bold 63px '+serif,750,427,870,paper);
  }
  outline('#bd873c',44,86,1412,field+8,3);
  ctx.translate(0,field-646);
  for(let i=0;i<7;i++){
    const x=50+201*i,photo=images[i],d=days[i],present=photo||d.events.length;
    rect(present?navy:'#ecdcbc',x,768,192,167);
    if(photo)fit(ctx,photo,x+6,774,180,115,true);
    else if(present)stamp(ctx,x+96,831,1.18,colors[i],d.signal?.[1]??(i%3),d.house===1);
    else text('✧','50px Georgia',x+96,831,70,'#b8915e');
    text(daysOfWeek(ko)[i]+'  '+dayAt(week,i).slice(-2),'bold 28px '+sans,x+96,910,140,present?paper:'#815932');
    if(i===selected)outline(gold,x-2,766,196,171,5);
  }
  text(caption,'bold 49px '+serif,750,1006,1300,navy);
  text('✦','45px Georgia',82,1006,58,gold);text('✦','45px Georgia',1418,1006,58,gold);
  ctx.restore();
}

// Feed exactly the same filtered photos to the cover and the filmstrip.
// The paper lantern illustration takes over when a photo is left out.
export function printPhotos(images,omitted){
  return weekSlots.map(i=>omitted.has(i)?null:images[i]||null);
}

export function createLanternAlbum({lang,storage,houseNames=[]}){
  const ko=lang==='ko',L=(k,e)=>ko?k:e;
  const journal=weeklyJournal(storage);
  const notes=L(['물빛 놀이터','등불 출발','수문 통과','등불 도착','별고래 행진'],
    ['Lagoon Games','Sent','Sluice cleared','Delivered','Parade']);
  const gameNames=L(['낚시','노 젓기','새 찾기','별자리','달 모양'],['Fishing','Rowing','Birds','Stars','Moon']);
  let active=null;
  function capture(source,now=Date.now()){
    const ok=journal.keep(now,framePhoto(source));
    active?.captured(ok);return ok;
  }
  function hasToday(now=Date.now()){
    const {week,today}=journal.read(now);
    return Boolean(journal.picture(week,today));
  }
  function clear(){journal.clear();active?.reset();}
  function dispose(){active?.unmount();}
  function mount({root,onClose,onPhoto}){
    dispose();
    let book,selected,images=[],revision=0,ready=false,printing=false,awaiting=false,confirm='',closed=false;
    let past=false,day,omitted;
    // Two transient sets, never persisted. Switching weeks keeps print choices
    // separate without retaining a second set of decoded photographs.
    const drafts=new Map();
    const controller=new AbortController(),signal=controller.signal;
    const add=(parent,tag,cls,text)=>{
      const e=document.createElement(tag);e.className=cls;
      if(text)e.textContent=text;
      parent.append(e);return e;
    };
    const control=(parent,id,title,fn)=>{
      const b=add(parent,'button','',title);
      b.type='button';b.dataset.album=id;b.addEventListener('click',fn,{signal});return b;
    };
    root.replaceChildren();
    const card=add(root,'section','lanternJournal');
    card.setAttribute('aria-label',L('일주일 사진첩','Weekly album'));
    const header=add(card,'header','');
    const back=control(header,'back','‹',()=>{unmount();onClose();});
    back.setAttribute('aria-label',L('돌아가기','Back'));
    add(header,'h2','',L('일곱 밤의 사진첩','Seven nights'));
    const lead=add(card,'div','journalBody');
    const photo=add(lead,'canvas','journalPreview');
    photo.width=750;photo.height=550;
    photo.setAttribute('role','img');
    const tools=add(lead,'div','journalTools');
    const weeks=add(tools,'nav','journalWeeks');weeks.setAttribute('aria-label',L('사진첩 주간 선택','Choose a week'));
    const prior=control(weeks,'previous',L('지난주 · 인화만','Last week · Print only'),()=>switchTo(true));
    const current=control(weeks,'current',L('이번 주','This week'),()=>switchTo(false));
    const range=add(tools,'p','journalRange');
    const picking=add(tools,'div','journalPicking');
    const choose=L('표지로 쓸 날을 골라요','Choose a cover day');
    add(picking,'strong','',choose);
    const tally=add(picking,'span','');
    const tabs=add(tools,'nav','journalTabs');tabs.setAttribute('aria-label',choose);
    const days=weekSlots.map(i=>control(tabs,'day-'+i,daysOfWeek(ko)[i],()=>{
      if(chooseToday())return;
      selected=i;confirm='';status.textContent='';sync();
    }));
    tabs.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!ready)return;
      const from=days.indexOf(e.target);
      if(from===-1)return;
      const n=book.today+1;
      const to={ArrowLeft:(from+n-1)%n,ArrowRight:(from+1)%n,Home:0,End:n-1}[e.key];
      if(!Number.isInteger(to))return;
      e.preventDefault();days[to].click();days[to].focus();
    },{signal});
    const summary=add(tools,'p','journalSummary');summary.setAttribute('aria-live','polite');
    const choice=add(tools,'div','journalChoice');
    const include=control(choice,'include',L('엽서에 이 사진 담기','Include this photo'),()=>{
      if(chooseToday()||!images[selected])return;
      if(omitted.has(selected))omitted.delete(selected);
      else omitted.add(selected);
      confirm='';
      status.textContent=omitted.has(selected)?
        L('사진첩에만 남기고 엽서에는 등불을 그렸어요.','Kept in the album. A lantern replaces it on the card.'):'';
      sync();
    });
    const edit=add(tools,'label','journalEdit');
    const input=add(edit,'input','');input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=512;
    input.setAttribute('aria-label',L('주간 엽서 문구','Weekly postcard message'));
    input.placeholder=L('한 주의 불빛을 모았어요.','A week of little lights.');
    const count=add(edit,'span','');
    const actions=add(tools,'div','journalActions');
    const take=control(actions,'photo','',()=>{
      if(past||chooseToday())return;
      if(images[book.today]&&confirm!=='retake'){
        confirm='retake';sync();
        status.textContent=L('다시 누르면 오늘 사진이 바뀌어요.','Tap again to replace today’s photo.');return;
      }
      awaiting=true;confirm='';sync();
      status.textContent=L('풍경을 담는 중…','Capturing the view…');
      try{if(onPhoto()===false&&awaiting)captured(false);}catch{captured(false);}
    });
    const save=control(actions,'save',L('주간 엽서 저장','Save postcard'),print);
    const remove=control(choice,'forget','',()=>{
      if(past||chooseToday())return;
      if(confirm!=='erase'){
        confirm='erase';sync();status.textContent=L('다시 누르면 이 사진을 지워요.','Tap again to remove this photo.');return;
      }
      journal.forget(book.week,selected);
      omitted.delete(selected);
      confirm='';reload(selected);
      status.textContent=L('사진을 지웠어요.','Photo removed.');
    });
    const status=add(tools,'p','journalStatus');status.setAttribute('role','status');
    const policy=add(tools,'p','journalPolicy');
    input.addEventListener('input',()=>{confirm='';status.textContent='';sync();},{signal});
    input.addEventListener('keydown',e=>{
      if(e.isComposing||e.keyCode===229||e.key!=='Enter')return;
      e.preventDefault();if(!save.disabled)save.focus({preventScroll:true});
    },{signal});
    card.addEventListener('keydown',e=>{
      if(e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target!==input)e.preventDefault();
    },{signal});
    function chooseToday(){
      if(seoulDay(Date.now())===day)return false;
      reload(undefined,false);status.textContent=L('날짜가 바뀌었어요.','A new day has begun.');return true;
    }
    function switchTo(previous){
      if(past===previous||chooseToday()||!ready||printing||awaiting)return;
      drafts.get(book.week).cover=selected;
      status.textContent='';
      reload(undefined,previous);
    }
    function paint(canvas){
      paintWeek(canvas,{...book,images:printPhotos(images,omitted),selected,ko,houseNames,
        caption:cardCaption(input.value).text||input.placeholder},canvas===photo);
    }
    function sync(){
      const {valid,count:n}=cardCaption(input.value);
      const d=book.days[selected],date=dayAt(book.week,selected);
      const dayLabels=[houseNames[d.house],...d.events.map(k=>notes[kinds.indexOf(k)]),...d.games.map(k=>gameNames[games.indexOf(k)])].filter(Boolean);
      const present=images[selected];
      const busy=!ready||printing||awaiting;
      const printed=printPhotos(images,omitted).filter(Boolean).length;
      const total=images.filter(Boolean).length;
      prior.setAttribute('aria-pressed',String(past));
      current.setAttribute('aria-pressed',String(!past));
      prior.disabled=current.disabled=printing||awaiting;
      range.textContent=book.week+' – '+dayAt(book.week,6)+' · KST';
      photo.setAttribute('aria-label',L('엽서 미리보기 · 표지 ','Postcard preview · Cover ')+date);
      tally.textContent=total?L('인화할 사진 '+printed+'/'+total,printed+'/'+total+' photos'):'';
      days.forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(selected===i));
        const hidden=images[i]&&omitted.has(i);
        b.setAttribute('aria-label',dayAt(book.week,i)+(hidden?L(' · 사진 제외',' · Photo excluded'):images[i]?L(' · 사진 포함',' · Photo included'):''));
        b.classList.toggle('journalOmitted',Boolean(hidden));
        b.dataset.mark=images[i]?'photo':book.days[i].events.length?'event':'';
        b.disabled=busy||i>book.today;
      });
      summary.textContent=date.slice(5).replace('-','.')+' · '+(dayLabels.join(' · ')||
        (present?L('그날의 풍경','A keepsake'):L('이날은 등불 그림을 담아요.','This day has an illustrated cover.')));
      input.setAttribute('aria-invalid',String(!valid));count.textContent=n+'/'+captionLimit;
      if(!valid)status.textContent=L('문구를 32자 이내로 줄여 주세요.','Use up to 32 characters.');
      save.disabled=!valid||busy;
      choice.hidden=!present;
      include.setAttribute('aria-pressed',String(!omitted.has(selected)));
      include.disabled=busy||!present;
      remove.hidden=take.hidden=past;
      actions.classList.toggle('journalPrintOnly',past);
      take.disabled=past||busy;
      remove.disabled=past||busy||!present;
      remove.textContent=confirm==='erase'?L('삭제 확인','Confirm removal'):L('이 사진 지우기','Remove photo');
      take.textContent=confirm==='retake'?L('사진 교체','Replace photo'):images[book.today]?L('다시 찍기','Retake'):L('오늘 사진 찍기','Take photo');
      policy.textContent=journal.ephemeral?
        L('저장 공간이 부족해요. 탭을 닫기 전에 엽서를 저장해 주세요.','Storage is limited. Save a postcard before closing this tab.'):
        L('이 기기에 이번 주와 지난주 사진을 하루 한 장씩 보관해요. 문구는 저장하지 않아요.',
          'One photo a day, on this device for this week and last. Messages aren’t saved.');
      if(ready)paint(photo);
    }
    function reload(index,previous=false){
      const ticket=++revision;
      ready=false;images=[];confirm='';
      const now=Date.now(),live=journal.read(now),archive=journal.read(now,true);
      day=seoulDay(now);
      past=Boolean(previous&&archive);
      weeks.hidden=!archive;
      book=past?archive:live;
      for(const week of drafts.keys())if(week!==live.week&&week!==archive?.week)drafts.delete(week);
      if(!drafts.has(book.week))drafts.set(book.week,{omitted:new Set()});
      const draft=drafts.get(book.week);
      omitted=draft.omitted;
      const cover=index??draft.cover;
      selected=cover??book.today;
      days.forEach(b=>b.querySelector('img')?.remove());
      photo.getContext('2d',{alpha:false}).clearRect(0,0,photo.width,photo.height);
      sync();
      const loads=weekSlots.map(async i=>{
        const src=journal.picture(book.week,i);
        if(!src)return null;
        const im=new Image();im.src=src;
        try{await im.decode();}catch{return null;}
        return Math.max(im.naturalWidth,im.naturalHeight)<=960?im:null;
      });
      Promise.all(loads).then(decoded=>{
        if(closed||ticket!==revision)return;
        images=decoded;
        const latest=images.findLastIndex(Boolean);
        if(cover===undefined&&latest!==-1)selected=latest;
        else if(cover===undefined&&past){
          const marked=book.days.findLastIndex(d=>d.events.length);
          if(marked!==-1)selected=marked;
        }
        tabs.classList.toggle('journalFilm',latest!==-1);
        images.forEach((image,i)=>{
          if(!image)return;
          image.alt='';image.draggable=false;days[i].prepend(image);
        });
        ready=true;sync();
      });
    }
    function captured(ok){
      awaiting=false;
      const {today}=journal.read(Date.now());
      if(ok)omitted.delete(today);
      reload(today);
      status.textContent=ok?L('오늘의 풍경을 담았어요.','Saved today’s view.'):L('풍경을 다시 담아 주세요.','Please try the photo again.');
    }
    function print(){
      if(chooseToday()||save.disabled)return;
      const print=document.createElement('canvas');
      printing=true;sync();
      const version=revision;
      status.textContent=L('인화 중…','Printing…');
      function done(blob){
        print.width=print.height=1;
        if(closed)return;
        printing=false;sync();
        if(version!==revision)return;
        if(!blob){status.textContent=L('다시 저장해 주세요.','Please try saving again.');return;}
        const link=document.createElement('a'),url=URL.createObjectURL(blob);
        link.href=url;link.download='lantern-week-'+book.week+'.png';link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1500);
        status.textContent=L('엽서를 만들었어요.','Your postcard is ready.');
      }
      try{paint(print);print.toBlob(done,'image/png');}catch{done(null);}
    }
    function unmount(){
      if(closed)return;
      closed=true;controller.abort();active=null;images=[];drafts.clear();
      photo.width=photo.height=1;input.value='';card.remove();
    }
    function reset(){
      drafts.clear();input.value='';status.textContent='';reload();
    }
    active={captured,reset,unmount};reload();back.focus({preventScroll:true});
    return unmount;
  }
  return {record:journal.record,mount,capture,hasToday,clear,dispose};
}
