import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import {handlePlanner,validEntry} from '../worker/planner.mjs';import {createHandler} from '../worker/index.mjs';import {validDate,addDays,weekStart,calendarPeriodAnchor,calendarRange,shiftPeriod,todayLocal} from '../src/lib/calendar.mjs';
const id='00000000-0000-4000-8000-000000000001',lesson='00000000-0000-4000-8000-000000000002',id2='00000000-0000-4000-8000-000000000003';
const data={id,kind:'calendar',title_md:'短片作文',body_md:'## 引導',category_md:'國語',tags_md:'勇氣',scheduled_date:'2026-12-01',start_time:'09:00',end_time:'10:00',status:'planned',lesson_id:null};
const update=({id:_,...v}=data)=>({...v,revision:1});
function setup(){const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const p of ['0001_init.sql','0002_lesson_metadata.sql','0003_resources.sql','0004_planner.sql'])sql.exec(readFileSync(new URL('../migrations/'+p,import.meta.url),'utf8'));return {sql,db:{prepare(q){return {bind(...args){return {async first(){return sql.prepare(q).get(...args)||null;},async all(){return {results:sql.prepare(q).all(...args)};}};}};}}};}
const origin='https://lesson.example';
const req=(p='',m='GET',b,headers={})=>new Request(origin+'/api/planner'+p,{method:m,...(b===undefined?{}:{headers:{'content-type':'application/json',...headers},body:JSON.stringify(b)})});
const call=(db,p,m,b,owner='a')=>handlePlanner(req(p,m,b),db,owner);
async function seeded(){const s=setup();assert.equal((await call(s.db,'','POST',data)).status,201);return s;}
test('civil date and calendar ranges handle leap year, Sunday and year transitions',()=>{assert.equal(validDate('2028-02-29'),true);assert.equal(validDate('2026-02-29'),false);assert.equal(validDate('2026-04-31'),false);assert.equal(validDate('2100-01-01'),false);assert.equal(addDays('2026-12-31',1),'2027-01-01');assert.equal(weekStart('2026-12-06'),'2026-11-30');assert.equal(calendarRange('2026-12-01','month').dates.length,42);assert.equal(calendarRange('2026-12-01','week').to,'2026-12-06');assert.equal(shiftPeriod('2026-12-31','month',1),'2027-01-01');assert.equal(todayLocal(new Date(2026,11,1,23,59)),'2026-12-01');});
test('calendar create and range query, completion, revision and deletion',async()=>{const {db}=await seeded();assert.equal((await call(db,'','POST',data)).status,200);const r=await (await call(db,'?kind=calendar&from=2026-11-30&to=2026-12-06','GET')).json();assert.equal(r.items.length,1);assert.equal('body_md' in r.items[0],false);assert.equal('owner_id' in r.items[0],false);assert.equal((await (await call(db,'?kind=calendar&from=2026-12-02&to=2026-12-06','GET')).json()).items.length,0);assert.equal((await call(db,'/'+id,'PUT',{...update(),status:'done'})).status,200);assert.equal((await (await call(db,'/'+id,'GET')).json()).entry.status,'done');assert.equal((await call(db,'/'+id,'DELETE',{revision:1})).status,409);assert.equal((await call(db,'/'+id,'DELETE',{revision:2})).status,200);});
test('all four document types are isolated by kind and searchable',async()=>{const {db}=setup();for(const [i,kind] of ['template','worksheet','idea','reflection'].entries()){const item={...data,id:id.slice(0,-1)+String(i+1),kind,scheduled_date:null,start_time:null,end_time:null};assert.equal((await call(db,'','POST',item)).status,201);const r=await (await call(db,'?kind='+kind+'&q='+encodeURIComponent('引導'),'GET')).json();assert.equal(r.items.length,1);assert.equal(r.items[0].kind,kind);}assert.equal((await call(db,'?kind=template&from=2026-12-01&to=2026-12-02','GET')).status,400);});
test('owner isolation and cross-owner relation rejected; FK clears deleted lesson',async()=>{const {db,sql}=await seeded();sql.prepare('INSERT INTO lessons(id,owner_id) VALUES(?,?)').run(lesson,'b');assert.equal((await call(db,'/'+id,'PUT',{...update(),lesson_id:lesson})).status,404);assert.equal((await call(db,'/'+id,'GET',undefined,'b')).status,404);assert.equal((await call(db,'/'+id,'PUT',update(),'b')).status,404);assert.equal((await call(db,'/'+id,'DELETE',{revision:1},'b')).status,404);assert.equal((await (await call(db,'?kind=calendar','GET',undefined,'b')).json()).items.length,0);sql.prepare('UPDATE lessons SET owner_id=? WHERE id=?').run('a',lesson);assert.equal((await call(db,'/'+id,'PUT',{...update(),lesson_id:lesson})).status,200);sql.prepare('DELETE FROM lessons WHERE id=?').run(lesson);assert.equal((await (await call(db,'/'+id,'GET')).json()).entry.lesson_id,null);});
test('invalid dates, time order, unknown fields and invalid queries',async()=>{const {db}=setup();for(const v of [{scheduled_date:'2026-02-29'},{start_time:'25:00'},{end_time:'08:00'},{end_time:null},{kind:'template'},{status:'other'},{owner_id:'b'},{title_md:'x'.repeat(513)},{body_md:'x\u0000y'}])assert.equal((await call(db,'','POST',{...data,...v})).status,400);assert.equal(validEntry({...data,start_time:null,end_time:null},true),true);assert.equal((await call(db,'?kind=calendar&from=2026-01-01&to=2026-04-01','GET')).status,400);assert.equal((await call(db,'?kind=calendar&page=18','GET')).status,400);assert.equal((await call(db,'','PATCH',{})).status,405);assert.equal((await call(db,'','POST',{...data,body_md:'x'.repeat(1600001)})).status,400);});
test('stale updates and kind changes rejected; search uses literal parameters',async()=>{const {db}=await seeded();assert.equal((await call(db,'/'+id,'PUT',{...update(),title_md:"' OR 1=1 --"})).status,200);assert.equal((await call(db,'/'+id,'PUT',update())).status,409);assert.equal((await call(db,'/'+id,'PUT',{...update(),revision:2,kind:'idea',scheduled_date:null,start_time:null,end_time:null})).status,409);assert.equal((await (await call(db,'?kind=calendar&q='+encodeURIComponent("' OR 1=1 --"),'GET')).json()).items.length,1);assert.equal((await (await call(db,'?kind=calendar&q=%25','GET')).json()).items.length,0);});
test('worker denies missing auth and cross-origin mutation; private successful response',async()=>{const {db}=setup(),env={APP_ORIGIN:origin,ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'a'.repeat(64),ALLOWED_EMAILS:'a@example.com',DB:db};assert.equal((await createHandler(async()=>null)(req('','POST',data,{Origin:origin}),env)).status,401);const h=createHandler(async()=>({owner:'a'}));assert.equal((await h(req('','POST',data,{Origin:'https://evil.example'}),env)).status,403);const r=await h(req('','POST',data,{Origin:origin}),env);assert.equal(r.status,201);assert.equal(r.headers.get('cache-control'),'private, no-store');});
test('per-kind owner quota enforced atomically',async()=>{const {db,sql}=setup();const insert=sql.prepare("INSERT INTO planner_entries(id,owner_id,kind,title_md,scheduled_date) VALUES(?,'a','calendar','x','2026-12-01')");for(let i=0;i<500;i++)insert.run('q'+i);assert.equal((await call(db,'','POST',data)).status,409);assert.equal((await call(db,'','POST',{...data,id:id2,kind:'idea',scheduled_date:null,start_time:null,end_time:null})).status,201);assert.equal((await call(db,'','POST',data,'b')).status,201);});

