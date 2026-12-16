// LOCAL CI ONLY. Never deploy this file. Uses fixed synthetic accounts and fixtures,
// isolated fake bindings and no production route or configuration.
import {createHandler} from '../../worker/index.mjs';
import {fixtureHashes} from './vendor/qa-fixture-hashes.mjs';
import {createSyntheticPptxFileHandler,handleFiles,handleResources} from '../../worker/resources.mjs';
import {preflightPptxOpc} from '../../worker/pptx-opc.mjs';
import {runLocalPptxAnalysis,localPptxAnalysisStatus,searchLocalPptxAnalysis} from '../../worker/pptx-analysis-lifecycle.mjs';
import {refreshTopicEvidence,readStoredTopicSummary,saveTopicReview} from '../../worker/pptx-topic-store.mjs';
import {exportReviewDecisions,restoreReviewDecisions,inspectReviewBackup} from '../../worker/pptx-review-backup.mjs';
import {openZip} from '../../src/lib/zip.mjs';
import {validateOriginalPptx} from '../../worker/pptx-admission.mjs';
import {buildLocalTopicSummary} from '../../worker/pptx-topics.mjs';
import {runAnalysisBenchmark} from './local-analysis-qa.mjs';
const resource='00000000-0000-4000-8000-000000000001';
const quotaResource='00000000-0000-4000-8000-000000000002';
const allowed=new Set(fixtureHashes);
const handle=createSyntheticPptxFileHandler(async bytes=>{
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(!allowed.has(hash))return false;
 const report=await preflightPptxOpc(bytes);
 return report.stage==='opc-screened'&&report.eligibleForStorage===false;
});
const q=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.hostname!=='127.0.0.1'&&u.hostname!=='localhost')return new Response(null,{status:403});
 try{
  if(req.method==='GET'&&u.pathname==='/health')return new Response('local-attachment-qa');
  if(req.method==='POST'&&u.pathname==='/qa/init'){
   for(const [id,owner] of [[resource,'a'],[quotaResource,'quota']]){
    await q(env,"INSERT INTO resources(id,owner_id,kind,title_md) VALUES(?,?,'material','合成教材')",id,owner).run();
   }
   return Response.json({ok:true});
  }
  if(req.method==='GET'&&u.pathname==='/qa/state'){
   const rows=(await q(env,'SELECT id,owner_id,state,size_bytes FROM attachments ORDER BY id').all()).results;
   const objects=await env.FILES.list({limit:1000});
   return Response.json({rows,objects:objects.objects.length,truncated:objects.truncated});
  }
  // Local-only analysis rehearsal; fixed test identities, never imported by production router.
  if(req.method==='POST'&&u.pathname==='/qa/analysis-benchmark')return Response.json(await runAnalysisBenchmark(env.DB));
  if(req.method==='GET'&&u.pathname==='/qa/analysis-counts'){
   const analysis=await q(env,'SELECT count(*) AS n FROM pptx_analysis_candidate').first();
   const jobs=await q(env,'SELECT count(*) AS n FROM pptx_analysis_jobs_candidate').first();
   return Response.json({analysis:analysis.n,jobs:jobs.n});
  }
  if(req.method==='DELETE'&&u.pathname==='/qa/a/review-cleanup/'+resource){
   await q(env,'DELETE FROM pptx_topic_reviews_candidate WHERE owner_id=? AND resource_id=?','a',resource).run();
   return Response.json({ok:true});
  }
  const backupRoute=u.pathname.match(/^\/qa\/(a|b)\/review-backup$/);
  if(backupRoute&&req.method==='GET')return Response.json(await exportReviewDecisions(env.DB,backupRoute[1]));
  // Local rehearsal only: inspect the exact archive before destination writes, then
  // restore decisions to IDs explicitly created by the synthetic restore script.
  const restoreRoute=u.pathname.match(/^\/qa\/(a|b)\/review-restore\/([0-9a-f-]+)$/);
  if(restoreRoute&&req.method==='POST'){
   const zip=await openZip(await req.blob()),entry=zip.get('manifest.json');
   if(!entry)return new Response(null,{status:400});
   const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await entry.read()));
   await inspectReviewBackup(m,zip,validateOriginalPptx);
   if(m.topicReviews.length!==1)return new Response(null,{status:400});
   const id=m.topicReviews[0].resourceId.toLowerCase();
   return Response.json({restored:await restoreReviewDecisions(env.DB,restoreRoute[1],m.topicReviews,new Map([[id,restoreRoute[2]]]))});
  }
  const storedRoute=u.pathname.match(/^\/qa\/(a|b)\/analysis\/stored(?:\/([0-9a-f-]+))?$/);
  if(storedRoute){
   const [,owner,id]=storedRoute;
   if(!id&&req.method==='GET')return Response.json(await readStoredTopicSummary(env.DB,owner));
   if(!id&&req.method==='POST')return Response.json(await refreshTopicEvidence(env.DB,owner,Number(u.searchParams.get('limit')||10)));
   if(id&&req.method==='PUT'){
    const result=await saveTopicReview(env.DB,owner,id,await req.json());
    return Response.json(result,{status:result.status==='saved'?200:409});
   }
   return new Response(null,{status:405});
  }
  const topicRoute=u.pathname.match(/^\/qa\/(a|b)\/analysis\/topics$/);
  if(topicRoute&&req.method==='GET')return Response.json(await buildLocalTopicSummary(env.DB,topicRoute[1]));
  const searchRoute=u.pathname.match(/^\/qa\/(a|b)\/analysis\/search$/);
  if(searchRoute&&req.method==='GET'){
   const rows=await searchLocalPptxAnalysis(env.DB,searchRoute[1],u.searchParams.get('q')||'',Number(u.searchParams.get('limit')||25),Number(u.searchParams.get('offset')||0));
   return Response.json(rows);
  }
  const analysisRoute=u.pathname.match(/^\/qa\/(a|b)\/analysis\/(run|read-failure|status|interrupt|lease-race)\/([0-9a-f-]+)$/);
  if(analysisRoute){
   const [,owner,mode,id]=analysisRoute;
   if(req.method==='GET'&&mode==='status'){
    const row=await localPptxAnalysisStatus(env.DB,owner,id);return Response.json(row,{status:row?200:404});
   }
   if(req.method!=='POST'||mode==='status')return new Response(null,{status:405});
   // 僅合成本地測試：直接移動該工作期限，避免測試等待120秒；正式入口無此注入。
   const expire=()=>q(env,"UPDATE pptx_analysis_jobs_candidate SET lease_until=unixepoch()-1 WHERE attachment_id=? AND owner_id=? AND state='running'",id,owner).run();
   let recovered=null;
   const bucket=mode==='read-failure'?{get:async()=>{throw Error('synthetic_read_failure');}}:
    mode==='interrupt'?{get:async()=>{await expire();throw Error('synthetic_interrupt');}}:
    mode==='lease-race'?{get:async key=>{await expire();recovered=await runLocalPptxAnalysis(env.DB,env.FILES,owner,id);return env.FILES.get(key);}}:env.FILES;
   const result=await runLocalPptxAnalysis(env.DB,bucket,owner,id);
   if(mode==='lease-race'&&recovered)return Response.json({stale:result,recovered});
   return Response.json(result,{status:result.status==='not_found'?404:result.status==='not_claimed'?409:result.status==='failed'?503:200});
  }
  // Reserve a synthetic index only, no huge R2 writes; pending/failed count toward quota.
  if(req.method==='POST'&&u.pathname==='/qa/byte-quota'){
   await q(env,"INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) VALUES('qa-byte','quota','qa-byte','quota.pdf','application/pdf',?,?,'pending')",250*1024*1024,quotaResource).run();
   return Response.json({ok:true});
  }
  if(req.method==='POST'&&u.pathname==='/qa/count-quota'){
   await q(env,"DELETE FROM attachments WHERE owner_id='quota'").run();
   await q(env,"WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM seq WHERE n<499) INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) SELECT 'qa-count-'||n,'quota','qa-count-'||n,'quota.pdf','application/pdf',1,?,'failed' FROM seq",quotaResource).run();
   return Response.json({ok:true});
  }
  // Use actual production router with only auth identity substituted. Never expose this QA adapter.
  // 保留原查詢字串，讓認證搜尋與分頁測試走真實路由。
  // Only this isolated adapter enables the candidate authenticated API. Production default stays false.
  const candidate=u.pathname.match(/^\/qa\/(candidate|candidate-read-failure)\/(a|b|anonymous)\/(enabled|read-only|off)(\/api\/.*)$/);
  if(candidate){
   const [,variant,owner,mode,path]=candidate,origin='https://lesson.example';
   const handler=createHandler(async()=>owner==='anonymous'?null:{owner},{analysisCandidate:true});
   return handler(new Request(origin+path+u.search,req),{DB:env.DB,FILES:variant==='candidate-read-failure'?{get:async()=>{throw Error('synthetic_failure');}}:env.FILES,APP_ORIGIN:origin,ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'a'.repeat(64),ALLOWED_EMAILS:'a@example.com',PPTX_ORIGINALS:mode,PPTX_ANALYSIS:'enabled'});
  }
  const actual=u.pathname.match(/^\/qa\/actual\/(a|b|anonymous)\/(enabled|read-only|off)(\/api\/.*)$/);
  if(actual){
   const [,owner,mode,path]=actual,origin='https://lesson.example';
   const handler=createHandler(async()=>owner==='anonymous'?null:{owner});
   return handler(new Request(origin+path+u.search,req),{DB:env.DB,FILES:env.FILES,APP_ORIGIN:origin,ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'a'.repeat(64),ALLOWED_EMAILS:'a@example.com',PPTX_ORIGINALS:mode,PPTX_ANALYSIS:'enabled'});
  }
  const resourceRoute=u.pathname.match(/^\/qa\/(a|b)\/resources(?:\/([0-9a-f-]+))?$/);
  if(resourceRoute){
   const [,owner,id]=resourceRoute;
   if(!['GET','POST','DELETE'].includes(req.method))return new Response(null,{status:405});
   return handleResources(new Request(new URL('/api/resources'+(id?'/'+id:''),u),req),env.DB,owner);
  }
  const m=u.pathname.match(/^\/qa\/(a|b|quota)\/(fixture|disabled|put-failure|delete-failure)\/files\/([0-9a-f-]+)$/);
  if(!m)return new Response(null,{status:404});
  const [,owner,mode,id]=m;
  if((mode==='put-failure'&&req.method!=='POST')||(mode==='delete-failure'&&req.method!=='DELETE'))return new Response(null,{status:405});
  const forwarded=new Request(new URL('/api/files/'+id,u),req);
  const bucket=mode==='put-failure'?{put:async()=>{throw Error('synthetic_put_failure');}}:mode==='delete-failure'?{delete:async()=>{throw Error('synthetic_delete_failure');}}:env.FILES;
  return await (mode==='disabled'?handleFiles:handle)(forwarded,env.DB,bucket,owner);
 }catch{return Response.json({error:'local_qa_failure'},{status:500});}
}};
