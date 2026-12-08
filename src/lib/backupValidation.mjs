import {ATTACHMENT_LIMITS,PPTX_MEDIA_TYPE,isActiveAttachmentType,validAttachmentName} from './attachmentPolicy.mjs';
import {validPayload} from '../../worker/lessons.mjs';
import {validResource,detectType} from '../../worker/resources.mjs';
import {validEntry} from '../../worker/planner.mjs';
import {validCategoryList,validCategoryUpdate,CATEGORY_LIMIT} from './categories.mjs';
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const kinds=['calendar','template','worksheet','idea','reflection'],enc=new TextEncoder();
const fail=()=>{throw Error('invalid_backup_manifest');};
const keys=(v,ks)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const textKeys=['id','title_md','body_md','category_md','tags_md','revision'];
const resKeys=[...textKeys,'kind','url','favorite','lesson_id'];
const planKeys=[...textKeys,'kind','scheduled_date','start_time','end_time','status','lesson_id'];
const revision=n=>Number.isSafeInteger(n)&&n>=1&&n<2147483647;
function validateRows(rows,fields,validator,max){
 if(!Array.isArray(rows)||rows.length>max)fail();const ids=new Set();
 for(const r of rows){if(!keys(r,fields)||!revision(r.revision)||typeof r.id!=='string'||ids.has(r.id.toLowerCase()))fail();const {revision:_,...create}=r;if(!validator(create))fail();ids.add(r.id.toLowerCase());}
 return ids;
}
/** @param {((bytes: Uint8Array) => Promise<void>) | null} [verifyPptx] */
export async function validateBackup(m,zip,verifyPptx=null){return validateManifest(m,zip,m?.version===4?verifyPptx:null);}
// Explicit offline v4 rehearsal only. Does not authorize restore or upload.
export async function validateBackupV4Candidate(m,zip,validatePptx){
 if(m?.version!==4||typeof validatePptx!=='function')fail();
 await validateManifest(m,zip,validatePptx);return {manifest:m,restoreAllowed:false};
}
export function assertBackupRestoreEnabled(m,pptxUpload=false){
 if(!(pptxUpload?[1,2,3,4]:[1,2,3]).includes(m?.version)||!Array.isArray(m.files)||m.files.some(f=>!isActiveAttachmentType(f?.media_type)&&!(pptxUpload&&m.version===4&&f?.media_type===PPTX_MEDIA_TYPE)))fail();
}
async function validateManifest(m,zip,validatePptx){
 if(!keys(m,['format','version','createdAt','lessons','resources','planner','files','notes',...([2,3,4].includes(m?.version)?['history']:[]),...([3,4].includes(m?.version)?['categories']:[])])||m.format!=='lesson-studio'||!(validatePptx?[4]:[1,2,3]).includes(m.version)||typeof m.createdAt!=='string'||m.createdAt.length>40||!Number.isFinite(Date.parse(m.createdAt)))fail();
 const lessons=validateRows(m.lessons,textKeys,v=>validPayload(v,'create'),500);
 const resources=validateRows(m.resources,resKeys,v=>validResource(v,true),500);
 validateRows(m.planner,planKeys,v=>validEntry(v,true),2500);
 for(const k of kinds)if(m.planner.filter(x=>x.kind===k).length>500)fail();
 for(const r of [...m.resources,...m.planner])if(r.lesson_id!==null&&!lessons.has(r.lesson_id.toLowerCase()))fail();
 if(!Array.isArray(m.notes)||m.notes.length>2)fail();const slots=new Set();
 for(const n of m.notes){if(!keys(n,['slot','body_md'])||!['home','focus'].includes(n.slot)||slots.has(n.slot)||typeof n.body_md!=='string'||n.body_md.includes('\u0000')||enc.encode(n.body_md).length>262144)fail();slots.add(n.slot);}
 if(m.version>=3&&!validCategoryList(m.categories))fail();
 if(m.version>=2){if(m.notes.length!==0||!Array.isArray(m.history)||m.history.length>500)fail();const ids=new Set();const date=v=>typeof v==='string'&&v.length<=32&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(v)&&Number.isFinite(Date.parse(v));for(const n of m.history){if(!keys(n,['id','slot','body_md','revision','created_at','updated_at'])||typeof n.id!=='string'||!ID.test(n.id)||ids.has(n.id.toLowerCase())||!['home','focus'].includes(n.slot)||typeof n.body_md!=='string'||!n.body_md.trim()||n.body_md.includes('\u0000')||enc.encode(n.body_md).length>262144||!revision(n.revision)||!(n.created_at===null||date(n.created_at))||!date(n.updated_at))fail();ids.add(n.id.toLowerCase());}}
 if(!Array.isArray(m.files)||m.files.length>ATTACHMENT_LIMITS.ownerFiles||zip.size!==m.files.length+1)fail();
 let size=0;const seen=new Set();
 for(const f of m.files){
  if(!keys(f,['id','resource_id','filename','media_type','size_bytes','state'])||typeof f.id!=='string'||!ID.test(f.id)||seen.has(f.id.toLowerCase())||typeof f.resource_id!=='string'||!resources.has(f.resource_id.toLowerCase())||f.state!=='ready'||!(isActiveAttachmentType(f.media_type)||m.version===4&&f.media_type===PPTX_MEDIA_TYPE)||!validAttachmentName(f.filename)||!Number.isSafeInteger(f.size_bytes)||f.size_bytes<1||f.size_bytes>ATTACHMENT_LIMITS.fileBytes)fail();
  seen.add(f.id.toLowerCase());size+=f.size_bytes;if(size>ATTACHMENT_LIMITS.ownerBytes)fail();
  const e=zip.get('files/'+f.id);if(!e||e.size!==f.size_bytes)fail();
  const bytes=await e.read();
  if(f.media_type===PPTX_MEDIA_TYPE){
   if(!validatePptx||!f.filename.toLowerCase().endsWith('.pptx'))fail();
   // The callback is a candidate screen, never a permission to restore.
   await validatePptx(bytes);
  }else if(detectType(bytes)!==f.media_type)fail();
 }
 return m;
}
export function checkCapacity(m,i){
 const sizes=(xs)=>xs.reduce((a,x)=>a+x.size_bytes,0);
 if(i.lessons.length+m.lessons.length>500||i.resources.length+m.resources.length>500||i.files.length+m.files.length>ATTACHMENT_LIMITS.ownerFiles||sizes(i.files)+sizes(m.files)>ATTACHMENT_LIMITS.ownerBytes)throw Error('restore_quota');
 if((i.history?.length||0)+(m.history?.length||0)+m.notes.filter(n=>n.body_md.trim()).length>500)throw Error('restore_quota');
 for(const k of kinds)if(i.planner.filter(x=>x.kind===k).length+m.planner.filter(x=>x.kind===k).length>500)throw Error('restore_quota');
}

// Import only options, never the source account or its revision. Existing target names keep their order.
export function planCategoryRestore(m,current){
 if(![3,4].includes(m.version))return null;
 if(!validCategoryList(m.categories)||!validCategoryUpdate(current))fail();
 const names=[...new Set([...current.names,...m.categories])];
 if(names.length>CATEGORY_LIMIT)throw Error('restore_category_quota');
 // A revision-zero catalogue is inferred from current documents. Freeze its merged options
 // before importing documents so archived legacy labels do not silently become new options.
 return current.revision===0||names.length!==current.names.length?{names,revision:current.revision}:null;
}
