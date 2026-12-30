import {moonLight} from './lagoon-sky-quiz.js?v=4';
import {charts} from './lagoon-sky-charts.js?v=1';

// Small engraved plates in an 800 × 520 sky. Positions are rounded, rotated
// sketches of the main stars, not constellation borders or a live ephemeris.
// Each list is [x,y,relative size,optional hue] in the same frame as its
// illustration. Keeping the lines independent preserves the puzzle's clues.
export const atlas={...charts,
  orion:{
    points:[[399,100,5],[318,141,9,'#ff8852'],[440,158,6],[412,267,5],[395,282,5],[376,294,5],[348,420,6],[482,396,9,'#8adfff']],
    chains:[[0,1,5,4,3,2,0],[5,6,7,3]],
    outline:'M382 122Q362 99 375 77Q366 42 334 49Q374 17 396 62Q423 56 431 85L423 87L429 99L420 101L418 116L405 117L409 130L445 134L503 161L573 173Q592 159 602 178L590 190L501 190L452 177Q451 214 416 257Q414 284 450 313L431 322L474 353L491 388L525 408L469 414L446 375L395 348L374 391L369 441L393 467L323 461L328 441L345 388L350 346L329 339L355 290L308 166L277 143L249 66L217 48L242 38L272 51L303 110L346 125Z',
    etch:'M373 87Q393 77 428 83M380 80L381 100L390 112L392 81M350 136Q310 135 312 166M318 171L343 159L361 175L367 224L398 244L445 206M439 138L434 174L450 177M355 284L420 246M358 301L422 264M383 294L370 337M399 285L420 325M349 346L430 322M340 402L373 410M459 367L477 353M363 285L300 371L313 365L375 291M289 106L272 118M343 151Q314 277 184 300Q295 350 363 281M317 179Q300 250 244 285M303 123L201 53L217 31L314 115M531 49Q665 148 562 321L518 179Z M488 178L636 178L621 169L621 187L636 178M548 58Q665 160 574 309M580 163L585 195'
  },
  cassiopeia:{
    points:[[645,171,6],[557,329,7],[423,219,8],[303,279,6],[155,182,5]],
    chains:[[4,3,2,1,0]],
    // A queen's celestial crown, with the W picked out in gemstones.
    outline:'M155 182Q312 310 253 127Q347 263 400 66Q461 259 551 119Q487 299 645 171L573 376Q400 433 227 376Z',
    etch:'M155 182L270 333L253 127L382 312L400 66L442 312L551 119L530 330L645 171M214 341Q400 391 586 341M222 365Q400 416 578 365M275 219L306 265L337 248L363 275L391 247L418 271L445 242L475 265L503 217M400 121L382 160L400 199L418 160ZM392 321L400 292L408 321L400 339ZM212 246L244 275L228 275ZM590 244L559 275L576 276ZM251 102L235 122L252 142L269 121ZM549 93L533 113L550 133L566 112ZM400 26L384 51L400 76L416 51ZM261 357L281 349L298 365L281 371ZM516 366L535 348L554 357L535 372ZM371 379L400 362L429 379L400 396Z'
  },
  cygnus:{
    points:[[283,98,9],[344,197,7],[554,423,6,'#ffc975'],[473,102,6],[246,311,6],[433,296,5]],
    chains:[[0,1,5,2],[3,1,4]],
    outline:'M283 98Q341 103 371 156Q426 56 548 53Q622 55 695 108Q608 91 572 124L626 132Q582 156 520 154L568 170Q514 195 461 182L505 203Q465 224 398 208Q401 247 462 286C501 310 466 370 534 386Q578 376 580 414L607 446L556 432Q537 440 526 420C436 407 481 334 434 311Q373 282 347 244Q338 330 280 360L290 315Q242 389 196 389L216 357Q162 410 83 400Q174 361 189 295Q200 230 310 187L218 123L270 133L247 65Z',
    etch:'M303 185Q384 199 430 279M373 148Q393 176 398 208M404 161Q496 69 655 94M424 172Q475 114 572 124M435 174Q479 141 520 154M454 178Q505 171 537 172M415 191Q448 195 468 215M301 208Q199 232 199 303Q179 351 120 389M309 225Q219 250 216 357M320 239Q259 304 239 360M326 249Q281 312 291 320M283 98L318 155L271 135M580 414L557 431M561 407a4 4 0 1 1-8 0a4 4 0 1 1 8 0M548 390Q517 421 496 395'
  },
  lyra:{
    points:[[496,147,10],[431,199,5],[434,110,5],[347,230,6],[304,410,6],[384,382,6]],
    chains:[[0,1,2,0],[1,3,4,5,1]],
    outline:'M305 156Q240 129 254 88C271 36 347 57 338 109Q325 168 303 211Q256 297 318 344Q373 357 427 303Q474 250 505 173C524 125 596 149 584 204Q571 252 522 230C489 309 480 450 362 464C271 480 192 411 213 335Q228 272 305 156Z',
    etch:'M286 190L521 269L531 244L299 165ZM326 201L278 343M350 211L300 363M379 221L322 381M409 231L355 389M438 242L387 392M465 249L430 368M489 258L460 349M261 344Q321 400 429 362M246 363Q310 434 440 388M232 371Q270 461 368 441Q449 420 471 353M298 117Q285 95 305 92Q330 86 312 130Q270 144 269 96M547 203Q572 184 543 174Q514 182 532 207Q553 234 575 199M244 355L248 315Q269 275 277 258M302 399L310 421L343 419L362 441M338 396L356 419L381 399L355 378Z'
  },
  leo:{
    points:[[160,300,7],[302,212,6],[296,297,5],[561,358,9],[563,278,5],[512,228,6],[524,168,5],[612,122,5],[640,157,5]],
    chains:[[0,1,2,0],[1,5,4,3,2],[5,6,7,8]],
    outline:'M240 231Q274 164 363 184Q424 210 473 177Q474 116 523 97L552 61L572 79L601 56L610 82Q655 84 660 132L691 165L671 200L663 229L612 220L605 283L578 268L576 306L566 297L563 395Q616 388 625 426L523 426L505 320L476 375L440 398Q488 401 474 426L394 427L407 388L462 302Q412 326 362 304L337 341L278 380L291 403Q347 395 342 427L259 427L235 368L261 317Q237 295 238 249Q177 229 163 321Q137 341 117 299Q141 296 151 277Q186 204 240 231Z',
    etch:'M239 260Q278 171 330 246Q349 276 302 337L271 364L281 380M313 311Q347 281 358 305M475 177L448 231L469 225L451 262L479 255L464 287L502 275L508 321M477 164L520 137L499 178L544 160L519 212L567 216L547 245L576 243L567 267M587 91Q563 130 595 171Q586 198 612 220M661 131L641 128L620 139L648 145M686 167L666 158L670 177L654 190L625 186M604 114Q571 83 570 115Q576 133 604 114M587 281L550 313M528 338L538 403L563 395M311 406L320 426M593 407L604 426M158 298L146 316M165 304L158 316'
  },
  scorpius:{
    points:[[551,93,6],[565,135,6],[565,186,5],[493,171,4],[465,181,9,'#ff704d'],[443,206,4],[396,294,5],[390,348,4],[383,412,5],[336,426,5],[268,428,6],[235,389,5],[247,371,4],[269,341,6],[277,343,4]],
    chains:[[0,1,2],[1,3,4,5,6,7,8,9,10,11,12,13]],
    outline:'M373 303Q355 221 435 152L438 100Q464 32 556 51L511 78L579 80L546 117L473 122L475 133Q508 113 552 128L579 163L573 197L617 160L687 186L636 198L674 224Q605 247 540 213L520 192Q476 242 458 278Q421 320 416 327C445 482 218 488 218 389Q208 339 269 326L279 305L316 328L333 367L302 350L273 364Q245 387 269 399Q350 438 371 381Q375 341 373 303Z',
    etch:'M374 303Q396 290 416 327M376 342Q407 327 422 343M363 397Q402 386 411 406M321 416L331 451M272 401L256 432M215 391L253 385M231 343L260 363M265 333L291 356M378 252Q421 228 457 279M402 205Q452 197 483 236M425 165Q478 152 504 206M499 128L535 179L520 192M392 199L340 145L281 150M403 175L372 91L304 61M383 225L311 191L251 214M378 263L336 246L281 272M508 214L578 250L617 326M488 242L549 276L578 370M473 272L507 318L528 394M450 298L478 339L474 390M433 152L475 133M540 213L570 197M471 120L480 100L541 100M584 205L616 189L637 200'
  }
};

