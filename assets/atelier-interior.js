// The room keeps its three existing atlases. The static view and the woven runner
// share the right side of the actions sheet, outside the re-localized text.
import { createScarfCat } from './scarf-cat.js?v=2';
import { drawAtelierValley } from './atelier-valley.js?v=1';
import { bookcase, plant } from './atelier-library.js?v=1';
import { installReadingChair } from './atelier-reading.js?v=1';
import { coffeeTable, createAtelierLife } from './atelier-life.js?v=1';

export const ACTION_WIDTH=864;
const glass=[872,4,660,410], runner=[872,422,660,150];

function weave(ctx){
  const ochre='#e7ad60', ivory='#ffdf9c', teal='#205158', rust='#ad392d';
  function diamond(x,y,w,h,color){
    ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(x-w,y); ctx.lineTo(x,y-h);
    ctx.lineTo(x+w,y); ctx.lineTo(x,y+h); ctx.fill();
  }
  for(const [i,color] of [teal,ochre,teal,rust,ivory,teal,rust].entries()){
    const d=[0,2,3,10,12,13,15][i]; ctx.fillStyle=color; ctx.fillRect(d,d,660-d*2,150-d*2);
  }
  for(const y of [6.5,143.5]) for(let x=7;x<660;x+=10) diamond(x,y,3,2.2,ivory);
  for(const x of [6.5,653.5]) for(let y=16.5;y<142;y+=10) diamond(x,y,2.3,3,ivory);
  for(let i=0;i<7;i++){
    const x=54+i*92;
    for(const y of [31,119]){
      diamond(x,y,14,10,'#822534'); diamond(x,y,9,6,ochre); diamond(x,y,5,3,teal);
      for(const s of [-1,1]){
        diamond(x+s*22,y,4,4,ivory); diamond(x+s*34,y,6,3,'#e4783b');
      }
    }
    for(const s of [-1,1]) for(const dy of [-1,1]) diamond(x+s*34,75+dy*15,5,3,ochre);
    diamond(x,75,35,32,'#822534'); diamond(x,75,29,27,ochre); diamond(x,75,26,24,teal);
    diamond(x,75,10,21,ivory); diamond(x,75,21,10,ivory);
    diamond(x,75,11,11,rust); diamond(x,75,5,5,ochre);
    if(i<6){diamond(x+46,75,15,10,teal);diamond(x+46,75,10,6,ochre);}
  }
  ctx.fillStyle='rgba(55,14,11,.115)';
  for(let x=0;x<660;x+=2)ctx.fillRect(x,0,.78,150);
}

function furnishAtlas(atlas){
  const {ctx,canvas}=atlas;
  for(const [rect,w,h,paint] of [[glass,800,500,drawAtelierValley],[runner,660,150,weave]]){
    const [x,y,sx,sy]=rect;
    ctx.save();ctx.setTransform(canvas.width/1536,0,0,canvas.height/576,0,0);
    ctx.translate(x,y); ctx.scale(sx/w,sy/h);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();paint(ctx);ctx.restore();
  }
}
export function atelierUV(geometry,[x,y,w,h]){
  const uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+2+(w-4)*uv.getX(i))/1536,1-(y+2+(h-4)*(1-uv.getY(i)))/576);
  return geometry;
}

