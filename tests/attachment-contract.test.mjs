import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {ATTACHMENT_LIMITS,PPTX_MEDIA_TYPE,ACTIVE_ATTACHMENT_TYPES,activeAttachmentExtension,attachmentCandidateExtension,validAttachmentName} from '../src/lib/attachmentPolicy.mjs';
const names=['0001_init.sql','0002_lesson_metadata.sql','0003_resources.sql','0004_planner.sql','0005_notes.sql','0006_note_history.sql','0007_category_catalog.sql'];
test('candidate metadata is distinct from active file allowlist',()=>{
 assert.deepEqual(ACTIVE_ATTACHMENT_TYPES,['image/png','image/jpeg','image/webp','application/pdf']);
 assert.equal(activeAttachmentExtension(PPTX_MEDIA_TYPE),null);assert.equal(attachmentCandidateExtension(PPTX_MEDIA_TYPE),'pptx');
 for(const t of ['application/zip','application/vnd.ms-powerpoint','toString','__proto__',null])assert.equal(activeAttachmentExtension(t),null);
 assert.equal(ATTACHMENT_LIMITS.fileBytes,10485760);
 for(const n of ['../a.pptx','a\\b.pptx','a\u202eb.pptx','字'.repeat(68)+'.pptx',''])assert.equal(validAttachmentName(n),false);
 assert.equal(validAttachmentName('國語文.pptx'),true);
});
test('schema v7 already supports original MIME metadata; no destructive migration needed',()=>{
 const db=new DatabaseSync(':memory:');
 try{
  db.exec('PRAGMA foreign_keys=ON;');
  for(const name of names)db.exec(readFileSync(new URL('../migrations/'+name,import.meta.url),'utf8'));
  db.prepare("INSERT INTO resources(id,owner_id,kind,title_md) VALUES(?,?,?,?)").run('r-a','a','material','教材 A');
  db.prepare("INSERT INTO resources(id,owner_id,kind,title_md) VALUES(?,?,?,?)").run('r-b','b','material','教材 B');
  const ins=db.prepare('INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) VALUES(?,?,?,?,?,?,?,?)');
  ins.run('legacy-a','a','old-a','原始圖片.png','image/png',64,'r-a','ready');
  ins.run('legacy-b','b','old-b','原始教材.pdf','application/pdf',128,'r-b','ready');
  const before=db.prepare("SELECT * FROM attachments ORDER BY id").all();
  // Explicit synthetic DB row, not an upload: prove the current schema can store it.
  ins.run('candidate','a','synthetic','國語文.pptx',PPTX_MEDIA_TYPE,256,'r-a','pending');
  const found=db.prepare("SELECT media_type,filename,state,size_bytes FROM attachments WHERE id=? AND owner_id=?").get('candidate','a');
  assert.deepEqual({...found},{media_type:PPTX_MEDIA_TYPE,filename:'國語文.pptx',state:'pending',size_bytes:256});
  assert.equal(db.prepare('SELECT * FROM attachments WHERE id=? AND owner_id=?').get('candidate','b'),undefined);
  assert.equal(db.prepare('SELECT SUM(size_bytes) n FROM attachments WHERE owner_id=?').get('a').n,320);
  assert.throws(()=>db.prepare('DELETE FROM resources WHERE id=?').run('r-a'),/FOREIGN KEY/);
  assert.throws(()=>ins.run('invalid','a','synthetic2','x.pptx',PPTX_MEDIA_TYPE,1,'missing','ready'),/FOREIGN KEY/);
  assert.deepEqual(db.prepare("SELECT * FROM attachments WHERE id LIKE 'legacy-%' ORDER BY id").all(),before);
  assert.equal(db.prepare('SELECT MAX(version) v FROM schema_meta').get().v,7);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});
