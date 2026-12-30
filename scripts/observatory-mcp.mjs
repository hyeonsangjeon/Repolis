// Optional, read-only MCP stdio adapter for the same NASA plate tool as the browser.
import {createInterface} from 'node:readline';
import {skyRpc} from '../assets/observatory/services.js';

for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  let reply;
  try{
    reply=await skyRpc(JSON.parse(line),AbortSignal.timeout(8000));
  }catch{
    reply={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON'}};
  }
  if(reply)process.stdout.write(JSON.stringify(reply)+'\n');
}
