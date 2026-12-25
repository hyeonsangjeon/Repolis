// Paint the existing 256 px street maps once. Each block has its own bevel,
// a little mica and a worn lower edge. No new textures or random scene input.
const slate=['#877e7c','#ae9582','#978881','#94827a','#978d86','#817d80','#8d817c'];
const honey=['#e8c9a7','#efcfa5','#eac59e','#e8c8a6','#f5dcb8','#f3d5af','#dec2a7'];

function brush(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>8)/16777216;
}

function cobbles(g){
  const band=64/3;
  g.fillStyle='#7c706b'; g.fillRect(0,0,256,256);
  // Overlapping stone fans. The upper half of the next row cuts the
  // previous one into scallops. The seam is a whole number of courses.
  for(let row=1;row<=9;row++){
    const y=row*32,random=brush(29219+row%8);
    for(let i=0;i<2;i++){
      const x=(row%2)*64+128*i;
      for(let j=0;j<3;j++){
        const n=[4,9,13][j],r=j*band,R=r+band;
        for(let k=0;k<n;k++){
          const a=Math.PI*(1+k/n)+.011,b=Math.PI*(1+(k+1)/n)-.011;
          const col=slate[Math.floor(random()*slate.length)];
          for(const cx of x?[x]:[0,256]){
            g.beginPath();
            g.arc(cx,y,R,a,b);
            g.arc(cx,y,r,b,a,true);
            g.closePath();
            g.fillStyle=col; g.fill();
            g.strokeStyle='#6d6061'; g.lineWidth=1.05; g.stroke();
            g.beginPath(); g.arc(cx,y,R-1.5,a+.025,b-.025);
            g.strokeStyle='#ffedcf70'; g.lineWidth=1.35; g.stroke();
            g.beginPath(); g.arc(cx,y,r+1.3,a,b);
            g.strokeStyle='#3f292a4d'; g.stroke();
          }
        }
      }
    }
  }
  // Teal enamel and sandstone edging echo the compass in the square.
  for(const side of [0,256]){
    g.save(); g.translate(side,0); if(side)g.scale(-1,1);
    g.fillStyle='#625654'; g.fillRect(0,0,18,256);
    for(let i=0;i<16;i++){
      const y=i*16;
      g.fillStyle=i%2?'#be8a5c':'#dca16b'; g.fillRect(0,y,4,15);
      g.fillStyle=i%2?'#517c79':'#477673'; g.fillRect(5,y,9.5,15);
      g.fillStyle='#e7b879'; g.fillRect(15,y,2,16);
      if(i%4===1){
        g.fillStyle='#ffe2a3';
        g.beginPath(); g.moveTo(9.75,y+1);g.lineTo(13.7,y+8);
        g.lineTo(9.75,y+15);g.lineTo(5.8,y+8);g.fill();
      }
    }
    g.restore();
  }
}

function limestone(g,random){
  g.fillStyle='#ad8a72'; g.fillRect(0,0,256,256);
  const h=256/12;
  for(let i=0;i<12;i++){
    let x=-random()*26;
    for(let j=0;j<8;j++){
      const w=32*(1+(j%2?-1:1)*(.13+.13*Math.sin(i*4.3)));
      const col=honey[Math.floor(random()*honey.length)],y=i*h;
      for(const u of x<0?[x,x+256]:[x]){
        g.beginPath();
        if(g.roundRect)g.roundRect(u+.48,y+.53,w-.96,h-1.06,[3,1.8,3,2.2]);
        else g.rect(u+.5,y+.5,w-1,h-1);
        g.fillStyle=col;g.fill();
        g.fillStyle='#fff6e38c';g.fillRect(u+2,y+.71,w-5,1.6);
        g.fillStyle='#ab705b59';g.fillRect(u+3,y+h-2.3,w-6,1.8);
        g.fillStyle='#b7805c3b';g.fillRect(u+w-2.4,y+3,2,h-6);
      }
      x+=w;
    }
  }
}

export function dressStreets(road,walk,grass){
  const random=brush(5674);
  for(const [tile,paint] of [[road,cobbles],[walk,limestone]]){
    const g=tile.image.getContext('2d');
    g.save();
    paint(g,random);
    for(let i=0;i<1800;i++){
      g.fillStyle=i%2?'#fff7db30':'#4d30261a';
      g.fillRect(random()*256,random()*256,random()*2+.45,random()+.5);
    }
    g.restore();
  }
  // Small curved broken strokes in the grass also catch through the frost.
  const g=grass.image.getContext('2d');
  g.save();
  for(let i=0;i<310;i++){
    const x=random()*245+5,y=random()*245+7;
    g.fillStyle=i%3?'#386a504f':'#f4f8a359';
    for(let j=-1;j<=1;j++){
      g.beginPath();g.moveTo(x,y);g.lineTo(x+2.7*j,y-2-random()*3);g.lineTo(x+1.6,y);g.fill();
    }
  }
  g.restore();
}

// Three's default ring UV projects a square from overhead. Unwrap both
// circular edges, using the duplicated endpoint for a seamless last tile.
export function wrapStreet(geometry){
  const uv=geometry.attributes.uv,n=uv.count/2-1;
  for(let side=0;side<2;side++)for(let i=0;i<=n;i++)uv.setXY(side*(n+1)+i,side,i/n);
  return geometry;
}
