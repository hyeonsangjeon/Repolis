// Each walk has a different trade and an open centre for the taxi and landmark action.
// The local origin is the actual arrival ring, with +Z looking back towards town.
const {PI,cos,sin}=Math;
const dark=0x332027,cedar=0x994c29,oak=0xe7984f,pine=0x195758,teal=0x138d82,
  leaf=0x4b9e59,red=0xc63038,rose=0xfa6472,brass=0xf6b13f,ochre=0xc87937,
  ivory=0xfff0cb,ink=0x273254,blue=0x3759a1,light=0x1ffdf86,glitter=0x1fff8cc;
const palette=[red,teal,blue,brass,0x825092,0xb56049];

function star({box},x,y,z,r,tint){
  // Four gold kite points, with a pair of tiny offset flecks.
  box(x,y,z,r*.794,r*.794,.064,tint,PI/4);
  for(const s of [-1,1]){
    box(x,y+r*s*.61,z,r*.314,r*.314,.051,tint,PI/4);
    box(x+.652*r*s,y+.423*r*s,z,r*.187,r*.187,.052,tint,PI/4);
  }
}

function trail({box,pool,compact},tint,width,length){
  const slabs=tint===ink?[0x485464,0x576478,0x657388]:[0xb68058,0xd39a6c,0xbb8567];
  const cols=Math.round(width/1.45),step=width/cols;
  box(0,.006,.282,width,.012,6.68,0x553f33);
  for(let j=0;j<length;j++){
    box(0,.019,4.31+j,2.65,.039,.971,slabs[(j+2)%3]);
    if(j%2)box(0,.042,4.31+j,.25,.007,.25,brass,0,0,PI/4);
  }
  for(let i=0;i<cols;i++){
    const x=step*(i+.5)-width*.5;
    for(let j=0;j<6;j++){
      const z=j-2.4;
      box(x,.012,z,step-.026,.024,.981,slabs[(i+j*2)%3]);
      if(!compact&&!(j%2))box(x,.026,z,.16,.003,.16,brass,0,0,PI*.25);
    }
    box(x,.028,3.517,step-.03,.052,.331,tint);
  }
  for(const s of [-1,1]){
    box(s*width*.5,.055,.25,.31,.12,6.94,tint);
    for(let j=0;j<length;j++){
      const x=s*1.95,z=4.31+j;
      box(x,.023,z,1.19,.045,.95,slabs[j%3]);
      if(!(j%3)){
        box(x,.049,z,.28,.014,.28,tint,0,0,PI/4);
        box(x,.059,z,.14,.014,.14,light,0,0,PI/4);
      }
    }
    pool(s*6,.054,.34,3.4,2.91,0xffb150,.34,-PI/2);
  }
}

function planter({box,oval,tube,compact,pool},x,z,bloom){
  pool(x,.05,z,1.38,.83,0x462521,.66,-PI/2);
  tube(x,.32,z,.58,.422,.64,cedar);
  tube(x,.545,z,.64,.64,.125,ochre);
  tube(x,.14,z,.48,.48,.065,brass);
  for(let i=0;i<6;i++){
    const a=i*PI/3,c=cos(a),s=sin(a);
    oval(x+.32*c,.796,z+.32*s,.181,.374,.183,i%2?pine:leaf,-c*.784,s*.84);
    if(!compact||i%2)oval(x+.35*c,.966+(i%3)*.087,z+.35*s,.142,.176,.143,i%2?ivory:bloom,-c*.5);
  }
  oval(x,1.126,z,.187,.265,.187,bloom);
}

function stringLights({box,oval,pool,compact},x1,x2,z,y,sag,accent){
  const steps=Math.ceil((x2-x1)*1.62),w=(x2-x1)/steps;
  const h=i=>y-sag*sin(PI*i/steps);
  for(let i=0;i<steps;i++){
    const x=x1+w*i,o=h(i),v=h(i+1);
    box(x+w/2,(o+v)/2,z,Math.hypot(w,v-o)+.025,.045,.051,dark,Math.atan2(v-o,w));
    box(x,o-.09,z,.082,.16,.085,ochre);
    oval(x,o-.208,z,.11,.147,.11,i%3?light:accent);
    if(!compact||!(i%2))pool(x,o-.208,z+.113,.439,.45,0xffbb50,.44);
  }
}