const TAU=Math.PI*2;
function ring(c,x,y,r,ink,width=1,begin=0,end=TAU){
  c.beginPath();c.arc(x,y,r,begin,end);c.lineWidth=width;c.strokeStyle=ink;c.stroke();
}
function dot(c,x,y,r,ink){
  c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function haze(c,x,y,r,tint){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00');
  dot(c,x,y,r,g);
}
function glint(c,x,y,r,tint){
  c.fillStyle=tint;c.beginPath();c.moveTo(x,y-r);
  c.quadraticCurveTo(x,y,x+r*.8,y);c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r*.8,y);c.quadraticCurveTo(x,y,x,y-r);
  c.fill();
}
function brush(c,d,ink,width,fill){
  const path=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(path);}
  c.strokeStyle=ink;c.lineWidth=width;c.stroke(path);
}
function field(c,moon,reveal){
  c.save();
  c.translate(400,260);c.scale(1.55,1);
  haze(c,0,0,260,'#061230e6');
  haze(c,-54,-54,193,'#4659be61');
  haze(c,73,22,173,reveal?'#ba508549':'#00b6ba38');
  c.restore();
  // A small, deterministic dusting so a new clue doesn't rearrange the sky.
  for(let i=1;i<=190;i++){
    const x=400+Math.sin(i*73)*Math.sqrt(i)*24,y=260+Math.cos(i*73)*Math.sqrt(i)*16;
    if(i%21===0)glint(c,x,y,6,'#ffd997c2');
    else dot(c,x,y,i%5===0?1.5:.86,'#d7effca8');
  }
  const brass='#ffdc906e';
  c.save();c.translate(400,260);
  for(const turn of [-1,1]){
    c.save();c.scale(turn,1);
    brush(c,'M289 0H368M316 -5L324 0L316 5L308 0ZM362 -3L368 0L362 3',brass,1.6);
    glint(c,338,0,11,'#ffe8ad');
    c.restore();
  }
  if(!moon){
    c.scale(1.24,1);
    for(const a of [Math.PI-.64,-.64]){
      ring(c,0,0,234,brass,1.3,a,a+1.28);
      ring(c,0,0,240,'#ffcf793d',1,a+.13,a+1.15);
    }
    for(let i=0;i<96;i++){
      const a=TAU*i/96;
      if(Math.abs(Math.sin(a))>.56)continue;
      const r=i%4===0?244:238;
      c.beginPath();c.moveTo(227*Math.cos(a),227*Math.sin(a));c.lineTo(r*Math.cos(a),r*Math.sin(a));
      c.strokeStyle=brass;c.lineWidth=1.3;c.stroke();
    }
  }
  c.restore();
}

