import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import {handleResources,handleFiles,detectType,safeURL} from '../worker/resources.mjs';import {createHandler} from '../worker/index.mjs';
const id='00000000-0000-4000-8000-000000000001',lesson='00000000-0000-4000-8000-000000000002';
const data={id,kind:'film',title_md:'短片作文',body_md:'## 引導',category_md:'國語',tags_md:'勇氣',url:'https://example.com/film',favorite:1,lesson_id:null};
const png=Uint8Array.from([137,80,78,71,13,10,26,10,1,2,3]);
function setup(){const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const path of ['0001_init.sql','0002_lesson_metadata.sql','0003_resources.sql'])sql.exec(readFileSync(new URL('../migrations/'+path,import.meta.url),'utf8'));const db={prepare(q){return {bind(...args){return {async first(){return sql.prepare(q).get(...args)||null;},async all(){return {results:sql.prepare(q).all(...args)};}};}};}};const objects=new Map();const bucket={async put(k,b){if(objects.has(k))return null;objects.set(k,b);return {key:k};},async get(k){return objects.has(k)?{body:objects.get(k)}:null;},async delete(k){objects.delete(k);}};return {sql,db,bucket,objects};}
const rq=(path='',method='GET',body)=>new Request('https://lesson.example/api/resources'+path,{method,...(body===undefined?{}:{headers:{'content-type':'application/json'},body:JSON.stringify(body)})});
const call=(db,path,method,body,owner='a')=>handleResources(rq(path,method,body),db,owner);
const fr=(id,method='GET',body,headers={})=>new Request('https://lesson.example/api/files/'+id,{method,body,headers});
const upload=(db,bucket,owner='a',b=png,headers={'content-type':'image/png','x-file-name':encodeURIComponent('教材.png')})=>handleFiles(fr(id,'POST',b,headers),db,bucket,owner);
async function seeded(){const s=setup();assert.equal((await call(s.db,'','POST',data)).status,201);return s;}
test('resource CRUD, favorite, filtering and revision conflicts',async()=>{const {db}=await seeded();assert.equal((await call(db,'','POST',data)).status,200);const list=await (await call(db,'?kind=film&q=引導&favorite=1','GET')).json();assert.equal(list.items.length,1);assert.equal((await (await call(db,'?kind=material','GET')).json()).items.length,0);const {id:_,...v}=data;assert.equal((await call(db,'/'+id,'PUT',{...v,revision:1})).status,200);assert.equal((await call(db,'/'+id,'PUT',{...v,revision:1})).status,409);assert.equal((await call(db,'/'+id,'DELETE',{revision:1})).status,409);assert.equal((await call(db,'/'+id,'DELETE',{revision:2})).status,200);});
test('resource and lesson association owner isolation, FK clears deleted lesson',async()=>{const {db,sql}=await seeded();sql.prepare('INSERT INTO lessons(id,owner_id) VALUES(?,?)').run(lesson,'b');const {id:_,...v}=data;assert.equal((await call(db,'/'+id,'PUT',{...v,lesson_id:lesson,revision:1})).status,404);assert.equal((await call(db,'/'+id,'GET',undefined,'b')).status,404);assert.equal((await call(db,'/'+id,'DELETE',{revision:1},'b')).status,404);sql.prepare('UPDATE lessons SET owner_id=? WHERE id=?').run('a',lesson);assert.equal((await call(db,'/'+id,'PUT',{...v,lesson_id:lesson,revision:1})).status,200);sql.prepare('DELETE FROM lessons WHERE id=?').run(lesson);assert.equal((await (await call(db,'/'+id,'GET')).json()).resource.lesson_id,null);});
test('unsafe links, extra ownership field and invalid inputs denied',async()=>{const {db}=setup();for(const v of ['javascript:alert(1)','data:text/html,x','http://example.com','https://u:p@example.com']){assert.equal(safeURL(v),false);assert.equal((await call(db,'','POST',{...data,url:v})).status,400);}assert.equal((await call(db,'','POST',{...data,owner_id:'b'})).status,400);assert.equal((await call(db,'','POST',{...data,title_md:'x'.repeat(513)})).status,400);});
test('private attachment round trip and deletion order',async()=>{const {db,bucket,objects}=await seeded();const r=await upload(db,bucket);assert.equal(r.status,201);const {file}=await r.json();assert.equal(file.state,'ready');assert.equal('object_key' in file,false);const detail=await (await call(db,'/'+id,'GET')).json();assert.equal(detail.files.length,1);assert.equal((await call(db,'/'+id,'DELETE',{revision:1})).status,409);const d=await handleFiles(fr(file.id),db,bucket,'a');assert.equal(d.status,200);assert.match(d.headers.get('content-disposition'),/^attachment;/);assert.deepEqual(new Uint8Array(await d.arrayBuffer()),png);assert.equal((await handleFiles(fr(file.id,'DELETE'),db,bucket,'a')).status,200);assert.equal(objects.size,0);assert.equal((await call(db,'/'+id,'DELETE',{revision:1})).status,200);});
test('cross-owner file access and upload denied',async()=>{const {db,bucket}=await seeded();assert.equal((await upload(db,bucket,'b')).status,404);const {file}=await (await upload(db,bucket)).json();for(const m of ['GET','DELETE'])assert.equal((await handleFiles(fr(file.id,m),db,bucket,'b')).status,404);assert.equal((await handleFiles(fr(file.id),db,bucket,'a')).status,200);});
test('signature, type, filename, byte cap and quota checks',async()=>{const {db,bucket,sql}=await seeded();assert.equal(detectType(png),'image/png');assert.equal((await upload(db,bucket,'a',new Uint8Array([60,104,116,109,108]))).status,415);assert.equal((await upload(db,bucket,'a',png,{'content-type':'image/svg+xml','x-file-name':'x.svg'})).status,415);assert.equal((await upload(db,bucket,'a',png,{'content-type':'image/png','x-file-name':'..%2Fsecret.png'})).status,400);assert.equal((await upload(db,bucket,'a',new Uint8Array(10*1024*1024+1))).status,413);sql.prepare("INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) VALUES('quota','a','quota','quota.png','image/png',?,?,'pending')").run(250*1024*1024,id);assert.equal((await upload(db,bucket)).status,409);});
test('failed upload reserved and retry deletion removes index only after R2',async()=>{const {db,bucket}=await seeded();const broken={...bucket,put:async()=>{throw Error('put');}};assert.equal((await upload(db,broken)).status,503);const {files}=await (await call(db,'/'+id,'GET')).json();assert.equal(files[0].state,'failed');await assert.rejects(handleFiles(fr(files[0].id,'DELETE'),db,{...bucket,delete:async()=>{throw Error('delete');}},'a'));const next=await (await call(db,'/'+id,'GET')).json();assert.equal(next.files[0].state,'deleting');assert.equal((await handleFiles(fr(files[0].id,'DELETE'),db,bucket,'a')).status,200);});
test('worker integration auth, CSRF, no-store and download headers',async()=>{const {db,bucket}=await seeded();const origin='https://lesson.example',env={APP_ORIGIN:origin,ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'a'.repeat(64),ALLOWED_EMAILS:'a@example.com',DB:db,FILES:bucket};const post=o=>fr(id,'POST',png,{'content-type':'image/png','x-file-name':'a.png',Origin:o});assert.equal((await createHandler(async()=>null)(post(origin),env)).status,401);const h=createHandler(async()=>({owner:'a'}));assert.equal((await h(post('https://evil.example'),env)).status,403);const {file}=await (await h(post(origin),env)).json();const d=await h(fr(file.id),env);assert.equal(d.headers.get('cache-control'),'private, no-store');assert.equal(d.headers.get('x-content-type-options'),'nosniff');assert.match(d.headers.get('content-disposition'),/^attachment;/);});