// Pack furniture once on first entry. No Object3Ds or per-frame traversal per
// book. Only the hems and pendant spans need to move inside the three batches.
export function furnitureKit(T,compact,install,{width=8,depth=11,prefix='Atelier'}={}){
  const cubes=new T.BoxGeometry(),round=new T.SphereGeometry(1,compact?6:8,compact?4:5);
  const opaque=[],lit=[],wash=[],shapes=new Map(),dummy=new T.Object3D(),color=new T.Color();
  const matNormal=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
  function item(shape,x,y,z,w,h,d,tint,rz=0,rx=0,ry=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    (tint>0xffffff?lit:opaque).push([shape,dummy.matrix.clone(),tint&0xffffff]);
  }
  function box(...args){item(cubes,...args);}
  function oval(...args){item(round,...args);}
  function tube(x,y,z,top,base,h,tint,rz,rx,ry){
    const r=Math.max(top,base),ratio=top/base;
    if(!shapes.has(ratio))shapes.set(ratio,new T.CylinderGeometry(top/r,base/r,1,compact?8:12));
    item(shapes.get(ratio),x,y,z,r,h,r,tint,rz,rx,ry);
  }
  // Local pools of warm light, lamp halos and contact shadows. The falloff
  // is vertex alpha, so no offscreen targets, transparent textures or lights.
  function pool(x,y,z,w,h,tint,alpha,rx=0,ry=0){
    wash.push([x,y,z,w,h,tint,alpha,rx,ry]);
  }
  const swings=[],steps=compact?10:16;
  function vertexCounts(){
    const count=list=>list.reduce((n,[shape])=>n+shape.attributes.position.count,0);
    return [count(opaque),count(lit),wash.length*(2*steps+1)];
  }
  function swing(x,y,hem,add){
    const start=vertexCounts();
    add();
    swings.push({x,y,hem,start,end:vertexCounts()});
  }
  function bake(list,material,name){
    let vertices=0,indices=0;
    for(const [shape] of list){vertices+=shape.attributes.position.count;indices+=shape.index.count;}
    const pos=new Float32Array(vertices*3),rgb=new Uint8Array(vertices*3),norm=new Int8Array(vertices*3);
    const index=vertices<65536?new Uint16Array(indices):new Uint32Array(indices);
    let first=0,offset=0;
    for(const [shape,matrix,tint] of list){
      const {position,normal}=shape.attributes;matNormal.getNormalMatrix(matrix);color.setHex(tint);
      for(let i=0;i<position.count;i++){
        const k=3*(first+i);
        p.fromBufferAttribute(position,i).applyMatrix4(matrix).toArray(pos,k);
        n.fromBufferAttribute(normal,i).applyNormalMatrix(matNormal);
        norm[k]=Math.round(n.x*127);norm[k+1]=Math.round(n.y*127);norm[k+2]=Math.round(n.z*127);
        // Darken underside vertices, recessed corners and floor edges without
        // shadow maps. All factors are baked into the vertex colors at entry.
        const edge=Math.max(Math.abs(p.x)/width,Math.abs(p.z)/depth);
        const occlusion=1-.48*Math.pow(edge,5)*(1-Math.min(1,p.y/2));
        const shade=material.isMeshBasicMaterial?1:(.86+.14*position.getY(i))*(.73+.27*Math.min(1,Math.max(0,p.y)))*occlusion;
        rgb[k]=Math.round(255*color.r*shade);rgb[k+1]=Math.round(255*color.g*shade);rgb[k+2]=Math.round(255*color.b*shade);
      }
      for(const v of shape.index.array)index[offset++]=first+v;
      first+=position.count;
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));
    geo.setAttribute('normal',new T.BufferAttribute(norm,3,true));geo.setIndex(new T.BufferAttribute(index,1));
    return install(name,geo,material);
  }
  // The lamp, loose papers and books go at the end of each index buffer.
  // A projected source map needs the bare tabletop and a clear overhead view.
  function finish(addDeskProps=()=>{}){
    const cut=list=>list.reduce((n,[shape])=>n+shape.index.count,0);
    const counts=[cut(opaque),cut(lit),wash.length*steps*9];
    addDeskProps();
    const wood=bake(opaque,new T.MeshLambertMaterial({vertexColors:true}),prefix+'Joinery');
    const light=bake(lit,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),prefix+'Lamplight');
    const pos=[],rgba=[],index=[];
    for(const [x,y,z,w,h,tint,a,rx,ry] of wash){
      const first=pos.length/3;color.setHex(tint);dummy.rotation.set(rx,ry,0);
      pos.push(x,y,z);rgba.push(color.r,color.g,color.b,a);
      for(let level=0;level<2;level++)for(let i=0;i<steps;i++){
        const angle=i*Math.PI*2/steps,f=level?1:.38;
        p.set(w*f*Math.cos(angle),h*f*Math.sin(angle),0).applyEuler(dummy.rotation);
        pos.push(x+p.x,y+p.y,z+p.z);rgba.push(color.r,color.g,color.b,level?0:a*.38);
        const m=first+1+i,k=first+1+(i+1)%steps;
        if(!level)index.push(first,m,k);
        else index.push(m,m+steps,k,k,m+steps,k+steps);
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));geo.setIndex(index);
    const pools=install(prefix+'LightPools',geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,forceSinglePass:true}));
    return [wood.geometry,light.geometry,pools.geometry].map((geometry,i)=>({geometry,cutoff:counts[i]}));
  }
  return {box,oval,tube,pool,compact,finish,swing,swings};
}

