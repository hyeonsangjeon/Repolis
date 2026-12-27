// A fold in the existing wayfinding panel. It shares the panel's scroll,
// Escape handler and focus order. Only the fixed illustration uses markup.
const paper=`
#panel.firstRepoMode #trioNotebook{display:none}
#trioNotebook{margin:8px 0;border:1px solid #dfcaa4;border-radius:13px;color:#4a3522;
  background:linear-gradient(120deg,#fff9e9,#f6ecd9);font-size:13px;line-height:1.5;overflow-wrap:anywhere}
#trioNotebook summary{display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer;
  min-height:54px;list-style:none;font-size:15px;font-weight:750;color:#194e49}
#trioNotebook summary::-webkit-details-marker{display:none}
#trioNotebook summary svg{flex:none;width:36px}
#trioNotebook summary small{display:block;font-size:11px;font-weight:500;color:#765233}
#trioNotebook summary:after{content:'';margin:0 3px 3px auto;flex:none;width:7px;height:7px;
  border:solid #87633e;border-width:0 2px 2px 0;transform:rotate(45deg)}
#trioNotebook[open] summary:after{transform:rotate(225deg);margin-bottom:-3px}
#trioNotebook section{padding:0 11px 9px}
#trioNotebook li{display:flex;align-items:baseline;gap:10px;border-top:1px dashed #d8c6a6;padding:8px 0}
#trioNotebook time{flex:none;font:700 12px/1.5 system-ui;color:#89552d;font-variant-numeric:tabular-nums}
#trioNotebook p{padding:5px 0}
#trioNotebook .tnNote{font-size:12px;color:#705438}
#trioNotebook button{width:100%;min-height:44px;padding:7px 8px;font:inherit;font-weight:700;
  color:#80432b;border:1px solid #d9bd96;border-radius:10px;background:#fffaf0;cursor:pointer}
#trioNotebook #trioGuide{background:#175955;border-color:#175955;color:#fff9e8;margin-bottom:7px}
#trioNotebook #trioConfirm{background:#873c28;border-color:#873c28;color:#fff}
#trioNotebook .tnConfirm:not([hidden]){display:flex;gap:7px}
#trioNotebook :is(button,summary):focus-visible{outline:3px solid #d79132;outline-offset:1px;border-radius:10px}
#trioNotebook :is(button,summary):hover{filter:brightness(.94)}
`;

export function mountTrioNotebook({after,diary,language,location,guide,label,onClear}){
  const doc=after.ownerDocument;
  function add(parent,tag,id){
    const elem=doc.createElement(tag);
    if(id)elem.id=id;
    if(tag==='button')elem.type='button';
    parent.append(elem);
    return elem;
  }
  add(doc.head,'style').textContent=paper;
  const book=doc.createElement('details');
  book.id='trioNotebook';
  const summary=add(book,'summary');
  summary.innerHTML=`<svg aria-hidden="true" viewBox="0 0 40 44" fill="none" stroke-linejoin="round">
    <g transform="rotate(-9 20 22)">
      <rect x="6" y="5" width="27" height="34" rx="4" fill="#75422c"/>
      <rect x="7" y="32" width="25" height="5" rx="2" fill="#ffefc7"/>
      <path d="M23 32h5v9l-2.5-2-2.5 2z" fill="#ca6042"/>
      <rect x="6" y="4" width="27" height="30" rx="3" fill="#20645a"/>
      <path d="M11 4v30" stroke="#f3c070" stroke-width="1.5"/>
      <path d="M22 30c0-7-5-9-5-12m5 10c0-5 4-6 5-9" stroke="#dce4a6" stroke-width="1.4"/>
      <path d="M22 25q-7 0-7-5 6 0 7 5M23 26q1-5 7-5 0 5-7 5" fill="#9ecf92"/>
      <path d="M22 8l1.8 5 5.2.2-4 3 1.4 5-4.4-3-4.4 3 1.4-5-4-3 5.2-.2z" fill="#ffd47b"/>
    </g></svg>`;
  const copy=add(summary,'span'),title=add(copy,'span'),names=add(copy,'small');
  const body=add(book,'section'),go=add(body,'button','trioGuide'),list=add(body,'ul');
  const empty=add(body,'p'),note=add(body,'p'),clear=add(body,'button','trioClear');
  const status=add(body,'p'),buttons=add(body,'div');
  const cancel=add(buttons,'button','trioCancel'),confirm=add(buttons,'button','trioConfirm');
  buttons.className='tnConfirm';
  note.className='tnNote';
  status.setAttribute('role','status');
  status.id='trioClearStatus';
  confirm.setAttribute('aria-describedby',status.id);
  after.after(book);
  let asking=false,result=null;
  function refresh(){
    const ko=language()==='ko';
    title.textContent=ko?'세 친구의 산책':'Three friends on a walk';
    names.textContent=ko?'린 · 나리 · 베가':'Rin · Nari · Vega';
    if(!book.open)return;
    const {memories,pageOnly}=diary.snapshot(),spot=location();
    if(!spot&&go===doc.activeElement)summary.focus({preventScroll:true});
    go.hidden=!spot;
    if(spot)go.textContent=(ko?'길 안내 · ':'Guide me to ')+spot.label;
    list.replaceChildren();
    for(const row of memories.slice(0,3)){
      const item=add(list,'li'),time=add(item,'time');
      time.dateTime=row.day;
      time.textContent=row.day.slice(5).replace('-','.');
      add(item,'span').textContent=label(row);
    }
    empty.hidden=!!memories.length;
    empty.textContent=ko?'첫 산책이 끝나면 이곳에 한 줄이 남아요.':'After the first walk, look here for a note.';
    note.textContent=pageOnly?
      (ko?'지금은 이 탭에서만 기억해요. 대화 내용은 적지 않아요.':'Notes last only in this tab. No chat text is saved.') :
      (ko?'이 기기에 최근 14일간의 방문과 산책을 기록해요. 대화 내용은 적지 않아요.':'This device keeps up to 14 days of visits and walks. No chat text is saved.');
    clear.hidden=asking;
    buttons.hidden=!asking;
    clear.textContent=ko?'산책 수첩 비우기':'Clear notebook';
    cancel.textContent=ko?'취소':'Cancel';
    confirm.textContent=ko?'지우기':'Clear';
    status.hidden=!asking&&result===null;
    status.textContent=asking?(ko?'방문과 산책, 등불과 우편 기록, 이번 주와 지난주 사진도 이 기기에서 지울까요?':'Erase visits, walks, lanterns, mail and photos from this week and last week from this device?'):
      result===false?(ko?'이 탭에서만 지웠어요. 기기에는 기록이 남아 있을 수 있어요.':'Cleared in this tab only. Saved notes may remain on this device.'):
      result===true?(ko?'수첩을 비웠어요.':'Notebook cleared.'):'';
  }
  function ask(value,success=null){
    asking=value;
    result=success;
    refresh();
    (value?cancel:clear).focus();
  }
  go.onclick=()=>guide();
  clear.onclick=()=>ask(true);
  cancel.onclick=()=>ask(false);
  confirm.onclick=()=>{
    if(!asking||!book.open)return;
    const cleared=diary.clear();
    const success=onClear()!==false&&cleared;
    ask(false,success);
  };
  book.ontoggle=()=>{ asking=false;result=null;refresh(); };
  refresh();
  return refresh;
}
