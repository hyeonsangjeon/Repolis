// A local walk links the market’s story addresses to their actual garden gates.
// The art is painted from a fixed palette. Catalog strings only go to textContent.
import {paper,workshop} from './lantern-crafts.js?v=1';
import * as T from 'three';

const notes=[
  ['불빛 하나면 충분했어. 강에서 길을 잃은 작은 별고래가 널 보고 따라왔거든.','One light was enough. A little starwhale lost on the river spotted you and followed you home.'],
  ['한 번, 두 번! 네가 보낸 박자에 맞춰 뛰니까 저 위에 걸린 별까지 닿더라.','One hop, then two! With the beat you sent, I could reach the star above the roof.'],
  ['해가 지는 딱 그 순간을 잘라 두었어. 눈을 감았다 뜨면 한 번 더 노을이야.','I saved the very last frame of sunset. Blink once and the sky turns peach all over again.'],
  ['편지 끝에 쉼표를 하나 남겼어. 다음 문장은 같이 걷다가 이어 쓰자.','I left a comma at the end of my letter. We can finish the sentence on our walk.'],
  ['오늘은 물소리를 글자로 적어 봤어. 소리 내서 읽으니까 강이 대답했어.','I wrote down the sound of water today. When I read it aloud, the river answered.'],
  ['어젯밤 강 건너 불빛이 두 번 깜빡였어. 내가 두 번 깜빡이니까 또 두 번!','Last night a light across the water blinked twice. I blinked twice in return. So did it!'],
  ['마지막 장에 있던 질문이야. 별은 낮에 어디서 쉴까? 난 네 가방 안인 것 같아.','A riddle from the last page. Where do stars sleep by day? I think I saw one in your backpack.']
];

export function gardenGate(lot){
  const forward=new T.Vector3(0,0,1).applyQuaternion(lot._group.quaternion);
  const gate=lot._pos.clone().addScaledVector(forward,lot._lodSpec.yardRadius+.45);
  gate.y=0;
  return gate;
}

// Two merged enamel batches. No texture, light, skeleton, separate frame loop
// or network avatar. A single, still pose is used for reduced motion.
export function littleWhale(compact,reduced){
  const k=workshop(compact),blue=0x2373a6,navy=0x11294e,jade=0x38cee2,pearl=0xffefd0,rose=0xff8883,gold=0xffc74d;
  k.oval(blue,0,.035,0,.51,.354,.346);
  k.oval(pearl,.054,-.09,.009,.442,.266,.33);
  k.oval(blue,-.418,.03,0,.37,.20,.224,-.27);
  k.oval(blue,-.65,.157,0,.146,.214,.129,.51);
  for(const s of [-1,1]){
    k.oval(jade,-.754,.335,.115*s,.117,.076,.211,-.52);
    k.oval(navy,.27,.067,.263*s,.058,.072,.048);
    k.bud(0xffffff,.286,.092,.304*s,.021,.022,.016,true);
    k.oval(rose,.196,-.019,.306*s,.063,.034,.021);
    k.oval(jade,-.156,-.121,.313*s,.198,.071,.103,.53);
    for(let j=0;j<3;j++)k.bud(0xffdc77,-.09-j*.105,.177-j*.04,(.31-j*.023)*s,.024,.028,.02,true);
    k.stick(navy,.01,[.484,-.049,0],[.452,-.03,.115*s]);
  }
  k.post(gold,0,.356,0,.18,.07);
  for(let j=0;j<5;j++){
    const a=2*Math.PI*j/5;
    k.post(gold,.134*Math.cos(a),.426,.134*Math.sin(a),.015,.139,.069,5);
    k.bud(0xffec87,.134*Math.cos(a),.497,.134*Math.sin(a),.033,.045,.033,true);
  }
  const root=k.finish('Lantern walk · little starwhale');
  // Keep the paper’s painted colours readable under the cool night sky.
  root.children[0].material.emissive.setHex(0x10142a);
  root.visible=false;
  const at=new T.Vector3();
  function follow(player,camera,t,dt,hidden){
    if(hidden){root.visible=false;return;}
    const right=camera.matrixWorld.elements;
    const offset=Math.min(1.48,.25*camera.position.distanceTo(player));
    at.set(player.x+offset*right[0],player.y+2.05+(reduced?0:.094*Math.sin(2.22*t)),player.z+offset*right[2]);
    if(reduced||!root.visible||root.position.distanceToSquared(at)>6.25)root.position.copy(at);
    else root.position.lerp(at,1-Math.exp(-8*dt));
    root.visible=true;
    root.rotation.y=Math.atan2(-right[2],right[0])+Math.PI+.38;
    root.rotation.z=reduced?.04:.095*Math.sin(2.22*t+.91);
    root.scale.setScalar(Math.min(.93,offset*.68));
  }
  return {root,follow,dispose(){
    root.removeFromParent();
    for(const m of root.children){m.geometry.dispose();m.material.dispose();}
    root.clear();
  }};
}

