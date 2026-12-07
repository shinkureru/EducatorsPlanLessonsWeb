import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync,readdirSync} from 'node:fs';import {courseRange} from '../src/lib/courseCoverage.mjs';
import {handleAnalytics} from '../worker/analytics.mjs';import {handlePlanner} from '../worker/planner.mjs';import {createHandler} from '../worker/index.mjs';
const origin='https://lesson.example';
function setup(){const sql=new DatabaseSync(':memory:');const dir=new URL('../migrations/',import.meta.url);for(const p of readdirSync(dir).filter(p=>p.endsWith('.sql')).sort())sql.exec(readFileSync(new URL(p,dir),'utf8'));const db={prepare(q){return{bind(...a){return{async all(){return{results:sql.prepare(q).all(...a)}}}}}},async batch(stmts){return Promise.all(stmts.map(s=>s.all()))}};return {db,sql};}
test('analytics uses owner-scoped complete counts, dates, registered empty categories and no content',async()=>{
 const {db,sql}=setup(),now=new Date('2026-12-07T16:30:00Z');
 sql.exec("INSERT INTO lessons(id,owner_id,title_md,body_md,category_md,created_at) VALUES ('a','a','私人標題','秘密正文','閱讀','2026-12-07 16:30:00'),('b','b','其他帳號','秘密正文','他人','2026-12-07 16:30:00'),('c','a','舊教案','','閱讀','2026-10-28 16:30:00'); INSERT INTO resources(id,owner_id,kind,title_md,category_md,created_at) VALUES ('r','a','film','私人影片','作文','2026-12-07 16:30:00'); INSERT INTO planner_entries(id,owner_id,kind,title_md,category_md,created_at) VALUES ('p','a','worksheet','私人學習單','','2026-12-07 16:30:00'); INSERT INTO note_history(owner_id,id,slot,body_md,created_at) VALUES ('a','n','home','私人筆記',NULL); INSERT INTO workspace_categories(owner_id,names_json,revision) VALUES ('a','[\"閱讀\",\"未準備分類\"]',1);");
 const response=await handleAnalytics(new Request(origin+'/api/analytics'),db,'a',now);const data=await response.json();
 assert.equal(data.dayBasis,'Asia/Taipei');assert.match(data.asOf,/^\d{4}-\d{2}-\d{2}$/);assert.deepEqual(data.registeredCategories,['閱讀','未準備分類']);
 assert.deepEqual(data.groups.find(x=>x.kind==='lesson'),{kind:'lesson',category:'閱讀',total:2,last7:1,last30:1,month:1,unknown:0});
 assert.deepEqual(data.groups.find(x=>x.kind==='note'),{kind:'note',category:null,total:1,last7:0,last30:0,month:0,unknown:1});
 assert.equal(data.groups.reduce((n,x)=>n+x.total,0),5);assert.equal(data.days.reduce((n,x)=>n+x.total,0),3);
 assert.ok(!/私人|秘密|他人|其他帳號/.test(JSON.stringify(data)));
 const other=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'b',now)).json();assert.equal(other.groups.length,1);assert.equal(other.groups[0].category,'他人');assert.equal(other.registeredCategories,null);
 const empty=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'empty',now)).json();assert.deepEqual(empty,{dayBasis:'Asia/Taipei',asOf:data.asOf,groups:[],days:[],registeredCategories:null,topics:[],coverage:{...courseRange(now),total:0,linked:0,missingMaterial:0,missingWorksheet:0}});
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
 assert.equal(d.asOf,'2026-12-08');assert.deepEqual(d.coverage,{from:'2026-12-08',to:'2026-12-14',total:5,linked:3,missingMaterial:1,missingWorksheet:2});
 assert.ok(!/l1|l2|foreign|c1/.test(JSON.stringify(d.coverage)));
 const other=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'b',now)).json();assert.deepEqual(other.coverage,{from:'2026-12-08',to:'2026-12-14',total:1,linked:1,missingMaterial:1,missingWorksheet:1});
 const list=(filter,owner='a',extra={})=>handlePlanner(new Request(origin+'/api/planner?'+new URLSearchParams({kind:'calendar',from:d.coverage.from,to:d.coverage.to,coverage:filter,...extra})),db,owner);
 for(const [filter,ids] of [['total',['c1','c3','c4','c5','c2']],['unlinked',['c4','c5']],['material',['c3']],['worksheet',['c1','c2']]]){
  const response=await list(filter);assert.equal(response.status,200);const result=await response.json();
  assert.deepEqual(result.items.map(x=>x.id),ids,filter);assert.equal(result.hasMore,false);assert.ok(result.items.every(x=>!('body_md' in x)&&!('owner_id' in x)));
 }
 assert.deepEqual((await (await list('material','b')).json()).items.map(x=>x.id),['c9']);
 assert.deepEqual(await (await list('total','empty')).json(),{items:[],hasMore:false});
 for(const [filter,extra] of [['toString',{}],['invalid',{}],['total',{kind:'worksheet'}],['total',{to:'2026-12-15'}],['total',{from:'2026-02-30'}],['total',{page:'2'}],['total',{exactCategory:''}],['total',{q:'x'}]])assert.equal((await list(filter,'a',extra)).status,400);
 sql.exec("DELETE FROM resources WHERE id IN ('r1','r4')");
 assert.deepEqual((await (await list('material')).json()).items.map(x=>x.id),['c1','c3','c2']);
 const fresh=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'a',now)).json();assert.equal(fresh.coverage.missingMaterial,3);

});

