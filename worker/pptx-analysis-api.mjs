// Authenticated router candidate. No production authorization until v5 backup acceptance.
import {read} from './resources.mjs';
import {exportReviewDecisions,restoreReviewDecisions,validDecision} from './pptx-review-backup.mjs';
import {ID} from '../src/lib/documentValidation.mjs';
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
import {runLocalPptxAnalysis,localPptxAnalysisStatus,searchLocalPptxAnalysis} from './pptx-analysis-lifecycle.mjs';
import {refreshTopicEvidence,readStoredTopicSummary,saveTopicReview} from './pptx-topic-store.mjs';
const q=(db,s,...args)=>db.prepare(s).bind(...args);
const json=(v,status=200)=>Response.json(v,{status}),fail=(status,error)=>json({error},status);
export const analysisAllowed=(env,candidate)=>candidate===true&&env.PPTX_ANALYSIS==='enabled'&&env.PPTX_ORIGINALS==='enabled';
export async function handlePptxAnalysis(req,db,bucket,owner){
 const u=new URL(req.url),path=u.pathname,method=req.method;
 const schema=await q(db,'SELECT version FROM schema_meta WHERE version=8').first();if(!schema)return fail(503,'migration_required');
 // 備份只讀教師決策，不包含 owner、全文或衍生索引；沿用固定帳號與候選授權。
 if(path==='/api/pptx-analysis/backup-reviews'&&method==='GET')return json({topicReviews:await exportReviewDecisions(db,owner)});
 // 還原單筆歷史決策：只接受目前帳號的目的教材，不覆寫現有決策，不建立分析索引。
 if(path==='/api/pptx-analysis/backup-reviews'&&method==='POST'){
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return fail(415,'invalid_content_type');
  const bytes=await read(req,40000);if(!bytes)return fail(413,'invalid_body');
  let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{return fail(400,'invalid_body');}
  if(!value||Object.keys(value).sort().join(',')!=='decision,resourceId'||!validDecision(value.decision)||typeof value.resourceId!=='string'||!ID.test(value.resourceId)||value.resourceId.toLowerCase()===value.decision.resourceId.toLowerCase())return fail(400,'invalid_review');
  const owned=await q(db,'SELECT id FROM resources WHERE id=? AND owner_id=?',value.resourceId,owner).first();if(!owned)return fail(404,'not_found');
  const prior=await q(db,'SELECT resource_id FROM pptx_topic_reviews_candidate WHERE resource_id=?',owned.id).first();if(prior)return fail(409,'review_exists');
  try{return json({restored:await restoreReviewDecisions(db,owner,[value.decision],new Map([[value.decision.resourceId.toLowerCase(),owned.id]]))});}
  catch(e){if(e.message==='invalid_review_backup')return fail(409,'review_changed');throw e;}
 }
 // 搜尋沿用同帳號 ready 原檔索引；分頁只回傳原素材與頁碼及文字，不暴露雜湊。
 if(path==='/api/pptx-analysis/search'&&method==='GET'){
  const query=u.searchParams.get('q')||'',offset=Number(u.searchParams.get('offset')??'0');
  if(!Number.isSafeInteger(offset)||offset<0||offset>100000||offset%25!==0)return fail(400,'invalid_query');
  let rows;try{rows=await searchLocalPptxAnalysis(db,owner,query,26,offset);}catch(e){if(e.message==='pptx_analysis_query')return fail(400,'invalid_query');throw e;}
  return json({results:rows.slice(0,25).map(({attachment_id,resource_id,slide_number,text,notes})=>({attachmentId:attachment_id,resourceId:resource_id,page:slide_number,text,notes})),hasMore:rows.length>25});
 }
 if(path==='/api/pptx-analysis/summary'&&method==='GET'){
  const result=await readStoredTopicSummary(db,owner);
  if(!result.complete)return json(result);
  const {suggestions,...summary}=result;
  // Homepage contains only aggregates, no source SHA, full text, private titles or owner.
  return json({...summary,resourceIds:suggestions.map(s=>s.resourceId)});
 }
 if(path==='/api/pptx-analysis/refresh'&&method==='POST')return json(await refreshTopicEvidence(db,owner));
 const route=path.match(/^\/api\/pptx-analysis\/(files|resources)\/([^/]+)$/);
 if(!route||!ID.test(route[2]))return fail(404,'not_found');
 const [,kind,id]=route;
 if(kind==='files'){
  const row=await q(db,`SELECT a.id FROM attachments a JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id WHERE a.id=? AND a.owner_id=? AND a.state='ready' AND a.media_type=?`,id,owner,PPTX_MEDIA_TYPE).first();
  if(!row)return fail(404,'not_found');
  if(method==='GET')return json(await localPptxAnalysisStatus(db,owner,id)||{state:'unanalysed',attempts:0,error_code:null});
  if(method==='POST'){
   const result=await runLocalPptxAnalysis(db,bucket,owner,id);
   if(result.status==='ready')return json({status:'ready',attempts:result.attempts});
   return json({error:result.status==='failed'?result.error:result.status},result.status==='not_found'?404:result.status==='not_claimed'?409:503);
  }
  return fail(405,'method_not_allowed');
 }
 const owned=await q(db,'SELECT id FROM resources WHERE id=? AND owner_id=?',id,owner).first();if(!owned)return fail(404,'not_found');
 if(method==='GET'){
  const files=(await q(db,`SELECT a.id,a.filename,CASE WHEN j.state='running' AND j.lease_until<=unixepoch() THEN 'failed' ELSE coalesce(j.state,'unanalysed') END AS state,
   coalesce(j.attempts,0) AS attempts FROM attachments a JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id
   LEFT JOIN pptx_analysis_jobs_candidate j ON j.attachment_id=a.id AND j.owner_id=a.owner_id AND j.resource_id=a.resource_id
   WHERE a.owner_id=? AND a.resource_id=? AND a.state='ready' AND a.media_type=? ORDER BY a.id LIMIT 501`,owner,id,PPTX_MEDIA_TYPE).all()).results;
  if(files.length>500)return fail(503,'topic_limit');
  const result=await readStoredTopicSummary(db,owner);
  if(!result.complete)return json({...result,files});
  const suggestion=result.suggestions.find(s=>s.resourceId===id)||null;
  // Bind evidence names on the server using the same owned resource's ready attachments.
  // Missing sources mean the read changed; never label evidence with another file.
  if(suggestion){
   const names=new Map(files.map(f=>[f.id,f.filename]));
   for(const topic of suggestion.topics)for(const source of topic.sources){
    if(!names.has(source.attachmentId))return fail(409,'topic_changed');
    source.filename=names.get(source.attachmentId);
   }
  }
  return json({complete:true,ruleVersion:result.ruleVersion,files,topics:result.topics,suggestion});
 }
 if(method==='PUT'){
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return fail(415,'invalid_content_type');
  const bytes=await read(req,40000);if(!bytes)return fail(413,'invalid_body');
  let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{return fail(400,'invalid_body');}
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).sort().join(',')!=='revision,ruleVersion,sourceKey,topics')return fail(400,'invalid_body');
  let result;try{result=await saveTopicReview(db,owner,id,value);}catch(e){if(['topic_review_input','topic_selection'].includes(e.message))return fail(400,'invalid_review');throw e;}
  return json(result,result.status==='saved'?200:409);
 }
 return fail(405,'method_not_allowed');
}