function illustration(index,visits){
  const tone='#'+paper[index].toString(16).padStart(6,'0');
  let stars='',homes='';
  for(let j=0;j<38;j++){
    const x=(j*97+20)%372,y=(j*51+9)%109;
    stars+=`<circle cx="${x}" cy="${y}" r="${.55+j%3*.35}" fill="#ffebaf" opacity="${.39+j%4*.17}"/>`;
  }
  for(let i=0;i<7;i++){
    const x=18+55*i,y=105+(i%3)*5;
    const fill=visits.includes(i)?'#ffcd6e':'#366784';
    homes+=`<g transform="translate(${x} ${y})"><path d="M-13 26V1L0-11 13 1V26Z" fill="#154461"/><path d="M-16 3L0-12 16 3" fill="none" stroke="#55aeb4" stroke-width="3"/><path d="M-6 5h4v6h-4zm8 0h4v6H2z" fill="${fill}"/></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 366 161" aria-hidden="true">
    <defs>
      <linearGradient id="walkSky" x2="0" y2="1"><stop stop-color="#0e2145"/><stop offset=".68" stop-color="#305378"/><stop offset="1" stop-color="${tone}"/></linearGradient>
      <linearGradient id="walkSea" x2=".2" y2="1"><stop stop-color="#197986"/><stop offset="1" stop-color="#143658"/></linearGradient>
      <linearGradient id="walkFin" x2="0" y2="1"><stop stop-color="#6ae8e4"/><stop offset="1" stop-color="#2484ac"/></linearGradient>
    </defs>
    <path fill="url(#walkSky)" d="M0 0h366v161H0Z"/>${stars}
    <path fill="#fff1ac" d="M64 18a27 27 0 1 0 25 40A27 27 0 0 1 64 18Z"/>
    <path fill="#183558" d="M0 73l41 12 40-16 60 28 97-13 48-15 26 16 54-32v90H0Z"/>${homes}
    <path fill="url(#walkSea)" d="M0 125Q48 119 93 125T185 125T277 125T369 125V161H0Z"/>
    <path fill="none" stroke="#ffc983" stroke-linecap="round" stroke-width="2" d="M6 130h31m21 9h34m-21 5h24m20-15h19m47 8h22m50-7h37m40 6h18m-32 6h19m-85 8h9"/>
    <g transform="translate(186 75) rotate(-9)">
      <path fill="#163354" d="M50 0Q68 1 83-26Q83 5 68 9"/>
      <path fill="url(#walkFin)" stroke="#80ebef" stroke-width="1.4" d="M-74 6C-78-56 0-50 28-13Q64 28 80-7Q54-20 65-39Q85-34 87-17Q96-36 118-28Q117-8 93-7C76 61-66 56-74 6Z"/>
      <path fill="#fff1cd" d="M-73 5Q-50 19-14 12T62 18C24 53-68 49-73 5Z"/>
      <path fill="#32b8ce" stroke="#7feef4" stroke-width="1.2" d="M-8 9Q-5 38 42 37Q19 3-8 9"/>
      <path fill="${tone}" d="M-53-37l-4-17 12 7 9-12 8 13 12-5-6 16Z" stroke="#ffdc7c" stroke-width="2"/>
      <circle fill="#0d2749" cx="-44" cy="-7" r="6"/><circle fill="white" cx="-46" cy="-9" r="2"/>
      <ellipse fill="#ff9990" cx="-32" cy="1" rx="7" ry="3.6"/>
      <path fill="none" stroke="#17294f" stroke-width="2.2" stroke-linecap="round" d="M-73 5Q-65 12-55 6"/>
      <path fill="#ffe08d" d="M-15-29l3 7 8 3-8 2-3 8-2-8-8-2 8-3ZM7-15l2 5 5 2-5 1-2 6-2-6-5-1 5-2ZM28 0l2 4 5 1-5 1-2 5-1-5-5-1 5-1Z"/>
    </g>
    <path fill="#ffe198" d="M98 35l3 9 9 3-9 3-3 10-3-10-9-3 9-3ZM318 33l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>
  </svg>`;
}

export function readGardenNote({dialog,h,book,ko,next,guide,toggle}){
  const word=(kr,en)=>ko?kr:en;
  dialog.innerHTML=illustration(h.index,book.visits);
  const el=(tag,text)=>{
    const node=document.createElement(tag);node.textContent=text;dialog.append(node);return node;
  };
  const who=ko?{rin:'린',nari:'나리',vega:'베가'}:{rin:'Rin',nari:'Nari',vega:'Vega'};
  el('small',word('별고래 산책길','STARWHALE WALK')+'　·　'+book.visits.length+' / 7');
  el('h2',h.name).id='relayNoteName';
  el('p',notes[h.index][ko?0:1]);
  el('em','— '+who[h.lead]);
  const steps=el('div','');
  for(let i=0;i<7;i++){
    const dot=document.createElement('i');
    if(book.visits.includes(i))dot.style.backgroundColor='#'+paper[i].toString(16).padStart(6,'0');
    steps.append(dot);
  }
  if(book.visits.length===7)el('strong',word('일곱 창문이 모두 네게 인사를 보냈어!','All seven windows have waved you home!'));
  const on=el('button','');
  function sync(){
    on.setAttribute('aria-pressed',String(book.companion));
    on.textContent=word('아기 별고래와 걷기','Walk with the little starwhale')+' · '+(book.companion?word('켜짐','On'):word('꺼짐','Off'));
  }
  sync();
  on.onclick=()=>{book=toggle(!book.companion);sync();};
  if(next){
    const go=el('button',word('다음 집','Next')+' · '+next.name+' ›');
    go.dataset.walk='next';go.onclick=()=>{dialog.close();guide(next);};
    const ride=el('button',word('택시로 다음 집 가기','Take a taxi to the next gate'));
    ride.dataset.walk='taxi';ride.onclick=()=>{dialog.close();guide(next,true);};
  }
  const close=el('button',word('마을로 돌아가기','Return to town'));
  close.dataset.walk='close';close.onclick=()=>dialog.close();
  dialog.showModal();dialog.scrollTop=0;
}