test('category drilldown is exact before pagination across seven document kinds and owner scoped',async()=>{
 const {db,sql}=setup(),env={APP_ORIGIN:origin,ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'a'.repeat(64),ALLOWED_EMAILS:'a@example.com',DB:db,FILES:{}};
 const handler=createHandler(async()=>({owner:'a'}));
 const lessons=sql.prepare('INSERT INTO lessons(id,owner_id,title_md,category_md) VALUES (?,?,?,?)');
 const resources=sql.prepare('INSERT INTO resources(id,owner_id,kind,title_md,category_md) VALUES (?,?,?,?,?)');
 const planner=sql.prepare('INSERT INTO planner_entries(id,owner_id,kind,title_md,category_md) VALUES (?,?,?,?,?)');
 const cases=[['lesson','/api/lessons',lessons],...['material','film'].map(k=>[k,'/api/resources?kind='+k,resources]),...['worksheet','idea','template','reflection'].map(k=>[k,'/api/planner?kind='+k,planner])];
 const category="閱讀 / A&B % ' ";
 const send=(path,extra)=>handler(new Request(origin+path+(path.includes('?')?'&':'?')+new URLSearchParams(extra)),env);
 for(const [kind,path,stmt] of cases){
  const insert=(id,owner,c)=>stmt.run(id,owner,...(kind==='lesson'?[]:[kind]),'閱讀 / A&B % ',c);
  for(let i=0;i<31;i++)insert(kind+i,'a',category);
  insert(kind+'similar','a',category+'附加');insert(kind+'empty','a','');insert(kind+'other','b',category);
  const first=await (await send(path,{exactCategory:category})).json();assert.equal(first.items.length,30,kind);assert.equal(first.hasMore,true);assert.ok(first.items.every(x=>x.category_md===category&&!('body_md' in x)));
  const second=await (await send(path,{exactCategory:category,page:'2'})).json();assert.equal(second.items.length,1);assert.equal(second.hasMore,false);assert.ok(!first.items.some(x=>x.id===second.items[0].id));
  const empty=await (await send(path,{exactCategory:''})).json();assert.deepEqual(empty.items.map(x=>x.id),[kind+'empty']);
  const all=await (await send(path,{page:'2'})).json();assert.equal(all.items.length,3);
  assert.equal((await send(path,{exactCategory:'字'.repeat(171)})).status,400);
  assert.equal((await send(path,{exactCategory:'x\u0000y'})).status,400);
 }
});

