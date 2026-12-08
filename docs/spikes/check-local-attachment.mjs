import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PPTX_MEDIA_TYPE} from '../../src/lib/attachmentPolicy.mjs';
const origin='http://127.0.0.1:8800';
let ready=false;
for(let i=0;i<100;i++){try{if(await (await fetch(origin+'/health')).text()==='local-attachment-qa'){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,300));}
assert.ok(ready,'local attachment worker started');
const fixture=name=>new Uint8Array(readFileSync(new URL('./fixtures/'+name+'.pptx',import.meta.url)));
const bytes=fixture('zh-teaching'),large=fixture('stress-raster');
const rid='00000000-0000-4000-8000-000000000001',quota='00000000-0000-4000-8000-000000000002';
const call=(path,method='GET',body)=>fetch(origin+path,{method,signal:AbortSignal.timeout(30000),...(body?{body,headers:{'content-type':PPTX_MEDIA_TYPE,'x-file-name':encodeURIComponent('合成簡報.pptx')}}:{})});
const f=(owner,mode,id,method='GET',body)=>call('/qa/'+owner+'/'+mode+'/files/'+id,method,body);
const state=async()=>{const r=await call('/qa/state');assert.equal(r.status,200);return r.json();};
const expect=async(p,status)=>{const r=await p;if(r.status!==status)assert.equal(r.status,status,await r.text().catch(()=>''));return r;};
const upload=async(body,id=rid,owner='a')=>(await (await expect(f(owner,'fixture',id,'POST',body),201)).json()).file;
await expect(call('/qa/init','POST'),200);
await expect(f('a','disabled',rid,'POST',bytes),415);
await expect(f('b','fixture',rid,'POST',bytes),404);
await expect(f('a','fixture',rid,'POST',fixture('reject-media-trailing')),415);
await expect(f('a','fixture',rid,'POST',new Uint8Array(10*1024*1024+1)),413);
assert.deepEqual(await state(),{rows:[],objects:0,truncated:false});
for(const data of [bytes,large]){
 const start=performance.now(),file=await upload(data);
 const elapsed=Math.round(performance.now()-start);
 assert.equal(file.state,'ready');assert.equal(file.size_bytes,data.length);assert.equal(file.media_type,PPTX_MEDIA_TYPE);assert.equal('object_key' in file,false);
 assert.equal((await state()).objects,1);
 await expect(f('b','fixture',file.id),404);await expect(f('b','fixture',file.id,'DELETE'),404);await expect(f('a','disabled',file.id),415);
 const response=await expect(f('a','fixture',file.id),200);
 assert.equal(response.headers.get('content-type'),PPTX_MEDIA_TYPE);
 assert.match(response.headers.get('content-disposition'),/^attachment; filename=attachment\.pptx;/);
 assert.deepEqual(new Uint8Array(await response.arrayBuffer()),data);
 await expect(f('a','fixture',file.id,'DELETE'),200);
 assert.deepEqual(await state(),{rows:[],objects:0,truncated:false});
 console.log('LOCAL_D1_R2_ROUNDTRIP',data.length,elapsed+'ms');
}
await expect(f('a','put-failure',rid,'POST',bytes),503);
 let s=await state();assert.equal(s.rows.length,1);assert.equal(s.rows[0].state,'failed');assert.equal(s.objects,0);
await expect(f('a','fixture',s.rows[0].id),409);await expect(f('a','fixture',s.rows[0].id,'DELETE'),200);
const file=await upload(bytes);
await expect(f('a','delete-failure',file.id,'DELETE'),500);
s=await state();assert.equal(s.rows[0].state,'deleting');assert.equal(s.objects,1);
await expect(f('a','fixture',file.id),409);await expect(f('a','fixture',file.id,'DELETE'),200);
assert.deepEqual(await state(),{rows:[],objects:0,truncated:false});
await expect(call('/qa/byte-quota','POST'),200);
await expect(f('quota','fixture',quota,'POST',bytes),409);
assert.equal((await state()).objects,0);
await expect(call('/qa/count-quota','POST'),200);
const race=await Promise.all([f('quota','fixture',quota,'POST',bytes),f('quota','fixture',quota,'POST',bytes)]);
assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);
const winner=(await race.find(r=>r.status===201).json()).file;
s=await state();assert.equal(s.rows.length,500);assert.equal(s.objects,1);
await expect(f('quota','fixture',winner.id,'DELETE'),200);
s=await state();assert.equal(s.rows.length,499);assert.equal(s.objects,0);assert.equal(s.truncated,false);
console.log('LOCAL_D1_R2 passed: byte/count quota, concurrent reservation, put/delete failure retry, owner isolation, near-limit original bytes');

// The separate backup restore rehearsal uses this same isolated runtime after quota checks.
await import('./check-local-backup-restore.mjs');

await import('./check-local-original-api.mjs');
