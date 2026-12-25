// Each district has a small open-front shop below its bilingual porcelain
// sign. All trim, flowers and wares share one static vertex-colour batch.
import { workshop } from './fairground.js?v=1';

const {PI,cos,sin}=Math;
const walnut=0x6f3427, oak=0xb76b39, honey=0xe7a85f, gilt=0xffc057, ink=0x193648,
  page=0xffeac0, jade=0x10635d, teal=0x209797, moss=0x4d963b, leaf=0x94b841,
  berry=0xcd3851, pink=0xff8277, plum=0x724679, sky=0x40bdd1, flame=0x1ffda77;
const books=[berry,teal,honey,0x4366a1,pink,0x55985d,plum];
const canopy={ai:0x1d4b76,infra:0x18756e,data:0x693970,library:0x1f7150,web:0xb73f35,ruins:0x575d58,commons:0x99602d};

function flowerpot(put,x,z,compact){
  put('taper',0xbb5432,x,.633,z,.246,.341,.246);
  put('tube',honey,x,.78,z,.26,.074,.26);
  for(let i=-2;i<=2;i++){
    const a=i*1.257,u=x+cos(a)*.18,v=z+sin(a)*.156;
    put('gem',i%2?leaf:moss,u,.895,v,.113,.218,.118,cos(a)*-.54,sin(a)*.6);
    if(compact&&i%2)continue;
    put('bead',[page,berry,pink,gilt,berry][i+2],u,1.02+.04*sin(i),v,.101);
    put('gem',gilt,u,1.067+.04*sin(i),v+.079,.046);
  }
}

// Stay behind the existing sign (z=.28) and below its lower edge (y=1.75).
function stall(put,id,tone,compact){
  const paint=canopy[id]||jade;
  put('coin',walnut,0,.425,0,2.114,.054,2.114);
  put('coin',honey,0,.453,0,2.031,.018,2.031);
  put('box',paint,0,1.086,-.188,2.746,1.241,.201);
  put('box',walnut,0,2.195,.078,2.795,1.009,.33);
  put('box',gilt,0,2.195,.25,2.712,.898,.026);
  put('box',paint,0,2.756,.096,1.654,.223,.343);
  put('box',oak,0,.525,.302,2.824,.135,1.451);
  put('box',honey,0,.603,.326,2.91,.057,1.476);
  put('box',oak,0,1.702,.039,2.963,.093,.72);
  put('box',gilt,0,1.673,.397,2.83,.063,.046);
  for(const side of [-1,1]){
    const x=1.343*side;
    put('box',walnut,x,1.60,.049,.144,2.232,.469);
    put('box',honey,x,1.155,.31,.104,1.051,.104);
    put('box',gilt,x,1.533,.307,.146,.1,.15);
    // Sloped tile roof and gilt scrollwork framing the glowing orb.
    const a=side*-.218,u=side*.79;
    put('box',walnut,u,2.89,-.03,1.694,.166,1.107,a);
    put('box',gilt,u,2.872,.539,1.694,.071,.047,a);
    for(let j=0;j<4;j++){
      const d=j*.39+.208;
      put('box',j%2?paint:tone,d*side,3.165-d*.219,-.026,.433,.103,1.146,a);
    }
    put('bead',gilt,side*1.604,2.726,.527,.109);
    // Hanging lanterns flank the lettering, including the longest English sign.
    put('tube',gilt,side*1.545,2.474,.252,.094,.085,.094);
    put('tube',flame,side*1.545,2.331,.252,.128,.239,.128);
    put('cap',paint,side*1.545,2.521,.252,.175,.19,.175);
    put('tube',gilt,side*1.545,2.189,.252,.126,.067,.126);
    // A tiny spray spilling over the eaves, clear of the lettering.
    if(!compact)for(let i=0;i<4;i++){
      const q=1.665+.057*sin(i*2.6);
      put('gem',i%2?moss:leaf,side*q,2.59-i*.139,.521,.092,.124,.081,side*.345);
      if(i===1)put('bead',pink,side*q,2.451,.591,.067);
    }
  }
  // Compass rose set into the gable under the original night halo.
  put('tube',gilt,0,3.026,.565,.253,.091,.253,0,PI/2);
  put('tube',paint,0,3.026,.619,.213,.057,.213,0,PI/2);
  put('gem',flame,0,3.026,.651,.077,.188,.041);
  put('gem',flame,0,3.026,.652,.168,.056,.042);
  put('tube',gilt,0,3.301,0,.152,.188,.152);
  put('gem',flame,0,3.502,0,.089,.157,.089);
  flowerpot(put,-1.476,.938,compact);
  if(id!=='infra')flowerpot(put,1.476,.938,compact);
}