function readingWalk(kit){
  const {box,tube,oval,pool,compact}=kit;
  trail(kit,pine,21,5);
  for(const s of [-1,1]){
    const x=s*6.07;
    // A lending shelf beneath a little gable, and a matching standing desk.
    box(x,1.59,-2.65,3.56,3.12,.36,pine);
    for(const dx of [-1.66,1.66])box(x+dx,1.61,-2.34,.192,3.14,.72,cedar);
    for(let n=0;n<4;n++){
      box(x,.225+n*.72,-2.34,3.49,.114,.71,oak);
      for(let i=0;i<12;i++){
        const h=.429+((i*11+n*5)%7)*.023;
        const u=x-1.391+i*.252;
        box(u,.283+h*.5+n*.72,-2.304,.223,h,.454,palette[(i+2*n)%6]);
        if(!compact||i%3===0)box(u,.369+n*.72,-2.065,.18,.026,.025,brass);
      }
    }
    for(const q of [-1,1]){
      box(x+q*.92,3.39,-2.45,2.07,.226,1.49,teal,-q*.39);
      box(x+q*.92,3.39,-1.694,2.12,.117,.077,brass,-q*.39);
    }
    star(kit,x,3.41,-1.677,.284,light);
    stringLights(kit,x-1.69,x+1.69,-1.735,3.112,.125,glitter);
    box(x,.98,.207,2.912,.145,1.27,oak);
    box(x,.484,.21,2.67,.92,1.05,pine);
    for(const h of [.15,.826])box(x,h,.74,2.63,.064,.075,brass);
    for(let i=0;i<3;i++){
      const u=x+s*(.955+.03*i);
      box(u,1.106+i*.14,.29,.71,.14,.52,palette[(i+1)%6],0,0,i*.13);
      box(u,1.106+i*.14,.48,.635,.079,.177,ivory,0,0,i*.13);
    }
    for(const q of [-1,1]){
      box(x+q*.239,1.135,.225,.497,.12,.666,red,q*.169);
      box(x+q*.239,1.214,.225,.493,.107,.609,ivory,q*.169);
      for(let i=0;i<4;i++)box(x+q*.242,1.273,.035+i*.106,.342,.013,.019,cedar,q*.169);
      box(x+.213*q, .49,.781,.43,.378,.043,ivory,-q*.2);
    }
    box(x,.495,.813,.036,.408,.045,red);
    tube(x-s*1.013,1.275,.245,.177,.149,.422,teal);
    for(let i=-1;i<=1;i++)box(x-s*1.013+.112*i,1.539,.245,.068,.684,.068,i===1?red:brass,-i*.226);
    pool(x,.06,.194,1.972,1.601,dark,.57,-PI/2);
    planter(kit,x+s*1.891,.511,rose);
    planter(kit,x-s*2.09,-2.065,brass);
    // Tall velvet banners rising between the white columns.
    for(const offset of [2.3,10.845]){
      const bx=offset*s;
      box(bx,5.711,-5.985,2.075,6.76,.161,pine);
      for(const k of [-.919,.919])box(bx+k,5.711,-5.873,.067,6.663,.085,brass);
      for(const y of [2.56,8.96])box(bx,y,-5.871,2.128,.157,.12,brass);
      star(kit,bx,6.39,-5.781,.87,light);
      for(const k of [-1,1]){
        box(bx+k*.4,4.45,-5.779,.818,.773,.061,ivory,k*.276);
        for(const v of [.1,-.1])box(bx+k*.4,4.45+v,-5.725,.54,.051,.061,ochre,k*.276);
        for(let i=0;i<3;i++)oval(bx+k*(.43+.083*i),3.22+.158*i,-5.727,.094,.221,.061,brass,k*(.84-i*.294));
      }
      for(let i=-3;i<=3;i++)box(bx+i*.262,8.289,-5.786,.15,.15,.061,brass,PI/4);
    }
  }
}

