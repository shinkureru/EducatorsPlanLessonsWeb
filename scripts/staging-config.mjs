import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeConfig} from './deploy-config.mjs';
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i,aud=/^[a-f0-9]{64}$/i;
// 產生固定目的地的獨立測試站設定；拒絕共用正式 D1/AUD，bootstrap 強制關閉 PPTX。
export function makeStagingConfig(env){
 const mode=env.STAGING_MODE;
 const pptx=env.STAGING_PPTX_ORIGINALS??'off';
 if(!['off','read-only','enabled'].includes(pptx)||mode==='bootstrap'&&pptx!=='off')throw Error('Invalid staging PPTX originals mode');
 if(!['bootstrap','staging'].includes(mode))throw Error('Invalid STAGING_MODE');
 if(!uuid.test(env.PRODUCTION_D1_ID||'')||!uuid.test(env.STAGING_D1_ID||'')||env.STAGING_D1_ID.toLowerCase()===env.PRODUCTION_D1_ID.toLowerCase())throw Error('Staging requires a distinct D1 ID and verified production reference');
 if(mode==='staging'&&(!aud.test(env.PRODUCTION_ACCESS_AUD||'')||!aud.test(env.STAGING_ACCESS_AUD||'')||env.PRODUCTION_ACCESS_AUD.toLowerCase()===env.STAGING_ACCESS_AUD.toLowerCase()||!uuid.test(env.STAGING_ACCESS_APP_ID||'')))throw Error('Staging requires a separate Access app and AUD');
 const cfg=makeConfig({...env,DEPLOY_MODE:mode==='bootstrap'?'bootstrap':'production',CF_D1_DATABASE_ID:env.STAGING_D1_ID,CF_ACCESS_AUD:env.STAGING_ACCESS_AUD});
 return {...cfg,name:'lesson-studio-staging',vars:{...cfg.vars,...(pptx==='off'?{}:{PPTX_ORIGINALS:pptx}),APP_ORIGIN:'https://lesson-studio-staging.'+env.CF_WORKERS_SUBDOMAIN+'.workers.dev'},d1_databases:[{...cfg.d1_databases[0],database_name:'lesson-studio-staging-db'}],r2_buckets:[{binding:'FILES',bucket_name:'lesson-studio-staging-files'}]};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){try{writeFileSync(new URL('../wrangler.staging.jsonc',import.meta.url),JSON.stringify(makeStagingConfig(process.env),null,2)+'\n',{mode:0o600});console.log('Staging configuration generated (values withheld).');}catch(e){console.error(e.message);process.exitCode=1;}}
