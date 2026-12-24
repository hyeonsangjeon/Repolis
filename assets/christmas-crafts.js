import { Color } from 'three';

const tint=(hex,light=1)=>new Color(hex).multiplyScalar(light);
const berry=tint(0xd90c2b,1.8),scarlet=tint(0xff241e,2.3),wine=tint(0x81182c);
const cream=tint(0xffedcc,2.1),gold=tint(0xffb625,3),snow=tint(0xfffaff,1.94);

// Build each craft facing +Z, then place only the new vertices in the shared bed.
function place(p,start,x,z,yaw,size){
  const v=p.positions,c=Math.cos(yaw)*size,s=Math.sin(yaw)*size;
  for(let i=start;i<v.length;i+=3){
    const u=v[i],w=v[i+2];
    v[i]=x+c*u+s*w;v[i+1]*=size;v[i+2]=z-s*u+c*w;
  }
}

export function snowFriend(p,x,z,yaw=0,scale=1,compact=false){
  const start=p.positions.length,n=compact?12:16;
  const frost=tint(0xafcce2),coal=tint(0x241927),rose=tint(0xff8470,1.6),wood=tint(0x703728);
  function bead(u,h,w,r,ry,rz,color){
    p.rings(compact?5:7,[[u,h-ry,w,.001,.001,color],[u,h-.44*ry,w,.91*r,.91*rz,color],
      [u,h+.44*ry,w,.91*r,.91*rz,color],[u,h+ry,w,.001,.001,color]]);
  }
  // A low drift, blue in the contact shadows, and two hand-packed snowballs.
  p.rings(n,[[0,0,0,.74,.69,frost],[0,.072,0,.65,.64,snow],[0,.13,0,.32,.32,frost]],.075);
  p.rings(n,[[0,.04,0,.41,.4,frost],[0,.24,0,.564,.55,snow],[0,.51,0,.626,.62,snow],
    [0,.74,0,.582,.58,snow],[0,.93,0,.437,.43,frost],[0,1.08,0,.23,.21,frost]]);
  p.rings(n,[[0,1.04,0,.21,.21,frost],[0,1.18,0,.41,.399,snow],[0,1.39,0,.5,.486,snow],
    [0,1.56,0,.477,.465,snow],[0,1.74,0,.356,.35,frost]]);
  for(const side of [-1,1]){
    bead(.163*side,1.475,.45,.057,.081,.058,coal);
    bead(.163*side-.01,1.501,.497,.018,.02,.012,snow);
    bead(.259*side,1.365,.408,.093,.054,.053,rose);
  }
  for(let i=-2;i<=2;i++)bead(.076*i,1.236+.016*i*i,.442-.004*i*i,.027,.026,.029,coal);
  for(const [y,d] of [[.745,.578],[.53,.614],[.315,.564]])bead(0,y,d,.057,.061,.043,coal);
  const tip=p.point(.064,1.375,.76,tint(0xffba31,2.6)),carrot=tint(0xff6511,2.2);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    p.point(.092*Math.cos(a),1.395+.077*Math.sin(a),.47,carrot);
    p.indices.push(tip,tip+1+i,tip+1+(i+1)%8);
  }
  // One arm waves, with two forked twigs for fingers.
  for(const side of [-1,1]){
    const h=side>0?1.18:.905;
    p.rings(5,[[side*.47,.696,0,.071,.049,wood],[side*.83,h,.062,.067,.038,wood],
      [side*.99,h+.192,.085,.028,.024,wood]]);
    p.rings(5,[[side*.82,h-.03,.06,.038,.032,wood],[side*.762,h+.18,.076,.021,.02,wood]]);
    p.rings(5,[[side*.816,h-.019,.06,.052,.032,wood],[side*1.08,h+.065,.1,.032,.023,wood]]);
  }
  // Folded scarf with a striped tail draped over the belly.
  p.rings(n,[[0,.907,0,.399,.396,wine],[0,.953,0,.473,.476,berry],
    [0,1.03,0,.474,.471,scarlet],[0,1.116,0,.435,.43,berry],[0,1.136,0,.346,.34,wine]]);
  p.rings(8,[[-.38,.417,.519,.001,.001,wine],[-.38,.418,.519,.105,.05,berry],[-.37,.472,.531,.107,.051,berry],
    [-.36,.49,.54,.106,.052,cream],[-.35,.531,.544,.105,.052,cream],[-.34,.55,.545,.107,.05,scarlet],
    [-.29,.75,.526,.116,.065,berry],[-.24,1.054,.387,.127,.094,scarlet],[-.223,1.096,.34,.074,.023,berry]]);
  // Stocking cap with a turned-up fleece band and pompom.
  p.rings(n,[[0,1.665,0,.44,.434,berry],[0,1.85,0,.442,.43,scarlet],
    [-.04,2.023,0,.365,.353,berry],[-.151,2.18,0,.28,.244,scarlet],
    [-.325,2.274,0,.174,.15,berry],[-.435,2.295,0,.001,.001,berry]]);
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a);
    const k=p.point(-.006+.448*c,1.875,.436*s,cream);
    p.point(-.02+.408*c-.047*s,1.94,.398*s+.047*c,cream);
    p.point(-.035+.393*c,2.002,.38*s,cream);
    p.point(-.02+.408*c+.047*s,1.94,.398*s-.047*c,cream);
    p.indices.push(k,k+2,k+1,k,k+3,k+2);
  }
  p.rings(n,[[0,1.626,0,.413,.4,frost],[0,1.656,0,.503,.491,cream],
    [0,1.782,0,.502,.49,snow],[0,1.824,0,.41,.4,cream]],.025);
  p.rings(9,[[-.493,2.001,0,.052,.05,frost],[-.493,2.073,0,.155,.152,cream],
    [-.493,2.22,0,.158,.155,snow],[-.493,2.324,0,.001,.001,snow]],.126);
  place(p,start,x,z,yaw,scale);
}

