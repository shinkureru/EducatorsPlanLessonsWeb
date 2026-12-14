// A4 本地候選：每批最多十份原分析，首頁讀取詞頻證據，不重新掃描投影片。
// 所有讀寫以可信 owner 為界；正式 router、migration、排程尚未接入。
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
import {TOPIC_RULE_VERSION,TOPIC_RULES,LOCAL_TOPIC_ROWS_SQL,createTopicAccumulator,encodeTopicEvidence} from './pptx-topics.mjs';
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const live=`FROM pptx_analysis_candidate p JOIN attachments a ON a.id=p.attachment_id AND a.owner_id=p.owner_id AND a.resource_id=p.resource_id
 JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id
 JOIN pptx_analysis_jobs_candidate j ON j.attachment_id=p.attachment_id AND j.owner_id=p.owner_id AND j.resource_id=p.resource_id
 WHERE p.owner_id=? AND a.state='ready' AND a.media_type=? AND j.state='ready' AND p.profile='pptx-text-v1'`;
const match=`e.attachment_id=p.attachment_id AND e.owner_id=p.owner_id AND e.resource_id=p.resource_id AND e.source_sha256=p.source_sha256 AND e.profile=p.profile AND e.rule_version=?`;
const missing=` AND NOT EXISTS(SELECT 1 FROM pptx_topic_evidence_candidate e WHERE ${match})`;
const validOwner=owner=>{if(typeof owner!=='string'||!owner)throw Error('topic_owner');};
export async function refreshTopicEvidence(db,owner,limit=10){
 validOwner(owner);if(!Number.isInteger(limit)||limit<1||limit>10)throw Error('topic_batch');
 const rows=(await q(db,`SELECT p.attachment_id,p.resource_id,p.source_sha256,p.profile ${live}${missing} ORDER BY p.attachment_id LIMIT ?`,owner,PPTX_MEDIA_TYPE,TOPIC_RULE_VERSION,limit).all()).results;
 let saved=0;
 for(const row of rows){
  const p=await q(db,`SELECT p.slides_json ${live} AND p.attachment_id=? AND p.resource_id=? AND p.source_sha256=? AND p.profile=?`,owner,PPTX_MEDIA_TYPE,row.attachment_id,row.resource_id,row.source_sha256,row.profile).first();
  if(!p)continue;
  const evidence=encodeTopicEvidence(JSON.parse(p.slides_json));
  const result=await q(db,`INSERT INTO pptx_topic_evidence_candidate(attachment_id,owner_id,resource_id,source_sha256,profile,rule_version,evidence_json)
   SELECT p.attachment_id,p.owner_id,p.resource_id,p.source_sha256,p.profile,?,? ${live}
   AND p.attachment_id=? AND p.resource_id=? AND p.source_sha256=? AND p.profile=?
   ON CONFLICT(attachment_id) DO UPDATE SET source_sha256=excluded.source_sha256,profile=excluded.profile,rule_version=excluded.rule_version,evidence_json=excluded.evidence_json
   WHERE pptx_topic_evidence_candidate.owner_id=excluded.owner_id AND pptx_topic_evidence_candidate.resource_id=excluded.resource_id`,TOPIC_RULE_VERSION,evidence,owner,PPTX_MEDIA_TYPE,row.attachment_id,row.resource_id,row.source_sha256,row.profile).run();
  saved+=result.meta.changes;
 }
 const remaining=await q(db,`SELECT count(*) AS n ${live}${missing}`,owner,PPTX_MEDIA_TYPE,TOPIC_RULE_VERSION).first();
 return {saved,remaining:remaining.n};
}
// 來源集合以素材內不同原檔 SHA 排序去重；重複附件增刪不使教師確認失效。
const sourceKeySql=`SELECT group_concat(source_sha256,',') FROM (SELECT DISTINCT p.source_sha256 ${live} AND p.resource_id=? ORDER BY p.source_sha256)`;
const sourceArgs=(owner,id)=>[owner,PPTX_MEDIA_TYPE,id];
const topicIds=new Set(TOPIC_RULES.map(t=>t.id));
function selected(value){
 if(!Array.isArray(value)||value.length>topicIds.size||value.some(v=>!topicIds.has(v))||new Set(value).size!==value.length)throw Error('topic_selection');
 return [...value].sort();
}
export async function saveTopicReview(db,owner,id,{sourceKey,revision,topics,ruleVersion}){
 validOwner(owner);if(ruleVersion!==TOPIC_RULE_VERSION||typeof id!=='string'||!id||typeof sourceKey!=='string'||!/^[a-f0-9]{64}(,[a-f0-9]{64}){0,499}$/.test(sourceKey)||!Number.isSafeInteger(revision)||revision<0||revision>=2147483647)throw Error('topic_review_input');
 const body=JSON.stringify(selected(topics));
 // INSERT/UPDATE 都以當前 owner、原檔集合、證據完整及版本作原子條件；不得覆寫原素材。
 const guard=` AND (${sourceKeySql})=? AND NOT EXISTS(SELECT 1 ${live} AND p.resource_id=?${missing})`;
 const guardArgs=[...sourceArgs(owner,id),sourceKey,...sourceArgs(owner,id),TOPIC_RULE_VERSION];
 const result=revision===0?await q(db,`INSERT INTO pptx_topic_reviews_candidate(resource_id,owner_id,rule_version,source_key,selected_json,revision)
 SELECT r.id,r.owner_id,?,?,?,1 FROM resources r WHERE r.id=? AND r.owner_id=?${guard} ON CONFLICT(resource_id) DO NOTHING`,TOPIC_RULE_VERSION,sourceKey,body,id,owner,...guardArgs).run():
 await q(db,`UPDATE pptx_topic_reviews_candidate SET rule_version=?,source_key=?,selected_json=?,revision=revision+1 WHERE resource_id=? AND owner_id=? AND revision=?${guard}`,TOPIC_RULE_VERSION,sourceKey,body,id,owner,revision,...guardArgs).run();
 return result.meta.changes===1?{status:'saved',revision:revision+1}:{status:'conflict'};
}
export async function readStoredTopicSummary(db,owner){
 validOwner(owner);
 const rows=(await q(db,LOCAL_TOPIC_ROWS_SQL,owner,PPTX_MEDIA_TYPE).all()).results;
 if(rows.length>500)throw Error('topic_limit');
 const missingCount=await q(db,`SELECT count(*) AS n ${live}${missing}`,owner,PPTX_MEDIA_TYPE,TOPIC_RULE_VERSION).first();
 // 不回傳不完整分類統計；保留明確待處理數，不把缺失證據當成零。
 if(missingCount.n)return {complete:false,remaining:missingCount.n};
 const a=createTopicAccumulator(owner,{cached:true}),keys=new Map();
 // 20 筆 metadata 一段，最多25段；每個 SHA 只讀一份詞頻證據，避免逐附件 D1 請求。
 for(let i=0;i<rows.length;i+=20){
  const page=rows.slice(i,i+20),want=new Map();
  for(const row of page)if(row.state==='ready'&&!a.hasOriginal(row.source_sha256)&&!want.has(row.source_sha256))want.set(row.source_sha256,row.attachment_id);
  const cached=want.size?(await q(db,`SELECT p.attachment_id,(SELECT e.evidence_json FROM pptx_topic_evidence_candidate e WHERE ${match}) AS evidence_json ${live} AND p.attachment_id IN (SELECT value FROM json_each(?))`,TOPIC_RULE_VERSION,owner,PPTX_MEDIA_TYPE,JSON.stringify([...want.values()])).all()).results:[];
  const byId=new Map(cached.map(e=>[e.attachment_id,e.evidence_json]));
  for(const row of page){
   if(row.state!=='ready'){a.add(row);continue;}
   if(!keys.has(row.resource_id))keys.set(row.resource_id,new Set());keys.get(row.resource_id).add(row.source_sha256);
   if(a.hasOriginal(row.source_sha256)){a.add(row);continue;}
   const evidence=byId.get(row.attachment_id);if(!evidence)throw Error('topic_changed');
   a.add(row,evidence);
  }
 }
 const reviews=(await q(db,`SELECT v.resource_id,v.rule_version,v.source_key,v.selected_json,v.revision FROM pptx_topic_reviews_candidate v JOIN resources r ON r.id=v.resource_id AND r.owner_id=v.owner_id WHERE v.owner_id=? AND EXISTS(SELECT 1 FROM attachments a WHERE a.owner_id=v.owner_id AND a.resource_id=v.resource_id AND a.state='ready' AND a.media_type=?) ORDER BY v.resource_id LIMIT 501`,owner,PPTX_MEDIA_TYPE).all()).results;
 if(reviews.length>500)throw Error('topic_review_limit');
 const current=(await q(db,LOCAL_TOPIC_ROWS_SQL,owner,PPTX_MEDIA_TYPE).all()).results;
 if(JSON.stringify(rows)!==JSON.stringify(current))throw Error('topic_changed');
 const result=a.finish(),map=new Map(reviews.map(r=>[r.resource_id,r])),confirmed=Object.fromEntries(TOPIC_RULES.map(t=>[t.id,0]));
 let confirmedMaterials=0;
 for(const s of result.suggestions){
  const key=[...(keys.get(s.resourceId)||[])].sort().join(','),v=map.get(s.resourceId);
  const state=!v?'pending':key&&v.source_key===key&&v.rule_version===TOPIC_RULE_VERSION?'confirmed':'stale';
  s.review={state,sourceKey:key,revision:v?.revision||0,topics:v?selected(JSON.parse(v.selected_json)):[]};
  s.needsTeacherReview=state!=='confirmed';
  if(state==='confirmed'){confirmedMaterials++;for(const id of s.review.topics)confirmed[id]++;}
 }
 return {...result,confirmedMaterials,topics:result.topics.map(t=>({...t,confirmedMaterialCount:confirmed[t.id]}))};
}
