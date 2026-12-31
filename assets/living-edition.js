import {interests,topicName,placeName,friendWalk} from './friend-book.js?v=1';

const date=day=>day.slice(5).replace('-','.');
const verbs={
  choice:['좋아하는 주제','Favourite'],chat:['나눈 이야기','Conversation'],read:['신문을 함께 읽음','Shared article'],
  walk:['산책','Walk'],kept:['약속을 지킴','Kept our promise'],homecoming:['함께 켠 등불','Our lantern'],
  departure:['퇴근길','After work'],reply:['다음 날 답장','Reply'],promise:['산책 초대','An invitation']
};
const desks={rin:'record',nari:'garden',vega:'sky',remi:'repair'};
const ink={rin:'✎',nari:'✿',vega:'✦',remi:'⚙'};

// These views share the journal's existing modal, tab focus and scroll owner.
export function editionViews({body,el,button,word,pick,ko,link,join,visit,render,friends,book,homeward,trail}){
  function go(plan){
    if(join(plan))return;
    const toast=el('p','notice',pick('지금은 친구들이 다른 일정을 마치는 중이에요. 잠시 뒤 다시 불러 주세요.',
      'The friends are busy. Try the invitation again after they return.'));
    toast.role='status';body.querySelector('.notice')?.remove();
    body.prepend(toast);body.scrollTop=0;
  }
  function label(d){return date(d)+' · '+pick('한국 시간','KST');}
  function invitation(){
    const feature=button('afterwork','',homeward,'afterwork');
    const copy=el('span');
    copy.append(el('small','',pick('일곱 번째 집','The Seventh House')),el('b','',pick('린의 퇴근길','Rin’s way home')));
    // Fixed artwork only. All labels and news use textContent.
    const stamp=document.createElementNS('http://www.w3.org/2000/svg','svg');
    stamp.setAttribute('aria-hidden','true');stamp.setAttribute('viewBox','0 0 116 62');
    stamp.innerHTML=`
      <path fill="#ffe59c" d="M16 1l1.7 6L24 9l-6.3 2L16 17l-2-6-6-2 6-2zm77 13 1.4 4.6L99 20l-4.6 1.5L93 26l-1.6-4.5L87 20l4.4-1.4zM68 3a10 10 0 1 0 12 12A12 12 0 0 1 68 3"/>
      <path fill="#28334b" d="M2 61q31-14 56-6t55 0l3 7H0zM39 37l16-16 16 16v21H39zM9 54l10-20 10 20h-8v5h-4v-5zm69 2 9-22 9 22z"/>
      <path fill="#ffb45d" d="M44 41h5v7h-5zm17 0h5v7h-5zm-9 14V44a3 3 0 0 1 6 0v11z"/>
      <path fill="none" stroke="#ffe2b1" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="m35 39 20-19 20 19M6 60q24-10 50-4t55 0"/>`;
    feature.append(el('i','','✉'),copy,stamp,el('span','arrow','→'));body.append(feature);
  }
  function privacy(){
    const on=friends.enabled;
    const box=el('div','bookmark');
    const msg=el('div');
    msg.append(el('b','',on?(friends.saved?pick('이 기기에서 기억 중','Remembering on this device'):pick('이번 방문에만 기억해요','This visit only')):
      pick('우리만의 산책 수첩','Our walks together')),
      el('span','',pick('최대 42일간 주제와 약속, 함께한 활동을 기억해요. 대화 원문은 저장하지 않아요.',
      'Keep topics, plans and activities for up to 42 days. Chat text stays out of this book.')));
    const toggle=button('memory',on?pick('끄고 지우기','Turn off & erase'):pick('기억 켜기','Enable'),()=>{
      if(on)friends.forget();else friends.enable();
      render();
    },'track');
    box.append(msg,toggle);body.append(box);
  }
  function memories(card,id){
    if(!friends.enabled)return;
    const data=friends.page(id);
    const pocket=el('div','pocket');
    const select=el('select');
    select.dataset.book='topic-'+id;
    select.setAttribute('aria-label',word(id)+' · '+pick('다음 산책 주제','Walk topic'));
    for(const t of interests)select.add(new Option(topicName(t,ko()),t,false,data.topic===t));
    select.disabled=!!data.promise;
    select.onchange=()=>{friends.remember(id,'choice',select.value);render();};
    const when=data.due?pick('오늘은 약속을 지키는 날','Ready to meet'):
      data.promise?pick('내일부터 일주일간','For a week from tomorrow'):pick('산책 주제','Walk topic');
    pocket.append(el('small','',when+' · '+placeName(data.topic,ko())),select);
    const plan=button('plan-'+id,data.promise?pick('약속 취소','Cancel plan'):pick('내일 만나기','Meet tomorrow'),()=>{
      if(data.promise)friends.cancel(id);else friends.promise(id);
      render();
    },'track');
    if(data.due||!data.promise){
      const walk=button('walk-'+id,data.due?pick('약속 장소로','Meet up'):pick('지금 걷기','Walk now'),()=>{
        go(friendWalk(id,friends.page(id),ko(),book.state.day+'/'+book.state.slot));
      },'primary');
      pocket.append(walk);
    }
    pocket.append(plan);
    if(id==='remi')pocket.append(el('small','',pick('레미가 추천한 길은 린, 나리, 베가와 걸어요.','The trio walks Rémi’s routes with you.')));
    for(const e of data.items){
      const text=pick(...verbs[e.kind])+' · '+(e.repo||topicName(e.topic,ko()));
      pocket.append(el('div','memento',date(e.day)+'  '+text));
    }
    card.append(pocket);
  }
  function press(){
    const {headline,stories,meeting}=book.edition(ko());
    const dateLine=el('div','folio');
    dateLine.append(el('b','',pick('물가 소식','The Canal Gazette')),el('small','',label(book.state.day)));
    body.append(dateLine);
    if(!headline)body.append(el('p','muted',pick('이번 주에 확인한 저장소 소식은 아직 없어요. 정비소에서 레미에게 점검을 부탁해 보세요.',
      'No verified reports this week. Ask Rémi to check a house at the workshop.')));
    for(const [n,e] of stories.entries()){
      const item=el('article','column '+e.speaker+(n===0?' lead':''));
      const by=el('small','');
      by.append(el('i','',ink[e.speaker]),word(e.speaker)+'  ·  '+e.source+'  '+date(e.day));
      const heading=el('h4','',e.headline);
      const dest=el('div','newsLinks');
      const stage=trail?.(e.repo)||0;
      const goThere=button('visit-'+n,pick('집으로 안내','Find house')+'  →',()=>{
        if(visit(e.repo))friends.remember(e.speaker,'read',desks[e.speaker],e.repo);
      },'track');
      dest.append(link(e.repo+(e.number?' #'+e.number:''),e.url),goThere);
      item.append(by,heading,el('p','',e.body),dest);
      if(stage)item.append(el('small','bloom',pick('대문 옆','At the gate')+' · '+
        pick(...[null,['꽃봉오리','Buds'],['꽃송이','Blossoms'],['별꽃 등불','Starflower lanterns']][stage])));
      if(!n&&meeting){
        const read=el('details','dispatch');
        read.append(el('summary','',pick('세 친구가 고른 산책길','The friends’ route')+'  ▾'),el('p','byline',meeting.source));
        for(const t of meeting.lines){
          const line=el('p');line.append(el('b','',word(t.speaker)+'  '),t.line);read.append(line);
        }
        read.open=true;
        item.append(read,button('report-walk',pick('취재길 따라가기','Walk with the reporters'),()=>{
          go({...meeting,kind:'walk',theme:'walk',living:true});
        },'primary'));
      }
      body.append(item);
    }
  }
  return {invitation,privacy,memories,press};
}
