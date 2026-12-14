// A3 本地候選：不接正式 router、migrations、排程或遠端 D1/R2。
// owner 必須由可信呼叫端提供；附件內容只從同帳號 live ready 的原 R2 讀取。
import {preparePptxAnalysis,STORE_PPTX_ANALYSIS_SQL,storeAnalysisArgs,SEARCH_PPTX_ANALYSIS_SQL,searchAnalysisArgs} from './pptx-analysis.mjs';
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
import {PPTX_LIMITS} from '../src/lib/pptxEnvelope.mjs';
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const live=`SELECT a.id,a.owner_id,a.resource_id,a.object_key,a.size_bytes FROM attachments a
 JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id
 WHERE a.id=? AND a.owner_id=? AND a.state='ready' AND a.media_type=?`;
// 以資料庫時鐘作為唯一租約時間來源；期限後舊 token 不得提交。
export const ANALYSIS_LEASE_SECONDS=120;
const claim=`INSERT INTO pptx_analysis_jobs_candidate(attachment_id,owner_id,resource_id,state,attempts,token,lease_until)
 SELECT a.id,a.owner_id,a.resource_id,'running',1,?,unixepoch()+? FROM attachments a JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id
 WHERE a.id=? AND a.owner_id=? AND a.resource_id=? AND a.state='ready' AND a.media_type=?
 ON CONFLICT(attachment_id) DO UPDATE SET state='running',attempts=pptx_analysis_jobs_candidate.attempts+1,token=excluded.token,lease_until=excluded.lease_until,error_code=NULL
 WHERE (pptx_analysis_jobs_candidate.state='failed' OR (pptx_analysis_jobs_candidate.state='running' AND pptx_analysis_jobs_candidate.lease_until<=unixepoch())) AND pptx_analysis_jobs_candidate.attempts<3
 AND pptx_analysis_jobs_candidate.owner_id=excluded.owner_id AND pptx_analysis_jobs_candidate.resource_id=excluded.resource_id RETURNING attempts`;
const store=STORE_PPTX_ANALYSIS_SQL.replace(" ON CONFLICT(attachment_id)",` AND EXISTS(SELECT 1 FROM pptx_analysis_jobs_candidate j WHERE j.attachment_id=a.id AND j.owner_id=a.owner_id AND j.resource_id=a.resource_id AND j.state='running' AND j.token=? AND j.lease_until>unixepoch())
 ON CONFLICT(attachment_id)`);
const complete=`UPDATE pptx_analysis_jobs_candidate AS j SET state='ready',lease_until=0,error_code=NULL
 WHERE j.attachment_id=? AND j.owner_id=? AND j.token=? AND j.state='running' AND j.lease_until>unixepoch()
 AND EXISTS(SELECT 1 FROM pptx_analysis_candidate p JOIN attachments a ON a.id=p.attachment_id AND a.owner_id=p.owner_id AND a.resource_id=p.resource_id
 WHERE p.attachment_id=j.attachment_id AND p.owner_id=j.owner_id AND p.resource_id=j.resource_id AND p.source_sha256=? AND a.state='ready' AND a.media_type=?)`;
export async function runLocalPptxAnalysis(db,bucket,owner,id){
 const row=await q(db,live,id,owner,PPTX_MEDIA_TYPE).first();if(!row)return {status:'not_found'};
 await expireExhausted(db,owner,id);
 const token=crypto.randomUUID(),job=await q(db,claim,token,ANALYSIS_LEASE_SECONDS,id,owner,row.resource_id,PPTX_MEDIA_TYPE).first();
 if(!job)return {status:'not_claimed'};
 let error='source_unavailable';
 try{
  const object=await bucket.get(row.object_key);
  if(!object||object.size!==row.size_bytes||object.size>PPTX_LIMITS.file)throw Error('source_unavailable');
  const bytes=new Uint8Array(await object.arrayBuffer());if(bytes.length!==row.size_bytes)throw Error('source_unavailable');
  error='analysis_rejected';const result=await preparePptxAnalysis(bytes);
  error='persistence_failed';
  // D1 batch 交易保證 SQL 例外不留下半套；token 與 live ready 條件防止過期結果提交。
  const saved=await db.batch([q(db,store,...storeAnalysisArgs(owner,row.resource_id,id,result),token),q(db,complete,id,owner,token,result.sourceSha256,PPTX_MEDIA_TYPE)]);
  if(saved.some(x=>x.meta.changes!==1))throw Error('persistence_failed');
  return {status:'ready',attempts:job.attempts,sourceSha256:result.sourceSha256,profile:result.profile};
 }catch{
  const failed=await q(db,"UPDATE pptx_analysis_jobs_candidate SET state='failed',lease_until=0,error_code=? WHERE attachment_id=? AND owner_id=? AND token=? AND state='running' AND lease_until>unixepoch()",error,id,owner,token).run();
  // 已過期或被新工作取代時，舊工作不得回報為新工作的失敗。
  return failed.meta.changes===1?{status:'failed',attempts:job.attempts,error}:{status:'not_claimed'};
 }
}
// 只有到期且用完三次總嘗試的工作才終止；不重設 attempts，不碰原附件。
async function expireExhausted(db,owner,id){
 await q(db,"UPDATE pptx_analysis_jobs_candidate SET state='failed',lease_until=0,error_code='lease_expired' WHERE attachment_id=? AND owner_id=? AND state='running' AND attempts=3 AND lease_until<=unixepoch()",id,owner).run();
}
export async function localPptxAnalysisStatus(db,owner,id){
 // GET 狀態只投影逾期狀態；下一次 claim 才執行持久化的到期回收。
 return q(db,`SELECT CASE WHEN j.state='running' AND j.lease_until<=unixepoch() THEN 'failed' ELSE j.state END AS state,j.attempts,CASE WHEN j.state='running' AND j.lease_until<=unixepoch() THEN 'lease_expired' ELSE j.error_code END AS error_code FROM pptx_analysis_jobs_candidate j JOIN attachments a ON a.id=j.attachment_id AND a.owner_id=j.owner_id AND a.resource_id=j.resource_id JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id WHERE j.attachment_id=? AND j.owner_id=? AND a.state='ready' AND a.media_type=?`,id,owner,PPTX_MEDIA_TYPE).first();
}
// 未完成的分析不可被搜尋；原本的逐頁字面候選不依賴 FTS5。
const search=SEARCH_PPTX_ANALYSIS_SQL.replace('WHERE p.owner_id=?',`WHERE EXISTS(SELECT 1 FROM pptx_analysis_jobs_candidate j WHERE j.attachment_id=p.attachment_id AND j.owner_id=p.owner_id AND j.resource_id=p.resource_id AND j.state='ready') AND p.owner_id=?`);
export async function searchLocalPptxAnalysis(db,owner,query,limit=25,offset=0){
 const result=await q(db,search,...searchAnalysisArgs(owner,query,limit,offset)).all();
 return result.results;
}
