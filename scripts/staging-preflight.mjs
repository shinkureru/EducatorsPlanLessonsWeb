import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeStagingConfig} from './staging-config.mjs';

/** 遠端檢查僅使用 GET、固定目的地、禁止重新導向，不記錄回應正文。 */
export async function checkStaging(cfg,env,fetcher=fetch,report=()=>{}){
 const expected=makeStagingConfig(env);
 if(JSON.stringify(cfg)!==JSON.stringify(expected))throw Error('Unexpected staging configuration');
 const token=env.CLOUDFLARE_API_TOKEN;if(typeof token!=='string'||!token.trim())throw Error('Missing staging token');
 const base='https://api.cloudflare.com/client/v4/accounts/'+cfg.account_id;
 async function get(stage,path){
  let r;try{r=await fetcher(base+path,{method:'GET',headers:{Authorization:'Bearer '+token,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(20000)});}catch{throw Error(stage+': request failed (network, redirect or timeout)');}
  if(!r.ok)throw Error(stage+': HTTP '+r.status+' (check resource, token scope and account)');
  let d;try{d=await r.json();}catch{throw Error(stage+': invalid API response');}
  if(d?.success!==true)throw Error(stage+': API rejected request');
  return d.result;
 }
 // 核對 D1 ID/名稱及 R2 公開網域；無寫入或建立資源。
 const db=await get('D1','/d1/database/'+cfg.d1_databases[0].database_id);
 if(db?.name!=='lesson-studio-staging-db'||typeof db?.uuid!=='string'||db.uuid.toLowerCase()!==cfg.d1_databases[0].database_id.toLowerCase())throw Error('D1 staging name/ID mismatch');
 report('D1: staging name and ID verified');
 const bucket='/r2/buckets/lesson-studio-staging-files';
 const managed=await get('R2 managed domain',bucket+'/domains/managed');
 if(managed?.enabled!==false)throw Error('R2 managed domain: must be disabled');
 report('R2: managed domain disabled');
 const custom=await get('R2 custom domains',bucket+'/domains/custom');
 if(!Array.isArray(custom?.domains)||custom.domains.length!==0)throw Error('R2 custom domains: must be empty');
 report('R2: no custom domains');
 // 啟用登入時核對 Access 目的地/AUD 及 Secret metadata；不宣稱政策與密鑰值已驗證。
 if(env.STAGING_MODE==='staging'){
  const app=await get('Access application','/access/apps/'+env.STAGING_ACCESS_APP_ID);
  const host=new URL(cfg.vars.APP_ORIGIN).hostname;
  // Access 回傳 Worker 的資源 ID，而非必然為 script 名稱；以固定名稱唯讀查詢交叉核對。
  if(app?.id!==env.STAGING_ACCESS_APP_ID)throw Error('Access application ID mismatch');
  if(app?.aud!==cfg.vars.ACCESS_AUD)throw Error('Access audience mismatch');
  const destinations=app?.destinations;
  if(!Array.isArray(destinations)||destinations.length!==1)throw Error('Access requires exactly one staging destination');
  const d=destinations[0];
  if(!d||typeof d!=='object'||!(d.overrides===undefined||Array.isArray(d.overrides)&&d.overrides.length===0))throw Error('Access destination has bypass overrides or invalid shape');
  if(d.type==='worker'){
   const worker=await get('Staging Worker identity','/workers/workers/lesson-studio-staging');
   if(worker?.name!=='lesson-studio-staging'||typeof worker.id!=='string'||!worker.id.trim()||d.worker_id!==worker.id)throw Error('Access Worker identity mismatch');
  }else if(d.type!=='public'||![host,host+'/*'].includes(d.uri))throw Error('Access must target only staging all traffic with no bypass overrides');
  report('Access: staging destination and AUD verified (policy not verified)');
  const secrets=await get('Worker secret metadata','/workers/scripts/lesson-studio-staging/secrets');
  if(!Array.isArray(secrets)||!secrets.some(x=>x?.name==='ALLOWED_EMAILS'&&x.type==='secret_text'))throw Error('Staging ALLOWED_EMAILS secret required');
  report('Worker: ALLOWED_EMAILS secret metadata verified (value not read)');
 }else{report('Bootstrap: Access and secret checks deferred; generated AUD is locked');}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){try{await checkStaging(JSON.parse(readFileSync(new URL('../wrangler.staging.jsonc',import.meta.url),'utf8')),process.env,fetch,console.log);console.log('Staging resource preflight passed (read-only).');}catch(e){console.error(e.message);process.exitCode=1;}}
