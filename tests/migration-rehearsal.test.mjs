// Offline rehearsal only: synthetic rows, temporary SQLite files, no D1/R2 or network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,copyFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {handleWorkspace} from '../worker/workspace.mjs';
import {makeZip,openZip} from '../src/lib/zip.mjs';
import {validateBackup} from '../src/lib/backupValidation.mjs';
const names=['0001_init.sql','0002_lesson_metadata.sql','0003_resources.sql','0004_planner.sql','0005_notes.sql','0006_note_history.sql'];
const migration=i=>readFileSync(new URL('../migrations/'+names[i],import.meta.url),'utf8');
const tables=['lessons','resources','planner_entries','attachments','workspace_notes'];
const snapshot=db=>Object.fromEntries(tables.map(t=>[t,db.prepare('SELECT * FROM '+t+' ORDER BY 1,2').all()]));
const open=path=>{const db=new DatabaseSync(path);db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=DELETE;');return db;};
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const qa='qa-owner-a',qb='qa-owner-b';
function fixture(db){
 for(let i=0;i<5;i++)db.exec(migration(i));
 for(const [owner,n] of [[qa,1],[qb,2]]){
  db.prepare('INSERT INTO lessons(id,owner_id,title_md,body_md,category_md,tags_md,revision) VALUES(?,?,?,?,?,?,?)').run(id(n),owner,'測試教案','## 教學目標\n- 閱讀','國語','測試',4);
  db.prepare('INSERT INTO resources(id,owner_id,kind,title_md,lesson_id,revision) VALUES(?,?,?,?,?,?)').run(id(n+10),owner,'material','合成教材',id(n),3);
  db.prepare('INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) VALUES(?,?,?,?,?,?,?,?)').run(id(n+20),owner,'synthetic/'+n,'測試.png','image/png',64,id(n+10),'ready');
  db.prepare('INSERT INTO planner_entries(id,owner_id,kind,title_md,scheduled_date,lesson_id,revision) VALUES(?,?,?,?,?,?,?)').run(id(n+30),owner,'calendar','合成課程','2026-12-06',id(n),2);
 }
 const insert=db.prepare('INSERT INTO workspace_notes(owner_id,slot,body_md,revision) VALUES(?,?,?,?)');
 insert.run(qa,'home','## 舊隨手記\n第一段',7);insert.run(qa,'focus','舊快速筆記',3);insert.run(qb,'home','另一帳號的筆記',5);insert.run(qb,'focus','   ',2);
}
const maxVersion=db=>db.prepare('SELECT MAX(version) AS v FROM schema_meta').get().v;
const history=db=>db.prepare('SELECT owner_id,slot,body_md,revision,created_at FROM note_history ORDER BY owner_id,slot,body_md').all().map(x=>({...x}));
function adapter(sql){return {prepare(q){return {bind(...args){return {async first(){return sql.prepare(q).get(...args)||null;},async all(){return {results:sql.prepare(q).all(...args)};}};}};},async batch(stmts){return Promise.all(stmts.map(s=>s.all()));}};}
const call=(db,owner,path,method='GET',body)=>handleWorkspace(new Request('https://qa.invalid/api/'+path,{method,...(body===undefined?{}:{headers:{'content-type':'application/json'},body:JSON.stringify(body)})}),adapter(db),owner);
test('schema 5 to 6: closed-file backup, upgrade, restore into independent file, repeat upgrade without losing rows',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'lesson-migration-'));
 const before=join(dir,'before.sqlite'),backup=join(dir,'snapshot.sqlite'),restored=join(dir,'restored.sqlite');
 let original,upgrade,copy;
 try{
  original=open(before);fixture(original);assert.equal(maxVersion(original),5);const prior=snapshot(original);
  assert.deepEqual(original.prepare('PRAGMA foreign_key_check').all(),[]);
  original.close();original=null;copyFileSync(before,backup);
  upgrade=open(before);upgrade.exec(migration(5));assert.equal(maxVersion(upgrade),6);
  assert.deepEqual(snapshot(upgrade),prior,'all original content, revisions, attachment metadata and relations remain');
  assert.deepEqual(upgrade.prepare('PRAGMA foreign_key_check').all(),[]);
  const expected=[
   {owner_id:qa,slot:'focus',body_md:'舊快速筆記',revision:1,created_at:null},
   {owner_id:qa,slot:'home',body_md:'## 舊隨手記\n第一段',revision:1,created_at:null},
   {owner_id:qb,slot:'home',body_md:'另一帳號的筆記',revision:1,created_at:null}
  ];
  assert.deepEqual(history(upgrade),expected);
  const list=await (await call(upgrade,qa,'notes/history')).json();assert.equal(list.items.length,2);
  for(const item of list.items){assert.match(item.id,/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-8[a-f0-9]{3}-[a-f0-9]{12}$/);assert.equal(item.created_at,null);assert.equal((await call(upgrade,qb,'notes/history/'+item.id)).status,404);}
  // The actual migrated records must still satisfy v2 ZIP validation.
  const records=[];for(const item of list.items)records.push((await (await call(upgrade,qa,'notes/history/'+item.id)).json()).note);
  const manifest={format:'lesson-studio',version:2,createdAt:'2026-12-06T00:00:00Z',lessons:[],resources:[],planner:[],files:[],notes:[],history:records};
  const blob=await makeZip([{name:'manifest.json',blob:new Blob([JSON.stringify(manifest)])}]);
  const zip=await openZip(blob);assert.deepEqual(await validateBackup(manifest,zip),manifest);
  // Restore only to a new temporary file; the upgraded source and snapshot remain independent.
  copyFileSync(backup,restored);copy=open(restored);assert.equal(maxVersion(copy),5);assert.deepEqual(snapshot(copy),prior);
  copy.exec(migration(5));assert.equal(maxVersion(copy),6);assert.deepEqual(snapshot(copy),prior);assert.deepEqual(history(copy),expected);
  assert.deepEqual(copy.prepare('PRAGMA foreign_key_check').all(),[]);
  const unchanged=open(backup);try{assert.equal(maxVersion(unchanged),5);assert.deepEqual(snapshot(unchanged),prior);}finally{unchanged.close();}
 }finally{original?.close();upgrade?.close();copy?.close();rmSync(dir,{recursive:true,force:true});}
});
test('legacy clients after migration: stale revisions and quota cannot partially update notes',async()=>{
 const db=open(':memory:');
 try{
  fixture(db);db.exec(migration(5));
  const count=owner=>db.prepare('SELECT count(*) AS n FROM note_history WHERE owner_id=?').get(owner).n;
  const row=()=>({...db.prepare('SELECT body_md,revision FROM workspace_notes WHERE owner_id=? AND slot=?').get(qa,'home')});
  const original=row();assert.equal((await call(db,qa,'notes/home','PUT',{body_md:'stale',revision:6})).status,409);assert.deepEqual(row(),original);assert.equal(count(qa),2);
  assert.equal((await call(db,qa,'notes/home','PUT',{body_md:'新內容',revision:7})).status,200);assert.equal(count(qa),3);assert.deepEqual(row(),{body_md:'新內容',revision:8});
  assert.equal((await call(db,qa,'notes/home','PUT',{body_md:'新內容',revision:8})).status,200);assert.equal(count(qa),3,'same-content write does not duplicate history');
  const insert=db.prepare('INSERT INTO note_history(owner_id,id,slot,body_md) VALUES(?,?,?,?)');
  for(let i=3;i<500;i++)insert.run(qa,id(1000+i),'home','quota fixture');
  const full=row();await assert.rejects(call(db,qa,'notes/home','PUT',{body_md:'超過容量',revision:full.revision}),/note quota/);
  assert.deepEqual(row(),full,'trigger abort also rolls back the legacy slot write');assert.equal(count(qa),500);
  assert.equal((await call(db,qb,'notes/home','PUT',{body_md:'另一帳號可儲存',revision:5})).status,200);assert.equal(count(qb),2);
 }finally{db.close();}
});
