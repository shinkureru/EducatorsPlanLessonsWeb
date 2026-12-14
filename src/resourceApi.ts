import {RESOURCE_FIELDS,pickFields} from './lib/documentFields.mjs';
import {revisionedSave,revisionedRemove,exactListQuery} from './lib/documentRequests.mjs';
import {ATTACHMENT_LIMITS,PPTX_MEDIA_TYPE,isActiveAttachmentType} from './lib/attachmentPolicy.mjs';
import {boundedOriginal,canDownloadOriginal} from './lib/attachmentDownload.mjs';
import {getConnection} from './connection';
import {downloadBlob} from './lib/download';
import {splitTags} from './lib/tags.mjs';
import {jsonRequest,jsonBodyRequest,authenticatedFetch} from './apiClient';
import {boundedImage,canPreview,dimensions} from './lib/imagePreview.mjs';
import {demo,ApiError} from './lessonApi';
import {publicDemo} from './demoMode';
import {sampleLessonId,sampleResources} from './demoSamples';
// 教材資料契約：簡報是 material 的精確標籤檢視，不新增資料種類。
export type Kind='material'|'film';
export type Resource={id:string;kind:Kind;title_md:string;body_md:string;category_md:string;tags_md:string;url:string;favorite:number;lesson_id:string|null;revision:number};
export type ResourceSummary=Pick<Resource,'id'|'kind'|'title_md'|'category_md'|'tags_md'|'favorite'|'revision'>&{url?:string};
export type Attachment={id:string;filename:string;media_type:string;size_bytes:number;state:string};
// Demo 的資料與附件只存在目前文件記憶體中，重新整理即重置。
const created=new Map<string,string>();
const records=new Map<string,Resource>(),files=new Map<string,{resource:string;file:File;meta:Attachment}>();
if(publicDemo)sampleResources.forEach((s,i)=>{const id='00000000-0000-4000-8000-00000000020'+(i+1);records.set(id,{id,kind:s.kind,title_md:s.title,body_md:s.body,category_md:'高三國語文',tags_md:'專題閱讀\n示範教材'+(s.kind==='material'?'\n簡報':''),url:'',favorite:i===0?1:0,lesson_id:sampleLessonId,revision:2});created.set(id,new Date().toISOString());});
const seeded=new Map<string,Promise<void>>();
// 虛構附件延遲產生，同一筆資料共用進行中的工作。
async function seedAttachment(r:Resource){
 if(!publicDemo||!['00000000-0000-4000-8000-000000000201','00000000-0000-4000-8000-000000000202'].includes(r.id))return;
 let job=seeded.get(r.id);
 if(!job){job=(async()=>{const {makeDemoAttachment}=await import('./demoAttachments');const file=await makeDemoAttachment(r.kind);const id='00000000-0000-4000-8000-00000000050'+(r.kind==='material'?'1':'2');files.set(id,{resource:r.id,file,meta:{id,filename:file.name,media_type:file.type,size_bytes:file.size,state:'ready'}});})();seeded.set(r.id,job);}
 try{await job;}catch(e){seeded.delete(r.id);throw e;}
}
const max=ATTACHMENT_LIMITS.fileBytes;
function request<T>(path:string,method='GET',body?:BodyInit,headers?:Record<string,string>,signal?:AbortSignal):Promise<T>{return jsonRequest<T>('/api/'+path,method,body,headers,45000,signal);}

