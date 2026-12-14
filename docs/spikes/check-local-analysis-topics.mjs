// Local-only lease interruption and A4 topic integration; real local D1/R2, synthetic original fixtures.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PPTX_MEDIA_TYPE} from '../../src/lib/attachmentPolicy.mjs';
const origin='http://127.0.0.1:8800',rid='00000000-0000-4000-8000-000000000001';
const bytes=new Uint8Array(readFileSync(new URL('./fixtures/zh-teaching.pptx',import.meta.url)));
const sha=createHash('sha256').update(bytes).digest('hex');
const call=(p,method='GET',body,headers)=>fetch(origin+p,{method,body,headers,signal:AbortSignal.timeout(30000)});
const expect=async(p,status)=>{const r=await p;if(r.status!==status)assert.equal(r.status,status,await r.text());return r;};
const analysis=(owner,mode,id,method='POST')=>call('/qa/'+owner+'/analysis/'+mode+'/'+id,method);
const getStatus=async(owner,id)=>(await (await expect(analysis(owner,'status',id,'GET'),200)).json());
const topics=async owner=>(await (await expect(call('/qa/'+owner+'/analysis/topics'),200)).json());
const resource=(owner,id,method='GET',body)=>call('/qa/'+owner+'/resources'+(id?'/'+id:''),method,body===undefined?undefined:JSON.stringify(body),{'content-type':'application/json'});
const attachment=(owner,id,method='GET',body)=>call('/qa/'+owner+'/fixture/files/'+id,method,body,body?{'content-type':PPTX_MEDIA_TYPE,'x-file-name':encodeURIComponent('合成主題.pptx')}:undefined);
const upload=async(owner,id)=>(await (await expect(attachment(owner,id,'POST',bytes),201)).json()).file;
const stored=async owner=>(await (await expect(call('/qa/'+owner+'/analysis/stored'),200)).json());
const refresh=async(owner,limit=10)=>(await (await expect(call('/qa/'+owner+'/analysis/stored?limit='+limit,'POST'),200)).json());
const review=(owner,id,sourceKey,revision,topics)=>call('/qa/'+owner+'/analysis/stored/'+id,'PUT',JSON.stringify({sourceKey,revision,topics,ruleVersion:'zh-teaching-topics-v1'}),{'content-type':'application/json'});
const counts=async()=> (await (await expect(call('/qa/analysis-counts'),200)).json());
const before=(await (await expect(resource('a',rid),200)).json()).resource;
const bId=crypto.randomUUID(),aId=crypto.randomUUID();
const {id:_,revision:__,created_at:___,updated_at:____,...create}=before;
await expect(resource('a',null,'POST',{...create,id:aId,title_md:'另一份合成素材',category_md:'教師原分類',tags_md:'教師原標籤',body_md:'教師原正文'}),201);
await expect(resource('b',null,'POST',{...create,id:bId}),201);
const files=[];
try{
 const add=async(owner,r)=>{const f=await upload(owner,r);files.push({owner,id:f.id});return f;};
 const original=await add('a',rid);
 // 租約尚未完成：跨 owner 無法中斷/取得狀態；逾期後只投影 failed。
 await expect(analysis('b','interrupt',original.id),404);
 await expect(analysis('a','interrupt',original.id),409);
 assert.deepEqual(await getStatus('a',original.id),{state:'failed',attempts:1,error_code:'lease_expired'});
 assert.equal((await topics('a')).states.failed,1);
 const recovered=await (await expect(analysis('a','run',original.id),200)).json();
 assert.equal(recovered.attempts,2);assert.equal(recovered.sourceSha256,sha);
 const duplicate=await add('a',rid);
 // 舊租約在新工作成功後繼續執行：不得寫入結果或失敗狀態。
 const race=await (await expect(analysis('a','lease-race',duplicate.id),200)).json();
 assert.deepEqual(race.stale,{status:'not_claimed'});
 assert.equal(race.recovered.status,'ready');assert.equal(race.recovered.attempts,2);assert.equal(race.recovered.sourceSha256,sha);
 assert.deepEqual(await getStatus('a',duplicate.id),{state:'ready',attempts:2,error_code:null});
 const another=await add('a',aId),other=await add('b',bId);
 for(const [owner,file] of [['a',another],['b',other]]){
  const result=await (await expect(analysis(owner,'run',file.id),200)).json();assert.equal(result.sourceSha256,sha);
 }
 const exhausted=await add('a',rid);
 for(let n=1;n<=3;n++){
  await expect(analysis('a','interrupt',exhausted.id),409);
  assert.deepEqual(await getStatus('a',exhausted.id),{state:'failed',attempts:n,error_code:'lease_expired'});
 }
 await expect(analysis('a','run',exhausted.id),409);
 assert.deepEqual(await getStatus('a',exhausted.id),{state:'failed',attempts:3,error_code:'lease_expired'});
 const unanalysed=await add('a',rid);
 const a=await topics('a'),b=await topics('b');
 assert.equal(a.complete,true);assert.equal(a.attachments,5);assert.equal(a.materials,2);assert.equal(a.analysedMaterials,2);assert.equal(a.uniqueOriginals,1);
 assert.deepEqual(a.states,{unanalysed:1,running:0,failed:1,ready:3});
 assert.equal(b.attachments,1);assert.equal(b.materials,1);assert.equal(b.uniqueOriginals,1);
 assert.ok(a.suggestions.every(s=>s.needsTeacherReview));assert.ok(a.topics.some(t=>t.materialCount===2&&t.uniqueOriginalCount===1));
 const sourceIds=new Set([original.id,duplicate.id,another.id]);
 assert.ok(a.suggestions.flatMap(s=>s.topics.flatMap(t=>t.sources)).length>0);
 for(const evidence of a.suggestions.flatMap(s=>s.topics.flatMap(t=>t.sources))){
  assert.ok(sourceIds.has(evidence.attachmentId));assert.equal(evidence.sourceSha256,sha);
  assert.ok(evidence.page>=1);assert.ok(['text','notes'].includes(evidence.field));
 }
 assert.ok(b.suggestions.flatMap(s=>s.topics.flatMap(t=>t.sources)).every(e=>e.attachmentId===other.id));
 // A4 證據每批可恢復；首頁只聚合已保存詞頻，不重新解析投影片。
 assert.deepEqual(await stored('a'),{complete:false,remaining:3});
 assert.deepEqual(await stored('b'),{complete:false,remaining:1});
 assert.deepEqual(await refresh('a',1),{saved:1,remaining:2});
 assert.deepEqual(await stored('a'),{complete:false,remaining:2});
 assert.deepEqual(await refresh('a'),{saved:2,remaining:0});
 assert.deepEqual(await refresh('a'),{saved:0,remaining:0});
 assert.deepEqual(await refresh('b'),{saved:1,remaining:0});
 const summary=await stored('a');
 assert.deepEqual(summary.topics.map(({confirmedMaterialCount,...t})=>t),a.topics);
 assert.equal(summary.confirmedMaterials,0);
 await expect(review('b',rid,sha,0,['reading']),409);
 await expect(review('a',rid,sha,0,['reading']),200);
 await expect(review('a',rid,sha,0,['writing']),409);
 await expect(review('a',rid,sha,1,['writing']),200);
 const confirmed=await stored('a');assert.equal(confirmed.confirmedMaterials,1);
 assert.equal(confirmed.topics.find(t=>t.id==='writing').confirmedMaterialCount,1);
 assert.equal((await stored('b')).confirmedMaterials,0);
 // 同一素材同雜湊的其中一份刪除，不降低素材或唯一原檔統計。
 await expect(attachment('a',duplicate.id,'DELETE'),200);files.splice(files.findIndex(f=>f.id===duplicate.id),1);
 const afterDuplicate=await topics('a');assert.equal(afterDuplicate.uniqueOriginals,1);assert.deepEqual(afterDuplicate.topics,a.topics);
 assert.equal((await stored('a')).suggestions.find(s=>s.resourceId===rid).review.state,'confirmed');
 // 另一素材的原件進入 deleting 時，聚合立刻排除，實際刪除重試仍走原 handler。
 await expect(call('/qa/a/delete-failure/files/'+another.id,'DELETE'),500);
 const deleting=await topics('a');assert.equal(deleting.materials,1);assert.equal(deleting.uniqueOriginals,1);assert.ok(deleting.topics.every(t=>t.materialCount<=1));
 await expect(attachment('a',another.id,'DELETE'),200);files.splice(files.findIndex(f=>f.id===another.id),1);
 // 新的不同原檔需更新證據並使舊確認失效；舊決策仍保留，不計入已確認統計。
 const bytes2=new Uint8Array(readFileSync(new URL('./fixtures/zh-teaching-4x3.pptx',import.meta.url)));
 const hash2=createHash('sha256').update(bytes2).digest('hex');
 const added=(await (await expect(attachment('a',rid,'POST',bytes2),201)).json()).file;
 files.push({owner:'a',id:added.id});await expect(analysis('a','run',added.id),200);
 assert.deepEqual(await stored('a'),{complete:false,remaining:1});
 await expect(review('a',rid,sha,2,['reading']),409);
 assert.deepEqual(await refresh('a'),{saved:1,remaining:0});
 const changed=await stored('a');assert.equal(changed.confirmedMaterials,0);
 const stale=changed.suggestions.find(s=>s.resourceId===rid);
 assert.equal(stale.review.state,'stale');assert.deepEqual(stale.review.topics,['writing']);
 await expect(review('a',rid,[sha,hash2].sort().join(','),2,[]),200);
 assert.equal((await stored('a')).confirmedMaterials,1);
 console.log('LOCAL_A4_STORED_REVIEW passed: segmented evidence, equivalent aggregation, revision conflict, owner isolation, duplicate retention, source change invalidation, empty confirmation');
 const after=(await (await expect(resource('a',rid),200)).json()).resource;
 assert.deepEqual(after,before);
 const teacher=(await (await expect(resource('a',aId),200)).json()).resource;
 assert.equal(teacher.category_md,'教師原分類');assert.equal(teacher.tags_md,'教師原標籤');assert.equal(teacher.body_md,'教師原正文');
 assert.deepEqual(new Uint8Array(await (await expect(attachment('a',original.id),200)).arrayBuffer()),bytes);
 assert.deepEqual(new Uint8Array(await (await expect(attachment('a',exhausted.id),200)).arrayBuffer()),bytes);
 console.log('LOCAL_ANALYSIS_LEASE passed: expiry recovery, stale completion fenced, three attempt cap, owner isolation, exact original');
 console.log('LOCAL_A4_TOPICS passed: real generated deck, resource/hash dedup, source trace, failed/unanalysed, owner isolation, deleting exclusion, teacher data preserved');
}finally{
 for(const f of files)await expect(attachment(f.owner,f.id,'DELETE'),200);
 await expect(resource('a',aId,'DELETE',{revision:1}),200);
 await expect(resource('b',bId,'DELETE',{revision:1}),200);
}
assert.deepEqual(await counts(),{analysis:0,jobs:0});
assert.equal((await topics('a')).attachments,0);assert.equal((await topics('b')).attachments,0);
assert.equal((await stored('a')).attachments,0);assert.equal((await stored('b')).attachments,0);
 // All attachments removed: independent teacher decision must survive for backup.
 // Assert retention, then explicitly clear ONLY the fixed synthetic fixture between suites.
 const retained=await (await expect(call('/qa/a/review-backup'),200)).json();
 assert.equal(retained.length,1);assert.equal(retained[0].resourceId,rid);
 assert.equal(retained[0].revision,3);assert.deepEqual(retained[0].topics,[]);
 await expect(call('/qa/a/review-cleanup/'+rid,'DELETE'),200);
 assert.deepEqual(await (await expect(call('/qa/a/review-backup'),200)).json(),[]);
 console.log('LOCAL_A4_REVIEW_RETENTION passed: decision survives attachment cleanup; fixed fixture reset only after assertion');

