// One wardrobe for the swimming fish and their tiny painted album portraits.
// Colours run from the top of the fish to its belly. Spots are relative to
// its flank so the same patterns wrap around the ellipsoid in the 3D view.
export const scales={
  petal:{top:0xe44071,side:0xff936d,fin:0xda3264,edge:0xffb171,pearl:0xffefb8,
    h:.63,fan:.94,spots:[[-.04,.29,.12],[.31,.42,.135],[.54,.09,.09],[.20,-.01,.08]]},
  pearl:{top:0xf9bb91,side:0xfffae6,fin:0xd33929,edge:0xffc946,pearl:0xf35229,
    h:.51,fan:.81,spots:[[-.55,.57,.21],[-.15,.23,.17],[.25,.54,.25],[.62,.16,.16]]},
  comet:{top:0x203b83,side:0x358ac6,fin:0x164087,edge:0x6af8fe,pearl:0xffe16f,
    h:.46,fan:.83,spots:[[-.18,.36,.081],[.20,.17,.14],[.52,.52,.084],[.68,.08,.052]]},
  aurora:{top:0x454fa3,side:0x36d5be,fin:0x244997,edge:0xc896f4,pearl:0xffdbdd,
    h:.47,fan:1.04,spots:[[-.13,.32,.083],[.12,.44,.093],[.38,.50,.083],[.64,.47,.069],[.48,.02,.06]]},
  lantern:{top:0xe62f28,side:0xff9824,fin:0xe12a27,edge:0xffbb32,pearl:0xfff5c0,
    h:.72,fan:1.23,spots:[[.07,.42,.095],[.37,.40,.10],[.57,.13,.08],[.75,-.02,.06]]},
  moon:{top:0x5833a8,side:0x9476e9,fin:0x54308d,edge:0xf094cf,pearl:0xffec95,
    h:.74,fan:1.09,spots:[[-.16,.44,.056],[.53,.40,.061],[.60,-.17,.055]]}
};

const hex=n=>'#'+n.toString(16).padStart(6,'0');
export function drawFish(ctx,id){
  if(!Object.hasOwn(scales,id))return;
  const {top,side,fin,edge,pearl,h,fan,spots}=scales[id];
  const color=hex(side),trim=hex(edge),gold=hex(pearl),lip='#512639',ry=46*h;
  const oval=(x,y,w,r,tint,angle=0)=>{
    ctx.fillStyle=tint;ctx.beginPath();ctx.ellipse(x,y,w,r,angle,0,Math.PI*2);ctx.fill();
  };
  const shine=(x,y,r,tint)=>{
    ctx.beginPath();ctx.moveTo(x-r,y);
    for(const s of [-1,1]){
      ctx.quadraticCurveTo(x,y,x,y+s*r*1.33);
      ctx.quadraticCurveTo(x,y,x-s*r,y);
    }
    ctx.fillStyle=tint;ctx.fill();
  };
  ctx.save();ctx.translate(72,55);
  // Folded fins, with fine rays following the curve towards the tips.
  for(const s of [-1,1]){
    ctx.save();ctx.scale(1,s*fan);
    ctx.beginPath();ctx.moveTo(28,0);
    ctx.bezierCurveTo(45,-4,53,-29,75,-25);
    ctx.bezierCurveTo(70,-12,66,8,32,3);
    const plume=ctx.createLinearGradient(40,1,71,-11);
    plume.addColorStop(0,hex(fin));plume.addColorStop(1,trim);
    ctx.fillStyle=plume;ctx.fill();
    ctx.strokeStyle='#fff5b880';ctx.lineWidth=1.6;ctx.lineCap='round';
    for(let i=0;i<2;i++){
      ctx.beginPath();ctx.moveTo(42,-1);
      ctx.quadraticCurveTo(55,-14+i*7,68-i*6,-21+i*11);ctx.stroke();
    }
    ctx.restore();
  }
  oval(8,-ry*.86,19,11,hex(fin),-.28);
  oval(10,ry*.83,15,9,hex(fin),.32);
  oval(8,-ry*.84,16,9,trim,-.28);
  const body=ctx.createLinearGradient(0,-ry,0,ry);
  body.addColorStop(0,hex(top));body.addColorStop(.5,color);body.addColorStop(.92,'#fff4c9');
  oval(0,0,46,ry,body);
  ctx.lineWidth=1.2;ctx.strokeStyle='#a26d5166';ctx.stroke();
  for(const [x,y,r] of spots){
    if(id==='comet')shine(x*46,-y*ry,r*46,gold);
    else oval(x*46,-y*ry,r*46,r*42,gold);
  }
  if(id==='moon'){
    ctx.beginPath();ctx.arc(10,-6,11,.26,4.84);
    ctx.arc(15,-11,10,4.31,1.91,true);
    ctx.fillStyle=gold;ctx.fill();
  }
  oval(4,.31*ry,13,6,hex(fin),.52);
  oval(3,.24*ry,12,5,trim,.52);
  oval(-29,-2,10,11,'#fff7d7');
  oval(-30,-2,8,9,'#261d37');
  oval(-32,-5,3.2,3.2,'white');
  oval(-27,2,1.6,1.7,'#ffe99a');
  oval(-21,8.5,6,3.1,'#ff7767');
  ctx.beginPath();ctx.moveTo(-45,5);ctx.quadraticCurveTo(-41,9,-37,5);
  ctx.strokeStyle=lip;ctx.lineWidth=2;ctx.lineCap='round';ctx.stroke();
  oval(-14,-ry*.81,8,2.1,'#fff9dc88',-.2);
  shine(-49,-ry,5,'#ffc256');shine(30,ry+5,4,'#f3a553');
  ctx.restore();
}
