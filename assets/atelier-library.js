// The joinery faces +Z. All pieces go into the room's shared static batches.
const walnut=0x693720, cherry=0x974d2b, honey=0xca8044, brass=0xeeb95d, recess=0x3d2222;
const leather=[0x227274,0xae4536,0x455676,0xd6963d,0x306359,0x99394b,0x778444,0x72485c,0xdb7541,0x336389];
const foliage=[0x347955,0x6fa743,0x498c51,0x9ebc55];

function variation(seed){
  let s=Math.imul(seed+1,0x9e3779b1);
  return ()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
}

export function bookcase(kit,x,y,z,width,height,seed){
  const rand=variation(seed), rows=6, base=height*.18, pitch=(height*.95-base)/rows;
  const span=width*.82, side=seed%2?1:-1;
  // Most boards share a rear plane. Use front edges for the applied moldings.
  function board(cx,cy,w,h,depth,front,color,tilt=0){
    kit.box(x+cx,y+cy,z+front-depth/2,w,h,depth,color,tilt);
  }
  board(0,height*.5,width*.93,height*.94,.09,.09,recess);
  board(0,base*.5,width*.93,base,.53,.53,walnut);
  board(0,.08,width*.98,.16,.69,.69,cherry);
  board(0,.17,width*.965,.038,.68,.68,honey);
  for(const sign of [-1,1]){
    const post=sign*width*.438, door=sign*span*.25;
    board(post,height*.5,width*.056,height*.94,.55,.61,cherry);
    board(post,height*.5,width*.024,height*.94,.04,.65,honey);
    board(door,base*.53,span*.48,base*.71,.04,.57,cherry);
    board(door,base*.53,span*.416,base*.59,.018,.588,honey);
    board(door,base*.53,span*.39,base*.54,.024,.612,walnut);
    if(!kit.compact) board(door,base*.53,span*.33,base*.45,.02,.632,cherry);
    board(sign*.116,base*.6,.09,.09,.07,.688,brass,Math.PI/4);
  }
  board(0,height*.967,width*.98,height*.052,.66,.66,cherry);
  board(0,height*.95,width*.97,.04,.68,.68,brass);
  board(0,height*.99,width,height*.02,.7,.7,honey);
  board(0,height*.969,.116,.116,.04,.7,brass,Math.PI/4);

  const ivyRow=4-(seed&1), flaskRow=1+(seed&1);
  for(let row=0;row<rows;row++){
    const shelf=base+row*pitch;
    board(0,shelf-.052,span,.104,.64,.64,walnut);
    board(0,shelf-.03,span,.06,.025,.665,honey);
    const ivy=row===ivyRow, flask=row===flaskRow, stack=row===0||row===5;
    const reserved=span*(stack ? .34 : ivy ? .27 : flask ? .23 : .21);
    const edge=(row%2?side:-side), niche=edge*(span-reserved)/2;
    const left=-span/2+(edge<0?reserved:0)+.025, run=span-reserved-.05;
    const count=Math.round(run/(kit.compact ? .28 : .203));
    let start=left, colorIndex=Math.floor(rand()*leather.length);
    for(let i=0;i<count;i++){
      const end=left+run*(i+1+(i===count-1?0:(rand()-.5)*.32))/count;
      const w=end-start-.01, h=(pitch-.11)*(.62+rand()*.35), cx=(start+end)/2;
      const front=.45+rand()*.118;
      colorIndex=(colorIndex+1+Math.floor(rand()*5))%leather.length;
      board(cx,shelf+h/2,w,h,.33,front,leather[colorIndex]);
      if(i%3===0){
        board(cx,shelf+h*.76,w*.99,.026,.012,front+.012,brass);
        if(!kit.compact) board(cx,shelf+h*.16,w*.99,.026,.012,front+.012,brass);
      }else if(!kit.compact||i%2===0){
        board(cx,shelf+h*.64,w*.68,.075,.012,front+.012,i%2?0xf4cf90:walnut);
      }
      start=end;
    }
    if(stack){
      for(let i=0;i<3;i++){
        const cx=niche+(rand()-.5)*.07, cy=shelf+.074+i*.148, w=reserved*(.89-.065*i);
        board(cx,cy,w,.148,.39,.56,leather[(colorIndex+i)%leather.length]);
        board(cx,cy,w*.95,.085,.018,.578,0xffdda6);
      }
    }else if(flask){
      const px=x+niche, py=y+shelf;
      kit.oval(px,py+.2,z+.37,.18,.205,.18,0x3d9693);
      kit.tube(px,py+.408,z+.37,.072,.091,.15,0x51b7ab);
      kit.tube(px,py+.49,z+.37,.091,.091,.055,brass);
      if(!kit.compact) kit.tube(px,py+.22,z+.37,.185,.185,.035,brass);
    }else if(ivy){
      const px=x+niche, py=y+shelf;
      kit.tube(px,py+.12,z+.39,.17,.125,.24,0xca5f37);
      kit.tube(px,py+.24,z+.39,.2,.195,.064,0xf1934c);
      kit.oval(px,py+.33,z+.39,.23,.134,.206,foliage[0]);
      kit.oval(px,py+.37,z+.507,.16,.15,.134,foliage[1]);
      // Overlap the shelf lip so the ivy hangs in front of the next row.
      for(let i=0;i<(kit.compact?4:7);i++){
        const sign=i%2?1:-1;
        kit.oval(px+sign*.054,py+.31-i*.112,z+(i ? .663 : .596),.088,.128,.036,foliage[i%4],sign*.63);
      }
    }else{
      // Rest the lower corner on the board and the top against the next spine.
      const tilt=edge*.34, s=Math.sin(tilt), c=Math.cos(tilt);
      const w=reserved*.39, h=(pitch-.11)*.89;
      const cx=edge*(span/2-reserved+(w*c+h*Math.abs(s))/2), cy=shelf+(h*c+w*Math.abs(s))/2;
      board(cx,cy,w,h,.34,.535,leather[(colorIndex+2)%leather.length],tilt);
      for(const offset of [-.36,.30]) board(cx-s*h*offset,cy+c*h*offset,w,.027,.014,.549,brass,tilt);
    }
  }
}

export function plant(kit,x,y,z,size,seed){
  const rand=variation(seed), glaze=seed%2?0x267d78:0xc65935;
  function pot(h,r1,r2,thickness,color){
    kit.tube(x,y+h*size,z,r1*size,r2*size,thickness*size,color);
  }
  pot(.155,.202,.138,.31,glaze);
  pot(.296,.22,.22,.065,seed%2?0x53ada1:0xef8853);
  pot(.329,.188,.188,.012,recess);
  if(!kit.compact) pot(.22,.19,.19,.021,brass);
  // Leaves fan out from a common root in two tiers.
  for(let tier=0;tier<2;tier++){
    const count=(kit.compact?4:6)-2*tier;
    for(let i=0;i<count;i++){
      const theta=(i+rand()*.25+tier*.5)*2*Math.PI/count;
      const lean=(tier ? .29 : .78)+rand()*.075, len=(tier ? .286 : .204)*size;
      const dx=lean*Math.cos(theta), dz=lean*Math.sin(theta), dy=Math.sqrt(1-lean*lean);
      kit.oval(x+len*dx,y+.327*size+len*dy,z+len*dz,.084*size,len,.075*size,
        foliage[(i%2)*2+tier],-Math.asin(dx),Math.atan2(dz,dy));
    }
  }
  kit.oval(x,y+.664*size,z,.076*size,.336*size,.078*size,0x8fba53);
}
