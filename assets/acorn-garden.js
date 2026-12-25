// The back of the clearing is a miniature woodland village. Keep the
// approach from the path and both diagonals to the trees open for play.
import { workshop } from './fairground.js?v=1';

const {PI,cos,sin,hypot,atan2}=Math;
const bark=0x68321e,oak=0x9d5028,chestnut=0xb66430,honey=0xf09c46,
  walnut=0x502524,fern=0x296642,leaf=0x70a33f,sea=0x117973,
  butter=0xffdd88,gold=0xffb52e,cream=0xffefc9,berry=0xdd3441,
  light=0x1ffdb68,coral=0xff6a66;

function branch(put,color,x,y,z,u,v,w,r){
  const a=u-x,b=v-y,c=w-z;
  put('tube',color,(x+u)/2,(y+v)/2,(z+w)/2,r,hypot(a,b,c),r,atan2(-a,b),atan2(c,hypot(a,b)));
}

function daisy(put,color,x,y,z,r,compact){
  if(compact)put('gem',color,x,y,z,r,r*.86,r*.74);
  else for(let k=0;k<5;k++){
    const a=k*PI*.4;
    put('gem',color,x+cos(a)*r*.61,y+sin(a)*r*.44,z-sin(a)*r*.33,r*.628,r*.545,r*.534);
  }
  put('gem',gold,x,y+r*.22,z+r*.34,r*.441);
}

function gardenBed(put,x,z,angle,tone,compact){
  const dx=cos(angle),dz=sin(angle);
  for(let j=-2;j<=2;j++){
    const u=x+j*.29*dx,v=z+j*.29*dz,h=.217+.044*cos(j*8+x);
    put('gem',j%2?fern:0x438149,u,.124,v,.413,h,.318,0,0,-angle);
    if(compact&&j%2)continue;
    put('gem',leaf,u+.077,.246,v+.071,.103,.183,.095,-.66,.438);
    daisy(put,j%2===0?tone:cream,u,h+.116,v,.128,compact);
  }
}

function toadstool(put,x,z,h,compact){
  // Clover leaves cover the joins between the stems and the lawn.
  for(const s of [-1,1]){
    put('gem',s>0?leaf:fern,x+s*h*.197,.054+h*.083,z+h*.143,h*.256,h*.141,h*.18,s*.375);
  }
  put('taper',cream,x,h*.357+.04,z,h*.185,h*.684,h*.185);
  put('bead',0xffdb9d,x,h*.65+.04,z,h*.435,h*.114,h*.435);
  put('bead',berry,x,h*.766+.04,z,h*.486,h*.32,h*.486);
  put('gem',cream,x,h*1.047+.04,z,h*.118,h*.066,h*.119);
  if(!compact)for(let j=0;j<5;j++){
    const a=j*PI*.4;
    put('bead',cream,x+.282*h*sin(a),h*.963+.04,z+.282*h*cos(a),h*.086,h*.057,h*.086);
  }
}

