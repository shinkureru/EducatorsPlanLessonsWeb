// A4 離線候選。固定詞庫與頁級證據，不使用 AI、外部 API、全文回傳或教師欄位寫入。
// 每個原檔雜湊在詞頻語料只算一次；教材計數與唯一原檔計數是不同指標。
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
export const TOPIC_RULE_VERSION='zh-teaching-topics-v1';
export const TOPIC_RULES=Object.freeze([
 {id:'classical',label:'古典文學',terms:['古文','文言文','唐詩','宋詞','赤壁','蘇軾','詩詞']},
 {id:'modern-poetry',label:'現代詩與意象',terms:['現代詩','新詩','意象','意境']},
 {id:'reading',label:'閱讀理解',terms:['閱讀理解','閱讀','文本分析','摘要','推論','感官描寫']},
 {id:'writing',label:'寫作表達',terms:['寫作','作文','修辭','描寫','論述','表達']},
 {id:'activities',label:'課堂活動',terms:['課堂練習','小組討論','課堂討論','學習單','提問','課堂活動']},
 {id:'reflection',label:'教學反思與評量',terms:['教學反思','形成性評量','學習評量','自我評量','課後反思']}
].map(x=>Object.freeze({...x,terms:Object.freeze(x.terms)})));
const normalize=s=>s.normalize('NFKC').toLowerCase();
const fail=()=>{throw Error('pptx_topic_candidate_invalid');};
const terms=[...new Set(TOPIC_RULES.flatMap(r=>r.terms))];
const limits=Object.freeze({attachments:500,slides:200,deckChars:210000,corpusChars:2000000,evidencePerTopic:8});
export const TOPIC_CANDIDATE_LIMITS=limits;
// 計數採每頁每欄是否命中（非重複字數），避免同一頁堆疊詞彙影響排名。
export function derivePptxTopicEvidence(slides){
 if(!Array.isArray(slides)||!slides.length||slides.length>limits.slides)fail();
 let chars=0;const hits=new Map();
 for(let i=0;i<slides.length;i++){
  const s=slides[i];if(!s||s.number!==i+1||typeof s.text!=='string'||typeof s.notes!=='string')fail();
  for(const field of ['text','notes']){
   chars+=s[field].length;if(chars>limits.deckChars)fail();
   const text=normalize(s[field]);
   for(const term of terms)if(text.includes(term)){
    let hit=hits.get(term);if(!hit){hit={term,count:0,sources:[]};hits.set(term,hit);}
    hit.count++;if(hit.sources.length<limits.evidencePerTopic)hit.sources.push({page:s.number,field,term});
   }
  }
 }
 return {chars,hits};
}
// 只供已驗證 owner 的本地 D1 候選。每個來源只接一筆 metadata，ready 才讀原分析。
export const LOCAL_TOPIC_ROWS_SQL=`SELECT a.id AS attachment_id,a.resource_id,a.owner_id,
 CASE WHEN j.state='running' AND j.lease_until<=unixepoch() THEN 'failed' WHEN j.state='ready' AND p.attachment_id IS NULL THEN 'failed' ELSE coalesce(j.state,'unanalysed') END AS state,
 p.source_sha256,p.profile
 FROM attachments a JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id
 LEFT JOIN pptx_analysis_jobs_candidate j ON j.attachment_id=a.id AND j.owner_id=a.owner_id AND j.resource_id=a.resource_id
 LEFT JOIN pptx_analysis_candidate p ON p.attachment_id=a.id AND p.owner_id=a.owner_id AND p.resource_id=a.resource_id
 WHERE a.owner_id=? AND a.state='ready' AND a.media_type=? ORDER BY a.id LIMIT 501`;