function constellate(c,{points,chains,outline,etch},reveal,missing){
  if(reveal){
    const wash=c.createLinearGradient(245,64,532,405);
    wash.addColorStop(0,'#a4ffff58');wash.addColorStop(.57,'#5d9dd731');wash.addColorStop(1,'#ff966e38');
    brush(c,outline,'#ffb55045',8,wash);
    brush(c,outline,'#ffe1a8e8',2.4);
    brush(c,etch,'#ffd88fc4',1.9);
  }
  c.beginPath();
  for(const chain of chains)for(const [i,n] of chain.entries()){
    const [x,y]=points[n];
    if(i===0)c.moveTo(x,y);
    else c.lineTo(x,y);
  }
  c.strokeStyle=reveal?'#ffe3894a':'#77c0ff50';c.lineWidth=9;c.stroke();
  c.strokeStyle=reveal?'#fff2b3':'#d1faffed';c.lineWidth=3.2;
  if(!reveal)c.setLineDash([9,7]);
  c.stroke();c.setLineDash([]);
  for(const [index,[x,y,r,hue]] of points.entries()){
    if(missing&&index===Math.floor(points.length/2)){
      dot(c,x,y,17,'#192043');ring(c,x,y,17,'#ffcc66',3);continue;
    }
    const color=hue||(reveal?'#ffbd55':'#8adfff');
    haze(c,x,y,8*r,color+'5a');
    haze(c,x,y,4*r,color+'e6');
    ring(c,x,y,r*1.88,color+'da',1.6);
    glint(c,x,y,4*r,color);
    glint(c,x,y,3.65*r,'#fffce6');
    dot(c,x,y,1.05*r,'#fffef5');
    if(r>7)dot(c,x,y,.62*r,hue&&hue!=='#8adfff'?'#ffbd87':'#cbf9ff');
  }
}