function skyWalk(kit){
  const {box,oval,tube,pool,compact}=kit;
  trail(kit,ink,18,10);
  for(const s of [-1,1]){
    // Observatory banners carry golden constellations, lit without point lights.
    const bx=s*7.15;
    box(bx,2.78,-1.958,.138,5.56,.148,ink);
    tube(bx,.36,-1.958,.364,.553,.72,brass);
    box(bx,5.11,-1.951,2.165,.14,.125,brass);
    box(bx,3.67,-1.843,1.72,2.846,.091,blue);
    for(const a of [-1,1])box(bx+a*.828,3.67,-1.767,.066,2.853,.064,brass);
    let last=null;
    for(const [x,y] of [[-.52,3.45],[.407,2.914],[0,3.91],[.267,4.55],[-.3,4.61]]){
      star(kit,bx+x*s,y,-1.753,.16,glitter);
      if(last){
        const [u,v]=last;
        box(bx+(x+u)*s/2,(y+v)/2,-1.779,Math.hypot(u-x,v-y),.026,.044,brass,Math.atan2(y-v,(x-u)*s));
      }
      last=[x,y];
    }
    star(kit,bx,5.638,-1.954,.417,light);
    pool(bx,5.638,-1.792,1.03,1.02,0xffcf5f,.412);
    planter(kit,6.7*s,1.443,0xaacaff);
    // Inlaid rings of painted slate with warm and cool compass ticks.
    for(let i=1;i<16;i++){
      const a=i*PI/32,r=3.637,x=s*sin(a)*r,z=cos(a)*r;
      box(x,.067,z,.128,.018,i%4?.264:.548,i%4?brass:light,0,0,s*a);
    }
  }
  // A small telescope the observer can reach without climbing the deck.
  const x=-4.349,z=.77;
  for(const q of [-1,1])box(x+q*.264,.856,z,.094,1.75,.094,brass,q*.335);
  box(x,.858,z-.302,.12,1.76,.12,cedar,0,.383);
  tube(x,1.71,z,.246,.217,.392,ink);
  const pitch=1.237;
  for(const [h,r,c,d] of [[0,.194,blue,1.631],[.713,.224,brass,.144],[.326,.202,brass,.076],[-.219,.201,brass,.091],[-.766,.222,brass,.186],[.819,.181,0x1ace4ff,.095]]){
    tube(x,1.941+h*cos(pitch),z+h*sin(pitch),r,r,d,c,0,pitch);
  }
  pool(x,2.205,z+.884,.734,.694,0x89e3ff,.45);
  pool(x,.055,z,1.322,1.11,ink,.72,-PI/2);
  const cx=5.018;
  // A brass astrolabe opposite the little telescope.
  tube(cx,.631,0,.587,.763,1.262,ink);
  tube(cx,1.229,0,.818,.822,.162,brass);
  oval(cx,2.24,0,.516,.526,.518,0x15c9bde);
  for(const tilt of [-.873,.31,1.381]){
    const steps=compact?12:24;
    for(let i=0;i<steps;i++){
      const a=(i+.5)*2*PI/steps;
      const l=.84*cos(a),r=.84*sin(a);
      box(cx+l,2.24+r*sin(tilt),r*cos(tilt),5.51/steps,.055,.056,brass,PI/2+a,-PI/2+tilt);
    }
  }
  for(const a of [-1,1])star(kit,cx+a*.99,2.52,.1,.26,light);
  pool(cx,2.24,.54,1.26,1.26,0x6eb9ff,.35);
}

