// Residents can slide along one round collider, but get stuck in a pocket
// between two (for example the library approach and the building beside it).
// Route only at departure. All residents reuse one bounded 2-unit town grid,
// two Uint16 scratch arrays and the original collision circles. No frame scan.
const R=104, W=2*R+1;
const cell=(x,z)=>(z+R)*W+x+R;
const point=i=>({x:2*(i%W-R),z:2*(Math.floor(i/W)-R)});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const neighbors=[-1,1,-W,W,-W-1,-W+1,W-1,W+1];

export function createStarlightRoutes(circles,walk){
  const blocked=new Uint8Array(W*W),prev=new Uint16Array(W*W),queue=new Uint16Array(W*W);
  for(let i=0;i<W;i++) blocked[i]=blocked[W*(W-1)+i]=blocked[i*W]=blocked[i*W+W-1]=1;
  for(const c of circles){
    // Leave a half-diagonal margin so diagonal steps cannot cut a corner.
    const r=c.r+Math.SQRT2;
    const x0=Math.max(-R,Math.ceil((c.x-r)/2)),x1=Math.min(R,(c.x+r)/2);
    const z0=Math.max(-R,Math.ceil((c.z-r)/2)),z1=Math.min(R,(c.z+r)/2);
    for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++){
      if((x*2-c.x)**2+(z*2-c.z)**2<=r*r) blocked[cell(x,z)]=1;
    }
  }
  function clear(a,b){
    const dx=b.x-a.x,dz=b.z-a.z,dd=dx*dx+dz*dz||1;
    for(const c of circles){
      const ax=c.x-a.x,az=c.z-a.z,t=(dx*ax+dz*az)/dd;
      // An actor already against a wall can walk out of its safety margin.
      if(t<=0||t>=1) continue;
      if((ax-t*dx)**2+(az-t*dz)**2<(c.r+.28)**2) return false;
    }
    return true;
  }
  function closest(p){
    let best=0,limit=Infinity;
    for(let z=Math.round(p.z/2)-3;z<=Math.round(p.z/2)+3;z++) for(let x=Math.round(p.x/2)-3;x<=Math.round(p.x/2)+3;x++){
      const i=cell(x,z),d=(x*2-p.x)**2+(z*2-p.z)**2;
      if(d>=limit||Math.abs(x)>=R||Math.abs(z)>=R||blocked[i]||!clear(p,point(i))) continue;
      best=i; limit=d;
    }
    return best;
  }
  function detour(a,b){
    if(clear(a,b)) return [];
    const start=closest(a),goal=closest(b);
    if(!start||!goal) return [];
    prev.fill(0); prev[start]=start; queue[0]=start;
    let n=1;
    for(let j=0;j<n&&!prev[goal];j++){
      const here=queue[j];
      for(const offset of neighbors){
        const next=here+offset;
        if(!blocked[next]&&!prev[next]){ prev[next]=here; queue[n++]=next; }
      }
    }
    if(!prev[goal]) return [];
    // Pull the corners taut so the walk follows straight, natural segments.
    const chain=[];
    for(let i=goal;i!==start;i=prev[i]) chain.push(point(i));
    chain.push(point(start));
    const stops=[];
    let from=a;
    for(let j=chain.length-1;j>=0;j--){
      if(clear(from,j?chain[j-1]:b)) continue;
      from=chain[j]; stops.push(from);
    }
    return stops;
  }
  const avenue=walk.filter((_,i)=>i%4===0).map(([x,z])=>({x,z}));
  function route(from,to,home,index){
    const work=home?from:to,porch=home?to:from;
    // Enter at the most convenient bend. A neighbour already on the far
    // side of the green needn't go back to the square to get home.
    let best=distance(from,to)*1.08,join=-1,remaining=distance(porch,avenue.at(-1));
    for(let i=avenue.length-1;i>=0;i--){
      const cost=distance(work,avenue[i])+.79*remaining;
      if(cost<best){ best=cost; join=i; }
      if(i) remaining+=distance(avenue[i],avenue[i-1]);
    }
    if(join<0) return detour(from,to);
    const lane=(index%3-1)*.72;
    const via=avenue.slice(join).map(({x,z},k)=>{
      const next=avenue[join+k+1]||avenue.at(-1),last=avenue[join+k-1]||avenue[0];
      const scale=lane/distance(next,last);
      return {x:x+(next.z-last.z)*scale,z:z-(next.x-last.x)*scale};
    });
    if(!home) via.reverse();
    return [...detour(from,via[0]),...via,...detour(via.at(-1),to)];
  }
  // Local errands do not need to cross the Starlight avenue.
  route.direct=detour;
  return route;
}