const beam=0x5f3024, oak=0xa65830, honey=0xce8346, dark=0x402124, brass=0xf0b651, copper=0xb56835;
const pine=0x205157, jade=0x39847c, wine=0xa12c31, paper=0xffdd9f;
const glow=color=>0x1000000+color;
const PI=Math.PI;

function timber(kit){
  const {box,pool,compact}=kit;
  // A staggered, jointed oak floor with narrow near-black seams.
  const timber=[0xad6435,0xc57a43,0xcb8045,0xb96b36,0xb57040,0xd08a4f];
  for(let i=0;i<26;i++){
    const z=-10.9375+(i+.5)*.84;
    let x=-7.97;
    for(let j=0;x<7.96;j++){
      const w=Math.min(j?4.96:1.3+(i%3)*1.59,7.97-x);
      box(x+w*.5,.001,z,w-.017,.025,.825,timber[(i*7+j*5)%6]);
      if(!compact&&w>1){
        box(x+.45*w,.014,z-.175,w*.82,.002,.012,0xa45832);
        box(x+.64*w,.014,z+.25,w*.54,.002,.014,0xd78d4f);
      }
      x+=w;
    }
  }
  // Paneled skirting, crown mouldings and wooden ceiling.
  for(const s of [-1,1]){
    for(const [y,thick,w,tint] of [[.82,1.61,.14,beam],[.19,.29,.29,dark],[.37,.065,.3,honey],[1.54,.19,.3,oak],[1.68,.07,.31,brass],[7.64,.18,.36,oak],[7.91,.36,.52,beam]]){
      box(0,y,s*(11-w/2),16,thick,w,tint);box(s*(8-w/2),y,0,w,thick,22,tint);
    }
    for(let i=-10;i<=10;i++)box(7.8*s,.92,i,.15,1.08,.115,oak);
    for(let i=-7;i<=7;i++)box(i,.92,10.8*s,.115,1.08,.15,oak);
    for(const z of [-10.5,-5.25,4.32,10.45]){
      box(s*7.72,4,z,.46,8,.44,beam);box(s*7.45,4.5,z,.08,5.95,.18,oak);
      box(s*7.55,7.23,z,.71,.5,.69,oak);box(s*7.55,7,z,.76,.085,.74,brass);
      box(s*6.7,6.94,z,.275,2.54,.31,oak,s*.84);
    }
    for(const z of [-7.91,7.35]){
      // Recessed wallpaper between timber piers.
      for(let j=-4;j<=4;j++)box(s*7.98,4.6,z+j*.48,.025,5.83,.057,0x407076);
      box(s*7.78,4.43,z-.25,.34,5.55,.16,beam);
    }
    pool(6.82*s,.018,0,1.55,14.3,0x461418,.56,-PI/2);
    pool(2.36*s,.019,0,.39,15.25,0x260f0a,.58,-PI/2);
    for(let i=0;i<32;i++){
      box((i-15.5)*.148,.021,.17+7.97*s,.067,.012,.153,i%4?0xe6ae60:0xffdda2);
    }
  }
  for(let i=0;i<19;i++)box((i-9)*.84,8.13,0,.82,.12,22,i%2?0x82402a:0x924e2d);
  for(const z of [-10.5,-5.25,-.48,4.32,10.45]){
    box(0,7.66,z,15.6,.51,.48,beam);
    box(0,7.42,z,15.6,.09,.51,oak);
    for(const s of [-1,1])box(s*4.84,7.64,z,.17,.6,.53,copper);
  }
}