const j=<T>(p:string,m:string,b:unknown)=>jsonBodyRequest<T>('/api/resources'+p,m,b,45000);
export type AttachmentCapabilities={pptxUpload:boolean;pptxDownload:boolean;pptxAnalysis?:boolean};
// 以伺服器回傳能力控制原檔上傳與下載；未確認時不開放。
export async function attachmentCapabilities():Promise<AttachmentCapabilities>{
 if(import.meta.env.DEV||import.meta.env.MODE==='demo')return {pptxUpload:false,pptxDownload:false};
 try{const c=await request<AttachmentCapabilities>('attachment-capabilities');return {pptxUpload:c.pptxUpload===true&&c.pptxDownload===true,pptxDownload:c.pptxDownload===true,...(c.pptxAnalysis===true?{pptxAnalysis:true}:{})};}
 catch(e){if(e instanceof ApiError&&e.status===404)return {pptxUpload:false,pptxDownload:false};throw e;}
}
// 備份使用原始位元組預檢；不表示已授權私人簡報渲染。
export async function verifyPptxForBackup(bytes:Uint8Array){
 if(import.meta.env.DEV||import.meta.env.MODE==='demo')throw new ApiError(415,'unsupported_file');
 const r=await request<{valid:boolean}>('pptx/preflight','POST',new Blob([new Uint8Array(bytes)],{type:PPTX_MEDIA_TYPE}),{'Content-Type':PPTX_MEDIA_TYPE});
 if(r.valid!==true)throw new ApiError(415,'pptx_unsupported');
}
// 原檔讀取共用於下載及 ZIP 匯出；不渲染簡報。
// 驗證下載格式、長度、帳號狀態與取消訊號，不解析或渲染簡報。
export async function readAttachmentOriginal(f:Attachment):Promise<Blob>{
 if(import.meta.env.DEV||import.meta.env.MODE==='demo'){const item=files.get(f.id);if(!item||item.file.size!==f.size_bytes||item.file.type!==f.media_type)throw Error('attachment_size_mismatch');return item.file;}
 if(!canDownloadOriginal(f))throw Error('attachment_download_failed');
 const signal=AbortSignal.timeout(45000);
 const r=await authenticatedFetch('/api/files/'+f.id,{signal});
 const blob=await boundedOriginal(r,f);
 signal.throwIfAborted();
 if(getConnection().kind!=='ready')throw Error('connection_unconfirmed');
 return blob;
}
// 各操作依建置環境選擇記憶體或正式 API；正式寫入沿用版本與權限檢查。
export const resourceApi={
 // 上課時可選用 sources 取得已關聯來源，其他清單維持原摘要，不讀正文。
 async list(kind:Kind,q:string,favorite:boolean,page:number,signal?:AbortSignal,exactCategory:string|null=null,exactTag:string|null=null,lessonId:string|null=null,sources=false):Promise<{items:ResourceSummary[];hasMore:boolean}>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return request('resources'+exactListQuery({kind,q,favorite:favorite?'1':'0',page:String(page)},exactCategory,exactTag,{...(lessonId===null?{}:{lessonId}),...(sources?{sources:'1'}:{})}),'GET',undefined,undefined,signal);const r=[...records.values()].filter(x=>x.kind===kind&&(lessonId===null||x.lesson_id===lessonId)&&(exactCategory===null||x.category_md===exactCategory)&&(exactTag===null||splitTags(x.tags_md).includes(exactTag))&&(!favorite||x.favorite===1)&&[x.title_md,x.body_md,x.category_md,x.tags_md].join('\n').toLowerCase().includes(q.toLowerCase())).reverse();return {items:r.slice((page-1)*30,page*30).map(({body_md,lesson_id,url,...item})=>sources&&lessonId?{...item,url}:item),hasMore:r.length>page*30};},
 async get(id:string):Promise<{resource:Resource;files:Attachment[]}>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return request('resources/'+id);const r=records.get(id);if(!r)throw new ApiError(404,'not_found');await seedAttachment(r);return {resource:{...r},files:[...files.values()].filter(f=>f.resource===id).map(f=>f.meta)};},
 async save(r:Resource):Promise<Resource>{const {id,revision}=r;const data=pickFields(r,RESOURCE_FIELDS);if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await revisionedSave(j<{resource:Resource}>,id,revision,data)).resource;const prior=records.get(id);if(prior&&prior.revision!==revision)throw new ApiError(409,'revision_conflict');const n={...r,revision:revision+1};records.set(id,n);if(!prior)created.set(id,new Date().toISOString());return n;},
 async remove(r:Resource){if(!(import.meta.env.DEV||import.meta.env.MODE==='demo')){await revisionedRemove(j,r.id,r.revision);return;}if([...files.values()].some(f=>f.resource===r.id))throw new ApiError(409,'attachments_or_revision_conflict');records.delete(r.id);created.delete(r.id);},
 async upload(id:string,f:File):Promise<Attachment>{if(!isActiveAttachmentType(f.type)&&!(f.type===PPTX_MEDIA_TYPE&&import.meta.env.MODE!=='demo'&&!demo&&(await attachmentCapabilities()).pptxUpload))throw new ApiError(415,'unsupported_file');if(f.size>max)throw new Error('file_too_large');if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await request<{file:Attachment}>('files/'+id,'POST',f,{'Content-Type':f.type,'X-File-Name':encodeURIComponent(f.name)})).file;const meta={id:crypto.randomUUID(),filename:f.name,media_type:f.type,size_bytes:f.size,state:'ready'};files.set(meta.id,{resource:id,file:f,meta});return meta;},
 async deleteFile(id:string){if(!(import.meta.env.DEV||import.meta.env.MODE==='demo')){await request('files/'+id,'DELETE');return;}files.delete(id);},
 async previewBlob(f:Attachment,signal:AbortSignal):Promise<Blob>{if(!canPreview(f))throw Error('preview_unavailable');if(import.meta.env.DEV||import.meta.env.MODE==='demo'){const item=files.get(f.id);if(!item||item.file.size!==f.size_bytes||item.file.type!==f.media_type)throw Error('missing');return item.file;}const r=await authenticatedFetch('/api/files/'+f.id,{signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});return boundedImage(r,f);},
 async download(f:Attachment){downloadBlob(await readAttachmentOriginal(f),f.filename);}
};
// 上傳前保留 PPTX/PDF 原始內容，圖片才按條件縮小及轉檔。
export async function prepareImage(f:File,keep:boolean):Promise<File>{
 if(import.meta.env.MODE!=='demo'&&(f.type===PPTX_MEDIA_TYPE||/\.pptx$/i.test(f.name)&&(!f.type||f.type==='application/octet-stream'))){
  if(demo||!(await attachmentCapabilities()).pptxUpload||!/\.pptx$/i.test(f.name))throw new ApiError(415,'unsupported_file');
  if(f.size<1||f.size>max)throw Error('file_too_large');
  return f.type===PPTX_MEDIA_TYPE?f:new File([f],f.name,{type:PPTX_MEDIA_TYPE,lastModified:f.lastModified});
 }
 if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(f.type)||f.size>20*1024*1024)throw new Error('unsupported');
 if(f.type==='application/pdf')return f;
 const dim=dimensions(new Uint8Array(await f.arrayBuffer()),f.type);if(!dim||dim.some(x=>!Number.isInteger(x)||x<1||x>16384)||dim[0]*dim[1]>40000000)throw Error('image_dimensions');
 if(keep)return f;
 const image=await createImageBitmap(f);try{if(image.width*image.height>40000000)throw new Error('image_too_large');const scale=Math.min(1,1920/Math.max(image.width,image.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));const ctx=canvas.getContext('2d');if(!ctx)throw new Error('canvas');ctx.drawImage(image,0,0,canvas.width,canvas.height);const b=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',.86));return b&&b.type==='image/webp'&&b.size<f.size?new File([b],f.name.replace(/\.[^.]+$/,'')+'.webp',{type:b.type}):f;}finally{image.close();}
}
// 統計取自相同資料集合，不因簡報庫視圖而重複計數。
export function demoResourceAnalytics(){if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))throw Error('demo_only');return [...records.values()].map(r=>({kind:r.kind,lesson_id:r.lesson_id,category:r.category_md,tags:r.tags_md,created_at:created.get(r.id)??null}));}
