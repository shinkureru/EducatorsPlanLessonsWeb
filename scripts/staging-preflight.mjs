import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeStagingConfig} from './staging-config.mjs';
export async function checkStaging(cfg,env,fetcher=fetch){
 const expected=makeStagingConfig(env);
 if(JSON.stringify(cfg)!==JSON.stringify(expected))throw Error('Unexpected staging configuration');
 const token=env.CLOUDFLARE_API_TOKEN;if(!token?.trim())throw Error('Missing staging token');
 const base='https://api.cloudflare.com/client/v4/accounts/'+cfg.account_id;
 async function get(path){const r=await fetcher(base+path,{headers:{Authorization:'Bearer '+token,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Staging preflight HTTP '+r.status);const d=await r.json();if(d.success!==true)throw Error('Staging preflight failed');return d.result;}
 const db=await get('/d1/database/'+cfg.d1_databases[0].database_id);
 if(db?.name!=='lesson-studio-staging-db'||db.uuid?.toLowerCase()!==cfg.d1_databases[0].database_id.toLowerCase())throw Error('D1 staging name/ID mismatch');
 const bucket='/r2/buckets/lesson-studio-staging-files';
 const managed=await get(bucket+'/domains/managed'),custom=await get(bucket+'/domains/custom');
 if(managed?.enabled!==false||!Array.isArray(custom?.domains)||custom.domains.length!==0)throw Error('Staging bucket must have no public URL or custom domain');
 if(env.STAGING_MODE==='staging'){
  const app=await get('/access/apps/'+env.STAGING_ACCESS_APP_ID);
  const host=new URL(cfg.vars.APP_ORIGIN).hostname;
  const destinations=app?.destinations;
  const exact=Array.isArray(destinations)&&destinations.length===1&&destinations.every(d=>Array.isArray(d.overrides)?d.overrides.length===0:d.overrides===undefined)&&destinations.every(d=>d.type==='worker'&&d.worker_id==='lesson-studio-staging'||d.type==='public'&&[host,host+'/*'].includes(d.uri));
  if(app?.id!==env.STAGING_ACCESS_APP_ID||app?.aud!==cfg.vars.ACCESS_AUD||!exact)throw Error('Access must target only staging all traffic with no bypass overrides');
  const secrets=await get('/workers/scripts/lesson-studio-staging/secrets');
  if(!Array.isArray(secrets)||!secrets.some(x=>x.name==='ALLOWED_EMAILS'&&x.type==='secret_text'))throw Error('Staging ALLOWED_EMAILS secret required');
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){try{await checkStaging(JSON.parse(readFileSync(new URL('../wrangler.staging.jsonc',import.meta.url),'utf8')),process.env);console.log('Staging resource preflight passed.');}catch(e){console.error(e.message);process.exitCode=1;}}