function shelf(put,x,y,count,compact){
  for(let i=0;i<count;i++){
    const u=x+i*.162,h=.32+.112*(.5+.5*sin(i*1.67+3*y));
    put('box',books[(i+Math.round(5*y))%books.length],u,y+h/2,.356,.153,h,.347);
    if(!compact||i%2===0)put('box',gilt,u,y+h-.072,.535,.102,.032,.018);
  }
}

function bookshop(put,compact){
  put('box',walnut,0,1.114,.216,2.603,1.002,.091);
  put('box',oak,0,1.137,.373,2.646,.091,.455);
  put('box',honey,0,1.141,.61,2.664,.062,.03);
  for(const y of [.636,1.184]){
    shelf(put,-1.189,y,7,compact);
    shelf(put,.172,y,7,compact);
  }
  // An oak reading stand, two facing pages and a red silk bookmark.
  put('box',jade,-.14,.705,1.123,1.353,.478,.643);
  put('box',gilt,-.14,.91,1.123,1.391,.086,.666);
  for(const s of [-1,1]){
    const x=-.14+s*.379;
    put('box',berry,x,1.15,1.192,.804,.077,.72,s*.131,.665);
    put('box',page,x,1.245,1.24,.742,.12,.666,s*.131,.665);
    for(let j=-1;j<=1;j++){
      const d=j*.113;
      put('box',j===-1?oak:honey,x,1.316-d*.617,1.291+d*.787,.458,.011,.026,s*.131,.665);
    }
  }
  put('box',berry,-.084,1.125,1.549,.069,.426,.026,0,.62);
  put('box',berry,-.084,.855,1.668,.07,.243,.027);
  put('gem',gilt,-.084,.72,1.668,.06,.085,.028);
  // Shaded brass reading light.
  put('tube',gilt,.981,.98,.836,.035,.637,.035);
  put('tube',jade,.981,.698,.836,.197,.103,.197);
  put('bead',flame,.981,1.235,.836,.104);
  put('cap',jade,.981,1.41,.836,.264,.226,.264);
  put('tube',gilt,.981,1.292,.836,.276,.036,.276);
  put('bead',gilt,.981,1.553,.836,.056);
}

function cog(put,x,y,z,r,n){
  put('tube',honey,x,y,z,r,.123,r,0,PI/2);
  put('tube',plum,x,y,z+.07,r*.716,.058,r*.716,0,PI/2);
  for(let i=0;i<n;i++){
    const a=i*PI*2/n;
    put('box',gilt,x-r*sin(a),y+r*cos(a),z,r*.415,r*.511,.134,a);
  }
  put('tube',gilt,x,y,z+.119,r*.291,.083,r*.291,0,PI/2);
}

function workshopBench(put,compact){
  // A brass data loom. Coloured columns sit in copper sockets,
  // under the return pipe and beside the two meshing wheels.
  put('box',ink,0,1.076,.267,2.519,1.067,.05);
  put('box',walnut,0,.811,.793,2.546,.346,.635);
  put('box',honey,0,1,.808,2.605,.082,.699);
  for(let i=-1;i<=1;i++){
    put('box',plum,i*.812,.807,1.121,.747,.261,.048);
    put('box',gilt,i*.812,.829,1.176,.223,.059,.076);
    if(!compact)for(const s of [-1,1])put('gem',honey,i*.812+s*.305,.817,1.151,.031);
  }
  cog(put,-.84,1.351,.682,.235,9);
  cog(put,-.397,1.242,.719,.151,7);
  for(const [i,h] of [.208,.409,.307,.486].entries()){
    const x=.092+i*.297;
    put('tube',oak,x,1.069,.68,.137,.059,.137);
    put('tube',[pink,sky,gilt,0xc580ef][i],x,1.078+h/2,.68,.103,h,.103);
    put('tube',gilt,x,1.083+h,.68,.119,.049,.119);
    put('bead',flame,x,1.143+h,.68,.038);
    put('tube',gilt,x,1.122+h*.37,.68,.111,.029,.111);
    if(!compact)put('box',page,x-.031,1.167+h*.46,.777,.025,h*.425,.019);
  }
  put('tube',oak,-1.24,1.321,.557,.059,.683,.059);
  put('tube',honey,-.748,1.589,.552,.061,1.017,.061,PI/2);
  put('bead',gilt,-1.244,1.593,.552,.101);
  put('tube',oak,-.211,1.513,.554,.131,.191,.131,0,PI/2);
  put('tube',page,-.211,1.513,.662,.105,.066,.105,0,PI/2);
  put('box',berry,-.188,1.532,.702,.018,.093,.013,-.75);
}

