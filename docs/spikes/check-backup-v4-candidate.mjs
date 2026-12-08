// Full backup ZIP containing actual generated PPTX bytes. No writes to D1/R2.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeZip,openZip} from '../../src/lib/zip.mjs';
import {validateBackup,assertBackupRestoreEnabled,checkCapacity} from '../../src/lib/backupValidation.mjs';
import {PPTX_MEDIA_TYPE} from '../../src/lib/attachmentPolicy.mjs';
import {inspectPptxBackupCandidate} from '../../worker/pptx-backup-candidate.mjs';
const rid='00000000-0000-4000-8000-000000000001',fid='00000000-0000-4000-8000-000000000002';
const build=async name=>{
 const bytes=new Uint8Array(readFileSync(new URL('./fixtures/'+name+'.pptx',import.meta.url)));
 const m={format:'lesson-studio',version:4,createdAt:'2026-12-08T00:00:00Z',lessons:[],resources:[{id:rid,kind:'material',title_md:'合成教材',body_md:'## 教學目標',category_md:'國語',tags_md:'',url:'',favorite:0,lesson_id:null,revision:1}],planner:[],files:[{id:fid,resource_id:rid,filename:'合成簡報.pptx',media_type:PPTX_MEDIA_TYPE,size_bytes:bytes.length,state:'ready'}],notes:[],history:[],categories:['國語','未使用分類']};
 const blob=await makeZip([{name:'manifest.json',blob:new Blob([JSON.stringify(m)])},{name:'files/'+fid,blob:new Blob([bytes])}]);
 const z=await openZip(blob);const manifest=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await z.get('manifest.json').read()));
 assert.deepEqual(await z.get('files/'+fid).read(),bytes);return {manifest,z};
};
for(const name of ['zh-teaching','zh-teaching-4x3']){
 const {manifest,z}=await build(name);
 const report=await inspectPptxBackupCandidate(manifest,z);assert.equal(report.restoreAllowed,false);assert.deepEqual(report.manifest,manifest);
 assert.throws(()=>assertBackupRestoreEnabled(manifest));await assert.rejects(validateBackup(manifest,z));
 assert.doesNotThrow(()=>checkCapacity(manifest,{lessons:[],resources:[],planner:[],files:[],notes:[],history:[]}));
 console.log('BACKUP_V4_CANDIDATE',name,'exact bytes + semantic screen passed; restore disabled');
}
for(const [name,reason] of [['reject-external','pptx_opc_relationship_policy'],['reject-nested-formula','pptx_workbook_active_element'],['reject-outer-mime','pptx_opc_manifest_type']]){
 const {manifest,z}=await build(name);await assert.rejects(inspectPptxBackupCandidate(manifest,z),new RegExp(reason));
 console.log('BACKUP_V4_CANDIDATE',name,'rejected before writes');
}