function pictureWindow(kit){
  const {box,tube,oval,pool,compact}=kit;
  const spring=5.68,rx=4.35,ry=1.94;
  // Each short rail is tangent to the elliptical arch.
  for(const [rise,z,tint,thick] of [[0,-10.55,beam,.38],[.14,-10.37,honey,.09],[-.13,-10.34,brass,.047]]){
    const segments=32;
    for(let i=0;i<segments;i++){
      const a=PI*i/segments,b=a+PI/segments;
      const x1=(rx+rise)*Math.cos(a),x2=(rx+rise)*Math.cos(b);
      const y1=(ry+rise)*Math.sin(a),y2=(ry+rise)*Math.sin(b);
      box((x1+x2)/2,spring+(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1)+.04,thick,.19,tint,Math.atan2(y2-y1,x2-x1));
    }
    for(const s of [-1,1])box((rx+rise)*s,3.84,z,thick,3.68,.2,tint);
  }
  for(const x of [-2.16,0,2.16]){
    const h=spring-2+ry*Math.sqrt(1-(x/rx)**2);
    box(x,2+h/2,-10.58,.105,h,.11,beam);
    box(x-.023,2+h/2,-10.51,.021,h,.035,honey);
  }
  box(0,spring,-10.52,8.7,.115,.135,beam); box(0,spring+.053,-10.44,8.7,.02,.04,honey);
  box(0,2,-10.43,9.53,.22,.7,oak);box(0,2.11,-10.41,9.65,.07,.72,honey);
  box(0,1.79,-10.55,8.94,.23,.31,beam);
  for(const s of [-1,1]){
    bookcase(kit,6.21*s,.02,-10.91,2.61,6.52,s+3+(s>0?1:0));
    plant(kit,6.18*s,6.55,-10.57,1.2,s+5);
    // Tied velvet drapes, pleated above and below a brass tie.
    const folds=[0x842435,0xcd3c37,0xa72c36,0xde493a,0x9c2836,0xb72f39];
    for(let i=0;i<folds.length;i++){
      const x=4.28+(i-2.5)*.095,z=-10.11+.08*(i%2);
      const angle=s*(i-3.5)*.055;
      tube(s*x-1.51*angle,5.84,z,.216,.112,3.29,folds[i],angle);
    }
    kit.swing(s*4.28,4.22,true,()=>{
      for(let i=0;i<folds.length;i++){
        const x=4.28+(i-2.5)*.095,z=-10.11+.08*(i%2);
        const angle=s*(i-3.5)*.055;
        tube(s*x-.97*angle,3.24,z,.106,.177,2.06,folds[i],-angle);
        tube(s*x-1.94*angle,2.23,z,.181,.182,.08,brass,-angle);
      }
    });
    tube(4.28*s,4.22,-10.11,.401,.39,.16,brass);
    oval(4.28*s,4.2,-9.72,.092,.095,.076,brass);
    tube(4.28*s,3.92,-9.72,.028,.092,.36,brass);
    plant(kit,3.3*s,2.15,-10.26,s===1?1.62:1.24,s+2);
    if(!compact)plant(kit,2.58*s,2.15,-10.27,.77,s+18);
    pool(5.91*s,4.7,-10.05,2.1,4.4,0xffac54,.17);
  }
}