function cottage(put,compact){
  const x=-1.97,z=-4.12;
  // A golden acorn with a round painted door and leaded windows.
  put('coin',bark,x,.184,z,1.127,.278,1.127);
  put('taper',honey,x,.891,z,1.145,1.39,1.145);
  put('coin',oak,x,1.516,z,1.176,.114,1.176);
  for(let j=0;j<8;j++){
    const a=PI*(j+.5)/4,s=sin(a),c=cos(a);
    branch(put,chestnut,x+.889*s,.236,z+.889*c,x+1.153*s,1.534,z+1.153*c,.047);
  }
  // The stretched circles face outward from the two flanking octagon faces.
  for(const side of [-1,1]){
    const s=side*Math.SQRT1_2,c=Math.SQRT1_2;
    const u=x+1.006*s,v=z+1.006*c;
    branch(put,bark,u,.955,v,u+.122*s,.955,v+.122*c,.329);
    branch(put,light,u+.112*s,.955,v+.112*c,u+.154*s,.955,v+.154*c,.246);
    put('box',bark,u+.172*s,.955,v+.172*c,.494,.041,.043,0,0,side*PI/4);
    put('box',bark,u+.172*s,.955,v+.172*c,.041,.494,.043,0,0,side*PI/4);
    put('box',chestnut,u+.192*s,.621,v+.192*c,.726,.106,.207,0,0,side*PI/4);
    for(const j of [-1,0,1]){
      const X=u+.235*s+.155*j,Z=v+.235*c-.155*side*j;
      put('gem',fern,X,.69,Z,.145);
      put('gem',j?coral:cream,X,.784,Z,.088);
    }
  }
  for(const [r,d,tint] of [[.625,1.076,bark],[.563,1.14,butter],[.527,1.19,sea]]){
    put('coin',tint,x,.766,z+d,r,.111,r,0,PI/2);
  }
  for(const j of [-2,-1,0,1,2]){
    put('box',0x125a51,x+.174*j,.766,z+1.246,.017,2*Math.sqrt(.521**2-(.174*j)**2),.014);
  }
  put('coin',bark,x,.938,z+1.268,.171,.06,.171,0,PI/2);
  put('coin',light,x,.938,z+1.304,.13,.03,.13,0,PI/2);
  put('box',bark,x,.938,z+1.318,.284,.024,.025);
  put('box',bark,x,.938,z+1.318,.024,.284,.025);
  put('bead',gold,x+.325,.673,z+1.292,.079);
  for(const k of [-1,1])put('box',walnut,x-.356,.761+.144*k,z+1.259,.203,.056,.053);
  put('box',oak,x,.173,z+1.286,1.047,.26,.466);
  put('box',honey,x,.313,z+1.286,1.063,.065,.49);
  for(const s of [-1,1])put('box',chestnut,x+.393*s,.32,z+1.286,.04,.087,.498);
  // Overlap three courses of scales to make the cupule, ending in an
  // angled twig with a pair of leaves and a gold droplet.
  put('coin',bark,x,1.66,z,1.38,.163,1.38);
  put('oval',oak,x,1.686,z,1.32,.938,1.32);
  for(let row=0;row<3;row++){
    const count=(compact?12:16)-2*row;
    const r=[1.247,1.031,.649][row],height=[1.759,2.093,2.409][row];
    for(let i=0;i<count;i++){
      const a=(i+.5*(row%2))*2*PI/count;
      put('bead',(i+row)%2?oak:chestnut,x+sin(a)*r,height,z+cos(a)*r,4.67*r/count,.283,.227,0,0,a);
    }
  }
  branch(put,bark,x,2.442,z,x-.174,3.018,z-.051,.129);
  put('gem',fern,x+.259,2.902,z,.53,.199,.192,.31);
  put('gem',leaf,x-.441,3.091,z,.399,.15,.212,-.462);
  put('bead',gold,x+.542,2.823,z+.077,.081,.11,.081);
  // Flagstones curve away from the door, avoiding the feeding area.
  for(let j=0;j<5;j++){
    const a=j*.452;
    put('bead',j%2?0xd7b695:0xe2cdb0,x+.901*(1-cos(a)),.066,-2.357+.371*j,.342,.064,.203,0,0,.6*a);
  }
}

function swing(put,compact){
  const x=3.15,z=-4.08;
  for(const s of [-1,1]){
    const u=x+s*.946;
    for(const d of [-1,1]){
      branch(put,oak,u,.049,z+.583*d,u,2.392,z,.092);
      put('bead',bark,u,.177,z+.539*d,.143,.184,.143);
    }
    put('tube',honey,u,2.281,z,.139,.183,.139);
    for(const q of [-1,1]){
      branch(put,gold,x+.508*s,2.345,z,x+.508*s,.607,z+.219*q,.022);
    }
    put('bead',gold,x+.508*s,2.331,z,.099,.139,.099);
    for(let j=0;j<(compact?3:6);j++){
      const a=j*1.835;
      put('gem',j%2?fern:leaf,u+.123*sin(a),2.376-j*.156,z+.119+j*.044,.132,.099,.127,.31*sin(a));
      if(j%2)put('gem',j===1?coral:cream,u+.04,2.428-j*.156,z+.194+j*.044,.089);
    }
  }
  put('tube',bark,x,2.332,z,.109,2.447,.109,PI/2);
  put('box',sea,x,.57,z,1.275,.127,.569);
  for(const side of [-1,1])put('box',honey,x,.648,z+.139*side,1.253,.045,.264);
}

