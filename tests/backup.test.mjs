import test from 'node:test';import assert from 'node:assert/strict';import {makeZip,openZip,crc32} from '../src/lib/zip.mjs';import {validateBackup,checkCapacity,planCategoryRestore} from '../src/lib/backupValidation.mjs';
const id='00000000-0000-4000-8000-000000000001',rid='00000000-0000-4000-8000-000000000002',fid='00000000-0000-4000-8000-000000000003';
const png=new Uint8Array([137,80,78,71,13,10,26,10,1]);
const lesson={id,title_md:'作文',body_md:'## 引導',category_md:'國語',tags_md:'',revision:1};
const manifest={format:'lesson-studio',version:1,createdAt:'2026-12-01T00:00:00Z',lessons:[lesson],resources:[{...lesson,id:rid,kind:'film',url:'https://example.com/',favorite:0,lesson_id:id}],planner:[],files:[{id:fid,resource_id:rid,filename:'教材.png',media_type:'image/png',size_bytes:png.length,state:'ready'}],notes:[{slot:'home',body_md:'備課'}]};
const zip=async(m=manifest,b=png)=>makeZip([{name:'manifest.json',blob:new Blob([JSON.stringify(m)])},{name:'files/'+fid,blob:new Blob([b])}]);
test('standard CRC and roundtrip ZIP with actual attachment bytes',async()=>{assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);const z=await openZip(await zip());assert.deepEqual(await z.get('files/'+fid).read(),png);assert.deepEqual(await validateBackup(manifest,z),manifest);});
test('ZIP path, duplicate names, compression, corruption and trailing bytes rejected',async()=>{for(const n of ['../secret','files/../../a','C:/file'])await assert.rejects(makeZip([{name:n,blob:new Blob(['x'])}]));await assert.rejects(makeZip([{name:'manifest.json',blob:new Blob(['x'])},{name:'manifest.json',blob:new Blob(['x'])}]));const b=await zip();await assert.rejects(openZip(new Blob([b,'tail'])));const bytes=new Uint8Array(await b.arrayBuffer());bytes[8]=8;await assert.rejects(openZip(new Blob([bytes])));const bad=new Uint8Array(await b.arrayBuffer());bad[43]^=1;const z=await openZip(new Blob([bad]));await assert.rejects(z.get('manifest.json').read());});
test('manifest rejects injected ownership, invalid relations, note duplicates, hostile filenames and fake types',async()=>{const z=await openZip(await zip());for(const m of [{...manifest,lessons:[{...lesson,owner_id:'b'}]},{...manifest,lessons:[]},{...manifest,notes:[...manifest.notes,...manifest.notes]},{...manifest,files:[{...manifest.files[0],filename:'../a.png'}]},{...manifest,resources:[{...manifest.resources[0],url:'javascript:alert(1)'}]},{...manifest,files:[{...manifest.files[0],media_type:'application/pdf'}]}])await assert.rejects(validateBackup(m,z));const wrong=await openZip(await zip(manifest,new Uint8Array(png.length)));await assert.rejects(validateBackup(manifest,wrong));});
test('preflight counts existing reserved bytes and note copies',()=>{const empty={lessons:[],resources:[],planner:[],files:[],notes:[]};assert.doesNotThrow(()=>checkCapacity(manifest,empty));assert.throws(()=>checkCapacity(manifest,{...empty,files:[{size_bytes:250*1024*1024}]}));assert.throws(()=>checkCapacity(manifest,{...empty,history:Array.from({length:500},()=>({id:'x'}))}));});

test('v2 history ZIP retains entries and legacy unknown timestamps, rejects injected ownership and duplicates',async()=>{const n={id,slot:'home',body_md:'筆記',revision:2,created_at:null,updated_at:'2026-12-01T00:00:00Z'};const m={...manifest,version:2,notes:[],history:[n]};const z=await openZip(await zip(m));assert.deepEqual(await validateBackup(m,z),m);for(const h of [[{...n,owner_id:'b'}],[n,n],[{...n,created_at:'bad'}]])await assert.rejects(validateBackup({...m,history:h},z));assert.throws(()=>checkCapacity(m,{lessons:[],resources:[],planner:[],files:[],notes:[],history:Array(500).fill({})}));});

test('v3 ZIP saves unused categories, strict validation and compatibility with v1/v2',async()=>{
 const m={...manifest,version:3,notes:[],history:[],categories:['國語','尚未使用的分類']};const z=await openZip(await zip(m));assert.deepEqual(await validateBackup(m,z),m);
 for(const categories of [null,[''],['a','a'],['  a'],['a\nb'],['字'.repeat(172)],Array.from({length:101},(_,i)=>String(i)),{names:['a'],owner_id:'b'}])await assert.rejects(validateBackup({...m,categories},z));
 const {categories,...missing}=m;await assert.rejects(validateBackup(missing,z));await assert.rejects(validateBackup({...manifest,categories},z));await assert.rejects(validateBackup({...m,owner_id:'b'},z));
 const empty={...m,categories:[]};assert.deepEqual(await validateBackup(empty,await openZip(await zip(empty))),empty);
});
test('category restore preserves target names, deduplicates exact matches, handles empty/inferred and capacity before writes',()=>{
 const m={version:3,categories:['共同','新增']};assert.deepEqual(planCategoryRestore(m,{names:['原有','共同'],revision:5}),{names:['原有','共同','新增'],revision:5});
 assert.equal(planCategoryRestore(m,{names:['共同','新增'],revision:2}),null);
 assert.deepEqual(planCategoryRestore({version:3,categories:[]},{names:[],revision:0}),{names:[],revision:0});
 assert.equal(planCategoryRestore({version:3,categories:[]},{names:['原有'],revision:2}),null);
 assert.equal(planCategoryRestore(manifest,{names:['原有'],revision:2}),null);assert.equal(planCategoryRestore({version:2},{names:[],revision:0}),null);
 assert.throws(()=>planCategoryRestore(m,{names:Array.from({length:100},(_,i)=>String(i)),revision:1}),/restore_category_quota/);
});