function lamps(kit){
  const {box,tube,oval,pool,compact}=kit;
  function shade(x,y,z,scale){
    kit.swing(x,8,false,()=>{
      tube(x,(y+8)/2,z,.026,.026,8-y,beam);
      tube(x,y+.46*scale,z,.095*scale,.16*scale,.29*scale,brass);
      tube(x,y+.17*scale,z,.28*scale,.72*scale,.49*scale,pine);
      tube(x,y-.076*scale,z,.725*scale,.74*scale,.075*scale,brass);
      tube(x,y-.13*scale,z,.685*scale,.57*scale,.064*scale,glow(0xffce6a));
      oval(x,y-.16*scale,z,.38*scale,.27*scale,.38*scale,glow(0xfff6bf));
      pool(x,y-.25*scale,z+.28*scale,1.67*scale,1.58*scale,0xffb034,.44);
    });
    pool(x,.026,z,3.6*scale,4*scale,0xffb546,.20,-PI/2);
  }
  for(const s of [-1,1]){
    shade(s*4.85,5.27,-4.06,1.11);
    if(s>0)shade(s*5.48,5.82,4.15,.87);
    for(const z of [-7.33,6.73]){
      const x=7.24*s;
      box(x,3.73,z,.9,.1,.12,brass);tube(x,3.94,z,.14,.18,.44,brass);
      tube(x,4.42,z,.245,.245,.71,glow(0xffdc80));
      for(const y of [4.05,4.78])tube(x,y,z,.32,.32,.09,copper);
      tube(x,4.94,z,0,.39,.29,pine);
      pool(7.82*s,4.38,z,1.76,2.23,0xffbc52,.73,0,PI/2);
    }
    // Strings drape between the rafters on either side of the window.
    const steps=compact?9:13;
    const height=t=>7.56-1.24*Math.sin(PI*t)-.25*t;
    for(let i=0;i<steps;i++){
      const t=i/steps,x=t*7.68*s,y=height(t),dx=7.68*s/steps,dy=height(t+1/steps)-y;
      const z=-5.06;
      box(x+dx/2,y+dy/2,z,Math.hypot(dx,dy)+.02,.028,.032,dark,Math.atan2(dy,dx));
      if(!i)continue;
      box(x,y-.071,z,.065,.14,.072,copper);
      oval(x,y-.18,z,.084,.118,.084,glow(i%3?0xfff1b7:0xffc85c));
      pool(x,y-.19,z+.09,.38,.4,0xffb03b,.56);
    }
  }
  return ()=>shade(-5.48,5.82,4.15,.87);
}