function traceStars(c,{points,chains},progress){
  // A glint travels each line once when a drawing opens. Follow bends
  // rather than cutting across them with a straight tail.
  for(const chain of chains){
    for(let i=7;i>=0;i--){
      const u=(chain.length-1)*progress-i*.038;
      if(u<0)continue;
      const j=Math.floor(u),f=u-j;
      const a=points[chain[j]],b=points[chain[j+1]];
      const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
      if(i===0){
        haze(c,x,y,36,'#ffe167d1');glint(c,x,y,24,'#fffde9');
      }else dot(c,x,y,(8-i)*.74,'#fffee8e0');
    }
  }
}

// Project a hemisphere onto a disk. The two halves of the terminator curve
// are scaled arcs. The full and new phases collapse to a circle and a line.
function sunlight(c,x,y,r,step){
  const [a,b]=moonLight(step);
  c.beginPath();
  for(let j=0;j<=100;j++){
    const angle=Math.PI*j/50;
    c.lineTo(x+(j<=50?b:-a)*r*Math.sin(angle),y-r*Math.cos(angle));
  }
  c.closePath();
}
function lunarTexture(compact){
  const layer=document.createElement('canvas');
  const side=compact?360:544;
  layer.width=layer.height=side;
  const c=layer.getContext('2d');
  c.translate(side/2,side/2);c.scale(side/294,side/294);
  c.beginPath();c.arc(0,0,147,0,TAU);c.clip();
  let seed=198;
  function rand(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  // Moon seas, crater lips and a southern ray crater. One continuous texture
  // across both sides so features stay fixed as the Sun's angle changes.
  const ink='#67395f23';
  const seas=[
    'M-122 -48Q-124 -65 -99 -69Q-100 -86 -75 -79L-61 -97Q-28 -112 -18 -86Q4 -76 -17 -51L-39 -44Q-42 -14 -63 -21C-75 -5 -58 5 -85 18Q-91 44 -102 45L-123 35L-137 9L-133 -22Z',
    'M3 -60Q17 -84 37 -70Q62 -57 40 -36L34 -37Q31 -23 13 -32Q-1 -41 3 -60Z',
    'M40 -31Q64 -47 83 -24L82 -7Q97 9 71 7L63 3Q48 8 33 -10L38 -20Z',
    'M89 -14Q124 -9 122 31L103 45L84 31L95 8L81 1ZM52 16Q72 6 81 30Q86 52 61 54Q45 41 52 16Z',
    'M-62 13Q-20 6 -18 29Q-5 53 -28 59Q-55 76 -51 44ZM-99 46Q-80 25 -67 47Q-55 68 -85 83Q-101 73 -99 46Z'
  ];
  for(const [x,y,r] of [[-109,8,41],[-40,-63,46],[-83,-44,47],[-41,35,44],[-74,51,32],
    [26,-53,40],[56,-20,41],[67,27,28],[88,6,41],[99,36,22]]){
    haze(c,x,y,r,'#61326858');
  }
  for(const sea of seas){
    brush(c,sea,ink,.7,ink);
    const path=new Path2D(sea);
    c.save();c.clip(path);
    for(let k=0;k<110;k++)dot(c,rand()*294-147,rand()*294-147,7+rand()*23,'#5d214c0d');
    c.restore();
  }
  dot(c,107,-43,15,ink);haze(c,103,-41,14,'#63233d5e');
  // Scatter fine gold flecks, then larger craters with a foreshortened rim.
  for(let k=0;k<960;k++){
    const x=rand()*294-147,y=rand()*294-147;
    dot(c,x,y,rand()*1.8,k%3?'#ffffeb56':'#a45c4429');
  }
  for(let k=0;k<156;k++){
    const a=rand()*TAU,d=Math.sqrt(rand())*144;
    const r=k<10?rand()*5+4:rand()*2.8+1;
    c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d);
    c.rotate(a);c.scale(Math.sqrt(1-(d/147)**2),1);c.rotate(-a);
    dot(c,0,0,r,'#66243a25');
    ring(c,0,0,r,'#fffae19e',1.1,.28,2.95);
    ring(c,0,0,r*.81,'#8120352c',1.3,3.88,5.86);
    c.restore();
  }
  for(const [x,y,r] of [[-21,97,6],[-50,-22,4],[-91,-16,3],[-85,-53,2]]){
    haze(c,x,y,6*r,'#fffcedcc');
    for(let k=0;k<24;k++){
      const a=rand()*TAU,length=r*(4+rand()*10);
      c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*length,y+Math.sin(a)*length);
      c.strokeStyle='#fffef57d';c.lineWidth=.55+rand();c.stroke();
    }
    dot(c,x,y,r,'#fffbdfdb');dot(c,x,y,r*.5,'#99514576');
  }
  return layer;
}
const phaseX=i=>400+(i-3.5)*76;
const phaseY=i=>473-(i-3.5)**2*3.5;