export async function buildLocalTopicSummary(db,owner){
 if(typeof owner!=='string'||!owner)fail();
 const sql=LOCAL_TOPIC_ROWS_SQL;
 const rows=(await db.prepare(sql).bind(owner,PPTX_MEDIA_TYPE).all()).results;
 if(rows.length>limits.attachments)fail();
 const accumulator=createTopicAccumulator(owner);
 for(const row of rows){
  if(row.state!=='ready'||accumulator.hasOriginal(row.source_sha256)){accumulator.add(row);continue;}
  // 每個唯一原檔最多讀一次；限制整批處理字元。不回傳不完整聚合或第一頁冒充全庫。
  const p=await db.prepare(`SELECT p.slides_json FROM pptx_analysis_candidate p JOIN attachments a ON a.id=p.attachment_id AND a.owner_id=p.owner_id AND a.resource_id=p.resource_id
 JOIN pptx_analysis_jobs_candidate j ON j.attachment_id=p.attachment_id AND j.owner_id=p.owner_id AND j.resource_id=p.resource_id
 JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id
 WHERE p.owner_id=? AND p.attachment_id=? AND p.resource_id=? AND p.source_sha256=? AND p.profile=? AND a.state='ready' AND a.media_type=? AND j.state='ready'`).bind(owner,row.attachment_id,row.resource_id,row.source_sha256,row.profile,PPTX_MEDIA_TYPE).first();
  if(!p)fail();accumulator.add(row,JSON.parse(p.slides_json));
 }
 // 分段讀取期間若附件／工作狀態有變更，整批拒絕，不回傳過期或部分聚合。
 const current=(await db.prepare(sql).bind(owner,PPTX_MEDIA_TYPE).all()).results;
 if(JSON.stringify(current)!==JSON.stringify(rows))fail();
 return accumulator.finish();
}
// 已持久化證據不再掃描正文；仍使用同一套詞頻與 IDF 演算法。
export function encodeTopicEvidence(slides){
 const e=derivePptxTopicEvidence(slides);
 return JSON.stringify({chars:e.chars,hits:[...e.hits.values()]});
}
function decodeTopicEvidence(raw){
 if(typeof raw!=='string'||raw.length>65536)fail();
 const e=JSON.parse(raw);if(!e||!Number.isSafeInteger(e.chars)||e.chars<0||e.chars>limits.deckChars||!Array.isArray(e.hits)||e.hits.length>terms.length)fail();
 const hits=new Map();
 for(const h of e.hits){
  if(!h||!terms.includes(h.term)||hits.has(h.term)||!Number.isSafeInteger(h.count)||h.count<1||h.count>400||!Array.isArray(h.sources)||h.sources.length!==Math.min(h.count,limits.evidencePerTopic))fail();
  const loc=new Set();
  for(const x of h.sources){
   if(!x||x.term!==h.term||!Number.isSafeInteger(x.page)||x.page<1||x.page>200||!['text','notes'].includes(x.field)||loc.has(x.page+':'+x.field))fail();
   loc.add(x.page+':'+x.field);
  }
  hits.set(h.term,{term:h.term,count:h.count,sources:h.sources.map(x=>({page:x.page,field:x.field,term:x.term}))});
 }
 return {chars:e.chars,hits};
}
export function createTopicAccumulator(owner,{cached=false}={}){
 if(typeof owner!=='string'||!owner)fail();
 const docs=new Map(),materials=new Map(),seen=new Set(),states={unanalysed:0,running:0,failed:0,ready:0};let corpusChars=0;
 return {
  hasOriginal:hash=>docs.has(hash),
  add(row,slides){
   if(!row||row.owner_id!==owner||typeof row.attachment_id!=='string'||!row.attachment_id||typeof row.resource_id!=='string'||!row.resource_id||seen.has(row.attachment_id)||seen.size>=limits.attachments||!Object.hasOwn(states,row.state))fail();
   seen.add(row.attachment_id);states[row.state]++;
   let m=materials.get(row.resource_id);if(!m){m={originals:new Map(),states:{unanalysed:0,running:0,failed:0,ready:0}};materials.set(row.resource_id,m);}
   m.states[row.state]++;
   if(row.state!=='ready')return;
   const hash=row.source_sha256;
   if(typeof hash!=='string'||!/^[a-f0-9]{64}$/.test(hash)||row.profile!=='pptx-text-v1')fail();
   if(!docs.has(hash)){
    const evidence=cached?decodeTopicEvidence(slides):derivePptxTopicEvidence(slides);corpusChars+=evidence.chars;if(!cached&&corpusChars>limits.corpusChars)fail();
    docs.set(hash,evidence.hits);
   }
   const prev=m.originals.get(hash);
   if(!prev||row.attachment_id<prev.attachment_id)m.originals.set(hash,{attachmentId:row.attachment_id,profile:row.profile});
  },
  finish(){
   // 字典限制版 TF-IDF：頁欄命中頻率 × log 平滑 IDF；不是斷詞或語意相似度。
   const df=new Map(terms.map(t=>[t,0]));
   for(const hits of docs.values())for(const t of hits.keys())df.set(t,df.get(t)+1);
   const scores=new Map();
   for(const [hash,hits] of docs){
    const total=[...hits.values()].reduce((a,b)=>a+b.count,0)||1;
    scores.set(hash,new Map([...hits].map(([t,h])=>[t,h.count/total*(1+Math.log((1+docs.size)/(1+df.get(t))))])));
   }
   const counters=new Map(TOPIC_RULES.map(r=>[r.id,{materialCount:0,originals:new Set()}]));
   const suggestions=[];
   for(const [resourceId,m] of [...materials].sort(([a],[b])=>a.localeCompare(b))){
    const topics=[];
    for(const r of TOPIC_RULES){
     const sources=[],matched=new Set();let score=0;
     for(const [hash,source] of [...m.originals].sort(([a],[b])=>a.localeCompare(b))){
      const hits=docs.get(hash);let found=false;
      for(const t of r.terms){
       const h=hits.get(t);if(!h)continue;
       found=true;matched.add(t);score+=scores.get(hash).get(t);
       for(const loc of h.sources)if(sources.length<limits.evidencePerTopic)sources.push({...source,sourceSha256:hash,...loc});
      }
      if(found)counters.get(r.id).originals.add(hash);
     }
     if(!matched.size)continue;
     counters.get(r.id).materialCount++;
     topics.push({id:r.id,label:r.label,score:Number((score/m.originals.size).toFixed(6)),terms:[...matched].sort(),evidence:matched.size>=2?'multiple_terms':'single_term',sources});
    }
    topics.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
    suggestions.push({resourceId,states:m.states,uniqueOriginals:m.originals.size,status:!m.originals.size?'not_analysed':!topics.length?'unclassified':'suggested',needsTeacherReview:true,topics});
   }
   return {ruleVersion:TOPIC_RULE_VERSION,analysisProfile:'pptx-text-v1',complete:true,attachments:seen.size,states,materials:materials.size,analysedMaterials:suggestions.filter(s=>s.uniqueOriginals>0).length,uniqueOriginals:docs.size,
    topics:TOPIC_RULES.map(r=>({id:r.id,label:r.label,materialCount:counters.get(r.id).materialCount,uniqueOriginalCount:counters.get(r.id).originals.size})),suggestions};
  }
 };
}