test('calendar period keys keep same month or week stable, including year boundary',()=>{assert.equal(calendarPeriodAnchor('2040-06-15','month'),calendarPeriodAnchor('2040-06-16','month'));assert.notEqual(calendarPeriodAnchor('2040-06-30','month'),calendarPeriodAnchor('2040-07-01','month'));assert.equal(calendarPeriodAnchor('2026-12-31','week'),calendarPeriodAnchor('2027-01-01','week'));assert.notEqual(calendarPeriodAnchor('2027-01-03','week'),calendarPeriodAnchor('2027-01-04','week'));for(const date of ['2000-01-01','2027-01-01','2099-12-31'])for(const mode of ['week','month'])assert.deepEqual(calendarRange(calendarPeriodAnchor(date,mode),mode),calendarRange(date,mode));});

// 只讀同 owner、同教案、同種類的關聯摘要；分頁及錯誤條件不影響原行事曆契約。
test('lesson workspace planner query isolates exact lesson, kind and owner with pagination',async()=>{
 const {db,sql}=setup();const other='00000000-0000-4000-8000-000000000009';
 for(const [key,owner] of [[lesson,'a'],[other,'b']])sql.prepare('INSERT INTO lessons(id,owner_id) VALUES(?,?)').run(key,owner);
 const row=(n)=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
 for(let n=10;n<41;n++)assert.equal((await call(db,'','POST',{...data,id:row(n),lesson_id:lesson})).status,201);
 assert.equal((await call(db,'','POST',{...data,id:row(41)})).status,201);
 assert.equal((await call(db,'','POST',{...data,id:row(42),lesson_id:other},'b')).status,201);
 assert.equal((await call(db,'','POST',{...data,id:row(43),kind:'worksheet',scheduled_date:null,start_time:null,end_time:null,lesson_id:lesson})).status,201);
 const query='?kind=calendar&lessonId='+lesson;
 const a=await (await call(db,query,'GET')).json(),b=await (await call(db,query+'&page=2','GET')).json();
 assert.equal(a.items.length,30);assert.equal(a.hasMore,true);assert.equal(b.items.length,1);assert.equal(b.hasMore,false);
 assert.equal(new Set([...a.items,...b.items].map(e=>e.id)).size,31);
 assert.ok([...a.items,...b.items].every(e=>e.lesson_id===lesson&&e.kind==='calendar'&&!('body_md' in e)&&!('owner_id' in e)));
 assert.equal((await (await call(db,query,'GET',undefined,'b')).json()).items.length,0);
 assert.equal((await (await call(db,'?kind=worksheet&lessonId='+lesson,'GET')).json()).items.length,1);
 for(const q of ['?kind=calendar&lessonId=bad',query+'&from=2026-12-01&to=2026-12-02',query+'&coverage=total'])assert.equal((await call(db,q,'GET')).status,400);
});