// Canvas uses object-fit:contain. Pointer targets follow the drawn disks,
// including when the view is letterboxed or the phone changes orientation.
export function phaseAt(box,clientX,clientY){
  const scale=Math.min(box.width/800,box.height/520);
  if(!scale)return -1;
  const x=400+(clientX-box.left-box.width/2)/scale;
  const y=260+(clientY-box.top-box.height/2)/scale;
  const i=Math.floor((x-phaseX(-.5))/76);
  return i>=0&&i<8&&Math.abs(y-phaseY(i))<Math.max(34,22/scale)?i:-1;
}

function paintMoon(c,surface,step,reveal){
  c.save();c.translate(400,reveal?217:258);
  const size=reveal ? .88 : 1.05;c.scale(size,size);
  const r=147;
  c.save();c.globalAlpha=.5-.42*Math.cos(step*Math.PI/4);
  haze(c,0,0,260,'#ffc973cd');
  c.restore();
  for(const tilt of [-.22,.22]){
    c.beginPath();c.ellipse(0,0,268,125,tilt,0,TAU);
    c.lineWidth=1.45;c.strokeStyle='#f7d4a688';c.stroke();
    for(const d of [-1,1])glint(c,d*261,d*tilt*257,10,'#ffe0a5');
  }
  ring(c,0,0,191,'#ffdc8c8c',1.7);
  ring(c,0,0,200,'#ffdc8c63',1.2);
  for(let i=0;i<96;i++){
    const a=TAU*i/96;
    if(i%12===0)glint(c,218*Math.sin(a),218*Math.cos(a),10,'#fff3b8');
    const radius=i%4===0?204:193;
    c.beginPath();c.moveTo(184*Math.sin(a),184*Math.cos(a));c.lineTo(radius*Math.sin(a),radius*Math.cos(a));
    c.lineWidth=1.6;c.strokeStyle=i%4===0?'#f9d393ce':'#f9d39382';c.stroke();
  }
  // A dark, cool disk in earthshine with honey-coloured sunlight.
  const dark=c.createRadialGradient(-40,0,5,0,0,r);
  dark.addColorStop(0,'#19203f');dark.addColorStop(.9,'#302b57');dark.addColorStop(1,'#464774');
  dot(c,0,0,r,dark);
  const lit=c.createLinearGradient(0,-r,0,r);
  lit.addColorStop(0,'#ffffe3');lit.addColorStop(.48,'#fff5b5');lit.addColorStop(1,'#ffb467');
  sunlight(c,0,0,r,step);
  c.fillStyle=lit;c.fill();
  c.save();c.globalAlpha=.09;c.drawImage(surface,-r,-r,2*r,2*r);c.restore();
  c.save();sunlight(c,0,0,r,step);c.clip();
  c.drawImage(surface,-r,-r,2*r,2*r);
  const rim=c.createRadialGradient(0,0,r*.82,0,0,r);
  rim.addColorStop(0,'#fffaca00');rim.addColorStop(1,'#fffad57a');
  dot(c,0,0,r,rim);c.restore();
  ring(c,0,0,r,'#cbd6ff87',1.3);
  c.restore();
  if(!reveal)return;
  // The eight stops on a lunation. The active marker travels through the
  // sequence, wrapping from the waning crescent back to new moon.
  for(let i=0;i<8;i++){
    const x=phaseX(i),y=phaseY(i);
    const active=(Math.round(step)+8)%8===i;
    if(active){
      haze(c,x,y,47,'#ffe773bf');
      ring(c,x,y,28,'#ffe392',2.8);glint(c,x,y-32,8,'#fff3b3');
    }
    if(i<7)dot(c,x+38,phaseY(i+.5),2,'#ffe0a5c7');
    dot(c,x,y,20,'#1d2342');sunlight(c,x,y,20,i);c.fillStyle='#ffeab0';c.fill();
    ring(c,x,y,20,'#ffe4abbd',1.5);
  }
}

