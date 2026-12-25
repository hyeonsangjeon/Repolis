// House fronts share one UTC day with the catalog. No polling or local history.
const DAY=86400000;
function age(day,at){
  if(typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day)) return Infinity;
  const time=Date.parse(day);
  if(!Number.isFinite(time)||time>at||new Date(time).toISOString().slice(0,10)!==day) return Infinity;
  return Math.floor((at-time)/DAY);
}

export function houseNews(repo,reference,owner){
  if(!owner||!Number.isFinite(reference)||repo.archived||repo._ruin) return null;
  const garden=repo.garden,read=garden&&Number.isSafeInteger(garden.id)&&garden.id>0?garden:{};
  const recent=(key,days)=>age(read[key],reference)<days;
  const star=Number.isSafeInteger(repo.stars)&&repo.stars>0&&recent('star',7);
  const leaves=recent('leaves',5),thanks=recent('thanks',14);
  const release=!!repo.release_tag&&age(repo.release_date,reference)<14;
  const days=age(repo.created,reference),quiet=age(repo.pushed,reference);
  const build=days<3?1:days<7?2:days<14?3:0;
  const ivy=quiet!==Infinity&&quiet>=180&&!leaves;
  return star||leaves||thanks||release||build||ivy
    ? {star,first:star&&recent('first',7),leaves,thanks,release,build,ivy}:null;
}

export function gardenNotes(news,ko){
  if(!news)return '';
  const lines=[];
  if(news.star) lines.push(news.first?(ko?'별이 없던 집에 별꽃이 피었어요.':'A once-starless house has a starflower.')
    :(ko?'별이 늘어 별꽃이 피었어요.':'More stars brought a starflower.'));
  if(news.leaves) lines.push(ko?'기본 브랜치에 새 커밋이 올라와 새잎이 돋았어요.':'A new default-branch commit sprouted fresh leaves.');
  if(news.release) lines.push(ko?'새 릴리스를 축하하는 리본과 꽃바구니예요.':'A ribbon and flowers celebrate the new release.');
  if(news.thanks) lines.push(ko?'기여자가 늘어 감사패를 달았어요.':'A thank-you plaque welcomes more contributors.');
  if(news.build) lines.push((ko?['','새집의 골조를 세워요.','새집에 지붕을 올려요.','입주를 축하하는 작은 집이 완성됐어요.']
    :['','The new house is getting its frame.','The roof is going up.','The little house is ready for its new neighbors.'])[news.build]);
  if(news.ivy) lines.push(ko?'마지막 푸시 후 180일이 지나 담쟁이가 자랐어요.':'Ivy climbs the walls after 180 days without a push.');
  return lines.join(' ');
}