test('SQLite Taiwan date buckets match Demo across midnight, month and window boundaries',async()=>{
 const {db,sql}=setup(),now=new Date('2026-11-30T16:30:00Z');
 const dates=['2026-11-01T16:00:00Z','2026-11-24T15:59:59.999Z','2026-11-24T16:00:00Z','2026-11-30T15:59:59.999Z','2026-11-30T16:00:00Z','2026-12-01T00:30:00+08:00','2026-12-01T16:00:00Z',null];
 const insert=sql.prepare("INSERT INTO note_history(owner_id,id,slot,body_md,created_at) VALUES ('a',?,'home','',?)");dates.forEach((d,i)=>insert.run('n'+i,d));
 const response=await handleAnalytics(new Request(origin+'/api/analytics'),db,'a',now),data=await response.json();
 assert.equal(data.asOf,'2026-12-01');assert.equal(data.coverage.from,data.asOf);
 const {aggregateDemo,validAnalytics,summarize}=await import('../src/features/analytics/model.mjs');
 const expected=aggregateDemo(dates.map(created_at=>({kind:'note',category:null,created_at})),[],data.asOf,data.coverage);
 assert.equal(validAnalytics(data),true);assert.deepEqual(data.groups,expected.groups);assert.deepEqual(data.days,expected.days);
 const s=summarize(data);assert.deepEqual([s.last7,s.last30,s.month,s.unknown],[4,6,2,1]);
 const before=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'a',new Date('2026-11-30T15:59:59Z'))).json();assert.equal(before.asOf,'2026-11-30');assert.equal(before.groups[0].month,4);
});

test('topic aggregation and exact tag drilldown share owner-scoped document semantics before pagination',async()=>{
 const {db,sql}=setup(),now=new Date('2026-12-01T00:00:00Z');
 const env={APP_ORIGIN:origin,ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'a'.repeat(64),ALLOWED_EMAILS:'a@example.com',DB:db,FILES:{}};
 const handler=createHandler(async()=>({owner:'a'}));
 const cases=[['lesson','/api/lessons','lessons'],...['material','film'].map(k=>[k,'/api/resources?kind='+k,'resources']),...['worksheet','idea','template','reflection'].map(k=>[k,'/api/planner?kind='+k,'planner_entries'])];
 const tag="閱讀 A&B % '",recent='2026-11-30T16:00:00Z',past='2026-10-01T00:00:00Z';
 const rows=[];
 for(const [kind,path,table] of cases){
  const insert=sql.prepare('INSERT INTO '+table+'(id,owner_id,title_md,tags_md,created_at'+(kind==='lesson'?'':',kind')+') VALUES (?,?,?,?,?'+(kind==='lesson'?'':',?')+')');
  const add=(id,owner,tags,date)=>{insert.run(id,owner,tag,tags,date,...(kind==='lesson'?[]:[kind]));if(owner==='a')rows.push({kind,category:'',tags,created_at:date});};
  for(let i=0;i<31;i++)add(kind+i,'a','　'+tag+' ,'+tag+'、其他\r\n'+tag,i===0?past:recent);
  add(kind+'similar','a',tag+'附加',recent);add(kind+'empty','a','',recent);add(kind+'other','b',tag+',私人標籤',recent);
  const send=extra=>handler(new Request(origin+path+(path.includes('?')?'&':'?')+new URLSearchParams(extra)),env);
  const first=await (await send({exactTag:tag})).json();assert.equal(first.items.length,30,kind);assert.equal(first.hasMore,true);
  const second=await (await send({exactTag:tag,page:'2'})).json();assert.equal(second.items.length,1);assert.equal(second.hasMore,false);
  for(const invalid of ['',tag+' ',tag+',其他','x\u0000y','字'.repeat(683)])assert.equal((await send({exactTag:invalid})).status,400);
 }
 const data=await (await handleAnalytics(new Request(origin+'/api/analytics'),db,'a',now)).json();
 const {aggregateDemo,summarizeTopics}=await import('../src/features/analytics/model.mjs');const expected=aggregateDemo(rows,[],data.asOf,data.coverage);
 const sorted=x=>[...x].sort((a,b)=>(a.tag+a.kind).localeCompare(b.tag+b.kind));assert.deepEqual(sorted(data.topics),sorted(expected.topics));
 const t=summarizeTopics(data.topics).find(t=>t.tag===tag);assert.equal(t.total,217);assert.equal(t.last30,210);assert.equal(t.byKind.length,7);assert.ok(!JSON.stringify(data.topics).includes('私人'));
 assert.equal((await handler(new Request(origin+'/api/planner?kind=calendar&exactTag=x'),env)).status,400);
});