function border(put,compact){
  // Low scalloped rail following the inside edge of the circular path.
  const count=14,r=6.194;
  for(let i=0;i<=count;i++){
    const angle=(i-count/2)*.155,x=r*sin(angle),z=-r*cos(angle);
    put('box',chestnut,x,.469,z,.154,.875,.156,0,0,-angle);
    put('cap',honey,x,.982,z,.145,.179,.145);
    if(i===count)break;
    const a=angle+.0775;
    for(const h of [.33,.714])put('box',h===.33?oak:0xd9904c,r*sin(a),h,-r*cos(a),.976,.119,.101,0,0,-a);
  }
  // A sagging string of glowing flower lanterns runs behind the swing.
  const sag=t=>2.83-2.407*t*(1-t);
  for(let i=0;i<=2;i++)put('tube',bark,-4.41+i*4.41,1.461,-4.465,.046,2.823,.046);
  for(let j=0;j<16;j++){
    const s=j/8%1,t=s+.125,x=-4.41+j*.55125;
    branch(put,bark,x,sag(s),-4.465,x+.55125,sag(t),-4.465,.019);
    if(j===0||j===8||(j>1&&j<7))continue;
    put('tube',bark,x,sag(s)-.086,-4.465,.025,.196,.025);
    put('bead',j%3?light:0x1fa6744,x,sag(s)-.267,-4.465,.123,.164,.123);
    put('tube',sea,x,sag(s)-.14,-4.465,.099,.052,.099);
  }
}

export function createAcornGarden(T,{root,material,compact}){
  const kit=workshop(T,compact),{put}=kit;
  border(put,compact);
  cottage(put,compact);
  swing(put,compact);
  for(const [x,z,a,c] of [
    [-4.058,-3.167,-.81,coral],[-3.21,-2.952,.137,cream],[-.312,-3.456,.274,coral],
    [1.12,-3.194,-.218,0xa589ed],[4.528,-3.541,.833,cream],
    [-4.898,.55,-.983,0xa589ed],[4.825,.761,.917,coral],
    [-2.667,2.864,-.331,butter],[2.871,2.741,.392,0xb68cf1],
    [-1.971,-1.568,.763,coral],[.947,-1.351,-.616,butter]
  ])gardenBed(put,x,z,a,c,compact);
  for(const [x,z,h] of [
    [-3.04,-2.67,.652],[-2.648,-2.583,.311],[-.702,-2.919,.486],
    [1.676,-1.751,.413],[1.482,-1.703,.207],[3.058,-1.448,.339],
    [-3.193,.174,.541],[-2.904,.302,.314],[3.471,.572,.496],
    [2.383,2.383,.486],[-2.37,2.664,.371]
  ])toadstool(put,x,z,h,compact);
  // Small low-growing flowers frame a close view between the two animals.
  // Keep the central sightline and the routes to the hazels clear.
  for(const [x,z,tint] of [[-2.93,.651,cream],[-2.626,.725,butter],
      [3.12,.822,coral],[2.89,1.033,cream],[.488,-2.992,cream],
      [-.893,-2.14,butter],[-3.923,.139,coral],[3.659,-.894,cream]]){
    put('gem',fern,x,.098,z,.188,.127,.13);
    put('gem',leaf,x+.107,.164,z-.01,.088,.177,.074,-.596);
    daisy(put,tint,x,.235,z,.092,compact);
  }
  kit.batch(root,'AcornCottageGarden',material,true);
  kit.dispose();
}
