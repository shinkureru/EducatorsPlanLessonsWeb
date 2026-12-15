import {jsonRequest,jsonBodyRequest} from './apiClient';
import {lessonApi} from './lessonApi';
import {TEXT_FIELDS,RESOURCE_FIELDS,PLANNER_FIELDS,pickFields} from './lib/documentFields.mjs';
import {PPTX_MEDIA_TYPE} from './lib/attachmentPolicy.mjs';
import {resourceApi,attachmentCapabilities,verifyPptxForBackup,readAttachmentOriginal} from './resourceApi';
import {plannerApi} from './plannerApi';
import {workspaceApi} from './workspaceApi';
import type {Backup,Inventory} from './workspaceApi';
import {makeZip,openZip,MANIFEST_LIMIT,ZIP_LIMIT} from './lib/zip.mjs';
import {validateBackup,checkCapacity,planCategoryRestore,assertBackupRestoreEnabled} from './lib/backupValidation.mjs';
import {getCategories,saveCategories} from './features/settings/categoryCatalog';
export {ZIP_LIMIT};
type Progress=(s:string)=>void;
const enc=new TextEncoder();
// 備份與 API 共用欄位白名單；備份另外保留 ID 與 revision，不含伺服器額外欄位。
function revision(expected:number,actual:number){if(expected!==actual)throw Error('workspace_changed');}
import {downloadBlob} from './lib/download';
export {downloadBlob};
// 先確認附件可讀，逐筆下載並比對版本，最後重新確認庫存及分類，再驗證 ZIP。
export async function exportBackup(progress:Progress){
 const i=await workspaceApi.inventory();if(i.files.some(f=>f.state!=='ready'||!f.resource_id))throw Error('incomplete_attachments');
 const catalogue=await getCategories();
 const hasPptx=i.files.some(f=>f.media_type===PPTX_MEDIA_TYPE),caps=await attachmentCapabilities();
 if(hasPptx&&!caps.pptxDownload)throw Error('pptx_backup_disabled');
 // 明確授權時保留教師決策，即使原附件已刪除；雙次讀取比對完整決策。
 const reviews=caps.pptxAnalysis?await jsonRequest<{topicReviews:unknown[]}>('/api/pptx-analysis/backup-reviews','GET'):null;
 const m:Backup={format:'lesson-studio',version:hasPptx?4:3,createdAt:new Date().toISOString(),lessons:[],resources:[],planner:[],files:[],notes:[],history:[],categories:catalogue.names};
 const parts:{name:string;blob:Blob}[]=[];let total=0,n=0;
 // 進度總數及原始順序不變；逐筆檢查版本與 manifest 大小，才加入備份。
 const count=i.lessons.length+i.resources.length+i.planner.length+i.history.length+i.files.length+1;
 function tick(){progress('備份 '+(++n)+' / '+count);}
 function track(x:unknown){total+=enc.encode(JSON.stringify(x)).length+2;if(total>MANIFEST_LIMIT)throw Error('manifest_limit');}
 track(m.categories);if(reviews)track(reviews.topicReviews);tick();
 // 依序收集，不並行、不重試，避免改變原有版本快照及失敗順序。
 async function collect<T extends {revision:number}>(refs:{id:string;revision:number}[],target:T[],read:(id:string)=>Promise<T>){for(const x of refs){const item=await read(x.id);revision(x.revision,item.revision);track(item);target.push(item);tick();}}
 await collect(i.lessons,m.lessons,async id=>pickFields(await lessonApi.get(id),['id',...TEXT_FIELDS,'revision']));
 await collect(i.resources,m.resources,async id=>pickFields((await resourceApi.get(id)).resource,['id',...RESOURCE_FIELDS,'revision']));
 await collect(i.planner,m.planner,async id=>pickFields(await plannerApi.get(id),['id',...PLANNER_FIELDS,'revision']));
 await collect(i.history,m.history!,id=>workspaceApi.getHistory(id));
 for(const f of i.files){
  const blob=await readAttachmentOriginal(f);
  const item={id:f.id,resource_id:f.resource_id!,filename:f.filename,media_type:f.media_type,size_bytes:f.size_bytes,state:f.state};m.files.push(item);track(item);parts.push({name:'files/'+f.id,blob});tick();
 }
 if(JSON.stringify(i)!==JSON.stringify(await workspaceApi.inventory())||JSON.stringify(catalogue)!==JSON.stringify(await getCategories()))throw Error('workspace_changed');
 const manifest=reviews?{...m,version:5,topicReviews:reviews.topicReviews}:m;
 const blob=await makeZip([{name:'manifest.json',blob:new Blob([JSON.stringify(manifest)],{type:'application/json'})},...parts]);
 const z=await openZip(blob);
 if(reviews){await (await import('./lib/reviewBackupValidation.mjs')).inspectReviewBackup(manifest,z,verifyPptxForBackup);if(JSON.stringify(reviews)!==JSON.stringify(await jsonRequest('/api/pptx-analysis/backup-reviews','GET'))||JSON.stringify(i)!==JSON.stringify(await workspaceApi.inventory())||JSON.stringify(catalogue)!==JSON.stringify(await getCategories()))throw Error('workspace_changed');}
 else await validateBackup(m,z,hasPptx?verifyPptxForBackup:null);
 downloadBlob(blob,'lesson-studio-'+new Date().toISOString().slice(0,10)+'.zip');return count;
}
// 匯入前嚴格解析 UTF-8、ZIP 及 manifest；v4 仍需明確上傳能力。
export async function inspectBackup(file:File,progress:Progress){
 progress('驗證 ZIP、資料及附件…');const zip=await openZip(file);const e=zip.get('manifest.json');if(!e)throw Error('missing_manifest');
 const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await e.read())) as Backup;
 await verifyRestore(m,zip);return {manifest:m,zip};
}
// v5 與 v4 均在選檔及開始寫入前重新確認能力及完整原檔；舊版沿用原驗證。
async function verifyRestore(m:Backup,zip:Awaited<ReturnType<typeof openZip>>){
 if(m.version===5||m.version===4){
  const caps=await attachmentCapabilities();
  if(!caps.pptxUpload||m.version===5&&!caps.pptxAnalysis)throw Error('pptx_restore_disabled');
  if(m.version===5){await (await import('./lib/reviewBackupValidation.mjs')).inspectReviewBackup(m,zip,verifyPptxForBackup);return;}
 }
 assertBackupRestoreEnabled(m,m.version===4);
 await validateBackup(m,zip,m.version===4?verifyPptxForBackup:null);
}
export type Checked=Awaited<ReturnType<typeof inspectBackup>>;
export async function restoreBackup(checked:Checked,progress:Progress,completed:(s:string)=>void){
 const {manifest:m,zip}=checked;await verifyRestore(m,zip);
 const i:Inventory=await workspaceApi.inventory();checkCapacity(m,i);
 const categoryUpdate=m.version>=3?planCategoryRestore(m.version===5?{...m,version:4}:m,await getCategories()):null;
 const lessonIds=new Map<string,string>(),resourceIds=new Map<string,string>();
 for(const l of m.lessons)lessonIds.set(l.id.toLowerCase(),crypto.randomUUID());
 for(const r of m.resources)resourceIds.set(r.id.toLowerCase(),crypto.randomUUID());
 const related=(id:string|null)=>id?lessonIds.get(id.toLowerCase())!:null;
 let done=0;const total=m.lessons.length+m.resources.length+m.planner.length+m.notes.length+(m.history?.length||0)+m.files.length+(categoryUpdate?1:0)+(m.topicReviews?.length||0);
 function tick(s:string){completed(s);progress('還原 '+(++done)+' / '+total);}
 // 先用目標版本合併分類；衝突時停止，尚未寫入文件。
 if(categoryUpdate){await saveCategories(categoryUpdate);tick('分類清單（合併 '+categoryUpdate.names.length+' 個選項）');}
 for(const l of m.lessons){const id=lessonIds.get(l.id.toLowerCase())!;await lessonApi.save({...l,id,revision:0});tick('教案 '+id);}
 for(const r of m.resources){const id=resourceIds.get(r.id.toLowerCase())!;await resourceApi.save({...r,id,lesson_id:related(r.lesson_id),revision:0});tick('教材 '+id);}
 for(const p of m.planner){const id=crypto.randomUUID();await plannerApi.save({...p,id,lesson_id:related(p.lesson_id),revision:0});tick('教學文件 '+id);}
 for(const n of m.notes){const id=crypto.randomUUID();if(n.body_md.trim()){await workspaceApi.createHistory({id,slot:n.slot,body_md:n.body_md,created_at:null});}tick('舊筆記 '+id);}
 for(const n of m.history||[]){const id=crypto.randomUUID();await workspaceApi.createHistory({id,slot:n.slot,body_md:n.body_md,created_at:n.created_at});tick('筆記 '+id);}
 for(const f of m.files){const e=zip.get('files/'+f.id);const bytes=await e.read();const a=await resourceApi.upload(resourceIds.get(f.resource_id.toLowerCase())!,new File([bytes],f.filename,{type:f.media_type}));tick('附件 '+a.id);}
 // 原檔與新素材建立後才還原歷史決策；不寫入舊 ID、不自動標記分析完成。
 if(m.version===5)for(const decision of m.topicReviews||[]){const id=resourceIds.get(decision.resourceId.toLowerCase())!;const result=await jsonBodyRequest<{restored:number}>('/api/pptx-analysis/backup-reviews','POST',{decision,resourceId:id});if(result.restored!==1)throw Error('review_restore_unconfirmed');tick('教師確認 '+id);}
 return done;
}
