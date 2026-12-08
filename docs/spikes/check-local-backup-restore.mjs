// Local-only attachment backup/restore slice. No production v4 activation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeZip,openZip} from '../../src/lib/zip.mjs';
import {assertBackupRestoreEnabled,validateBackup} from '../../src/lib/backupValidation.mjs';
import {inspectPptxBackupCandidate} from '../../worker/pptx-backup-candidate.mjs';
import {PPTX_MEDIA_TYPE} from '../../src/lib/attachmentPolicy.mjs';
const origin='http://127.0.0.1:8800',rid='00000000-0000-4000-8000-000000000001';
const fixture=n=>new Uint8Array(readFileSync(new URL('./fixtures/'+n+'.pptx',import.meta.url)));
const bytes=fixture('zh-teaching'),bytes2=fixture('zh-teaching-4x3');
const json={'content-type':'application/json'};
const call=(p,method='GET',body,headers)=>fetch(origin+p,{method,body,headers,signal:AbortSignal.timeout(30000)});
const expect=async(p,status)=>{const r=await p;if(r.status!==status)assert.equal(r.status,status,await r.text());return r;};
const resource=(owner,id,method='GET',body)=>call('/qa/'+owner+'/resources'+(id?'/'+id:''),method,body===undefined?undefined:JSON.stringify(body),json);
const attachment=(owner,id,method='GET',body,filename='國語簡報.pptx')=>call('/qa/'+owner+'/fixture/files/'+id,method,body,body?{'content-type':PPTX_MEDIA_TYPE,'x-file-name':encodeURIComponent(filename)}:undefined);
const state=async()=> (await (await expect(call('/qa/state'),200)).json());
const snapshot=async()=>JSON.stringify(await state());
const make=async(m,parts)=>openZip(await makeZip([{name:'manifest.json',blob:new Blob([JSON.stringify(m)])},...parts]));
const m={format:'lesson-studio',version:4,createdAt:'2026-12-08T00:00:00Z',lessons:[],resources:[],planner:[],files:[],notes:[],history:[],categories:[]};
const src=[];
for(const [data,name] of [[bytes,'國語簡報.pptx'],[bytes2,'四比三簡報.pptx']]){
 const f=(await (await expect(attachment('a',rid,'POST',data,name),201)).json()).file;src.push(f);
 const response=await expect(attachment('a',f.id),200);
 const actual=new Uint8Array(await response.arrayBuffer());assert.deepEqual(actual,data);
 m.files.push({id:f.id,resource_id:rid,filename:f.filename,media_type:f.media_type,size_bytes:f.size_bytes,state:f.state});
}
const detail=await (await expect(resource('a',rid),200)).json();
const {id,kind,title_md,body_md,category_md,tags_md,url,favorite,lesson_id,revision}=detail.resource;
m.resources.push({id,kind,title_md,body_md,category_md,tags_md,url,favorite,lesson_id,revision});
const parts=[];
for(const f of m.files){
 const response=await expect(attachment('a',f.id),200);
 parts.push({name:'files/'+f.id,blob:new Blob([await response.arrayBuffer()])});
}
const z=await make(m,parts);
const parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await z.get('manifest.json').read()));
assert.deepEqual(parsed,m);
assert.throws(()=>assertBackupRestoreEnabled(parsed));await assert.rejects(validateBackup(parsed,z));
assert.equal((await inspectPptxBackupCandidate(parsed,z)).restoreAllowed,false);
// Invalid content and broken association must be rejected before the first destination write.
const before=await snapshot();
const bad=fixture('reject-nested-formula');
const broken={...m,files:m.files.map((f,i)=>i?f:{...f,size_bytes:bad.length})};
const brokenZip=await make(broken,parts.map((p,i)=>i?p:{...p,blob:new Blob([bad])}));
await assert.rejects(inspectPptxBackupCandidate(broken,brokenZip),/pptx_workbook_active_element/);
await assert.rejects(inspectPptxBackupCandidate({...m,files:m.files.map(f=>({...f,resource_id:crypto.randomUUID()}))},z));
assert.equal(await snapshot(),before);
const targetId=crypto.randomUUID();
const {revision:_,...create}=m.resources[0];
await expect(resource('b',null,'POST',{...create,id:targetId}),201);
const restored=[];
try{
 for(const f of parsed.files){
  const original=await z.get('files/'+f.id).read();
  const result=(await (await expect(attachment('b',targetId,'POST',original,f.filename),201)).json()).file;
  restored.push(result);assert.notEqual(result.id,f.id);assert.equal(result.filename,f.filename);assert.equal(result.size_bytes,f.size_bytes);
  assert.deepEqual(new Uint8Array(await (await expect(attachment('b',result.id),200)).arrayBuffer()),original);
  await expect(attachment('a',result.id),404);await expect(attachment('b',f.id),404);
 }
 const target=await (await expect(resource('b',targetId),200)).json();
 assert.equal(target.resource.title_md,title_md);assert.equal(target.resource.body_md,body_md);assert.equal(target.files.length,2);
 assert.deepEqual(target.files.map(f=>f.id).sort(),restored.map(f=>f.id).sort());
 await expect(resource('a',targetId),404);
 assert.equal((await state()).objects,4);
}finally{
 for(const f of restored)await expect(attachment('b',f.id,'DELETE'),200);
 await expect(resource('b',targetId,'DELETE',{revision:1}),200);
 for(const f of src)await expect(attachment('a',f.id,'DELETE'),200);
}
const final=await state();assert.equal(final.objects,0);assert.equal(final.rows.length,499);assert.ok(final.rows.every(r=>r.owner_id==='quota'));
console.log('LOCAL_BACKUP_V4_RESTORE_SLICE passed: live download, exact ZIP, validation before writes, new resource/file IDs, two owners, cleanup');
