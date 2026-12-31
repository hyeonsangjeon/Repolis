// The trip is authored. Rémi's clue comes from the owner's rendered catalog,
// never from a live model, inferred visitors, or an assumed list of pins.
import {clueValue} from './seventh-house.js?v=3';

export function homewardTarget(catalog,book){
  if(book.route)return null;
  let best=null;
  for(const r of catalog){
    if(r?.stars!==0||r.visibility!=null&&r.visibility!=='public'||book.lights.some(l=>l.repo===r.repo))continue;
    const kind=clueValue(r,'clones')!==null?'clones':'visits';
    const value=clueValue(r,kind);
    if(value===null)continue;
    if(!best||best.kind!==kind&&kind==='clones'||best.kind===kind&&value>best.value)
      best={repo:r.repo,kind,value};
  }
  return best;
}

export function homewardLines(plan,lang){
  const flower=plan.homeward==='flower',ko=lang==='ko';
  const turns=plan.theme==='return'?[
    ['rin','record','그날 밤 여기서 집까지 몇 걸음이었게?','Guess how many steps I counted from here to home.'],
    ['nari','garden',flower?'꽃잎이 일곱 장이니까, 일곱 걸음?':'별이 일곱 개니까, 일곱 걸음?',flower?'Seven? One for every petal?':'Seven? One for every star?'],
    ['vega','inspect','그보다 훨씬 멀잖아!','It’s much farther than that!'],
    ['rin','thanks','뒤돌아보느라 일곱에서 그만 까먹었어.','I kept looking back. I lost count at seven.']
  ]:[
    ['nari','garden',flower?'저기, 꽃 한 송이가 담장에 피었어!':'우리 화단에도 별이 비치네!',flower?'A flower just opened on the fence!':'Look, even the flowerbed is full of stars!'],
    ['vega','stars',flower?'꽃잎을 이어 보니 작은 별자리 같아.':'국자 손잡이 끝이 우리 집 쪽이야.',flower?'Join the petals and you get a constellation.':'The handle of the Dipper points home.'],
    ['rin','record','이제 퇴근길에 꼭 여기로 돌아가야지.','I’m taking the long way home from now on.']
  ];
  return turns.map(([speaker,action,k,e])=>({speaker,action,line:ko?k:e}));
}

export function homewardReply(mark,lang){
  if(mark==='flower')return lang==='ko'?
    '퇴근길에 또 그 문 앞에 서 봤어요. 꽃잎 일곱 장에 눈이 소복이 앉은 것처럼 빛났어요. 오늘은 나리랑 같이 보러 갈까요?':
    'I stopped at the gate after work. All seven petals glowed as if a little snow had settled on them. Shall we show Nari?';
  return lang==='ko'?
    '퇴근길에 국자 모양 별을 따라 걸었더니 그 집이 나왔어요. 오늘은 베가에게 저 별자리 이름을 지어 달라고 할까요?':
    'I followed our seven stars after work and ended up at the same gate. Shall we ask Vega to name our constellation?';
}

// A small print for the evening mail. Geometry and colors are local constants.
export function duskPrint(){
  const cottages=[
    [0,77,32,32,'#763d40'],[31,66,36,47,'#893d32'],[66,79,40,30,'#54546a'],
    [104,69,26,45,'#5d3a49'],[135,82,33,30,'#773e3e'],[172,87,41,25,'#483646'],
    [282,84,38,31,'#63404d'],[312,76,35,35,'#654962'],[348,65,42,42,'#894435'],[391,75,42,37,'#743c46']
  ].map(([x,y,w,h,c],i)=>{
    const hw=w/2;
    return '<g transform="translate('+x+' '+y+')"><path fill="'+c+'" d="M0 0 '+hw+' -16 '+w+' 0v'+h+'H0Z"/>'+
      '<path stroke="#ffbd73" stroke-width="2" fill="#28364a" d="M-3 0 '+hw+' -18 '+(w+3)+' 0 '+hw+' -11Z"/>'+
      '<path fill="'+(i===3?'#ffebaa':'#ffbf70')+'" d="M5 5h5v8H5zm'+(w-16)+' 0h5v8h-5zM5 18h5v7H5zm'+(w-16)+' 0h5v7h-5z"/></g>';
  }).join('');
  const stars=[[54,34],[102,27],[134,32],[173,45],[188,31],[233,33],[227,54]].map(([x,y])=>
    '<path fill="#fff1c3" transform="translate('+x+' '+y+')" d="M0 -5 1.3 -1 4 0 1.3 1 0 5 -1.3 1 -4 0 -1.3 -1Z"/>').join('');
  return '<svg aria-hidden="true" class="s-home-print" viewBox="0 0 430 130" xmlns="http://www.w3.org/2000/svg">'+
    '<defs><linearGradient id="s-sunset" x2="0" y2="1"><stop stop-color="#162d46"/><stop offset=".47" stop-color="#995967"/><stop offset=".8" stop-color="#ffba6a"/></linearGradient></defs>'+
    '<path fill="url(#s-sunset)" d="M0 0h430v130H0z"/><circle cx="320" cy="46" r="22" fill="#fff3c1"/>'+
    '<path stroke="#ffdc9e" fill="none" stroke-width=".7" stroke-dasharray="2 3" d="M54 34 102 27 134 32 173 45 188 31 233 33 227 54 173 45"/>'+stars+
    '<path fill="#4b3f5a" d="M0 37 33 55 65 49 175 71 202 58 237 66 321 49 370 55 430 27V120H0Z"/>'+
    '<path fill="#e1966e" d="M0 110 Q287 85 430 109v21H0Z"/>'+cottages+
    '<path fill="#192e3d" d="M0 93 Q236 86 430 102v33H295a55 30 0 0 0 -110 0H0Z"/>'+
    '<g fill="#253043"><path d="M224 95l6-24h10l8 24m-11-18 15 4-1 4-15-2"/><circle cx="235" cy="66" r="9"/></g>'+
    '<path fill="#f16b44" d="M224 61q4-10 18-3c10 5-5 6-18 3M228 72l14 1-15 4-14 4-6-4 10 1Z"/>'+
    '<path fill="#ffd27e" d="M247 88h7v8h-7z"/><path fill="none" stroke="#ffde8e" d="M247 88q4-9 7 0M190 118h94m-77 6h55"/>'+
    '<path fill="#f99b52" d="M245 85h11l-5-4Z"/></svg>';
}
