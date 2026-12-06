import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {handleCategories} from '../worker/categories.mjs';
import {validCategoryList} from '../src/lib/categories.mjs';
import {planCategoryRestore} from '../src/lib/backupValidation.mjs';
function setup(){
 const sql=new DatabaseSync(':memory:');const root=new URL('../migrations/',import.meta.url);for(const file of readdirSync(root).filter(x=>x.endsWith('.sql')).sort())sql.exec(readFileSync(new URL(file,root),'utf8'));
 const db={prepare(q){return {bind(...args){return {async first(){return sql.prepare(q).get(...args)||null;},async all(){return {results:sql.prepare(q).all(...args)};}};}};}};
 return {sql,db};
}
const call=(db,owner='a',method='GET',v)=>handleCategories(new Request('https://lesson.example/api/categories',{method,...(v===undefined?{}:{headers:{'content-type':'application/json'},body:JSON.stringify(v)})}),db,owner);
test('private category catalogue, revisions and deletion without deleting existing documents',async()=>{
 const {db,sql}=setup();sql.prepare('INSERT INTO lessons(owner_id,id,title_md,body_md,category_md) VALUES (?,?,?,?,?)').run('a','00000000-0000-4000-8000-000000000001','title','body','原分類');
 assert.deepEqual(await (await call(db)).json(),{names:['原分類'],revision:0});
 assert.deepEqual(await (await call(db,'b')).json(),{names:[],revision:0});
 assert.deepEqual(await (await call(db,'a','PUT',{names:['新分類'],revision:0})).json(),{names:['新分類'],revision:1});
 assert.equal((await call(db,'a','PUT',{names:[],revision:0})).status,409);
 assert.deepEqual(await (await call(db,'a','PUT',{names:[],revision:1})).json(),{names:[],revision:2});
 assert.deepEqual(await (await call(db)).json(),{names:[],revision:2});
 assert.equal(sql.prepare('SELECT category_md FROM lessons').get().category_md,'原分類');assert.deepEqual(await (await call(db,'b')).json(),{names:[],revision:0});sql.close();
});
test('invalid, duplicate, oversized catalogue and unsupported methods reject',async()=>{
 const {db,sql}=setup();for(const names of [[''],['  a'],['a','a'],['a\nb'],['字'.repeat(172)],Array.from({length:101},(_,i)=>String(i))]){assert.equal(validCategoryList(names),false);assert.equal((await call(db,'a','PUT',{names,revision:0})).status,400);}
 assert.equal((await call(db,'a','PUT',{names:['ok'],revision:0,owner:'b'})).status,400);assert.equal((await call(db,'a','DELETE')).status,405);sql.close();
});

test('archive catalogue merge uses target revision and owner; conflicts do not overwrite target',async()=>{
 const {db,sql}=setup();await call(db,'a','PUT',{names:['來源分類','共同'],revision:0});await call(db,'b','PUT',{names:['原有','共同'],revision:0});
 const source=await (await call(db,'a')).json(),target=await (await call(db,'b')).json();const m={version:3,categories:source.names};const plan=planCategoryRestore(m,target);
 await call(db,'b','PUT',{names:['原有','共同','另一裝置'],revision:target.revision});assert.equal((await call(db,'b','PUT',plan)).status,409);
 const latest=await (await call(db,'b')).json();const result=await (await call(db,'b','PUT',planCategoryRestore(m,latest))).json();assert.deepEqual(result,{names:['原有','共同','另一裝置','來源分類'],revision:3});assert.deepEqual(await (await call(db,'a')).json(),source);
 const emptyPlan=planCategoryRestore({version:3,categories:[]},await (await call(db,'c')).json());await call(db,'c','PUT',emptyPlan);sql.prepare('INSERT INTO lessons(owner_id,id,title_md,body_md,category_md) VALUES (?,?,?,?,?)').run('c','00000000-0000-4000-8000-000000000001','title','body','已移除的選項');assert.deepEqual(await (await call(db,'c')).json(),{names:[],revision:1});sql.close();
});
