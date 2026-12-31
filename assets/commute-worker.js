import {createStarlightRoutes} from './starlight-routes.js?v=2';

// One town grid per transition. Match the main thread's circle order,
// avenue, lane and direction. It will terminate us as soon as we reply.
self.onmessage=({data:{id,map,walk,home,jobs}})=>{
  const circles=[];
  for(let i=0;i<map.length;i+=3)circles.push({x:map[i],z:map[i+1],r:map[i+2]});
  const route=createStarlightRoutes(circles,walk);
  const routes=jobs.map(({from,to,index})=>({index,via:route(from,to,home,index)}));
  self.postMessage({id,routes});
};