function fairWalk(kit){
  const {box,oval,tube,pool,compact}=kit;
  trail(kit,red,20,4);
  for(const s of [-1,1]){
    const x=s*6.79;
    const shade=s<0?teal:red;
    box(x,.59,.033,3.06,1.18,1.414,shade);
    for(const y of [.16,1.116])box(x,y,.034,3.21,.094,1.551,brass);
    for(const k of [-1,1]){
      box(x+1.407*k,2,-.047,.119,3.98,.115,oak);
      oval(x+1.407*k,4.29,-.047,.157,.233,.155,light);
      star(kit,x+.991*k,.618,.76,.25,light);
    }
    for(let i=-4;i<=4;i++){
      const c=i%2?ivory:shade;
      const xx=x+i*.365;
      box(xx,3.758,-.016,.366,.129,2.364,c,0,.29);
      box(xx,3.302,1.068,.367,.3,.12,c);
      oval(xx,3.16,1.068,.181,.17,.061,c);
      if(!(i%2)){
        const p=x+i*.256;
        tube(p,1.276,.265,.195,.122,.217,ochre);
        oval(p,1.45,.265,.189,.176,.189,i<0?0xffb8b9:ivory);
        oval(p,1.602,.275,.062,.068,.063,red);
      }
    }
    for(let j=-1;j<=1;j++){
      const u=x+s*(1.87+j*.425),y=j===0?4.435:3.74;
      box((x+s*1.49+u)/2,y*.5,.1,.026,y,.026,ivory,-s*(.36+j*.425)/y);
      oval(u,y,.197,.367,.475,.356,[rose,brass,0x43c8e3][j+1],-s*j*.24);
      if(!compact)oval(u-.1,y+.145,.502,.075,.126,.043,ivory,-.33);
    }
    star(kit,x,.63,.76,.387,light);
    stringLights(kit,x-1.44,x+1.44,1.17,3.202,.131,glitter);
    pool(x,.053,.13,2.233,1.439,dark,.56,-PI/2);
    planter(kit,s*8.93,1.287,brass);
  }
  stringLights(kit,-7,7,-1.22,5.734,1.126,0x1ff958a);
  for(const s of [-1,1]){
    tube(7*s,2.85,-1.22,.063,.115,5.73,ink);
    star(kit,7*s,5.86,-1.22,.345,light);
  }
}

const students=[
  {x:-6.07,z:-.655,id:'jun',color:0x177763,accent:0xffac42,task:'read',
    ko:['유담','난 유담이야. 오늘은 발표 자료에서 숨은 그림을 찾고 있어!','같이 읽을래? 계단 앞 금빛 고리에서 도서관을 열면 돼.'],
    en:['Yudam','I’m Yudam. I hunt for little drawings in conference slides!','Reading with me? Open the library at the gold ring by the steps.']},
  {x:6.07,z:-.655,id:'noa',color:0xbd3845,accent:0xffd599,task:'read',
    ko:['다온','다온이야. 여긴 논문도 있고 마을 밖에서 쓴 글도 있어.','다 읽은 책에는 내가 만든 꽃잎 책갈피를 꽂아 둬.'],
    en:['Daon','I’m Daon. We have papers and articles from outside the village.','I tuck a pressed petal into each book I finish.']},
];
const astronomer={x:-4.349,z:-.522,id:'tae',color:blue,accent:0x8edec8,task:'look',
  ko:['은하','난 은하야. 밤마다 프로젝트로 이어진 별자리를 그려.','전망대 앞 금빛 고리에 서 봐. 같이 별을 따라 걸을까?'],
  en:['Eunha','I’m Eunha. I trace the constellations between projects.','Stand in the gold ring by the steps. Shall we walk a trail of stars?']};
const baker={x:4.343,z:1.426,id:'auri',color:red,accent:0xffce5d,task:'wave',
  ko:['단비','안녕, 난 단비! 대관람차 옆에서 딸기 타르트를 구워.','한 바퀴 돌고 올래? 기다리는 동안 딸기를 얹어 둘게.'],
  en:['Danbi','Hi, I’m Danbi! I bake strawberry tarts by the wheel.','Going up? I’ll put the berries on while you’re up there!']};

