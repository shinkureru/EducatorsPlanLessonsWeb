import test from 'node:test';
import assert from 'node:assert/strict';
import {checkStaging} from '../scripts/staging-preflight.mjs';
import {makeStagingConfig} from '../scripts/staging-config.mjs';
// 合成資源資料：名稱與 ID 不同，所有請求必須唯讀且不輸出識別值。
const env={STAGING_MODE:'staging',ACCESS_CONFIRMED:'true',CLOUDFLARE_ACCOUNT_ID:'a'.repeat(32),CLOUDFLARE_API_TOKEN:'synthetic',CF_WORKERS_SUBDOMAIN:'example',CF_ACCESS_TEAM:'example',STAGING_D1_ID:'11111111-1111-1111-1111-111111111111',PRODUCTION_D1_ID:'22222222-2222-2222-2222-222222222222',STAGING_ACCESS_APP_ID:'33333333-3333-3333-3333-333333333333',STAGING_ACCESS_AUD:'b'.repeat(64),PRODUCTION_ACCESS_AUD:'c'.repeat(64)};
const cfg=makeStagingConfig(env),id='d'.repeat(32);
function run(change={},worker={name:'lesson-studio-staging',id}){
 const app={id:env.STAGING_ACCESS_APP_ID,aud:env.STAGING_ACCESS_AUD,destinations:[{type:'worker',worker_id:id}],...change};
 const results=new Map([['/d1/database/'+env.STAGING_D1_ID,{name:'lesson-studio-staging-db',uuid:env.STAGING_D1_ID}],['/r2/buckets/lesson-studio-staging-files/domains/managed',{enabled:false}],['/r2/buckets/lesson-studio-staging-files/domains/custom',{domains:[]}],['/access/apps/'+env.STAGING_ACCESS_APP_ID,app],['/workers/workers/lesson-studio-staging',worker],['/workers/scripts/lesson-studio-staging/secrets',[{name:'ALLOWED_EMAILS',type:'secret_text'}]]]);
 return checkStaging(cfg,env,async(url,opts)=>{assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');const path=new URL(url).pathname.split('/accounts/'+env.CLOUDFLARE_ACCOUNT_ID)[1];assert.ok(results.has(path));return {ok:true,json:async()=>({success:true,result:results.get(path)})};});
}
test('Access 核對真實 Worker ID 而非名稱',async()=>{await run();});
test('Access 拒絕錯誤 ID、AUD、其他 Worker、預覽及公開例外',async()=>{
 await assert.rejects(run({id:'wrong'}),/application ID mismatch/);
 await assert.rejects(run({aud:'wrong'}),/audience mismatch/);
 await assert.rejects(run({destinations:[]}),/exactly one/);
 for(const d of [{type:'worker',worker_id:'wrong'},{type:'preview_worker',worker_id:id},{type:'all_workers'},{type:'worker',worker_id:id,overrides:[{behavior:'public',path_pattern:'/*'}]}])await assert.rejects(run({destinations:[d]}),/Access/);
 await assert.rejects(run({}, {name:'lesson-studio',id}),/Worker identity mismatch/);
});