function worktables(kit){
  const {box,tube,oval,pool,compact}=kit;
  function volumes(x,y,z,count){
    for(let i=0;i<count;i++){
      const a=(i%3-1)*.23,c=[wine,pine,0x4c668c,0xd98c33][i%4];
      const w=.81-.036*i;
      box(x,y+.08,z,w,.15,.54,c,0,0,a);
      box(x,y+.08,z+.03,w*.94,.089,.53,paper,0,0,a);
      y+=.157;
    }
  }
  function candle(x,y,z,h){
    tube(x,y+.038,z,.21,.19,.076,brass);
    tube(x,y+h/2,z,.123,.133,h,paper);
    oval(x,y+h+.111,z,.056,.132,.06,glow(0xffdd6b),-.12);
    pool(x,y+h+.085,z+.12,.64,.68,0xffac40,.46);
  }
  // Blueprint drafting table with brass-edged drawers.
  box(-4.75,.58,1.45,3.32,.31,5.86,beam);
  for(const x of [-6.18,-3.32]){
    for(const z of [-1.18,4.08])tube(x,.32,z,.16,.23,.64,oak);
    for(let i=0;i<5;i++){
      const z=-.86+i*1.15;
      box(x+Math.sign(x+4.75)*.26,.53,z,.06,.29,1.075,oak);
      oval(x+Math.sign(x+4.75)*.315,.54,z,.055,.051,.093,brass);
    }
  }
  box(-4.75,.705,1.45,3.66,.052,6.26,brass);
  box(-4.75,.777,1.45,3.22,.012,5.75,pine);
  for(const z of [-.55,1.45,3.45])pool(-4.75,.022,z,2.69,2.76,0x301209,.69,-PI/2);
  // A long walnut counter joins the three existing action stations.
  box(0,.53,-9.03,12.24,1.04,1.19,beam);
  box(0,.2,-9.01,12.44,.19,1.31,dark);
  box(0,1.04,-8.98,12.52,.18,1.48,oak);
  box(0,.93,-8.98,12.48,.054,1.45,brass);
  pool(0,.026,-8.47,7.53,1.6,0x411709,.61,-PI/2);
  for(const x of [-4.25,0,4.25]){
    box(x,.59,-8.425,3.93,.54,.12,oak);
    box(x,.59,-8.35,3.73,.41,.06,beam);
    for(const s of [-1,1]){
      box(x+s*.91,1.53,-8.72,.091,.85,.69,oak);
      oval(x+s*.78,1.54,-8.349,.047,.047,.029,brass);
    }
    box(x,1.944,-8.7,1.97,.1,.76,honey);
    box(x,1.219,-8.68,2,.105,.83,brass);
    tube(x,2.02,-8.67,.094,.157,.11,brass);
    oval(x,2.139,-8.67,.091,.114,.091,glow(0xffdf7b));
    pool(x,2.12,-8.53,.53,.53,0xffc04b,.55);
  }
  for(const s of [-1,1]){
    candle(s*1.64,1.14,-8.87,.68);candle(s*2.04,1.14,-8.64,.37);
    volumes(s*5.71,1.14,-8.97,3);
    if(!compact)plant(kit,s*2.64,1.14,-8.91,1.03,13+s);
    plant(kit,s*6.7,.017,-8.61,2.39,30+s);
    pool(s*6.7,.023,-8.61,1.3,1.27,0x402118,.72,-PI/2);
    pool(s*2.15,.023,-8.56,4.67,1.22,0x341105,.58,-PI/2);
  }
  return ()=>{
    volumes(-5.75,.78,-1.22,3);volumes(-5.55,.78,4.12,2);
    // A brass banker's lamp with a green glass shade.
    tube(-6,.82,3.08,.305,.36,.1,brass);tube(-6,1.41,3.08,.044,.056,1.12,brass);
    tube(-5.79,1.92,3.08,.035,.035,.49,brass,PI/2);
    oval(-5.52,1.88,3.08,.32,.23,.51,jade);
    oval(-5.52,1.81,3.08,.284,.18,.47,glow(0xffecad));
    pool(-5.52,1.71,3.45,.63,.51,0xffc769,.26);pool(-5.31,.791,3.1,1.33,1.3,0xffcd6b,.47,-PI/2);
    tube(-3.32,.97,4.18,.135,.116,.37,0x966642);
    for(let i=0;i<5;i++)tube(-3.32+.046*(i-2),1.31,4.22-.02*i,.02,.026,.52,[brass,wine,honey,paper,pine][i],(2-i)*.16);

    // An unfurled house plan, brass straightedge and a little inkwell.
    const cx=-4.55,cz=1.05,a=.18;
    function line(x,z,w,d,color,y=.806){
      box(cx+x*Math.cos(a)+z*Math.sin(a),y,cz+z*Math.cos(a)-x*Math.sin(a),w,.009,d,color,0,0,a);
    }
    line(0,0,2.22,2.64,paper,.791);
    for(const z of [-1.32,1.32]){
      tube(cx+z*Math.sin(a),.864,cz+z*Math.cos(a),.095,.095,2.26,paper,PI/2,0,a);
      line(0,z*.88,1.91,.016,copper);
    }
    for(const side of [-1,1]){
      line(side*.95,0,.016,2.32,copper);
      line(side*.53,-.17,.032,1.22,pine);
      line(0,-.17+side*.61,1.08,.032,pine);
      for(let i=0;i<4;i++)line(side*.51,.66+i*.085,.49,.024,copper);
    }
    line(-.11,-.42,.029,.68,pine);
    line(.21,-.077,.68,.029,pine);
    line(-.34,.14,.39,.029,pine);
    line(.27,.19,.035,.52,pine);
    box(-3.71,.81,2.81,.19,.046,1.72,brass,0,0,-.47);
    tube(-5.98,.94,.25,.139,.19,.28,0x28465a);
    tube(-5.98,1.12,.25,.084,.09,.1,brass);
    tube(-5.91,1.34,.25,.012,.036,.49,dark,-.28);
    oval(-5.78,1.65,.25,.12,.35,.039,paper,-.48);
  };
}