// Repaint only on input plus a short, bounded celebration. No private clock,
// WebGL context, external assets or idle work. Both backing stores are
// released on leaving the game; reduced motion needs only the front one.
export function skyPlate(canvas,{compact,reduced}){
  const w=compact?1000:1440;
  canvas.width=w;canvas.height=w*.65;
  const c=canvas.getContext('2d');
  const layer=reduced?canvas:document.createElement('canvas');
  layer.width=w;layer.height=w*.65;
  const ink=layer.getContext('2d');
  let texture;
  let t=0,action='',state,from=0,direction=0;
  function draw(step){
    ink.setTransform(w/800,0,0,w/800,0,0);ink.clearRect(0,0,800,520);
    ink.lineCap='round';ink.lineJoin='round';
    const reveal=state.phase==='reveal';
    field(ink,!state.art,reveal);
    if(state.art)constellate(ink,atlas[state.art],reveal,!reveal&&state.task==='missing');
    else if(!reveal&&state.task==='eclipse'){
      const lunar=state.subject===4;
      const earth=lunar?405:617,moon=lunar?617:405;
      ink.strokeStyle='#ffea92';ink.lineWidth=2;ink.setLineDash([5,7]);
      ink.beginPath();ink.moveTo(178,255);ink.lineTo(617,255);ink.stroke();ink.setLineDash([]);
      haze(ink,178,255,163,'#ffb631dd');
      dot(ink,178,255,63,'#ffe17c');dot(ink,171,250,56,'#fff0aa');
      dot(ink,earth,255,49,'#5da3e6');
      brush(ink,'M'+earth+' 207l-21 13l4 21l23 13l-6 23l9 21l23 -28l-9 -29l-24 -11l18 -16Z','#80c9b6',1,'#91d7ad');
      dot(ink,moon,255,24,'#dedbce');dot(ink,moon+7,249,6,'#b8b6b1');dot(ink,moon-8,257,5,'#c4c1b5');
    }
    else paintMoon(ink,texture??=lunarTexture(compact),step,reveal);
  }
  function show(){
    if(reduced)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(layer,0,0);
  }
  function frame(dt){
    if(!action)return;
    t+=dt;
    const turning=action==='turn'||action==='predict';
    const duration=action==='predict' ? .62 : turning ? Math.max(.38,.17*Math.abs(direction)) : 1.36;
    const progress=Math.min(1,t/duration);
    if(turning)draw(from+direction*progress*progress*(3-2*progress));
    show();
    if(progress>=1){
      action=action==='predict'&&state.marks.at(-1)?'burst':'';
      t=0;return;
    }
    if(action!=='burst')return;
    const count=compact?30:64;
    c.setTransform(w/800,0,0,w/800,0,0);
    const figure=atlas[state.art],points=figure?.points;
    if(figure)traceStars(c,figure,progress);
    for(let i=0;i<count;i++){
      const a=TAU*i/count,base=points?points[i%points.length]:[400+135*Math.cos(a),217+135*Math.sin(a)];
      const d=2+(1-(1-progress)**3)*(48+41*Math.sin(i*51));
      const size=(3.5+4*(i%4))*Math.sin(Math.PI*progress);
      glint(c,base[0]+Math.cos(a)*d,base[1]+Math.sin(a)*d,size,i%3?'#ffe8a2':'#affff5');
    }
  }
  function paint(next,kind,delta){
    t=0;from=state?.view;direction=delta;state=next;
    action=reduced?'':kind;
    if(action==='turn')return;
    if(action==='predict'){direction=state.step;draw(from);show();return;}
    draw(state.view);show();
  }
  return {paint,frame,dispose(){
    canvas.width=canvas.height=layer.width=layer.height=0;
    if(texture)texture.width=texture.height=0;
    action='';state=null;
  }};
}