// Cut the ornaments from the existing plinth mesh. The same LOD swap, shadow,
// visibility and teardown cover the entire garden, even on a compact device.
export function plantNews(spec,compact,{block,beam,carving,trim,jewel,roundel,dome,bloom}){
  const a=spec.garden;
  if(!a||spec.ruin)return;
  const r=spec.yardRadius,side=spec.gardenSide||1,gate=Math.sqrt(r*r-1.16*1.16);
  const wood=0x75452d,cream=0xffe6b0,gold=0xffb22e,red=0xd6294a,teal=0x135b5d;
  // Half-lit, folded leaves read even at the edge of a snow-covered garden.
  function leaf(x,y,z,flip,size,color,lit){
    const p=[0,0],tip=[size*flip,size*.65],l=[size*.73*flip,-size*.1],h=[size*.29*flip,size*.81];
    carving(x,y,z,flip>0?[p,l,tip]:[p,tip,l],color);
    carving(x,y,z,flip>0?[p,tip,h]:[p,h,tip],lit);
  }
  if(a.ivy){
    // Hug the long vertical post instead of covering names or panes.
    const x=side*(spec.w*.5-.072),z=spec.d*.5+.233;
    const limit=Math.min(spec.h-.52,spec.w<4.8?2.12:3.55+(spec.yardSeed||0)%5*.42);
    const n=limit<2.5?5:compact?6:10;
    let px=x,py=.15;
    for(let i=1;i<=n;i++){
      const y=.15+(limit-.15)*i/n,xx=x+.1*Math.sin(i*1.74);
      beam(px,py,xx,y,z,.072,0,0x405638);
      const f=(i%2?1:-1)*side,size=.46-.18*i/n;
      leaf(xx,y-.1,z+.017,f,size,0x225d45,i%3?0x558846:0x96ac46);
      if(!compact||i%2)leaf(xx,y-.28,z+.012,-f,size*.84,0x244b42,0x3c8058);
      if(i%3===2)roundel(xx,y-.09,z+.023,.071,0xa1bb59);
      px=xx;py=y;
    }
  }
  if(a.leaves){
    const x=1.21*side,z=gate+.325;
    // A climbing pea vine winds around the letterbox pillar.
    for(let i=0;i<4;i++){
      const f=i%2?1:-1,y=.12+i*.19;
      beam(x-.06*f,y,x+.06*f,y+.195,z,.036,0,0x326746);
      leaf(x+f*.02,y+.04,z+.005,f,.235,0x488241,i===3?0xc7e85b:0x93ce3d);
    }
    for(let i=0;i<3;i++){
      const y=.65+i*.297,xx=x+side*(.38+i*.107);
      beam(xx-.12*side,y,xx,y+.31,z+.021,.053,compact?0:.048,0x36704d);
      leaf(xx,y+.194,z+.049,side,.35-i*.024,0x619534,0xb4dc46);
    }
  }
  if(a.star){
    // Each paired triangular facet folds towards the amber seed at the center.
    const x=-side*2.36,z=Math.sqrt(r*r-x*x)+.47;
    block(x,.025,z,.49,.46,.49,0xb55131,1.31);
    block(x,.45,z,.71,.088,.71,0xfc9b47);
    dome(x,.52,z,.44,.254,.37,0x327451);
    for(const f of [-1,1])leaf(x,.73,z+.1,f,.46,0x286144,0x8cb83f);
    const h=a.first?1.59:1.4,size=a.first?.495:.427;
    block(x,.54,z,.078,h-.54,.078,0x276349);
    for(let i=0;i<5;i++){
      const point=(offset,s)=>[Math.sin(i*1.256637+offset)*s,Math.cos(i*1.256637+offset)*s];
      const tip=point(0,size),l=point(-.62832,size*.48),u=point(.62832,size*.48);
      carving(x,h,z+.085,[[0,0],tip,l],0xffe578,compact?0:.098);
      carving(x,h,z+.085,[[0,0],u,tip],0xffb72d,compact?0:.098);
    }
    roundel(x,h,z+.1,.154,0xff8d29);
    roundel(x,h,z+.105,.083,0xfff8c9);
    if(a.first)for(const f of [-1,1])jewel(x+f*.432,h+.341*f,z,.064,.13,0xffec8e);
  }
  if(a.thanks){
    const x=-side*1.21,z=gate+.361;
    trim(x,.538,z,.83,.663,0xba7625,.115);
    trim(x,.538,z+.014,.74,.569,teal);
    for(const f of [-1,1]){
      roundel(x+f*.273,.543,z+.024,.032,gold);
      roundel(x+f*.087,.593,z+.021,.108,cream);
    }
    carving(x,.59,z+.02,[[-.18,-.041],[0,-.216],[.18,-.041]],cream);
  }
  if(a.release){
    const x=side*2.52,z=Math.sqrt(r*r-x*x)+.474;
    block(x,.049,z,.93,.427,.65,0xd8913f,1.27);
    for(const y of [.162,.409])block(x,y,z,1.03+y*.5,.064,.775,0x9b532e);
    for(const f of [-1,1]){
      beam(x+f*.538,.421,x+f*.34,1.173,z,.07,.07,wood);
      beam(x+f*.34,1.173,x,1.29,z,.07,.07,wood);
    }
    dome(x,.492,z,.733,.312,.49,0x21644b);
    for(let i=-2;i<=2;i++)bloom(x+i*.226,.648+.08*(i%2),z+.178,.203,[0xff7597,cream,0xff4d4d,gold,0xff7c9a][i+2]);
    for(const f of [-1,1]){
      const xx=x+f*.173;
      beam(x,1.255,xx,.92,z+.095,.128,.054,0xc22036);
      const loop=[[0,0],[.253*f,-.149],[.38*f,-.082],[.334*f,.19],[.148*f,.147]];
      carving(x,1.256,z+.11,f===1?loop:loop.reverse(),red,.134);
      beam(x,1.283,x+f*.252,1.333,z+.116,.046,0,0xff6954);
    }
    roundel(x,1.259,z+.145,.106,gold);
  }
  if(a.build){
    // A joiner's scale model on trestles, in three daily construction stages.
    const x=-side*3.71,z=Math.sqrt(r*r-x*x)+.418;
    for(const f of [-1,1])block(x+f*.325,.035,z,.141,.448,.472,wood);
    block(x,.454,z,1.13,.108,.68,0xe5ae73);
    if(a.build===1){
      for(const f of [-1,1])block(x+f*.35,.563,z,.096,.61,.079,wood);
      beam(x-.35,.57,x+.35,1.154,z,.091,.08,cream);
    }else{
      block(x,.558,z,.806,.594,.51,cream);
      trim(x,.807,z+.267,.251,.412,teal,.056);
    }
    for(const f of [-1,1])beam(x+f*.507,1.065,x,1.474,z,.122,a.build===1?.101:.733,a.build===1?wood:red);
    if(a.build===3){
      for(const f of [-1,1])trim(x+f*.272,.893,z+.266,.147,.161,gold,.021);
      bloom(x,1.185,z+.373,.18,0xff456e);
    }
  }
}
