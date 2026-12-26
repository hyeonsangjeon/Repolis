// The courier folds a different piece of paper into each letter. The
// coloured faces, gilt hems and creases are all cut into the same batch.
const {cos,sin,PI}=Math;
const plum=0x542346,brass=0xd4762d,gold=0xffb431,sun=0xffe274,
  ivory=0xfff5cf,white=0xfffef0,rose=0xe93154,sky=0x3bbadd;
const dyes=[
  [0xbe254c,0xff6786,0xffbdc3],
  [0xb84c17,0xffaf22,0xffdc79],
  [0x285597,0x53d8fe,0xb9f3ff]
];

function paper(T){
  const p=[],rgb=[],indices=[],color=new T.Color();
  function corner(c,x,y,z){
    color.setHex(c);
    p.push(x,y,z);rgb.push(color.r,color.g,color.b);
  }
  function panel(c,z,x,y,w,h){
    const i=p.length/3;
    for(const s of [-1,1])for(const t of [-1,1])corner(c,x+s*w/2,y+t*h/2,z);
    indices.push(i,i+1,i+2,i+1,i+2,i+3);
  }
  function fold(c,z,a,b,d){
    const i=p.length/3;
    for(const v of [a,b,d])corner(c,v[0],v[1],z+(v[2]||0));
    indices.push(i,i+1,i+2);
  }
  function jewel(c,z,x,y,w,h,n=8,inner=1){
    const i=p.length/3;
    corner(c,x,y,z+.005);
    for(let k=0;k<n;k++){
      const angle=2*PI*k/n,r=k%2?inner:1;
      corner(c,x+sin(angle)*r*w,y+cos(angle)*r*h,z);
      indices.push(i,i+k+1,i+(k+1)%n+1);
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(indices);
    return g;
  }
  return {panel,fold,jewel,finish};
}

function bird({fold,jewel}){
  // Envelope-sized paper swallow. The lit ridge runs beak to tail.
  fold(rose,0,[-.07,.313],[-.277,.53],[-.183,.279]);
  fold(0xff89a2,.008,[-.083,.262],[-.179,.501],[.087,.287]);
  fold(0xffbaab,.012,[-.075,.25],[-.136,.612],[.097,.312]);
  fold(0xfd567d,.012,[-.075,.25],[-.136,.612],[-.213,.346]);
  fold(0x952347,.014,[-.311,.38],[-.161,.235],[.173,.303]);
  fold(rose,.017,[-.156,.309],[.137,.515],[.165,.259]);
  fold(0xff7f89,.019,[-.156,.309],[.165,.259],[.135,.437]);
  fold(0xffefcc,.022,[-.056,.233],[.175,.274],[.136,.44]);
  fold(gold,.023,[.144,.458],[.302,.411],[.162,.374]);
  jewel(plum,.025,.107,.421,.021,.021);
}

function daisy({fold,jewel}){
  for(const s of [-1,1]){
    fold(0x196257,0,[0,.228],[s*.349,.382],[s*.185,.174]);
    fold(0x5aa063,.005,[0,.228],[s*.349,.382],[s*.142,.364]);
  }
  for(let j=0;j<8;j++){
    const a=PI*j/4;
    const x=sin(a),y=cos(a);
    const tip=[x*.248,.393+y*.248],stem=[0,.393,.014];
    const leaf=s=>[x*.157+s*y*.071,.393+y*.157-s*x*.071,.012];
    fold(gold,.012,tip,stem,leaf(-1));
    fold(ivory,.012,tip,stem,leaf(1));
  }
  jewel(brass,.036,0,.393,.101,.101,10);
  jewel(gold,.042,0,.393,.081,.081,10);
  jewel(white,.048,-.021,.412,.031,.036,4);
}

function kitten({fold,jewel}){
  jewel(0x234e8b,0,0,.372,.245,.175);
  for(const s of [-1,1]){
    fold(0x163d78,0,[s*.246,.384],[s*.206,.616],[s*.039,.458]);
    fold(sky,.007,[s*.22,.396],[s*.195,.566],[s*.07,.444]);
    fold(0xff9a95,.009,[s*.206,.414],[s*.178,.518],[s*.102,.416]);
    fold(sky,.013,[0,.529],[s*.229,.399],[0,.261]);
    fold(0x8ae5ff,.014,[s*.228,.397],[s*.149,.256],[0,.257]);
    fold(white,.018,[0,.272],[s*.124,.273],[0,.373]);
    jewel(plum,.021,s*.086,.388,.022,.032,7);
    jewel(white,.028,s*.081,.401,.009,.009,5);
    jewel(0xff968a,.023,s*.149,.337,.028,.011,6);
  }
  fold(plum,.024,[-.031,.357],[.031,.357],[0,.332]);
}

function letter(T,i,compact){
  const sheet=paper(T),{panel,jewel,fold}=sheet;
  const [dark,tint,light]=dyes[i];
  [bird,daisy,kitten][i](sheet);
  // Framed note, with a stamp and address on the reverse for the porch view.
  panel(plum,0,0,0,.924,.568);
  panel(gold,.006,0,0,.894,.538);
  panel(dark,.013,0,0,.861,.504);
  panel(plum,-.049,0,0,.924,.568);
  panel(ivory,-.054,0,0,.864,.501);
  panel(tint,-.061,-.291,.114,.152,.169);
  jewel(sun,-.076,-.291,.114,.055,.062,10,.47);
  for(let j=0;j<3;j++)panel(brass,-.061,.07,.006-j*.069,.487-j*.058,.019);
  for(const s of [-1,1]){
    // The stack of folded paper is visible when entering along the lane.
    const x=s*.462,y=s*.284;
    fold(brass,0,[x,.284],[x,-.284],[x,-.284,-.049]);
    fold(gold,0,[x,.284],[x,.284,-.049],[x,-.284,-.049]);
    fold(light,0,[.462,y],[-.462,y],[-.462,y,-.049]);
    fold(tint,0,[.462,y],[.462,y,-.049],[-.462,y,-.049]);
    fold(s<0?ivory:0xffdaa0,.018,[s*.402,.228],[s*.402,-.221],[s*.034,-.023,.014]);
    fold(light,.023,[s*.405,-.231],[0,-.231],[0,.021,.012]);
    fold(tint,.037,[s*.408,.235],[0,.235],[0,-.075,.018]);
    fold(white,.043,[s*.366,.235],[0,.235],[0,-.045,.022]);
    fold(dark,.051,[s*.087,-.088],[s*.036,-.331],[s*.142,-.293]);
    if(!compact){
      jewel(dark,.044,s*.352,-.163,.028,.035,4);
      jewel(gold,.047,s*.305,-.184,.017,.019,4);
    }
  }
  // Scalloped sealing wax, brass rim and a fleck of light on the gem.
  jewel(plum,.072,0,-.042,.148,.148,20,.87);
  jewel(dark,.082,0,-.042,.135,.135,20,.87);
  jewel(sun,.091,0,-.042,.104,.104,12);
  jewel(dark,.103,0,-.042,.086,.086);
  jewel(light,.113,0,-.042,.071,.077,10,.476);
  jewel(white,.121,-.044,.017,.015,.019,4);
  return sheet.finish();
}

function pinions(T,i,compact){
  const {fold,jewel,finish}=paper(T);
  const [dark,tint,light]=dyes[i];
  for(const s of [-1,1]){
    // Both wings hinge on the fold along local X. The smaller feathers
    // and the gold drops share the same motion, even on the low tier.
    for(let j=2;j>=0;j--){
      const tip=[s*(.824-j*.061),.354-j*.155,-.104];
      const shoulder=[s*.398,.157-j*.111,.018];
      const knee=[s*(.685-j*.058),.145-j*.123,.04];
      const base=[s*.375,-.019-j*.089];
      fold(dark,-.051,tip,shoulder,knee);
      fold(dark,-.051,base,shoulder,knee);
      const point=[tip[0]-s*.019,tip[1]-.031,tip[2]];
      fold(j===0?white:light,-.032,point,shoulder,knee);
      fold(j===0?sun:tint,-.032,shoulder,knee,[s*.391,base[1]+.017]);
    }
    jewel(gold,0,s*.596,-.106,.053,.071,4);
    jewel(sun,0,s*.683,-.218,.041,.076,8,.27);
    if(!compact){
      jewel(white,.002,s*.525,.376,.041,.059,8,.35);
      jewel(light,0,s*.783,-.163,.022,.032,4);
    }
  }
  return finish();
}

function keepsake(T,i){
  const {jewel,finish}=paper(T);
  jewel(brass,0,0,0,.192,.192,10,.52);
  jewel(sun,.009,0,0,.157,.157,10,.53);
  jewel(dyes[i][1],.019,0,0,.069,.069,8);
  jewel(white,.033,0,0,.049,.066,8,.31);
  jewel(sun,-.011,0,0,.159,.159,10,.49);
  jewel(white,.005,.177,.126,.026,.048,4);
  return finish();
}

export function buildReplyMarkers(T,{scene,compact,reduced,glow,spots}){
  const root=new T.Group(),targets=[];
  root.name='Starlight Post · replies';
  const stock=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  for(let i=0;i<3;i++){
    const p=spots[i];
    if(!p)continue;
    const g=new T.Group(),note=new T.Mesh(letter(T,i,compact),stock);
    const wings=new T.Mesh(pinions(T,i,compact),stock);
    const star=new T.Mesh(keepsake(T,i),stock);
    const light=new T.Sprite(new T.SpriteMaterial({color:dyes[i][1],map:glow,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false}));
    wings.position.z=-.147;
    light.position.z=-.171;
    g.add(note,wings,star,light);
    g.position.set(p.x,3.1,p.z);
    g.rotation.order='YXZ';g.rotation.y=p.yaw;g.visible=false;
    root.add(g);
    targets.push({g,note,wings,star,light,i,claim:-1,at:0});
  }
  scene.add(root);
  function update(time,claimedMask,night,viewer,hidden){
    root.visible=false;
    if(hidden||!viewer)return;
    for(let k=0;k<targets.length;k++){
      const marker=targets[k],{g,note,wings,star,light,i}=marker;
      const x=g.position.x-viewer.x,z=g.position.z-viewer.z;
      const distance=Math.sqrt(x*x+z*z);
      const near=1-T.MathUtils.smoothstep(distance,compact?13:20,compact?24:32);
      const claim=(claimedMask>>i)&1;
      if(marker.claim!==claim){
        marker.at=claim&&marker.claim===0&&g.visible&&!reduced?time:time-1;
        marker.claim=claim;
      }
      g.visible=near>.001;
      if(!g.visible)continue;
      root.visible=true;
      const beat=reduced?0:time*1.72+i*2.09;
      const handoff=claim?T.MathUtils.smoothstep(time-marker.at,0,.58):0;
      const kept=handoff>=.5;
      star.visible=kept;
      note.visible=wings.visible=!kept;
      g.position.y=3.1+.081*sin(beat)-.23*handoff;
      g.rotation.x=-.156+.054*sin(beat);
      g.rotation.z=.048*sin(beat*.66);
      wings.rotation.x=.18+.56*sin(beat*2.75);
      wings.scale.y=.86+.14*cos(beat*2.75);
      const open=near*Math.abs(1-2*handoff);
      g.scale.setScalar(Math.max(.0001,open));
      const radius=kept?.781:1.98;
      light.scale.set(radius,radius,1);
      light.material.opacity=(night?.57:.265)*(reduced?1:1+.12*sin(beat*1.29));
    }
  }
  function hit(ray,i){
    const target=targets[i];
    if(!root.visible||!target?.g.visible)return false;
    // Pick only the paper or the keepsake. The halo should never steal a
    // tap meant for the house behind it.
    const {star,note,wings}=target;
    return (star.visible?ray.intersectObject(star,false):
      ray.intersectObjects([note,wings],false)).length>0;
  }
  return {root,update,hit,dispose(){
    root.removeFromParent();
    for(const {note,wings,star,light} of targets){
      note.geometry.dispose();wings.geometry.dispose();star.geometry.dispose();
      light.material.dispose();
    }
    targets.length=0;root.clear();stock.dispose();
  }};
}