function threshold(kit){
  const {box,tube,oval,pool}=kit;
  // Mirror the cases so their spines face the room on the return wall.
  const rear={...kit};
  for(const part of ['box','tube','oval'])rear[part]=(x,y,z,w,h,d,c,rz=0,rx=0,ry=0)=>kit[part](-x,y,-z,w,h,d,c,rz,rx,PI+ry);
  for(const s of [-1,1]){
    bookcase(rear,s*6.21,.02,-10.91,2.61,6.52,9+s+(s>0?1:0));
    plant(kit,s*6.24,6.56,10.55,1.15,s+12);
    box(s*1.64,2.2,10.56,.2,4.4,.35,oak);box(s*1.51,2.2,10.42,.061,4.4,.068,brass);
    for(const y of [1.07,3.04]){
      box(.714*s,y,10.64,1.25,1.68,.1,beam);
      box(.714*s,y,10.575,1.094,1.53,.07,y<2?pine:jade);
    }
    for(const y of [2.95,3.56])box(.708*s,y,10.51,1.11,.055,.091,brass);
    box(.699*s,3.03,10.54,.061,1.55,.105,brass);
    oval(s*.21,1.95,10.44,.112,.122,.135,brass);
    plant(kit,3.22*s,.02,10.21,2.61,37+s);
    pool(3.22*s,.02,10.15,1.26,1.31,0x391609,.48,-PI/2);
    // Gold-edged rails frame the repository boards.
    for(const y of [1.27,6.73]){
      box(7.731*s,y,-.5,.24,.22,8.92,oak);
      box(7.585*s,y,-.5,.056,.053,8.76,brass);
    }
    for(const z of [-4.83,3.83])box(s*7.73,4,z,.24,5.39,.21,oak);
    box(4.4*s,6.07,10.51,.2,3.06,.31,oak);
  }
  for(const y of [4.56,7.58])box(0,y,10.49,8.98,.189,.27,oak);
  box(0,4.31,10.51,3.58,.173,.36,honey);
}

function readingCorner(kit,A){
  const {box,tube,oval,pool}=kit;
  const x=5.46,z=-6.09,a=-.62,cos=Math.cos(a),sin=Math.sin(a);
  A.chair={x,z,radius:1.75};
  const cushion=0x237373, piping=0x5caa92;
  function seat(dx,y,dz,w,h,d,color){
    box(x+cos*dx+sin*dz,y,z-sin*dx+cos*dz,w,h,d,color,0,0,a);
  }
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      seat(.95*s,.21,.74*t,.19,.41,.19,beam);
      seat(.95*s,.095,.74*t,.205,.063,.205,brass);
      pool(x+.95*s*cos+.74*t*sin,.026,z-.95*s*sin+.74*t*cos,.52,.52,0x33110a,.89,-PI/2);
    }
    seat(1.06*s,.92,0,.42,1.06,2.23,cushion);
    seat(1.06*s,1.4,0,.45,.077,2.24,piping);
    tube(x+cos*1.06*s,1.5,z-sin*1.06*s,.241,.241,2.29,jade,0,PI/2,a);
    oval(x+cos*1.06*s+sin*1.15,1.5,z-sin*1.06*s+cos*1.15,.1,.1,.1,brass);
    seat(.94*s,1.77,-.87,.42,1.94,.68,pine);
    for(let y=1.62;y<2.68;y+=.16)seat(.94*s,y,-.517,.045,.045,.04,brass);
    for(const y of [2.04,2.47])seat(s*.48,y,-.513,.084,.087,.089,brass);
  }
  seat(0,.4,0,2.53,.22,2.18,beam);
  seat(0,.56,0,2.5,.16,2.19,brass);
  seat(0,.81,0,1.87,.367,2.17,jade);
  seat(0,.87,0,1.899,.04,2.19,piping);
  seat(0,1.78,-.88,2.29,1.98,.631,cushion);
  oval(x-.9*sin,2.71,z-.9*cos,1.169,.36,.344,cushion,0,0,a);
  pool(x,.028,z,2.83,2.54,0x281009,.81,-PI/2);
  pool(x-.3,.027,z+.34,1.75,1.5,0x281009,.56,-PI/2);
  pool(x-.17,1,z+.2,.73,.58,0x1a2126,.62,-PI/2);
}

