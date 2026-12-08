import {authenticatedFetch} from './apiClient';
import {lessonApi} from './lessonApi';
import type {Draft} from './lessonApi';
import {PPTX_MEDIA_TYPE} from './lib/attachmentPolicy.mjs';
import {resourceApi,attachmentCapabilities,verifyPptxForBackup} from './resourceApi';
import type {Resource} from './resourceApi';
import {plannerApi} from './plannerApi';
import type {Entry} from './plannerApi';
import {workspaceApi} from './workspaceApi';
import type {Backup,Inventory} from './workspaceApi';
import {makeZip,openZip,MANIFEST_LIMIT,ZIP_LIMIT} from './lib/zip.mjs';
import {validateBackup,checkCapacity,planCategoryRestore,assertBackupRestoreEnabled} from './lib/backupValidation.mjs';
import {getCategories,saveCategories} from './features/settings/categoryCatalog';
export {ZIP_LIMIT};
type Progress=(s:string)=>void;
const enc=new TextEncoder();
const core=(x:Draft)=>({id:x.id,title_md:x.title_md,body_md:x.body_md,category_md:x.category_md,tags_md:x.tags_md,revision:x.revision});
const resource=(x:Resource):Resource=>({...core(x),kind:x.kind,url:x.url,favorite:x.favorite,lesson_id:x.lesson_id});
const planner=(x:Entry):Entry=>({...core(x),kind:x.kind,scheduled_date:x.scheduled_date,start_time:x.start_time,end_time:x.end_time,status:x.status,lesson_id:x.lesson_id});
function revision(expected:number,actual:number){if(expected!==actual)throw Error('workspace_changed');}
import {downloadBlob} from './lib/download';
export {downloadBlob};
export async function exportBackup(progress:Progress){
 const i=await workspaceApi.inventory();if(i.files.some(f=>f.state!=='ready'||!f.resource_id))throw Error('incomplete_attachments');
 const catalogue=await getCategories();
 const hasPptx=i.files.some(f=>f.media_type===PPTX_MEDIA_TYPE);
 if(hasPptx&&!(await attachmentCapabilities()).pptxDownload)throw Error('pptx_backup_disabled');
 const m:Backup={format:'lesson-studio',version:hasPptx?4:3,createdAt:new Date().toISOString(),lessons:[],resources:[],planner:[],files:[],notes:[],history:[],categories:catalogue.names};
 const parts:{name:string;blob:Blob}[]=[];let total=0,n=0;
 const count=i.lessons.length+i.resources.length+i.planner.length+i.history.length+i.files.length+1;
 function tick(){progress('備份 '+(++n)+' / '+count);}
 function track(x:unknown){total+=enc.encode(JSON.stringify(x)).length+2;if(total>MANIFEST_LIMIT)throw Error('manifest_limit');}
 track(m.categories);tick();
 for(const x of i.lessons){const l=core(await lessonApi.get(x.id));revision(x.revision,l.revision);track(l);m.lessons.push(l);tick();}
 for(const x of i.resources){const r=resource((await resourceApi.get(x.id)).resource);revision(x.revision,r.revision);track(r);m.resources.push(r);tick();}
 for(const x of i.planner){const p=planner(await plannerApi.get(x.id));revision(x.revision,p.revision);track(p);m.planner.push(p);tick();}
 for(const x of i.history){const note=await workspaceApi.getHistory(x.id);revision(x.revision,note.revision);track(note);m.history!.push(note);tick();}
 for(const f of i.files){
  const r=await authenticatedFetch('/api/files/'+f.id,{credentials:'same-origin',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(45000)});
  if(!r.ok||r.headers.get('content-type')!==f.media_type)throw Error('attachment_download_failed');
  const blob=await r.blob();if(blob.size!==f.size_bytes)throw Error('attachment_size_mismatch');
  const item={id:f.id,resource_id:f.resource_id!,filename:f.filename,media_type:f.media_type,size_bytes:f.size_bytes,state:f.state};m.files.push(item);track(item);parts.push({name:'files/'+f.id,blob});tick();
 }
 if(JSON.stringify(i)!==JSON.stringify(await workspaceApi.inventory())||JSON.stringify(catalogue)!==JSON.stringify(await getCategories()))throw Error('workspace_changed');
 const blob=await makeZip([{name:'manifest.json',blob:new Blob([JSON.stringify(m)],{type:'application/json'})},...parts]);
 const z=await openZip(blob);await validateBackup(m,z,hasPptx?verifyPptxForBackup:null);
 downloadBlob(blob,'lesson-studio-'+new Date().toISOString().slice(0,10)+'.zip');return count;
}
export async function inspectBackup(file:File,progress:Progress){
 progress('驗證 ZIP、資料及附件…');const zip=await openZip(file);const e=zip.get('manifest.json');if(!e)throw Error('missing_manifest');
 const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await e.read())) as Backup;
 if(m.version===4&&!(await attachmentCapabilities()).pptxUpload)throw Error('pptx_restore_disabled');
 await validateBackup(m,zip,m.version===4?verifyPptxForBackup:null);return {manifest:m,zip};
}
export type Checked=Awaited<ReturnType<typeof inspectBackup>>;
export async function restoreBackup(checked:Checked,progress:Progress,completed:(s:string)=>void){
 const {manifest:m,zip}=checked;const allow=m.version===4&&(await attachmentCapabilities()).pptxUpload;
 if(m.version===4&&!allow)throw Error('pptx_restore_disabled');
 assertBackupRestoreEnabled(m,allow);
 // Revalidate all v4 attachments before any write, including server admission.
 if(m.version===4)await validateBackup(m,zip,verifyPptxForBackup);
 const i:Inventory=await workspaceApi.inventory();checkCapacity(m,i);
 const categoryUpdate=m.version>=3?planCategoryRestore(m,await getCategories()):null;
 const lessonIds=new Map<string,string>(),resourceIds=new Map<string,string>();
 for(const l of m.lessons)lessonIds.set(l.id.toLowerCase(),crypto.randomUUID());
 for(const r of m.resources)resourceIds.set(r.id.toLowerCase(),crypto.randomUUID());
 const related=(id:string|null)=>id?lessonIds.get(id.toLowerCase())!:null;
 let done=0;const total=m.lessons.length+m.resources.length+m.planner.length+m.notes.length+(m.history?.length||0)+m.files.length+(categoryUpdate?1:0);
 function tick(s:string){completed(s);progress('還原 '+(++done)+' / '+total);}
 // Apply catalogue first using the target revision; a conflict stops before document writes.
 if(categoryUpdate){await saveCategories(categoryUpdate);tick('分類清單（合併 '+categoryUpdate.names.length+' 個選項）');}
 for(const l of m.lessons){const id=lessonIds.get(l.id.toLowerCase())!;await lessonApi.save({...l,id,revision:0});tick('教案 '+id);}
 for(const r of m.resources){const id=resourceIds.get(r.id.toLowerCase())!;await resourceApi.save({...r,id,lesson_id:related(r.lesson_id),revision:0});tick('教材 '+id);}
 for(const p of m.planner){const id=crypto.randomUUID();await plannerApi.save({...p,id,lesson_id:related(p.lesson_id),revision:0});tick('教學文件 '+id);}
 for(const n of m.notes){const id=crypto.randomUUID();if(n.body_md.trim()){await workspaceApi.createHistory({id,slot:n.slot,body_md:n.body_md,created_at:null});}tick('舊筆記 '+id);}
 for(const n of m.history||[]){const id=crypto.randomUUID();await workspaceApi.createHistory({id,slot:n.slot,body_md:n.body_md,created_at:n.created_at});tick('筆記 '+id);}
 for(const f of m.files){const e=zip.get('files/'+f.id);const bytes=await e.read();const a=await resourceApi.upload(resourceIds.get(f.resource_id.toLowerCase())!,new File([bytes],f.filename,{type:f.media_type}));tick('附件 '+a.id);}
 return done;
}