export function createPromenades({T,scene,camera,sites,compact,reduced,furnitureKit,createTraveler,toon,colliders,
  privateRandom,makeBubble,registerSpeech,language}){
  const walks=[
    {site:sites.library,draw:readingWalk,people:students,blocks:[[-6,.07,1.46],[6,.07,1.46],[-6,-2.24,1.44],[6,-2.24,1.44]]},
    {site:sites.observatory,draw:skyWalk,people:[astronomer],blocks:[[-4.35,.331,.89],[5.018,0,.835]]},
    {site:sites.wheel,draw:fairWalk,people:[baker],blocks:[[-6.79,0,1.575],[6.79,0,1.575],[4.343,1.426,.493]]},
  ];
  let bubble=null,speaker=null,greetAfter=0,ready=false;
  const projection=new T.Vector3();
  const objects=new Set(),materials=new Set();
  // Bounce the stall lights off the existing vertex colours (including dark
  // hair and skin) instead of adding local point lights and shadow passes.
  function lanternFill(material){
    const original=material.onBeforeCompile, key=material.customProgramCacheKey();
    material.onBeforeCompile=(shader,renderer)=>{
      original.call(material,shader,renderer);
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(.32,.226,.157);');
    };
    material.customProgramCacheKey=()=>key+'-promenade';
  }
  function own(mesh){
    if(!mesh.isMesh)return;
    mesh.castShadow=false;
    const mat=mesh.material;
    if(!materials.has(mat)&&(mat.isMeshToonMaterial||mat.isMeshLambertMaterial))lanternFill(mat);
    objects.add(mesh.geometry);materials.add(mat);
  }
  for(const walk of walks){
    const {x,z}=walk.site._pos;
    const origin=walk.site._group||walk.site.root;
    const yaw=Math.atan2(-origin.position.x,-origin.position.z);
    walk.yaw=yaw;
    for(const [u,v,r] of walk.blocks)colliders.push({x:x+u*cos(yaw)+v*sin(yaw),z:z-u*sin(yaw)+v*cos(yaw),r,
      cameraBlocking:false,cameraOwner:'town-decor',cameraType:'decor'});
  }

  function build(walk){
    const group=new T.Group();
    group.name='Promenade_'+walk.draw.name;
    group.position.copy(walk.site._pos);group.rotation.y=walk.yaw;
    const install=(name,geo,mat)=>{
      const mesh=new T.Mesh(geo,mat);
      mesh.name=name;mesh.receiveShadow=mat.isMeshLambertMaterial===true;
      group.add(mesh);return mesh;
    };
    const kit=furnitureKit(T,compact,install,{width:19,depth:17,prefix:group.name});
    walk.draw(kit);
    walk.locals=walk.people.map((res,i)=>{
      const rig=createTraveler({toon,compact,resident:res});
      const {model}=rig;
      model.position.set(res.x,.04,res.z);
      group.add(model);
      const pos=model.getWorldPosition(new T.Vector3());
      kit.pool(res.x,.056,res.z,.747,.559,0x221524,.83,-PI/2);
      const local={...rig,pos,res,line:0,nextHello:0,phase:1.7*i};
      if(res.task==='read'){
        // This one leaf pivots about the bound edge of the open book.
        const page=new T.Mesh(new T.BoxGeometry(.438,.013,.555).translate(.219,0,0),
          new T.MeshLambertMaterial({color:ivory}));
        page.position.set(res.x,1.267,.222);
        page.rotation.z=.203;
        local.page=page;group.add(page);
        rig.head.rotation.x=.274;
        rig.armL.rotation.x=rig.armR.rotation.x=-1.38;
      }else if(res.task==='look'){
        rig.head.rotation.x=-.128;
        rig.armR.rotation.x=-1.83;
        rig.armR.rotation.z=-.58;
      }
      return local;
    });
    kit.finish();
    group.traverse(own);scene.add(group);
    walk.group=group;
  }

  // Speakers share one canvas, one registration, one lifetime and the existing
  // two-bubble screen budget. They never trigger AI or visitor traffic.
  function speak(person,time){
    if(!bubble){
      bubble=privateRandom('promenade-bubble',makeBubble);
      scene.add(bubble.sprite);
      registerSpeech(bubble,{id:'promenade'},()=>speaker?.res[language()][0]||'');
    }
    speaker=person;
    const text=person.res[language()];
    bubble.sprite.position.copy(person.pos);
    bubble.say(text[1+person.line%2],'#a26b38');
    person.line++;person.nextHello=time+89;
    greetAfter=time+8;
  }
  function pose(person,t,near){
    const {res,head,armR,armL,phase,page}=person;
    const beat=t+phase;
    const greeting=(speaker===person&&bubble.speaking);
    const lift=greeting?.68:0;
    head.rotation.z=sin(beat*1.15)*.046;
    head.rotation.y=near?.06*sin(beat):.15*sin(beat*.743);
    if(res.task==='read'){
      const turn=Math.min(1,Math.max(0,((beat%8)-5.9)/1.94));
      page.rotation.z=.204+(PI-.408)*(.5-.5*cos(PI*turn));
      head.rotation.x=.31+.057*sin(beat*2)-lift*.46;
      armR.rotation.x=-1.36-.45*sin(PI*turn);
      armL.rotation.x=-1.34-.062*cos(beat*1.74);
    }else if(res.task==='look'){
      head.rotation.x=-.172+.076*sin(beat*1.27)+lift*.26;
      armR.rotation.x=-1.86-.169*sin(beat*1.17);
      armL.rotation.x=-.22+.07*sin(beat*1.64);
    }else{
      const wave=near||greeting||sin(beat*.79)>.68;
      armR.rotation.z+=( (wave?2.27+.308*sin(beat*7.82):.12)-armR.rotation.z)*.163;
      armL.rotation.z=-.093-.063*cos(beat*2);
    }
  }

  function update(dt,time,player,allowed,animate,hidden){
    ready=allowed&&!hidden;
    let nearest=null,range=6.25*6.25;
    for(const walk of walks){
      const d=player.distanceToSquared(walk.site._pos);
      const visible=!hidden&&d<(compact?43:62)**2;
      if(!walk.group&&visible)privateRandom('promenade:'+walk.draw.name,()=>build(walk));
      if(!walk.group)continue;
      walk.group.visible=visible;
      if(!visible)continue;
      for(const person of walk.locals){
        const r=player.distanceToSquared(person.pos);
        person.model.visible=r<34*34;
        if(person.model.visible&&animate&&!reduced)pose(person,time,r<8*8);
        if(ready&&r<range&&time>=greetAfter&&time>=person.nextHello){
          // A narrow phone view can hide a reader on the far side of the
          // steps. Save their hello until the visitor actually sees them.
          projection.copy(person.pos);
          projection.y+=2;
          projection.project(camera);
          if(Math.abs(projection.x)<.94&&Math.abs(projection.y)<.91&&Math.abs(projection.z)<1){
            nearest=person;range=r;
          }
        }
      }
    }
    if(nearest)speak(nearest,time);
    if(bubble){
      if(bubble.speaking&&(!ready||speaker.pos.distanceToSquared(player)>16*16))bubble.clear();
      bubble.update(dt);
      if(reduced)bubble.sprite.position.y=4.55;
    }
  }
  function tap(ray,time,player){
    if(!ready)return false;
    for(const walk of walks){
      if(!walk.group?.visible)continue;
      for(const person of walk.locals){
        if(person.pos.distanceToSquared(player)<16*16&&ray.intersectObject(person.model,true).length){
          speak(person,time);return true;
        }
      }
    }
    return false;
  }
  function releaseGpu(){
    for(const geometry of objects)geometry.dispose();
    for(const material of materials)material.dispose();
    if(bubble){bubble.sprite.material.map.dispose();bubble.sprite.material.dispose();}
  }
  return {update,tap,releaseGpu};
}
