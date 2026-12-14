import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {validDecision,exportReviewDecisions,restoreReviewDecisions} from '../worker/pptx-review-backup.mjs';
import {analysisAllowed} from '../worker/pptx-analysis-api.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('v8 migration candidate preserves v7 resources and review restore is scoped, atomic and non-overwriting',async()=>{
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');
 try{
 for(const name of ['0001_init','0002_lesson_metadata','0003_resources','0004_planner','0005_notes','0006_note_history','0007_category_catalog'])sql.exec(read('migrations/'+name+'.sql'));
 const [a,b,c]=Array.from({length:3},()=>crypto.randomUUID());
 const insert=sql.prepare("INSERT INTO resources(id,owner_id,kind,title_md,body_md,category_md,tags_md) VALUES(?,?,'material','原標題','原正文','原分類','原標籤')");
 insert.run(a,'a');insert.run(b,'b');insert.run(c,'b');
 const before=sql.prepare('SELECT * FROM resources ORDER BY id').all();
 const migration=read('docs/spikes/0008-pptx-analysis-candidate.sql');
 assert.ok(migration.includes(read('worker/pptx-analysis-schema.sql').trim()));
 sql.exec(migration);
 assert.equal(sql.prepare('SELECT max(version) AS n FROM schema_meta').get().n,8);
 assert.deepEqual(sql.prepare('SELECT * FROM resources ORDER BY id').all(),before);
 const db={prepare(text){return {bind(...args){return {first:async()=>sql.prepare(text).get(...args)||null,all:async()=>({results:sql.prepare(text).all(...args)}),run:()=>sql.prepare(text).run(...args)};}};},async batch(stmts){sql.exec('BEGIN');try{const r=stmts.map(s=>s.run());sql.exec('COMMIT');return r;}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const decision={resourceId:a,ruleVersion:'zh-teaching-topics-v1',sourceKey:'a'.repeat(64),topics:['reading'],revision:7};
 assert.equal(validDecision(decision),true);
 assert.equal(validDecision({...decision,owner_id:'a'}),false);
 assert.equal(validDecision({...decision,sourceKey:decision.sourceKey+','+decision.sourceKey}),false);
 assert.equal(validDecision({...decision,topics:['reading','reading']}),false);
 await assert.rejects(restoreReviewDecisions(db,'a',[decision],new Map([[a,b]])));
 assert.equal(await restoreReviewDecisions(db,'b',[decision],new Map([[a,b]])),1);
 assert.deepEqual(await exportReviewDecisions(db,'a'),[]);
 assert.deepEqual(await exportReviewDecisions(db,'b'),[{...decision,resourceId:b,revision:1}]);
 const second={...decision,resourceId:crypto.randomUUID(),topics:[]};
 await assert.rejects(restoreReviewDecisions(db,'b',[second,decision],new Map([[second.resourceId,c],[a,b]])));
 assert.equal((await exportReviewDecisions(db,'b')).length,1);
 assert.deepEqual(sql.prepare('SELECT * FROM resources ORDER BY id').all(),before);
 }finally{sql.close();}
});
test('private analysis requires both explicit candidate authorization and originals enabled',()=>{
 const env={PPTX_ANALYSIS:'enabled',PPTX_ORIGINALS:'enabled'};
 assert.equal(analysisAllowed(env,false),false);
 assert.equal(analysisAllowed(env,true),true);
 assert.equal(analysisAllowed({...env,PPTX_ORIGINALS:'read-only'},true),false);
 assert.equal(analysisAllowed({...env,PPTX_ANALYSIS:'off'},true),false);
});