function skywatch(put,tone){
  put('box',ink,0,1.12,.268,2.537,1.025,.062);
  for(let i=0;i<7;i++){
    const x=.245+i*.155,y=1.123+.285*sin(i*1.45);
    put('gem',i%2?flame:page,x,y,.315,.05,.072,.042);
    if(i===0)continue;
    const dy=.285*(sin(i*1.45)-sin((i-1)*1.45));
    put('box',tone,x-.0775,y-dy*.5,.304,Math.hypot(.155,dy),.02,.021,Math.atan2(dy,.155));
  }
  for(const s of [-1,1])put('tube',honey,-.629+s*.182,.866,.762,.045,.642,.045,s*.59);
  for(const [d,r,len,col] of [[0,.187,1.063,ink],[.451,.224,.166,gilt],[.549,.172,.042,sky],[-.615,.096,.18,oak],[-.683,.132,.072,gilt]]){
    put('tube',col,-.644+d*.84,1.238+d*.54,.862,r,len,r,-1.002);
  }
  shelf(put,.472,.632,5,false);
}

function harbor(put){
  // Blue water, striped sails and a tiny harbour light.
  put('box',sky,0,.671,.622,2.438,.089,.589);
  put('box',berry,-.205,.803,.667,1.661,.246,.351);
  put('box',page,-.205,.924,.663,1.831,.076,.408);
  put('box',walnut,-.177,1.286,.651,.057,.712,.063);
  for(let i=0;i<4;i++){
    const w=.607-i*.13;
    put('box',i===2?teal:page,-.205-w*.5,1.043+i*.145,.687,w,.16,.067);
    put('box',i===1?berry:page,-.145+w*.483,1.038+i*.125,.687,w*.916,.137,.067);
    put('bead',gilt,-.747+i*.36,.81,.85,.053);
  }
  put('cap',page,.98,1.007,.65,.252,.651,.252);
  put('tube',berry,.98,1.132,.65,.139,.134,.139);
  put('bead',flame,.98,1.381,.65,.112);
  put('cap',berry,.98,1.563,.65,.212,.157,.212);
}

function computer(put,tone){
  put('box',page,0,1.172,.541,1.47,.817,.476);
  put('box',ink,0,1.172,.791,1.282,.646,.051);
  put('box',tone,0,1.386,.823,1.14,.073,.029);
  for(const s of [-1,1]){
    for(const t of [-1,1])put('box',sky,s*.282,1.107+t*.069,.839,.18,.05,.031,-s*t*.705);
    put('box',ink,s*.966,.963,.598,.298,.644,.292);
    for(const y of [.838,1.121])put('tube',gilt,s*.966,y,.747,.105,.057,.105,0,PI/2);
  }
  put('box',page,0,1.096,.834,.279,.053,.026,1.293);
  put('box',walnut,0,.697,.641,.364,.146,.109);
  put('box',page,0,.702,1.043,1.246,.089,.422);
  for(let j=0;j<2;j++)for(let i=-4;i<=4;i++)put('box',(i+j)%4?tone:teal,i*.123,.762,.956+j*.158,.104,.051,.109);
}

function archive(put,compact){
  shelf(put,-1.15,.63,4,compact);
  for(const s of [-1,1]){
    put('tube',gilt,0,1.11+s*.39,.806,.303,.078,.303);
    put('cap',s>0?sky:honey,0,1.109+s*.178,.806,.205,.362,.205,0,s>0?PI:0);
    put('box',walnut,s*.245,1.112,.82,.05,.789,.049);
    put('tube',oak,.918,1.145+s*.353,.632,.074,.669,.074,PI/2);
  }
  put('box',page,.915,1.145,.628,.55,.688,.063);
  for(let i=0;i<4;i++)put('box',walnut,.904,1.309-i*.093,.672,.373-(i%2)*.088,.024,.018);
}

function fountain(put){
  for(const [y,r,h,col] of [[.686,.876,.097,walnut],[.779,.941,.101,honey],[.853,.857,.064,sky],[1.025,.142,.344,gilt],[1.185,.465,.118,honey],[1.26,.417,.044,sky]]){
    put('tube',col,0,y,.727,r,h,r);
  }
  put('bead',sky,0,1.396,.727,.103,.175,.103);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    put('box',sky,.392*cos(a),1.015,.727+.392*sin(a),.043,.327,.043);
  }
}

export function districtCrafts(T,group,material,zone,compact){
  const kit=workshop(T,compact),{put}=kit;
  stall(put,zone.id,zone.tone,compact);
  switch(zone.id){
    case 'data': workshopBench(put,compact);break;
    case 'library': bookshop(put,compact);break;
    case 'ai': skywatch(put,zone.tone);break;
    case 'infra': harbor(put);break;
    case 'web': computer(put,zone.tone);break;
    case 'ruins': archive(put,compact);break;
    default: fountain(put);
  }
  kit.batch(group,'District_'+zone.id,material,true);
  kit.dispose();
}
