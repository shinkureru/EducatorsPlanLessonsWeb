import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export async function checkRemote(cfg,mode,token,fetcher=fetch){
 if(typeof token!=='string'||!token.trim())throw Error('CLOUDFLARE_API_TOKEN is missing');
 const base='https://api.cloudflare.com/client/v4/accounts/'+cfg.account_id;
 async function get(path){
  const response=await fetcher(base+path,{headers:{Authorization:'Bearer '+token,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('Cloudflare preflight request rejected (HTTP '+response.status+'). Check token scope and account.');
  const data=await response.json();if(data.success!==true)throw Error('Cloudflare preflight failed');return data.result;
 }
 const db=await get('/d1/database/'+cfg.d1_databases[0].database_id);
 if(db?.name!=='lesson-studio-db'||db?.uuid?.toLowerCase()!==cfg.d1_databases[0].database_id.toLowerCase())throw Error('D1 ID does not match lesson-studio-db');
 if(mode==='production'){
  const secrets=await get('/workers/scripts/lesson-studio/secrets');
  if(!Array.isArray(secrets)||!secrets.some(x=>x.name==='ALLOWED_EMAILS'&&x.type==='secret_text'))throw Error('Set ALLOWED_EMAILS as a Worker Secret in Cloudflare first');
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{await checkRemote(JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8')),process.env.DEPLOY_MODE,process.env.CLOUDFLARE_API_TOKEN);console.log('Cloudflare resource preflight passed.');}
 catch(e){console.error(e.message);process.exitCode=1;}
}
