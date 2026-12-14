// 真實基礎 schema + 本地 SQLite 候選驗證，非 D1 遠端測試。
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {STORE_PPTX_ANALYSIS_SQL,SEARCH_PPTX_ANALYSIS_SQL,storeAnalysisArgs,searchAnalysisArgs} from '../worker/pptx-analysis.mjs';
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('offline analysis joins live owner and resource, preserves text and supports literal Chinese search and pagination',()=>{
 const db=new DatabaseSync(':memory:');
 try{
  db.exec('PRAGMA foreign_keys=ON');
  for(const name of ['0001_init','0002_lesson_metadata','0003_resources'])db.exec(read('migrations/'+name+'.sql'));
  db.exec(read('worker/pptx-analysis-schema.sql'));
  const resource=db.prepare("INSERT INTO resources(id,owner_id,kind,title_md,body_md) VALUES (?,?,'material','原標題','原正文')");
  const attachment=db.prepare("INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) VALUES (?,?,?,'x.pptx',?,10,?,'ready')");
  for(const [o,r,a] of [['a','ra','aa'],['b','rb','bb']]){resource.run(r,o);attachment.run(a,o,a,PPTX_MEDIA_TYPE,r);}
  const result={sourceSha256:'a'.repeat(64),profile:'pptx-text-v1',slidesJson:JSON.stringify([{number:1,text:'赤壁Ａ%',notes:'',searchText:'赤壁a%',searchNotes:''},{number:2,text:'原文',notes:'赤壁',searchText:'原文',searchNotes:'赤壁'}])};
  const store=db.prepare(STORE_PPTX_ANALYSIS_SQL),search=db.prepare(SEARCH_PPTX_ANALYSIS_SQL);
  assert.equal(store.run(...storeAnalysisArgs('a','ra','aa',result)).changes,1);
  assert.equal(store.run(...storeAnalysisArgs('b','rb','aa',result)).changes,0);
  assert.equal(store.run(...storeAnalysisArgs('a','rb','aa',result)).changes,0);
  assert.equal(store.run(...storeAnalysisArgs('b','rb','bb',result)).changes,1);
  assert.equal(store.run(...storeAnalysisArgs('a','ra','aa',{...result,sourceSha256:'b'.repeat(64)})).changes,0);
  assert.equal(search.all(...searchAnalysisArgs('a','赤壁')).length,2);
  assert.equal(search.all(...searchAnalysisArgs('b','赤壁')).every(r=>r.attachment_id==='bb'),true);
  assert.equal(search.all(...searchAnalysisArgs('a','赤壁',1,1))[0].slide_number,2);
  assert.equal(search.all(...searchAnalysisArgs('a','Ａ%'))[0].text,'赤壁Ａ%');
  assert.equal(search.all(...searchAnalysisArgs('a','%')).length,1);
  assert.equal(db.prepare("SELECT body_md FROM resources WHERE id='ra'").get().body_md,'原正文');
  db.exec("UPDATE attachments SET state='deleting' WHERE id='aa'");
  assert.equal(search.all(...searchAnalysisArgs('a','赤壁')).length,0);
  assert.equal(store.run(...storeAnalysisArgs('a','ra','aa',result)).changes,0);
  db.exec("DELETE FROM attachments WHERE id='aa'");
  assert.equal(db.prepare("SELECT count(*) AS n FROM pptx_analysis_candidate WHERE owner_id='a'").get().n,0);
  assert.throws(()=>searchAnalysisArgs('a',''));
  assert.throws(()=>searchAnalysisArgs('a','赤壁',51));
 }finally{db.close();}
});
