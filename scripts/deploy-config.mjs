import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=new URL('../',import.meta.url);
const hex=/^[a-f0-9]{32}$/i,uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const label=/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const aud=/^[a-f0-9]{64}$/i;
function requireValue(name,value,pattern){if(typeof value!=='string'||!pattern.test(value))throw Error('Missing or invalid deployment setting: '+name);return value;}
export function makeConfig(env,template=JSON.parse(readFileSync(new URL('wrangler.example.jsonc',root),'utf8'))){
 const mode=env.DEPLOY_MODE;
 if(mode!=='bootstrap'&&mode!=='production')throw Error('Invalid DEPLOY_MODE');
 const account=requireValue('CLOUDFLARE_ACCOUNT_ID',env.CLOUDFLARE_ACCOUNT_ID,hex);
 const db=requireValue('CF_D1_DATABASE_ID',env.CF_D1_DATABASE_ID,uuid);
 const sub=requireValue('CF_WORKERS_SUBDOMAIN',env.CF_WORKERS_SUBDOMAIN,label);
 const team=requireValue('CF_ACCESS_TEAM',env.CF_ACCESS_TEAM,label);
 if(mode==='production'&&env.ACCESS_CONFIRMED!=='true')throw Error('Confirm Access all-traffic protection before production deployment');
 const audience=mode==='bootstrap'?'BOOTSTRAP_ACCESS_DISABLED':requireValue('CF_ACCESS_AUD',env.CF_ACCESS_AUD,aud);
 if(mode==='production'&&/^0{64}$/.test(audience))throw Error('Invalid Access AUD placeholder');
 // Explicitly construct the deployable settings. Never accept a Worker name,
 // bucket name, arbitrary routes, an issuer URL, or asset routing from input.
 return {$schema:template.$schema,name:'lesson-studio',main:'worker/index.mjs',compatibility_date:template.compatibility_date,account_id:account,workers_dev:true,preview_urls:false,assets:{directory:'./dist',binding:'ASSETS',not_found_handling:'single-page-application',run_worker_first:true},vars:{APP_ORIGIN:'https://lesson-studio.'+sub+'.workers.dev',ACCESS_ISSUER:'https://'+team+'.cloudflareaccess.com',ACCESS_AUD:audience},d1_databases:[{binding:'DB',database_name:'lesson-studio-db',database_id:db,migrations_dir:'migrations'}],r2_buckets:[{binding:'FILES',bucket_name:'lesson-studio-files'}]};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{const cfg=makeConfig(process.env);writeFileSync(fileURLToPath(new URL('wrangler.jsonc',root)),JSON.stringify(cfg,null,2)+'\n',{mode:0o600});console.log('Deployment configuration generated (values withheld).');}
 catch(e){console.error(e.message);process.exitCode=1;}
}