test('v1/v2/v3 backups keep rejecting disabled PPTX candidates and unknown formats',async()=>{
 const {PPTX_MEDIA_TYPE}=await import('../src/lib/attachmentPolicy.mjs');
 const bytes=new Uint8Array([80,75,3,4,1,2,3,4]);
 for(const version of [1,2,3]){
  const m={...manifest,version,files:[{...manifest.files[0],filename:'簡報.pptx',media_type:PPTX_MEDIA_TYPE,size_bytes:bytes.length}],...(version>=2?{notes:[],history:[]}:{}),...(version===3?{categories:[]}: {})};
  await assert.rejects(validateBackup(m,await openZip(await zip(m,bytes))),/invalid_backup_manifest/);
 }
 const m={...manifest,version:4,notes:[],history:[],categories:[]};await assert.rejects(validateBackup(m,await openZip(await zip(m))),/invalid_backup_manifest/);
});

test('v4 candidate rehearsal is separate from production restore and legacy validation',async()=>{
 const {PPTX_MEDIA_TYPE}=await import('../src/lib/attachmentPolicy.mjs');
 const {validateBackupV4Candidate,assertBackupRestoreEnabled}=await import('../src/lib/backupValidation.mjs');
 const bytes=new Uint8Array([80,75,3,4,1,2,3,4]);
 const m={...manifest,version:4,notes:[],history:[],categories:['國語'],files:[{...manifest.files[0],filename:'簡報.pptx',media_type:PPTX_MEDIA_TYPE,size_bytes:bytes.length}]};
 const z=await openZip(await zip(m,bytes));let checks=0;
 // Test the manifest adapter, not the fake PPTX content. Actual preflight uses generated decks in dedicated CI.
 const result=await validateBackupV4Candidate(m,z,async b=>{assert.deepEqual(b,bytes);checks++;});
 assert.equal(checks,1);assert.equal(result.restoreAllowed,false);assert.deepEqual(result.manifest,m);
 await assert.rejects(validateBackup(m,z));assert.throws(()=>assertBackupRestoreEnabled(m));
 await assert.rejects(validateBackupV4Candidate(m,z,undefined));
 await assert.rejects(validateBackupV4Candidate(m,z,async()=>{throw Error('preflight_rejected');}),/preflight_rejected/);
 for(const patch of [{filename:'簡報.zip'},{resource_id:id},{size_bytes:bytes.length+1},{state:'pending'},{media_type:'application/zip'}]){
  await assert.rejects(validateBackupV4Candidate({...m,files:[{...m.files[0],...patch}]},z,async()=>{}));
 }
 await assert.rejects(validateBackupV4Candidate({...m,version:3},z,async()=>{}));
 assert.throws(()=>assertBackupRestoreEnabled({...m,version:3}));
 assert.doesNotThrow(()=>assertBackupRestoreEnabled(manifest));
});

test('v4 restore gate requires explicit capability and never broadens v1-v3 MIME',async()=>{
 const {PPTX_MEDIA_TYPE}=await import('../src/lib/attachmentPolicy.mjs');
 const {assertBackupRestoreEnabled}=await import('../src/lib/backupValidation.mjs');
 const b=new Uint8Array([80,75,3,4,1,2,3,4]);
 const m={...manifest,version:4,notes:[],history:[],categories:[],files:[{...manifest.files[0],filename:'簡報.pptx',media_type:PPTX_MEDIA_TYPE,size_bytes:b.length}]};
 const z=await openZip(await zip(m,b));let calls=0;
 await assert.rejects(validateBackup(m,z));
 assert.throws(()=>assertBackupRestoreEnabled(m));
 assert.doesNotThrow(()=>assertBackupRestoreEnabled(m,true));
 assert.throws(()=>assertBackupRestoreEnabled({...m,version:3},true));
 assert.deepEqual(await validateBackup(m,z,async bytes=>{assert.deepEqual(bytes,b);calls++;}),m);assert.equal(calls,1);
 await assert.rejects(validateBackup({...m,version:3},z,async()=>{}));
 assert.deepEqual(planCategoryRestore({...m,categories:['新']},{names:['舊'],revision:1}),{names:['舊','新'],revision:1});
});

// 無正文的快速課程仍是原 ZIP 格式，可保留教材與授課關聯。
test('title-only lesson roundtrips existing ZIP with linked records',async()=>{
 const m={...manifest,lessons:[{...lesson,body_md:''}],planner:[{id:'00000000-0000-4000-8000-000000000004',title_md:'授課',body_md:'',category_md:'',tags_md:'',revision:1,kind:'calendar',scheduled_date:'2026-12-01',start_time:null,end_time:null,status:'planned',lesson_id:id}]};
 assert.deepEqual(await validateBackup(m,await openZip(await zip(m))),m);
});
