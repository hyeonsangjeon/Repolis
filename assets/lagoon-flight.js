import {cardCaption,captionLimit,defaultCaption,paintMailCard} from './mail-card.js?v=3';

// A small editing tray for the prize. Request a print now, but read pixels
// only at the end of the next complete render, before the drawing buffer
// is discarded. Neither the caption nor the picture enters the stamp book.
export function souvenir({lang,day,root,renderer,signal,button,effect}){
  const L=(ko,en)=>lang==='ko'?ko:en;
  const card={pattern:'whale',lang,day};
  let printing=false,requested=null,quiet=false,ready=false;
  const deck=document.createElement('section'),hint=document.createElement('span');
  deck.className='lagoonPrize';
  const edit=document.createElement('label'),input=document.createElement('input');
  input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=512;
  input.placeholder=defaultCaption(card);
  input.setAttribute('aria-label',L('엽서 문구','Postcard message'));
  const count=document.createElement('span');count.setAttribute('aria-live','polite');
  edit.append(input,count);
  const title=L('별고래의 밤','Starwhale Night');
  const label=L('엽서 저장','Save postcard');
  function toggle(){
    quiet=!quiet;
    deck.hidden=quiet;
    landscape.textContent=quiet?L('문구 쓰기','Write a note'):L('풍경 보기','Just the view');
    landscape.setAttribute('aria-pressed',String(quiet));
  }
  const landscape=button('view',L('풍경 보기','Just the view'),toggle);
  const save=button('save',label,()=>{
    const {text,valid}=cardCaption(input.value);
    if(!valid||!ready||printing||requested!==null)return;
    input.blur();save.disabled=true;requested=text;
    save.textContent=L('인화 중…','Printing…');
  },'lagoonBtn gold');
  const row=document.createElement('div');
  row.className='lagoonPrizeRow';
  row.append(landscape,save);
  hint.textContent=title;
  root.append(deck,row);deck.append(hint,edit);
  function sync(){
    const {count:n,valid}=cardCaption(input.value);
    count.textContent=n?n+'/'+captionLimit:L('문구','Caption');
    input.setAttribute('aria-invalid',String(!valid));
    hint.textContent=valid?title:L('문구는 32자까지 쓸 수 있어요.','Use up to 32 characters.');
    save.disabled=!valid||!ready||printing||requested!==null;
    if(!printing&&requested===null)save.textContent=label;
  }
  input.addEventListener('input',sync,{signal});
  input.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229||e.key!=='Enter')return;
    e.preventDefault();
    if(!save.disabled)save.focus({preventScroll:true});
  },{signal});
  sync();
  function afterDraw(landed){
    if(!ready&&landed){ready=true;sync();}
    if(!ready||requested===null||printing||signal.aborted)return;
    const caption=requested;
    printing=true;requested=null;
    function done(ok){
      if(signal.aborted)return;
      printing=false;sync();
      if(ok)effect('good');
      if(caption===cardCaption(input.value).text)save.textContent=ok?L('한 장 더 저장','Save again'):L('저장 재시도','Retry save');
      if(!save.disabled&&document.activeElement===document.body)save.focus({preventScroll:true});
    }
    try{
      const print=paintMailCard(renderer.domElement,{...card,caption});
      print.toBlob(blob=>{
        if(signal.aborted)return;
        if(!blob){done(false);return;}
        const link=document.createElement('a'),url=URL.createObjectURL(blob);
        link.href=url;link.download='starwhale-night.png';link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1500);
        done(true);
      },'image/png');
    }catch{done(false);}
  }
  return {afterDraw,get pending(){return requested!==null;},get ready(){return ready;},get quiet(){return quiet;}};
}