const paper=[berry,tint(0x00867b,1.7),cream];
export function wrappedGift(p,x,z,yaw=0,size=1,style=0){
  const start=p.positions.length,h=[.79,1.05,.633][style];
  const wrap=paper[style],ribbon=style===2?scarlet:gold;
  // Separate face vertices keep the folds crisp with the garden's smooth normals.
  function box(w,d,base,top,color){
    for(const s of [-1,1]){
      const k=p.point(-s*w,base,s*d,color);
      p.point(s*w,base,s*d,color);p.point(s*w,top,s*d,color);p.point(-s*w,top,s*d,color);
      p.point(s*w,base,s*d,color);p.point(s*w,base,-s*d,color);p.point(s*w,top,-s*d,color);p.point(s*w,top,s*d,color);
      for(const j of [k,k+4])p.indices.push(j,j+1,j+2,j,j+2,j+3);
    }
    const k=p.point(-w,top,d,color);
    p.point(w,top,d,color);p.point(w,top,-d,color);p.point(-w,top,-d,color);
    p.indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  box(.486,.446,.012,h-.14,wrap);
  box(.51,.47,h-.152,h,wrap.clone().multiplyScalar(1.38));
  box(.077,.479,.015,h+.008,ribbon);
  box(.519,.078,.015,h+.016,ribbon);
  // Two open satin loops, turned slightly across the lid.
  for(const side of [-1,1]){
    let last;
    for(const [u,y] of [[0,.098],[.192,.256],[.324,.27],[.385,.158],[.262,.071],[0,.053]]){
      const k=p.point(u*side,h+y,side*u*.3-.067,ribbon);
      p.point(u*side,h+y,side*u*.3+.067,ribbon);
      if(last!==undefined)p.indices.push(last,last+1,k,k,last+1,k+1);
      last=k;
    }
  }
  box(.083,.101,h+.02,h+.164,ribbon);
  place(p,start,x,z,yaw,size);
}
