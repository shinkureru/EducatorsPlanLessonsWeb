import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
// 匿名僅接受指定 Access 登入轉址、401/403，或 bootstrap 的鎖定設定錯誤。
export function isDenied(status,location,issuer,mode,body){
 if([301,302,303,307,308].includes(status)){
  try{return new URL(location).origin===issuer;}catch{return false;}
 }
 if(status===401||status===403)return true;
 return mode==='bootstrap'&&status===503&&body?.error==='configuration_required';
}
// 匿名探測不跟隨轉址、不使用快取；任一路徑未拒絕即失敗。
export async function smoke(cfg,mode,fetcher=fetch,paths=['/','/api/session','/api/health','/api/inventory']){
 for(const path of paths){
  const response=await fetcher(cfg.vars.APP_ORIGIN+path,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(20000)});
  const body=mode==='bootstrap'&&response.status===503?await response.json().catch(()=>null):null;
  if(!isDenied(response.status,response.headers.get('location'),cfg.vars.ACCESS_ISSUER,mode,body))throw Error('Unexpected anonymous response at '+path+' (HTTP '+response.status+'); inspect Access and Worker configuration.');
  console.log('Anonymous request denied: '+path+' (HTTP '+response.status+')');
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{await smoke(JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8')),process.env.DEPLOY_MODE);}
 catch(e){console.error(e.message);process.exitCode=1;}
}
