// A3 離線候選：未接 API、D1 或 ZIP。僅儲存完整成功結果，保留來源及原字串。
// NFKC + 小寫的逐頁字面搜尋，不宣稱斷詞、BM25 或語意分析。
import {extractPptxText} from './pptx-text.mjs';
import {PPTX_LIMITS} from '../src/lib/pptxEnvelope.mjs';
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
const normalize=value=>value.normalize('NFKC').toLowerCase();
export async function preparePptxAnalysis(bytes){
 // 同一份私有副本用於驗證與雜湊，避免跨 await 被其他呼叫者修改。
 if(!(bytes instanceof Uint8Array)||bytes.length>PPTX_LIMITS.file)throw Error('pptx_analysis_input');
 const snapshot=new Uint8Array(bytes);
 const analysis=await extractPptxText(snapshot);
 const hash=await crypto.subtle.digest('SHA-256',snapshot);
 return {sourceSha256:Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join(''),profile:analysis.profile,
  slidesJson:JSON.stringify(analysis.slides.map(s=>({...s,searchText:normalize(s.text),searchNotes:normalize(s.notes)})))};
}
// 原附件必須仍屬於該教師、素材且 ready；不以使用者提供的 owner 取代授權。
export const STORE_PPTX_ANALYSIS_SQL=`INSERT INTO pptx_analysis_candidate(attachment_id,owner_id,resource_id,source_sha256,profile,slides_json)
 SELECT a.id,a.owner_id,a.resource_id,?,?,? FROM attachments a JOIN resources r ON r.id=a.resource_id AND r.owner_id=a.owner_id
 WHERE a.id=? AND a.owner_id=? AND a.resource_id=? AND a.state='ready' AND a.media_type=?
 ON CONFLICT(attachment_id) DO UPDATE SET source_sha256=excluded.source_sha256,profile=excluded.profile,slides_json=excluded.slides_json
 WHERE pptx_analysis_candidate.owner_id=excluded.owner_id AND pptx_analysis_candidate.resource_id=excluded.resource_id
 AND pptx_analysis_candidate.source_sha256=excluded.source_sha256`;
export const storeAnalysisArgs=(owner,resource,attachment,analysis)=>[analysis.sourceSha256,analysis.profile,analysis.slidesJson,attachment,owner,resource,PPTX_MEDIA_TYPE];
export const SEARCH_PPTX_ANALYSIS_SQL=`SELECT p.attachment_id,p.resource_id,p.source_sha256,p.profile,
 json_extract(s.value,'$.number') AS slide_number,json_extract(s.value,'$.text') AS text,json_extract(s.value,'$.notes') AS notes
 FROM pptx_analysis_candidate p JOIN attachments a ON a.id=p.attachment_id AND a.owner_id=p.owner_id AND a.resource_id=p.resource_id
 JOIN resources r ON r.id=p.resource_id AND r.owner_id=p.owner_id JOIN json_each(p.slides_json) s
 WHERE p.owner_id=? AND a.state='ready' AND a.media_type=? AND (instr(json_extract(s.value,'$.searchText'),?)>0 OR instr(json_extract(s.value,'$.searchNotes'),?)>0)
 ORDER BY p.attachment_id,slide_number LIMIT ? OFFSET ?`;
export function searchAnalysisArgs(owner,query,limit=25,offset=0){
 if(typeof owner!=='string'||!owner||typeof query!=='string'||query.length>128||!Number.isSafeInteger(limit)||limit<1||limit>50||!Number.isSafeInteger(offset)||offset<0||offset>100000)throw Error('pptx_analysis_query');
 const q=normalize(query.trim());if(!q||q.length>256)throw Error('pptx_analysis_query');
 return [owner,PPTX_MEDIA_TYPE,q,q,limit,offset];
}