// 課後沿用原排課版本與教案反思關聯，不將完成狀態擴散至其他排課或教案。
test('course completion and reflection reuse retain original ids and owner-scoped lesson summaries',async()=>{
 const {db,sql}=setup();const other='00000000-0000-4000-8000-000000000009',reflection='00000000-0000-4000-8000-000000000011',foreign='00000000-0000-4000-8000-000000000012';
 for(const [key,owner] of [[lesson,'a'],[other,'b']])sql.prepare('INSERT INTO lessons(id,owner_id) VALUES(?,?)').run(key,owner);
 for(const key of [id,id2])assert.equal((await call(db,'','POST',{...data,id:key,lesson_id:lesson})).status,201);
 assert.equal((await call(db,'/'+id,'PUT',{...update(),lesson_id:lesson,status:'done'})).status,200);
 assert.equal((await call(db,'/'+id,'PUT',{...update(),lesson_id:lesson,status:'planned'})).status,409);
 const rows=(await (await call(db,'?kind=calendar&lessonId='+lesson,'GET')).json()).items;
 assert.equal(rows.find(r=>r.id===id).status,'done');assert.equal(rows.find(r=>r.id===id2).status,'planned');
 const draft={...data,id:reflection,kind:'reflection',title_md:'課後反思',body_md:'## 下次調整\n增加分組討論',scheduled_date:null,start_time:null,end_time:null,lesson_id:lesson};
 assert.equal((await call(db,'','POST',draft)).status,201);
 assert.equal((await call(db,'','POST',{...draft,id:foreign,lesson_id:other})).status,404);
 assert.equal((await call(db,'','POST',{...draft,id:foreign,lesson_id:other},'b')).status,201);
 const q='?kind=reflection&lessonId='+lesson;
 const list=(await (await call(db,q,'GET')).json()).items;assert.deepEqual(list.map(r=>r.id),[reflection]);assert.ok(!('body_md' in list[0]));
 assert.equal((await (await call(db,q,'GET',undefined,'b')).json()).items.length,0);
 assert.equal((await (await call(db,'?kind=reflection&q='+encodeURIComponent('分組討論'),'GET')).json()).items[0].id,reflection);
 assert.equal((await (await call(db,'/'+reflection,'GET')).json()).entry.lesson_id,lesson);
 assert.equal((await call(db,'/'+reflection,'GET',undefined,'b')).status,404);
});
