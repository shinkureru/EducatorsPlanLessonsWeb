import test from 'node:test';import assert from 'node:assert/strict';import {makeStagingConfig} from '../scripts/staging-config.mjs';import {checkStaging} from '../scripts/staging-preflight.mjs';
const env={STAGING_MODE:'staging',CLOUDFLARE_ACCOUNT_ID:'1'.repeat(32),CLOUDFLARE_API_TOKEN:'test',STAGING_D1_ID:'00000000-0000-4000-8000-000000000002',PRODUCTION_D1_ID:'00000000-0000-4000-8000-000000000001',CF_WORKERS_SUBDOMAIN:'example',CF_ACCESS_TEAM:'example-team',STAGING_ACCESS_AUD:'b'.repeat(64),PRODUCTION_ACCESS_AUD:'a'.repeat(64),STAGING_ACCESS_APP_ID:'00000000-0000-4000-8000-000000000003',ACCESS_CONFIRMED:'true'};
test('staging config fixed names, bootstrap locked, rejects reused identifiers and missing confirmation',()=>{const c=makeStagingConfig(env);assert.equal(c.name,'lesson-studio-staging');assert.equal(c.d1_databases[0].database_name,'lesson-studio-staging-db');assert.equal(c.r2_buckets[0].bucket_name,'lesson-studio-staging-files');assert.equal(c.vars.APP_ORIGIN,'https://lesson-studio-staging.example.workers.dev');assert.equal(c.preview_urls,false);assert.equal(makeStagingConfig({...env,STAGING_MODE:'bootstrap'}).vars.ACCESS_AUD,'BOOTSTRAP_ACCESS_DISABLED');for(const bad of [{STAGING_D1_ID:env.PRODUCTION_D1_ID},{STAGING_ACCESS_AUD:env.PRODUCTION_ACCESS_AUD},{PRODUCTION_ACCESS_AUD:''},{ACCESS_CONFIRMED:'false'},{STAGING_MODE:'production'}])assert.throws(()=>makeStagingConfig({...env,...bad}));});
function mocked(overrides={}){return async url=>{const p=new URL(url).pathname;let result=p.includes('/d1/database/')?{name:'lesson-studio-staging-db',uuid:env.STAGING_D1_ID}:p.endsWith('/managed')?{enabled:false}:p.endsWith('/custom')?{domains:[]}:p.includes('/access/apps/')?{id:env.STAGING_ACCESS_APP_ID,aud:env.STAGING_ACCESS_AUD,destinations:[{type:'worker',worker_id:'d'.repeat(32)}]}:p.endsWith('/workers/workers/lesson-studio-staging')?{name:'lesson-studio-staging',id:'d'.repeat(32)}:p.endsWith('/secrets')?[{name:'ALLOWED_EMAILS',type:'secret_text'}]:null;for(const [suffix,value] of Object.entries(overrides))if(p.endsWith(suffix))result=value;return Response.json({success:true,result});};}
test('staging preflight checks database, public R2, exact Access destination and Worker secret before writes',async()=>{const c=makeStagingConfig(env);await checkStaging(c,env,mocked());for(const bad of [{[env.STAGING_D1_ID]:{name:'lesson-studio-db',uuid:env.STAGING_D1_ID}},{'/managed':{enabled:true}},{'/custom':{domains:[{domain:'example'}]}},{[env.STAGING_ACCESS_APP_ID]:{id:env.STAGING_ACCESS_APP_ID,aud:env.STAGING_ACCESS_AUD,destinations:[{type:'all_workers'}]}},{[env.STAGING_ACCESS_APP_ID]:{id:env.STAGING_ACCESS_APP_ID,aud:env.STAGING_ACCESS_AUD,destinations:[{type:'worker',worker_id:'lesson-studio-staging',overrides:[{behavior:'public',path_pattern:'/*'}]}]}},{'/secrets':[]}])await assert.rejects(checkStaging(c,env,mocked(bad)));await assert.rejects(checkStaging({...c,name:'lesson-studio'},env,mocked()));});

test('readiness uses only GET and fixed staging endpoints, logs no values or response bodies',async()=>{
 const cfg=makeStagingConfig(env),calls=[],reports=[];
 const mock=mocked();
 await checkStaging(cfg,env,async(url,opts)=>{calls.push(url);assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');assert.equal(opts.headers.Authorization,'Bearer test');assert.equal(opts.body,undefined);return mock(url);},message=>reports.push(message));
 assert.equal(calls.length,6);assert.equal(reports.length,5);
 assert.ok(calls.every(url=>url.startsWith('https://api.cloudflare.com/client/v4/accounts/')));
 assert.ok(calls.every(url=>!url.includes(env.PRODUCTION_D1_ID)&&!url.includes('lesson-studio-files')));
 const output=reports.join(' ');
 for(const value of [env.STAGING_D1_ID,env.STAGING_ACCESS_AUD,env.STAGING_ACCESS_APP_ID,env.CLOUDFLARE_ACCOUNT_ID,'Bearer test'])assert.equal(output.includes(value),false);
 const bootstrap={...env,STAGING_MODE:'bootstrap'};calls.length=0;reports.length=0;
 await checkStaging(makeStagingConfig(bootstrap),bootstrap,async(url,opts)=>{calls.push(url);assert.equal(opts.method,'GET');return mock(url);},m=>reports.push(m));
 assert.equal(calls.length,3);assert.match(reports.at(-1),/deferred/);
});
test('readiness failures identify the stage, stop early and omit remote error bodies',async()=>{
 const cfg=makeStagingConfig(env),reports=[];let calls=0;
 await assert.rejects(checkStaging(cfg,env,async(url)=>{calls++;if(calls===1)return mocked()(url);return new Response('secret response body',{status:403});},m=>reports.push(m)),{message:'R2 managed domain: HTTP 403 (check resource, token scope and account)'});
 assert.equal(calls,2);assert.deepEqual(reports,['D1: staging name and ID verified']);
 await assert.rejects(checkStaging(cfg,env,async()=>{throw Error('secret token');}),{message:'D1: request failed (network, redirect or timeout)'});
 await assert.rejects(checkStaging(cfg,env,async()=>new Response('invalid private JSON')),{message:'D1: invalid API response'});
 await assert.rejects(checkStaging(cfg,env,async()=>Response.json({success:false,errors:['private details']})),{message:'D1: API rejected request'});
});

test('PPTX staging opt-in is explicit and bootstrap stays locked',()=>{assert.equal(makeStagingConfig(env).vars.PPTX_ORIGINALS,undefined);for(const mode of ['enabled','read-only']){assert.equal(makeStagingConfig({...env,STAGING_PPTX_ORIGINALS:mode}).vars.PPTX_ORIGINALS,mode);assert.throws(()=>makeStagingConfig({...env,STAGING_MODE:'bootstrap',STAGING_PPTX_ORIGINALS:mode}));}assert.throws(()=>makeStagingConfig({...env,STAGING_PPTX_ORIGINALS:'true'}));});
