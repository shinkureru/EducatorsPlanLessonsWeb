// Local-only attachment backup/restore slice. No production v4 activation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {makeZip,openZip} from '../../src/lib/zip.mjs';
import {assertBackupRestoreEnabled,validateBackup} from '../../src/lib/backupValidation.mjs';
import {inspectReviewBackup} from '../../worker/pptx-review-backup.mjs';
import {validateOriginalPptx} from '../../worker/pptx-admission.mjs';
import {inspectPptxBackupCandidate} from '../../worker/pptx-backup-candidate.mjs';
import {PPTX_MEDIA_TYPE} from '../../src/lib/attachmentPolicy.mjs';
const origin='http://127.0.0.1:8800',rid='00000000-0000-4000-8000-000000000001';
const fixture=n=>new Uint8Array(readFileSync(new URL('./fixtures/'+n+'.pptx',import.meta.url)));
const bytes=fixture('zh-teaching'),bytes2=fixture('zh-teaching-4x3');
const json={'content-type':'application/json'};
const call=(p,method='GET',body,headers)=>fetch(origin+p,{method,body,headers,signal:AbortSignal.timeout(30000)});
const expect=async(p,status)=>{const r=await p;if(r.status!==status)assert.equal(r.status,status,await r.text());return r;};
const resource=(owner,id,method='GET',body)=>call('/qa/'+owner+'/resources'+(id?'/'+id:''),method,body===undefined?undefined:JSON.stringify(body),json);
const attachment=(owner,id,method='GET',body,filename='國語簡報.pptx')=>call('/qa/'+owner+'/fixture/files/'+id,method,body,body?{'content-type':PPTX_MEDIA_TYPE,'x-file-name':encodeURIComponent(filename)}:undefined);
const state=async()=> (await (await expect(call('/qa/state'),200)).json());
const snapshot=async()=>JSON.stringify(await state());
const make=async(m,parts)=>openZip(await makeZip([{name:'manifest.json',blob:new Blob([JSON.stringify(m)])},...parts]));
const m={format:'lesson-studio',version:4,createdAt:'2026-12-08T00:00:00Z',lessons:[],resources:[],planner:[],files:[],notes:[],history:[],categories:[]};
const src=[],analysisHashes=[];
const analysis=(owner,mode,id,method='POST')=>call('/qa/'+owner+'/analysis/'+mode+'/'+id,method);
const search=async(owner,q)=> (await (await expect(call('/qa/'+owner+'/analysis/search?q='+encodeURIComponent(q)),200)).json());
const counts=async()=> (await (await expect(call('/qa/analysis-counts'),200)).json());
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
for(const [data,name] of [[bytes,'國語簡報.pptx'],[bytes2,'四比三簡報.pptx']]){
 const f=(await (await expect(attachment('a',rid,'POST',data,name),201)).json()).file;src.push(f);
 const response=await expect(attachment('a',f.id),200);
 const actual=new Uint8Array(await response.arrayBuffer());assert.deepEqual(actual,data);
 await expect(analysis('b','run',f.id),404);
 await expect(analysis('b','status',f.id,'GET'),404);
 if(src.length===1){
  const failed=await (await expect(analysis('a','read-failure',f.id),503)).json();
  assert.deepEqual(failed,{status:'failed',attempts:1,error:'source_unavailable'});
  assert.deepEqual(await (await expect(analysis('a','status',f.id,'GET'),200)).json(),{state:'failed',attempts:1,error_code:'source_unavailable'});
  assert.deepEqual(await search('a','現代詩'),[]);
  const race=await Promise.all([analysis('a','run',f.id),analysis('a','run',f.id)]);
  assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
  const done=await race.find(r=>r.status===200).json();
  assert.equal(done.attempts,2);assert.equal(done.sourceSha256,sha(data));
  analysisHashes.push(done.sourceSha256);
 }else{
  const done=await (await expect(analysis('a','run',f.id),200)).json();
  assert.equal(done.attempts,1);assert.equal(done.sourceSha256,sha(data));
  analysisHashes.push(done.sourceSha256);
 }
 await expect(analysis('a','run',f.id),409);
 m.files.push({id:f.id,resource_id:rid,filename:f.filename,media_type:f.media_type,size_bytes:f.size_bytes,state:f.state});
}
const detail=await (await expect(resource('a',rid),200)).json();
const {id,kind,title_md,body_md,category_md,tags_md,url,favorite,lesson_id,revision}=detail.resource;
m.resources.push({id,kind,title_md,body_md,category_md,tags_md,url,favorite,lesson_id,revision});
const parts=[];
for(const f of m.files){
 const response=await expect(attachment('a',f.id),200);
 parts.push({name:'files/'+f.id,blob:new Blob([await response.arrayBuffer()])});
}
const z=await make(m,parts);
const parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await z.get('manifest.json').read()));
assert.deepEqual(parsed,m);
assert.throws(()=>assertBackupRestoreEnabled(parsed));await assert.rejects(validateBackup(parsed,z));
assert.equal((await inspectPptxBackupCandidate(parsed,z)).restoreAllowed,false);
// Invalid content and broken association must be rejected before the first destination write.
const before=await snapshot(),beforeAnalysis=await counts();
assert.deepEqual(beforeAnalysis,{analysis:2,jobs:2});
assert.deepEqual((await search('a','現代詩')).map(x=>x.attachment_id).sort(),src.map(x=>x.id).sort());
assert.deepEqual(await search('b','現代詩'),[]);
const bad=fixture('reject-nested-formula');
const broken={...m,files:m.files.map((f,i)=>i?f:{...f,size_bytes:bad.length})};
const brokenZip=await make(broken,parts.map((p,i)=>i?p:{...p,blob:new Blob([bad])}));
await assert.rejects(inspectPptxBackupCandidate(broken,brokenZip),/pptx_workbook_active_element/);
await assert.rejects(inspectPptxBackupCandidate({...m,files:m.files.map(f=>({...f,resource_id:crypto.randomUUID()}))},z));
assert.equal(await snapshot(),before);assert.deepEqual(await counts(),beforeAnalysis);
// v5 adds only independent teacher decisions; validate archive before creating any destination IDs.
const stored=async owner=>(await (await expect(call('/qa/'+owner+'/analysis/stored'),200)).json());
const refresh=owner=>expect(call('/qa/'+owner+'/analysis/stored','POST'),200);
const key=analysisHashes.slice().sort().join(',');
await refresh('a');
await expect(call('/qa/a/analysis/stored/'+rid,'PUT',JSON.stringify({sourceKey:key,revision:0,topics:['reading'],ruleVersion:'zh-teaching-topics-v1'}),json),200);
const decisions=await (await expect(call('/qa/a/review-backup'),200)).json();
assert.equal(decisions.length,1);assert.equal(decisions[0].sourceKey,key);assert.deepEqual(decisions[0].topics,['reading']);
assert.deepEqual(await (await expect(call('/qa/b/review-backup'),200)).json(),[]);
const m5={...m,version:5,topicReviews:decisions};
const v5=await makeZip([{name:'manifest.json',blob:new Blob([JSON.stringify(m5)])},...parts]);
const zip5=await openZip(v5);
assert.equal((await inspectReviewBackup(m5,zip5,validateOriginalPptx)).restoreAllowed,false);
assert.throws(()=>assertBackupRestoreEnabled(m5,true));
await assert.rejects(inspectReviewBackup({...m5,topicReviews:[{...decisions[0],owner:'a'}]},zip5,validateOriginalPptx));
await assert.rejects(inspectReviewBackup({...m5,topicReviews:[{...decisions[0],resourceId:crypto.randomUUID()}]},zip5,validateOriginalPptx));
await assert.rejects(inspectReviewBackup({...m5,topicReviews:[decisions[0],decisions[0]]},zip5,validateOriginalPptx));
assert.equal(await snapshot(),before);
const targetId=crypto.randomUUID();
const {revision:_,...create}=m.resources[0];
await expect(resource('b',null,'POST',{...create,id:targetId}),201);
const restored=[];
try{
 for(const f of parsed.files){
  const original=await z.get('files/'+f.id).read();
  const result=(await (await expect(attachment('b',targetId,'POST',original,f.filename),201)).json()).file;
  restored.push(result);assert.notEqual(result.id,f.id);assert.equal(result.filename,f.filename);assert.equal(result.size_bytes,f.size_bytes);
  assert.deepEqual(new Uint8Array(await (await expect(attachment('b',result.id),200)).arrayBuffer()),original);
  await expect(attachment('a',result.id),404);await expect(attachment('b',f.id),404);
  // ZIP v4 仍只含原檔。還原後必須依新 owner/resource/attachment ID 重新擷取。
  await expect(analysis('b','status',result.id,'GET'),404);
  const rebuilt=await (await expect(analysis('b','run',result.id),200)).json();
  assert.equal(rebuilt.sourceSha256,analysisHashes[restored.length-1]);
  assert.equal(rebuilt.sourceSha256,sha(original));assert.equal(rebuilt.attempts,1);
  await expect(analysis('a','status',result.id,'GET'),404);
 }
 // Only new destination owner and resource ID; no source owner in archive.
 await expect(call('/qa/a/review-restore/'+targetId,'POST',v5),500);
 await expect(call('/qa/b/review-restore/'+targetId,'POST',v5),200);
 await expect(call('/qa/b/review-restore/'+targetId,'POST',v5),500);
 await refresh('b');
 const restoredSummary=await stored('b');
 assert.equal(restoredSummary.confirmedMaterials,1);
 assert.deepEqual(restoredSummary.suggestions[0].review.topics,['reading']);
 assert.equal(restoredSummary.suggestions[0].review.revision,1);
 assert.equal(restoredSummary.suggestions[0].review.sourceKey,key);
 console.log('LOCAL_REVIEW_BACKUP_V5 passed: strict manifest, independent decisions, new resource and owner, no overwrite, confirmed only after analysis rebuilt');
 const target=await (await expect(resource('b',targetId),200)).json();
 assert.equal(target.resource.title_md,title_md);assert.equal(target.resource.body_md,body_md);assert.equal(target.files.length,2);
 assert.deepEqual(target.files.map(f=>f.id).sort(),restored.map(f=>f.id).sort());
 await expect(resource('a',targetId),404);
 assert.equal((await state()).objects,4);
 assert.deepEqual(await counts(),{analysis:4,jobs:4});
 assert.deepEqual((await search('b','現代詩')).map(x=>x.attachment_id).sort(),restored.map(x=>x.id).sort());
 assert.deepEqual((await search('a','現代詩')).map(x=>x.attachment_id).sort(),src.map(x=>x.id).sort());
 // 原教材正文不由分析覆寫；刪除失敗時 search 必須立刻排除 deleting。
 await expect(call('/qa/b/delete-failure/files/'+restored[0].id,'DELETE'),500);
 assert.equal((await search('b','現代詩')).some(x=>x.attachment_id===restored[0].id),false);
 await expect(analysis('b','status',restored[0].id,'GET'),404);
}finally{
 for(const f of restored)await expect(attachment('b',f.id,'DELETE'),200);
 await expect(resource('b',targetId,'DELETE',{revision:1}),200);
 for(const f of src)await expect(attachment('a',f.id,'DELETE'),200);
 await expect(call('/qa/a/review-cleanup/'+rid,'DELETE'),200);
}
const final=await state();assert.equal(final.objects,0);assert.equal(final.rows.length,499);assert.ok(final.rows.every(r=>r.owner_id==='quota'));
assert.deepEqual(await counts(),{analysis:0,jobs:0});
console.log('LOCAL_ANALYSIS_ZIP_REBUILD passed: real generated Chinese decks, failed read/retry, concurrent claim, hashes, new owner and IDs, exact originals, deleting visibility and cascade');
console.log('LOCAL_BACKUP_V4_RESTORE_SLICE passed: live download, exact ZIP, validation before writes, new resource/file IDs, two owners, cleanup');

 // Retry exhaustion does not delete or mutate the original. No automatic scheduling; explicit lease recovery is tested separately.
const capped=(await (await expect(attachment('a',rid,'POST',bytes,'重試測試.pptx'),201)).json()).file;
try{
 for(let i=1;i<=3;i++){
  const failed=await (await expect(analysis('a','read-failure',capped.id),503)).json();
  assert.equal(failed.attempts,i);assert.equal(failed.error,'source_unavailable');
 }
 await expect(analysis('a','run',capped.id),409);
 assert.deepEqual(await search('a','現代詩'),[]);
 assert.deepEqual(new Uint8Array(await (await expect(attachment('a',capped.id),200)).arrayBuffer()),bytes);
}finally{await expect(attachment('a',capped.id,'DELETE'),200);}
assert.deepEqual(await counts(),{analysis:0,jobs:0});
console.log('LOCAL_ANALYSIS_RETRY_CAP passed: three failed attempts, no search result, original intact, cascade');
