import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync,readdirSync} from 'node:fs';import {courseRange} from '../src/lib/courseCoverage.mjs';
import {handleAnalytics} from '../worker/analytics.mjs';import {createHandler} from '../worker/index.mjs';
const origin='https://lesson.example';
function setup(){const sql=new DatabaseSync(':memory:');const dir=new URL('../migrations/',import.meta.url);for(const p of readdirSync(dir).filter(p=>p.endsWith('.sql')).sort())sql.exec(readFileSync(new URL(p,dir),'utf8'));const db={prepare(q){return{bind(...a){return{async all(){return{results:sql.prepare(q).all(...a)}}}}}},async batch(stmts){return Promise.all(stmts.map(s=>s.all()))}};return {db,sql};}
test('analytics uses owner-scoped complete counts, dates, registered empty categories and no content',async()=>{
 const {db,sql}=setup();
 sql.exec("INSERT INTO lessons(id,owner_id,title_md,body_md,category_md,created_at) VALUES ('a','a','私人標題','秘密正文','閱讀',datetime('now')),('b','b','其他帳號','秘密正文','他人',datetime('now')),('c','a','舊教案','','閱讀',datetime('now','-40 days')); INSERT INTO resources(id,owner_id,kind,title_md,category_md) VALUES ('r','a','film','私人影片','作文'); INSERT INTO planner_entries(id,owner_id,kind,title_md,category_md) VALUES ('p','a','worksheet','私人學習單',''); INSERT INTO note_history(owner_id,id,slot,body_md,created_at) VALUES ('a','n','home','私人筆記',NULL); INSERT INTO workspace_categories(owner_id,names_json,revision) VALUES ('a','[\"閱讀\",\"未準備分類\"]',1);");
 const response=await handleAnalytics(new Request(origin+'/api/analytics'),db,'a');const data=await response.json();
 assert.equal(data.dayBasis,'UTC');assert.match(data.asOf,/^\d{4}-\d{2}-\d{2}$/);assert.deepEqual(data.registeredCategories,['閱讀','未準備分類']);
 assert.deepEqual(data.groups.find(x=>x.kind==='lesson'),{kind:'lesson',category:'閱讀',total:2,last7:1,last30:1,month:1,unknown:0});
 assert.deepEqual(data.groups.find(x=>x.kind==='note'),{kind:'note',category:null,total:1,last7:0,last30:0,month:0,unknown:1});
 assert.equal(data.groups.reduce((n,x)=>n+x.total,0),5);assert.equal(data.days.reduce((n,x)=>n+x.total,0),3);
 assert.ok(!/私人|秘密|他人|其他帳號/.test(JSON.stringify(data)));
 const other=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'b')).json();assert.equal(other.groups.length,1);assert.equal(other.groups[0].category,'他人');assert.equal(other.registeredCategories,null);
 const empty=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'empty')).json();assert.deepEqual(empty,{dayBasis:'UTC',asOf:data.asOf,groups:[],days:[],registeredCategories:null,coverage:{...courseRange(),total:0,linked:0,missingMaterial:0,missingWorksheet:0}});
});
test('analytics is read-only, authenticated, account pinned and no-store',async()=>{
 const {db}=setup(),env={APP_ORIGIN:origin,ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'a'.repeat(64),ALLOWED_EMAILS:'a@example.com',DB:db};
 const request=new Request(origin+'/api/analytics');assert.equal((await createHandler(async()=>null)(request,env)).status,401);
 const handler=createHandler(async()=>({owner:'a'}));const r=await handler(request,env);assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'private, no-store');
 assert.equal((await handler(new Request(origin+'/api/analytics',{headers:{'X-Lesson-Account':'f'.repeat(64)}}),env)).status,409);
 assert.equal((await handler(new Request(origin+'/api/analytics',{method:'POST',headers:{Origin:origin}}),env)).status,405);
});

test('course coverage is owner-scoped, occurrence-based and limited to Taiwan upcoming planned dates',async()=>{
 const {db,sql}=setup(),now=new Date('2026-12-07T16:30:00Z');
 sql.exec("INSERT INTO lessons(id,owner_id) VALUES ('l1','a'),('l2','a'),('foreign','b'); INSERT INTO resources(id,owner_id,kind,title_md,lesson_id) VALUES ('r1','a','material','x','l1'),('r4','a','material','x','l1'),('r2','a','film','x','l2'),('r3','b','material','x','l2'); INSERT INTO planner_entries(id,owner_id,kind,title_md,lesson_id) VALUES ('w1','a','worksheet','x','l2'),('w3','a','worksheet','x','l2'),('w2','b','worksheet','x','l1');");
 const insert=sql.prepare("INSERT INTO planner_entries(id,owner_id,kind,title_md,scheduled_date,status,lesson_id) VALUES (?,?,'calendar','x',?,?,?)");
 for(const row of [['c1','a','2026-12-08','planned','l1'],['c2','a','2026-12-14','planned','l1'],['c3','a','2026-12-10','planned','l2'],['c4','a','2026-12-10','planned',null],['c5','a','2026-12-10','planned','foreign'],['c6','a','2026-12-07','planned','l1'],['c7','a','2026-12-15','planned','l1'],['c8','a','2026-12-10','done','l2'],['c9','b','2026-12-10','planned','foreign']])insert.run(...row);
 const d=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'a',now)).json();
 assert.equal(d.asOf,'2026-12-07');assert.deepEqual(d.coverage,{from:'2026-12-08',to:'2026-12-14',total:5,linked:3,missingMaterial:1,missingWorksheet:2});
 assert.ok(!/l1|l2|foreign|c1/.test(JSON.stringify(d.coverage)));
 const other=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'b',now)).json();assert.deepEqual(other.coverage,{from:'2026-12-08',to:'2026-12-14',total:1,linked:1,missingMaterial:1,missingWorksheet:1});
});
