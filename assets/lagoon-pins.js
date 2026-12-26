// Five enamel pins share the same artwork on the pier, in the book, and
// above a finished round. Local paths only. No fonts or image downloads.
const butter='#ffda72',white='#fff5d8',ink='#172c4b';
export function enamelPin(id){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 64 54');svg.setAttribute('aria-hidden','true');
  svg.classList.add('lagoonPin');
  function path(d,fill,stroke='none',width=1){
    const p=document.createElementNS(ns,'path');
    p.setAttribute('d',d);p.setAttribute('fill',fill);p.setAttribute('stroke',stroke);
    p.setAttribute('stroke-width',width);svg.append(p);
  }
  function oval(x,y,r,t,fill){
    const e=document.createElementNS(ns,'ellipse');
    for(const [k,v] of Object.entries({cx:x,cy:y,rx:r,ry:t,fill}))e.setAttribute(k,v);
    svg.append(e);
  }
  function sparkle(x,y,s,c=white){
    path('M'+x+' '+(y-s)+'q0 '+s+' '+s+' '+s+'q-'+s+' 0 -'+s+' '+s+'q0 -'+s+' -'+s+' -'+s+'q'+s+' 0 '+s+' -'+s,c);
  }
  if(id==='fish'){
    path('M21 20Q28 6 40 11L35 21M25 34Q26 47 35 46L36 36','#ff8075');
    path('M38 28Q48 15 58 15L54 26Q59 31 59 38Q47 38 38 28','#ec5258',butter,1.2);
    path('M9 29Q18 5 45 27Q33 45 14 36Q10 34 9 29','#ff9861',white,1.2);
    path('M10 32Q19 39 40 32Q16 46 10 32',white);
    path('M28 29Q37 29 37 36Q30 37 28 29','#df4b57');
    oval(18,25,3.5,3.8,ink);oval(17,24,1.2,1.3,white);
    oval(21,31,2.4,1.3,'#ee4d4e');
    oval(10,17,2.4,2.4,'#91e5ff');oval(16,9,3.2,3.2,'#a6f4ff');
    sparkle(44,13,5,butter);
  }else if(id==='row'){
    path('M9 30L56 30L49 41Q33 47 16 41Z','#dc5532',butter,1.6);
    path('M8 27Q31 31 56 27L54 32Q30 36 10 32Z',white);
    path('M14 36Q32 39 50 36','none',butter,1.6);
    path('M46 7L23 39L15 48L11 45L19 35L44 6Z','#f1ac55',white,1.1);
    path('M18 6L42 37L51 45L47 49L37 40L16 8Z','#ee9853',white,1.1);
    path('M13 34L6 42M49 40L58 43M21 48H39','none','#74dfee',2);
    sparkle(32,8,6,butter);
  }else if(id==='stars'){
    path('M22 11L43 8L39 26L25 29L21 45L46 42L39 26M22 11L25 29','none','#a1def8',1.7);
    for(const [x,y,r] of [[22,11,9],[43,8,7],[39,26,6],[32,27,5],[25,29,6],[21,45,7],[46,42,9]]){
      oval(x,y,r*.41,r*.41,'#ffb052');sparkle(x,y,r,(x===22||x===46)?butter:white);
    }
    oval(13,24,1.4,1.4,white);oval(51,16,1.4,1.4,white);oval(33,37,1,1,white);
  }else if(id==='moon'){
    path('M39 5A22 22 0 1 0 54 36Q32 40 30 22Q29 10 39 5',butter,white,1.3);
    path('M17 16Q8 35 31 45Q5 43 17 16','#ffab51');
    oval(18,24,3.8,3.8,'#f5b64e');oval(25,34,2.1,2.1,'#eda349');
    sparkle(44,19,9);sparkle(54,27,4);sparkle(14,10,5);
    path('M8 43Q7 36 14 37Q18 28 26 37Q33 36 36 44Z','#a1dcf9',white,1.6);
  }else{
    path('M25 18Q13 9 24 8L30 13Q34 2 39 7L34 15','#72c7ff');
    path('M20 27Q19 12 34 12Q51 11 50 28Q55 42 39 45Q24 50 18 39L6 43L13 32L9 29Z','#4fa8f1',white,1.5);
    oval(37,33,13,11,white);
    path('M16 31Q26 39 33 29Q20 32 13 18Q9 26 16 31','#2471c2','#7de4f6',1.5);
    path('M29 32Q41 37 47 31L46 36Q41 41 28 37L20 45L16 40L26 33Z','#ff564c');
    oval(39,22,2.7,3.1,ink);oval(38,21,1,1,white);oval(36,28,2.5,1.5,'#ff9886');
    path('M47 23L58 26L47 29Z',butter);
    sparkle(53,11,5,butter);
  }
  return svg;
}