test('PPTX candidate remains disabled for upload and download even with a manually seeded metadata row',async()=>{
 const {PPTX_MEDIA_TYPE}=await import('../src/lib/attachmentPolicy.mjs');
 const {db,bucket,sql,objects}=await seeded();
 const bytes=new Uint8Array([80,75,3,4,1,2,3,4]);
 assert.equal((await upload(db,bucket,'a',bytes,{'content-type':PPTX_MEDIA_TYPE,'x-file-name':encodeURIComponent('簡報.pptx')})).status,415);
 assert.equal(sql.prepare('SELECT count(*) n FROM attachments').get().n,0);assert.equal(objects.size,0);
 const fileId='00000000-0000-4000-8000-000000000088';
 sql.prepare("INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) VALUES(?,?,?,?,?,?,?,'ready')").run(fileId,'a','synthetic-pptx','簡報.pptx',PPTX_MEDIA_TYPE,bytes.length,id);
 objects.set('synthetic-pptx',bytes);
 assert.equal((await handleFiles(fr(fileId),db,bucket,'a')).status,415);
 assert.equal((await handleFiles(fr(fileId),db,bucket,'b')).status,404);
 assert.equal((await handleFiles(fr(fileId,'DELETE'),db,bucket,'b')).status,404);
 assert.equal((await handleFiles(fr(fileId,'DELETE'),db,bucket,'a')).status,200);assert.equal(objects.size,0);
});

