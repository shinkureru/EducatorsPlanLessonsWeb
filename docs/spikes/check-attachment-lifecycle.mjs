// Actual generated synthetic bytes + SQLite schema + in-memory R2 adapter.
// No deployment, actual cloud data, or general PPTX permission.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {handleFiles,createSyntheticPptxFileHandler} from '../../worker/resources.mjs';
import {preflightPptxOpc} from '../../worker/pptx-opc.mjs';
import {PPTX_MEDIA_TYPE} from '../../src/lib/attachmentPolicy.mjs';
const fixture=name=>new Uint8Array(readFileSync(new URL('./fixtures/'+name+'.pptx',import.meta.url)));
const digest=b=>createHash('sha256').update(b).digest('hex');
const valid=fixture('zh-teaching'),allowed=new Set([digest(valid),digest(fixture('zh-teaching-4x3'))]);
const handle=createSyntheticPptxFileHandler(async b=>{
 if(!allowed.has(digest(b)))return false;
 const p=await preflightPptxOpc(b);
 return p.stage==='opc-screened'&&p.eligibleForStorage===false;
});
const sql=new DatabaseSync(':memory:'),objects=new Map();
try{
 sql.exec('PRAGMA foreign_keys=ON');
 const migrations=new URL('../../migrations/',import.meta.url);
 for(const name of readdirSync(migrations).filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync(new URL(name,migrations),'utf8'));
 const db={prepare(q){return {bind(...args){return {async first(){return sql.prepare(q).get(...args)||null;},async all(){return {results:sql.prepare(q).all(...args)};}};}};}};
 const bucket={async put(k,b,o){assert.equal(o.onlyIf.etagDoesNotMatch,'*');assert.equal(o.httpMetadata.contentType,PPTX_MEDIA_TYPE);if(objects.has(k))return null;objects.set(k,b.slice());return {key:k};},async get(k){return objects.has(k)?{body:objects.get(k)}:null;},async delete(k){objects.delete(k);}};
 const resource='00000000-0000-4000-8000-000000000001';
 sql.prepare('INSERT INTO resources(id,owner_id,kind,title_md) VALUES(?,?,?,?)').run(resource,'a','material','合成教材');
 const req=(id,method,b)=>new Request('https://synthetic.invalid/api/files/'+id,{method,...(b?{body:b,headers:{'content-type':PPTX_MEDIA_TYPE,'x-file-name':encodeURIComponent('國語簡報.pptx')}}:{})});
 const count=()=>sql.prepare('SELECT count(*) n FROM attachments').get().n;
 assert.equal((await handleFiles(req(resource,'POST',valid),db,bucket,'a')).status,415);
 assert.equal((await handle(req(resource,'POST',valid),db,bucket,'b')).status,404);
 assert.equal((await handle(req(resource,'POST',fixture('reject-media-trailing')),db,bucket,'a')).status,415);
 assert.equal(count(),0);
 const upload=await handle(req(resource,'POST',valid),db,bucket,'a');assert.equal(upload.status,201);
 const {file}=await upload.json();assert.equal(file.state,'ready');assert.equal(file.media_type,PPTX_MEDIA_TYPE);assert.equal(file.filename,'國語簡報.pptx');assert.equal('object_key' in file,false);
 assert.equal((await handleFiles(req(file.id,'GET'),db,bucket,'a')).status,415);
 for(const method of ['GET','DELETE'])assert.equal((await handle(req(file.id,method),db,bucket,'b')).status,404);
 const download=await handle(req(file.id,'GET'),db,bucket,'a');assert.equal(download.status,200);assert.match(download.headers.get('content-disposition'),/^attachment; filename=attachment\.pptx;/);assert.deepEqual(new Uint8Array(await download.arrayBuffer()),valid);
 assert.equal((await handle(req(file.id,'DELETE'),db,bucket,'a')).status,200);assert.equal(count(),0);assert.equal(objects.size,0);
 const broken={...bucket,put:async()=>{throw Error('synthetic failure');}};
 assert.equal((await handle(req(resource,'POST',valid),db,broken,'a')).status,503);
 const row=sql.prepare('SELECT id,state FROM attachments').get();assert.equal(row.state,'failed');
 assert.equal((await handle(req(row.id,'GET'),db,bucket,'a')).status,409);
 assert.equal((await handle(req(row.id,'DELETE'),db,bucket,'a')).status,200);
 assert.equal(count(),0);
 console.log('SYNTHETIC_ATTACHMENT_LIFECYCLE passed: original bytes, owner isolation, disabled production, failure cleanup');
}finally{sql.close();}
