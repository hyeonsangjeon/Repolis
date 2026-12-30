// Local fixed-date, no-network tests for Tonight's Sky.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspectPaintedGlb} from './painted-glb.mjs';
import {cities,civil,fromCivil,observe,plate,figures,tonight,darkAt,compass,showerSeason,nightSlots,anchorWindow} from '../assets/observatory/sky.js';
import {projectGroups} from '../assets/observatory/visit.js';
import {skyConditions,plates,skyRpc} from '../assets/observatory/services.js';

const seoul=cities[0],sydney=cities.find(c=>c[1]==='Sydney');
const instant=fromCivil('2026-12-30T21:00',seoul[4]);
assert.equal(instant.toISOString(),'2026-12-30T12:00:00.000Z');
assert.equal(civil(instant,sydney[4]),'2026-12-30T23:00');
assert.equal(fromCivil('2026-02-29T12:00',seoul[4]),null);
assert.equal(fromCivil('2026-03-08T02:30','America/New_York'),null);
assert.equal(fromCivil('1888-05-01T12:00','UTC'),null);
assert.equal(fromCivil('2026-03-08T03:30','America/New_York').toISOString(),'2026-03-08T07:30:00.000Z');
const north=observe(instant,seoul),south=observe(instant,sydney);
assert.equal(showerSeason(instant,seoul[4])[2],'Quadrantids');
assert.equal(showerSeason(fromCivil('2027-08-12T19:00',seoul[4]),seoul[4])[2],'Perseids');
assert.equal(Object.keys(north.catalog).length,123);
assert(Math.abs(north.catalog[11767].alt-seoul[2])<1,'Polaris near observer latitude');
assert.equal(compass(north.catalog[11767].az,true),'북');
assert(south.catalog[11767].alt<0&&south.catalog[60718].alt>0,'Southern Cross above the southern horizon');
assert.equal(north.quarter,3);
assert(north.rise>instant&&north.set>instant&&north.dawn>instant&&north.dark>instant);
assert(north.planets.every(p=>p.alt>0&&p.alt<=90&&Number.isFinite(p.az)));
assert(tonight(instant,seoul)===instant);
assert(darkAt(tonight(fromCivil('2026-12-30T09:00',seoul[4]),seoul),seoul));
const polarDay=fromCivil('2026-06-21T12:00','Europe/Oslo');
assert.equal(tonight(polarDay,cities.at(-1)),polarDay);
assert.deepEqual(nightSlots({time:polarDay,city:cities.at(-1)}),[]);
const slots=nightSlots(north),best=anchorWindow(slots,figures[0]);
assert(slots.length<=48&&best.alt>north.catalog[27989].alt&&darkAt(best.when,seoul));
assert.equal(anchorWindow(slots,figures[17]),null);
for(const sky of [north,south]){
  for(const f of figures){
    const coords=Object.values(plate(sky.catalog,f));
    assert.equal(coords.length,f.ids.length);
    assert(coords.flat().every(n=>Math.abs(n)<=.501));
    assert(new Set(f.paths.flat()).size>=3);
  }
}
const projects=[{repo:'One',lang:'Java',topics:['web','web'],stars:0},{repo:'Two',lang:'Go',topics:['web'],stars:19}];
const g=projectGroups(projects);
assert.deepEqual(g[0].items.map(r=>r.repo),['Two','One']);
assert.equal(projects[0].repo,'One');
const glb=readFileSync(new URL('../assets/observatory/dome.glb',import.meta.url));
const {g:scene}=inspectPaintedGlb(glb,'dome',148,6900,235000);
assert.deepEqual(scene.nodes.map(n=>n.name).sort(),['East','Library','West']);
for(const n of scene.nodes.filter(n=>n.name!=='Library')){
  assert.deepEqual(n.translation.map(x=>Math.round(x*100)),[n.name==='East'?528:-528,500,0]);
}
const call=(method,params)=>skyRpc({jsonrpc:'2.0',method,id:1,params});
assert.equal((await call('initialize')).result.protocolVersion,'2025-06-18');
assert.equal((await call('tools/list')).result.tools[0].name,'nasa_sky_plate');
assert.equal(await skyRpc({jsonrpc:'2.0',method:'notifications/initialized'}),null);
assert.equal((await call('unknown')).error.code,-32601);
const id=plates[0][2];
const photo=args=>call('tools/call',{name:'nasa_sky_plate',arguments:args});
const realFetch=globalThis.fetch;
let requests=0;
try{
  globalThis.fetch=async(url,init)=>{
    requests++;
    assert.equal(init.credentials,'omit');
    assert.equal(init.referrerPolicy,'no-referrer');
    assert.equal(init.redirect,'error');
    const u=new URL(url);
    if(u.hostname==='api.open-meteo.com'){
      assert.equal(u.searchParams.get('latitude'),'38');
      assert.equal(u.searchParams.get('longitude'),'127');
      return {ok:true,json:()=>({hourly:{time:[1,2,3],cloud_cover:[20,null,101],precipitation_probability:[35,2,5]}})};
    }
    assert.equal(u.origin,'https://images-api.nasa.gov');
    const href=(requests===1?'https://invalid.example/':'https://images-assets.nasa.gov/image/'+id+'/')+id+'~small.jpg';
    return {ok:true,json:()=>({collection:{items:[{
      data:[{nasa_id:id,media_type:'image',title:'Orion',center:'NASA'}],links:[{rel:'alternate',render:'image',href}]
    }]}})};
  };
  assert.equal((await photo({id:'https://example.org'})).error.code,-32602);
  assert.equal((await photo({id,lat:1})).error.code,-32602);
  assert.equal(requests,0);
  assert.equal((await photo({id})).result.isError,true);
  const p=(await photo({id})).result.structuredContent;
  assert.equal(p.source,'https://images.nasa.gov/details/'+id);
  assert.deepEqual(await skyConditions(seoul),[{time:1000,cloud:20,rain:35}]);
}finally{globalThis.fetch=realFetch}
console.log('PASS • Observatory dome, DST, horizon, polar day, lunar phase, projection, project filters, privacy and NASA MCP tools');
