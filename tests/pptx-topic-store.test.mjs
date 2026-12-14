// 本地 SQLite 真實 schema，模擬 D1 API；正式 D1 另由 local worker 驗收。
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
import {buildLocalTopicSummary,TOPIC_RULE_VERSION} from '../worker/pptx-topics.mjs';
import {refreshTopicEvidence,readStoredTopicSummary,saveTopicReview} from '../worker/pptx-topic-store.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');
 for(const name of ['0001_init','0002_lesson_metadata','0003_resources'])sql.exec(read('migrations/'+name+'.sql'));
 sql.exec(read('worker/pptx-analysis-schema.sql'));
 const queries=[];const db={prepare(text){queries.push(text);return {bind(...args){return {first:async()=>sql.prepare(text).get(...args)||null,all:async()=>({results:sql.prepare(text).all(...args)}),run:async()=>({meta:{changes:Number(sql.prepare(text).run(...args).changes)}})};}};}};
 const resource=(owner,id)=>sql.prepare("INSERT INTO resources(id,owner_id,kind,title_md,body_md,category_md,tags_md) VALUES(?,?,'material','原標題','原正文','原分類','原標籤')").run(id,owner);
 const add=(owner,id,rid,hash,text='赤壁 閱讀理解',notes='教學反思')=>{
  sql.prepare("INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) VALUES(?,?,?,'x.pptx',?,10,?,'ready')").run(id,owner,id,PPTX_MEDIA_TYPE,rid);
  sql.prepare("INSERT INTO pptx_analysis_candidate(attachment_id,owner_id,resource_id,source_sha256,profile,slides_json) VALUES(?,?,?,?,'pptx-text-v1',?)").run(id,owner,rid,hash,JSON.stringify([{number:1,text,notes}]));
  sql.prepare("INSERT INTO pptx_analysis_jobs_candidate(attachment_id,owner_id,resource_id,state,attempts,token) VALUES(?,?,?,'ready',1,'token')").run(id,owner,rid);
 };
 return {sql,db,resource,add,queries};
}
test('A4 segmented evidence matches old aggregation, skips original text on read, handles 23 items and isolates owners',async()=>{
 const {sql,db,resource,add,queries}=fixture();
 try{
  resource('a','ra');resource('b','rb');
  for(let i=0;i<23;i++)add('a','a'+String(i).padStart(2,'0'),'ra',i.toString(16).padStart(64,'0'));
  add('b','bb','rb','f'.repeat(64),'現代詩');
  assert.deepEqual(await readStoredTopicSummary(db,'a'),{complete:false,remaining:23});
  assert.deepEqual(await refreshTopicEvidence(db,'a'),{saved:10,remaining:13});
  assert.deepEqual(await refreshTopicEvidence(db,'a'),{saved:10,remaining:3});
  assert.deepEqual(await refreshTopicEvidence(db,'a'),{saved:3,remaining:0});
  assert.deepEqual(await refreshTopicEvidence(db,'a'),{saved:0,remaining:0});
  const old=await buildLocalTopicSummary(db,'a');queries.length=0;
  const now=await readStoredTopicSummary(db,'a');
  assert.equal(queries.some(q=>q.includes('slides_json')),false);
  assert.equal(queries.filter(q=>q.includes('json_each')).length,2);
  assert.equal(now.uniqueOriginals,23);assert.equal(now.materials,1);
  assert.deepEqual(now.topics.map(({confirmedMaterialCount,...t})=>t),old.topics);
  assert.deepEqual(now.suggestions.map(({review,...s})=>s),old.suggestions);
  assert.deepEqual(await readStoredTopicSummary(db,'b'),{complete:false,remaining:1});
  assert.equal(sql.prepare('SELECT count(*) AS n FROM pptx_topic_evidence_candidate WHERE owner_id=?').get('b').n,0);
  await assert.rejects(refreshTopicEvidence(db,'a',11));
 }finally{sql.close();}
});
test('A4 review is separate, revision fenced, source sensitive and deduplicated',async()=>{
 const {sql,db,resource,add}=fixture(),hash='a'.repeat(64),hash2='b'.repeat(64);
 try{
  resource('a','ra');resource('b','rb');add('a','aa','ra',hash);add('a','ab','ra',hash);add('b','bb','rb',hash);
  const save=(owner,id,sourceKey,revision,topics)=>saveTopicReview(db,owner,id,{sourceKey,revision,topics,ruleVersion:TOPIC_RULE_VERSION});
  assert.equal((await save('a','ra',hash,0,['reading'])).status,'conflict');
  await refreshTopicEvidence(db,'a');await refreshTopicEvidence(db,'b');
  assert.equal((await save('b','ra',hash,0,['reading'])).status,'conflict');
  assert.equal((await save('a','ra',hash,0,['writing'])).status,'saved');
  assert.equal((await save('a','ra',hash,0,['reading'])).status,'conflict');
  let s=await readStoredTopicSummary(db,'a');
  assert.equal(s.confirmedMaterials,1);assert.equal(s.topics.find(t=>t.id==='writing').confirmedMaterialCount,1);
  assert.deepEqual(s.suggestions[0].review,{state:'confirmed',sourceKey:hash,revision:1,topics:['writing']});
  sql.exec("DELETE FROM attachments WHERE id='ab'");
  s=await readStoredTopicSummary(db,'a');assert.equal(s.suggestions[0].review.state,'confirmed');
  assert.equal(sql.prepare("SELECT count(*) AS n FROM pptx_topic_evidence_candidate WHERE attachment_id='ab'").get().n,0);
  add('a','ac','ra',hash2,'現代詩');
  assert.deepEqual(await readStoredTopicSummary(db,'a'),{complete:false,remaining:1});
  await refreshTopicEvidence(db,'a');s=await readStoredTopicSummary(db,'a');
  assert.equal(s.confirmedMaterials,0);assert.equal(s.suggestions[0].review.state,'stale');
  assert.deepEqual(s.suggestions[0].review.topics,['writing']);
  assert.equal((await save('a','ra',hash,1,['reading'])).status,'conflict');
  assert.equal((await save('a','ra',hash+','+hash2,1,[])).status,'saved');
  s=await readStoredTopicSummary(db,'a');assert.equal(s.confirmedMaterials,1);assert.deepEqual(s.suggestions[0].review.topics,[]);
  assert.equal((await readStoredTopicSummary(db,'b')).confirmedMaterials,0);
  assert.deepEqual({...sql.prepare("SELECT title_md,body_md,category_md,tags_md FROM resources WHERE id='ra'").get()},{title_md:'原標題',body_md:'原正文',category_md:'原分類',tags_md:'原標籤'});
  await assert.rejects(save('a','ra',hash,2,['invalid']));
  await assert.rejects(saveTopicReview(db,'a','ra',{sourceKey:hash,revision:2,topics:[],ruleVersion:'old'}));
  await assert.rejects(save('a','ra',hash,2,['reading','reading']));
  sql.exec("DELETE FROM attachments WHERE resource_id='ra';DELETE FROM resources WHERE id='ra'");
  assert.equal(sql.prepare("SELECT count(*) AS n FROM pptx_topic_reviews_candidate WHERE owner_id='a'").get().n,0);
 }finally{sql.close();}
});
