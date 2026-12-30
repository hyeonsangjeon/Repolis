// Only a selected public astronomy subject leaves the album. A client cannot
// supply a URL, a search phrase, a file path or an observer location.
export const plates=[
  ['오리온 대성운','Orion Nebula','PIA25434',0],['안드로메다은하','Andromeda Galaxy','PIA04921',11],
  ['카시오페이아 A','Cassiopeia A','PIA03519',1],['고리 성운','Ring Nebula','GSFC_20171208_Archive_e001464',4],
  ['게 성운','Crab Nebula','PIA03606',7],['백조자리 고리','Cygnus Loop','PIA15415',5],
  ['바람개비은하','Pinwheel Galaxy','PIA15630',2],
  ['사자자리 나선은하','NGC 3455','GSFC_20171208_Archive_e001151',6],
  ['토르의 투구 성운','Thor’s Helmet','PIA13083',8],
  ['해파리 성운','Jellyfish Nebula','PIA13449',9],
  ['스테판의 오중주','Stephan’s Quintet','PIA04201',12],
  ['불꽃별 성운','Flaming Star Nebula','PIA13447',13],
  ['페르세우스 은하단','Perseus Cluster','GSFC_20171208_Archive_e000078',14],
  ['전갈자리 먼지구름','Scorpius dust cloud','PIA14874',15],
  ['궁수자리의 별들','Stars of Sagittarius','GSFC_20171208_Archive_e000137',16],
  ['우주에서 본 남십자','Southern Cross from orbit','iss006e28028',17],
  ['켄타우루스자리 A','Centaurus A','PIA04624',18],
  ['토성의 고리','Saturn’s rings','PIA02241'],['달의 앞면','Near side of the Moon','PIA12235'],
  ['용골자리 에타','Eta Carinae','PIA20294']
];
export const photoTool={
  name:'nasa_sky_plate',
  description:'Read title, attribution, thumbnail and source for one NASA astronomy image.',
  inputSchema:{type:'object',properties:{id:{type:'string',enum:plates.map(p=>p[2])}},required:['id'],additionalProperties:false},
  annotations:{readOnlyHint:true,openWorldHint:true}
};
const privacy={referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',cache:'no-store'};
export async function loadPlate(id,signal){
  if(!plates.some(p=>p[2]===id))throw Error('Unknown subject');
  const r=await fetch('https://images-api.nasa.gov/search?nasa_id='+id+'&media_type=image&page_size=1',{...privacy,signal});
  if(!r.ok)throw Error('No image');
  const item=(await r.json()).collection.items[0],source=item.data[0];
  if(source.nasa_id!==id||source.media_type!=='image')throw Error('Subject mismatch');
  const preview=item.links.find(l=>l.render==='image'&&['alternate','preview'].includes(l.rel)
    &&['thumb','small'].some(size=>l.href==='https://images-assets.nasa.gov/image/'+id+'/'+id+'~'+size+'.jpg')
    &&(!l.size||l.size<600000));
  if(!preview)throw Error('No preview');
  return {title:String(source.title).slice(0,160),credit:String(source.secondary_creator||source.center||'NASA').slice(0,200),
    image:preview.href,source:'https://images.nasa.gov/details/'+id};
}
// Called only on a separate, explicitly labelled opt-in. Quantize here so a
// future caller cannot accidentally send GPS precision to the weather service.
export async function skyConditions(city,signal){
  const lat=Math.round(city[2]),lon=Math.round(city[3]);
  if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180))throw Error('Invalid area');
  const url='https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+
    '&hourly=cloud_cover,precipitation_probability&forecast_days=3&timeformat=unixtime';
  const r=await fetch(url,{...privacy,signal});
  if(!r.ok)throw Error('Forecast unavailable');
  const {hourly}=await r.json();
  return hourly.time.slice(0,72).map((stamp,i)=>({time:stamp*1000,cloud:hourly.cloud_cover[i],rain:hourly.precipitation_probability[i]}))
    .filter(row=>Number.isFinite(row.time)&&[row.cloud,row.rain].every(v=>Number.isFinite(v)&&v>=0&&v<=100));
}

// In-process in the static site and stdio in scripts/observatory-mcp.mjs.
// Tool output is data only. No prompts, upstream keys or arbitrary URLs.
export async function skyRpc(msg,signal){
  const base={jsonrpc:'2.0',id:msg?.id??null};
  const error=(code,message)=>({...base,error:{code,message}});
  const result=value=>({...base,result:value});
  if(msg?.jsonrpc!=='2.0'||typeof msg.method!=='string')return error(-32600,'Invalid request');
  if(msg.id===undefined)return null;
  if(msg.method==='initialize')return result({protocolVersion:'2025-06-18',capabilities:{tools:{}},
    serverInfo:{name:'repolis-observatory',version:'1.0.0'}});
  if(msg.method==='ping')return result({});
  if(msg.method==='tools/list')return result({tools:[photoTool]});
  if(msg.method!=='tools/call')return error(-32601,'Unknown method');
  const arg=msg.params?.arguments;
  if(msg.params?.name!==photoTool.name||!arg||Object.keys(arg).length!==1||!plates.some(p=>p[2]===arg.id))
    return error(-32602,'Unknown plate');
  try{
    const plate=await loadPlate(arg.id,signal);
    return result({content:[{type:'text',text:JSON.stringify(plate)}],structuredContent:plate});
  }catch{
    return result({isError:true,content:[{type:'text',text:'NASA preview unavailable.'}]});
  }
}
