import {demo,ApiError} from './lessonApi';
import {publicDemo} from './demoMode';
import {sampleLessonId} from './demoSamples';
export type Kind='material'|'film';
export type Resource={id:string;kind:Kind;title_md:string;body_md:string;category_md:string;tags_md:string;url:string;favorite:number;lesson_id:string|null;revision:number};
export type ResourceSummary=Pick<Resource,'id'|'kind'|'title_md'|'category_md'|'tags_md'|'favorite'|'revision'>;
export type Attachment={id:string;filename:string;media_type:string;size_bytes:number;state:string};
const records=new Map<string,Resource>(),files=new Map<string,{resource:string;file:File;meta:Attachment}>();
if(publicDemo){for(const [i,kind,title,body] of [[1,'material','故事結構練習素材','## 教材說明\n\n觀察故事人物、事件與轉折。\n\n- 開端\n- 發展\n- 結局'],[2,'film','短片觀察與作文練習','## 引導提問\n\n如果主角做出不同選擇，結局會改變嗎？\n\n## 作文題目\n\n那次勇敢的決定']] as const){const id='00000000-0000-4000-8000-00000000020'+i;records.set(id,{id,kind,title_md:title,body_md:body,category_md:'國語',tags_md:'示範教材',url:'',favorite:0,lesson_id:sampleLessonId,revision:1});}}
const max=10*1024*1024;
async function request<T>(path:string,method='GET',body?:BodyInit,headers?:Record<string,string>):Promise<T>{
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),45000);
 try{const r=await fetch('/api/'+path,{method,body,headers,signal:ac.signal,credentials:'same-origin',redirect:'error',cache:'no-store'});if(!r.headers.get('content-type')?.includes('application/json'))throw new ApiError(r.status,'connection_unconfirmed');const data=await r.json();if(!r.ok)throw new ApiError(r.status,data.error||'request_failed');return data;}finally{clearTimeout(timer);}
}
const j=<T>(p:string,m:string,b:unknown)=>request<T>(p,m,JSON.stringify(b),{'Content-Type':'application/json'});
export const resourceApi={
 async list(kind:Kind,q:string,favorite:boolean,page:number):Promise<{items:ResourceSummary[];hasMore:boolean}>{if(!demo)return request('resources?'+new URLSearchParams({kind,q,favorite:favorite?'1':'0',page:String(page)}));const r=[...records.values()].filter(x=>x.kind===kind&&(!favorite||x.favorite===1)&&[x.title_md,x.body_md,x.category_md,x.tags_md].join('\n').toLowerCase().includes(q.toLowerCase())).reverse();return {items:r.slice((page-1)*30,page*30),hasMore:r.length>page*30};},
 async get(id:string):Promise<{resource:Resource;files:Attachment[]}>{if(!demo)return request('resources/'+id);const r=records.get(id);if(!r)throw new ApiError(404,'not_found');return {resource:{...r},files:[...files.values()].filter(f=>f.resource===id).map(f=>f.meta)};},
 async save(r:Resource):Promise<Resource>{const {id,revision,kind,title_md,body_md,category_md,tags_md,url,favorite,lesson_id}=r;const data={kind,title_md,body_md,category_md,tags_md,url,favorite,lesson_id};if(!demo)return (await j<{resource:Resource}>('resources'+(revision?'/'+id:''),revision?'PUT':'POST',revision?{...data,revision}:{...data,id})).resource;const prior=records.get(id);if(prior&&prior.revision!==revision)throw new ApiError(409,'revision_conflict');const n={...r,revision:revision+1};records.set(id,n);return n;},
 async remove(r:Resource){if(!demo){await j('resources/'+r.id,'DELETE',{revision:r.revision});return;}if([...files.values()].some(f=>f.resource===r.id))throw new ApiError(409,'attachments_or_revision_conflict');records.delete(r.id);},
 async upload(id:string,f:File):Promise<Attachment>{if(f.size>max)throw new Error('file_too_large');if(!demo)return (await request<{file:Attachment}>('files/'+id,'POST',f,{'Content-Type':f.type,'X-File-Name':encodeURIComponent(f.name)})).file;const meta={id:crypto.randomUUID(),filename:f.name,media_type:f.type,size_bytes:f.size,state:'ready'};files.set(meta.id,{resource:id,file:f,meta});return meta;},
 async deleteFile(id:string){if(!demo){await request('files/'+id,'DELETE');return;}files.delete(id);},
 async download(f:Attachment){let blob:Blob;if(demo){const data=files.get(f.id);if(!data)throw new Error('missing');blob=data.file;}else{const r=await fetch('/api/files/'+f.id,{credentials:'same-origin',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(45000)});if(!r.ok||r.headers.get('content-type')!==f.media_type)throw new Error('download_failed');blob=await r.blob();}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=f.filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
};
export async function prepareImage(f:File,keep:boolean):Promise<File>{
 if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(f.type)||f.size>20*1024*1024)throw new Error('unsupported');
 if(keep||f.type==='application/pdf')return f;
 const image=await createImageBitmap(f);try{if(image.width*image.height>40000000)throw new Error('image_too_large');const scale=Math.min(1,1920/Math.max(image.width,image.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));const ctx=canvas.getContext('2d');if(!ctx)throw new Error('canvas');ctx.drawImage(image,0,0,canvas.width,canvas.height);const b=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',.86));return b&&b.type==='image/webp'&&b.size<f.size?new File([b],f.name.replace(/\.[^.]+$/,'')+'.webp',{type:b.type}):f;}finally{image.close();}
}