function brasswork(kit,A){
  const {tube,oval,pool,box}=kit;
  // Brass footings for the three signal crystals and the orrery.
  for(const {x,z} of A.metricPositions){
    tube(x,.14,z,.52,.57,.25,beam);
    tube(x,.28,z,.48,.52,.09,brass);
    pool(x,.027,z,1.13,.97,0x280e0a,.72,-PI/2);
  }
  const {x,z}=A.core.position;
  tube(x,.127,z,1.72,1.75,.18,beam);
  tube(x,.22,z,1.71,1.74,.051,brass);
  tube(x,.65,z,1.62,1.62,.099,brass);
  tube(x,.76,z,1.31,1.39,.16,pine);
  tube(x,.85,z,1.32,1.35,.037,brass);
  pool(x,.026,z,2.64,2.71,0x32130a,.82,-PI/2);
  for(let i=0;i<18;i++){
    const a=i/18*PI*2,dx=Math.sin(a),dz=Math.cos(a);
    box(x+1.605*dx,.43,z+1.605*dz,.15,.15,.096,brass,PI/4,0,a);
    if(!kit.compact)oval(x+dx*1.51,.723,z+dz*1.51,.044,.05,.044,glow(0xffc764));
  }
  for(const dx of [-6.18,-3.32])for(const dz of [-1.18,4.08])pool(dx,.029,dz,.84,.72,0x34140a,.73,-PI/2);
}

export function installAtelierInterior(T,A,compact,mesh){
  const install=(name,geo,mat)=>{
    const model=mesh(geo,mat);model.name=name;A.group.add(model);return model;
  };
  furnishAtlas(A.actionsCanvas);
  // The paned glass is a cut-out arch (no alpha or new texture).
  const vertices=[],uv=[],indices=[];
  for(let i=0;i<=32;i++){
    const a=i*PI/32,x=-4.35*Math.cos(a),h=3.68+1.94*Math.sin(a),u=.5+x/8.7;
    vertices.push(x,2,-10.75,x,2+h,-10.75);uv.push(u,0,u,h/5.62);
    const j=i*2;if(i)indices.push(j-2,j,j-1,j-1,j,j+1);
  }
  const arch=new T.BufferGeometry();
  arch.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  arch.setAttribute('uv',new T.Float32BufferAttribute(uv,2));arch.setIndex(indices);
  install('AtelierValley',atelierUV(arch,glass),new T.MeshBasicMaterial({map:A.actionsCanvas.texture,toneMapped:false}));
  const rug=install('AtelierCarpet',atelierUV(new T.PlaneGeometry(15.84,4.84),runner),new T.MeshLambertMaterial({map:A.actionsCanvas.texture}));
  rug.rotation.set(-PI/2,0,PI/2);rug.position.set(0,.021,.17);
  const kit=furnitureKit(T,compact,install);
  timber(kit);pictureWindow(kit);threshold(kit);readingCorner(kit,A);installReadingChair(kit,A);brasswork(kit,A);
  coffeeTable(kit,A);
  const pendant=lamps(kit),paperwork=worktables(kit);
  A.deskRanges=kit.finish(()=>{pendant();paperwork();});
  // Use the same tabby sculpt with an independent sleepy pose. Its eye index
  // range and joints must not follow the live cat left outside in the plaza.
  const cat=createScarfCat(true,()=>new T.MeshLambertMaterial(),true);
  cat.group.traverse(part=>{
    if(part.isMesh){A.resources.geometries.add(part.geometry);A.resources.materials.add(part.material);}
  });
  cat.group.name='AtelierNappingCat';
  cat.group.position.set(A.chair.x-.18,1.003,A.chair.z+.17);
  cat.group.rotation.y=-.52;cat.group.scale.setScalar(1.06);
  A.group.add(cat.group);A.nappingCat=cat;
  A.life=createAtelierLife(T,A,compact,kit.swings,install);
}