test('normalized attachment filename still fits contract before reservation',async()=>{
 const {db,bucket,objects}=await seeded();
 const name='a'.repeat(199)+'.'; // 200-byte input, but normalized .png would exceed the cap.
 const r=await upload(db,bucket,'a',png,{'content-type':'image/png','x-file-name':encodeURIComponent(name)});
 assert.equal(r.status,400);assert.equal(objects.size,0);
});

// 教案反查只回傳同帳號、同關聯且符合種類的摘要；禁止以他人或無效教案查詢。
test('linked material list validates lesson ownership, exact relation and pagination',async()=>{
 const {db,sql}=setup();const other='00000000-0000-4000-8000-000000000003';
 sql.prepare('INSERT INTO lessons(id,owner_id) VALUES(?,?)').run(lesson,'a');sql.prepare('INSERT INTO lessons(id,owner_id) VALUES(?,?)').run(other,'b');
 const makeId=i=>'00000000-0000-4000-8000-'+String(100+i).padStart(12,'0');
 for(let i=0;i<31;i++)assert.equal((await call(db,'','POST',{...data,id:makeId(i),kind:'material',lesson_id:lesson,tags_md:i===0?'簡報':'教材'})).status,201);
 assert.equal((await call(db,'','POST',{...data,id:makeId(32),kind:'material',lesson_id:null})).status,201);
 assert.equal((await call(db,'','POST',{...data,id:makeId(33),lesson_id:lesson})).status,201);
 // 模擬異常歷史關聯，確認即使資料庫存在跨帳號參照也不會外洩。
 sql.prepare('UPDATE resources SET owner_id=? WHERE id=?').run('b',makeId(1));
 const q='?kind=material&lessonId='+lesson;
 const a=await (await call(db,q,'GET')).json();assert.equal(a.items.length,30);assert.equal(a.hasMore,false);assert.ok(a.items.every(r=>r.kind==='material'&&!('body_md' in r)&&!('url' in r)));assert.ok(!a.items.some(r=>r.id===makeId(1)||r.id===makeId(32)||r.id===makeId(33)));
 sql.prepare('UPDATE resources SET owner_id=? WHERE id=?').run('a',makeId(1));const p=await (await call(db,q,'GET')).json();assert.equal(p.hasMore,true);const next=await (await call(db,q+'&page=2','GET')).json();assert.equal(next.items.length,1);assert.equal(next.hasMore,false);assert.equal(new Set([...p.items,...next.items].map(r=>r.id)).size,31);
 const slides=await (await call(db,q+'&exactTag='+encodeURIComponent('簡報'),'GET')).json();assert.deepEqual(slides.items.map(r=>r.id),[makeId(0)]);
 // 上課摘要可讀同教案的原始 HTTPS 來源，維持原分頁、所有權、精確標籤及最小欄位。
 const sourceQuery=q+'&sources=1&exactTag='+encodeURIComponent('簡報');
 const source=await (await call(db,sourceQuery,'GET')).json();assert.deepEqual(source.items.map(r=>r.id),[makeId(0)]);assert.equal(source.items[0].url,data.url);assert.ok(!('body_md' in source.items[0])&&!('owner_id' in source.items[0]));
 const film=await (await call(db,'?kind=film&lessonId='+lesson+'&sources=1','GET')).json();assert.equal(film.items[0].url,data.url);
 assert.equal((await call(db,sourceQuery,'GET',undefined,'b')).status,404);assert.equal((await call(db,'?sources=1','GET')).status,400);assert.equal((await call(db,q+'&sources=0','GET')).status,400);
 sql.prepare('UPDATE resources SET url=? WHERE id=?').run('javascript:alert(1)',makeId(0));assert.equal((await (await call(db,sourceQuery,'GET')).json()).items[0].url,'');
 assert.equal((await call(db,q,'GET',undefined,'b')).status,404);assert.equal((await call(db,'?lessonId='+other,'GET')).status,404);assert.equal((await call(db,'?lessonId=bad','GET')).status,400);
 sql.prepare('DELETE FROM lessons WHERE id=?').run(lesson);assert.equal((await call(db,q,'GET')).status,404);
});
