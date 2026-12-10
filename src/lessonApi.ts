import {revisionedSave,revisionedRemove,exactListQuery} from './lib/documentRequests.mjs';
import {splitTags} from './lib/tags.mjs';
// 教案草稿與已儲存資料型別；revision 用於避免舊版本覆蓋新資料。
export type Draft={id:string;title_md:string;body_md:string;category_md:string;tags_md:string;revision:number};
export type Lesson=Draft&{created_at:string;updated_at:string};
export type Summary=Omit<Lesson,'body_md'>;
export type Filters={q:string;category:string;tag:string;page:number};
import {ApiError,jsonBodyRequest} from './apiClient';
export {ApiError};
import {demo,publicDemo} from './demoMode';
import {sampleLesson,sampleExtraLesson} from './demoSamples';
export {demo};
// 本機與 Demo 記憶體資料，不寫入私人雲端。
const records=new Map<string,Lesson>();
const now=()=>new Date().toISOString();
if(publicDemo){records.set(sampleLesson.id,{...sampleLesson,created_at:now(),updated_at:now()});records.set(sampleExtraLesson.id,{...sampleExtraLesson,created_at:'2026-11-25T08:00:00Z',updated_at:'2026-11-26T08:00:00Z'});}
function call<T>(path:string,method='GET',body?:unknown,signal?:AbortSignal):Promise<T>{return jsonBodyRequest<T>('/api/lessons'+path,method,body,12000,signal);}

// 教案的清單、讀取、儲存及刪除共用資料請求與版本契約。
export const lessonApi={
 async list(f:Filters,signal?:AbortSignal,exactCategory:string|null=null,exactTag:string|null=null):Promise<{items:Summary[];hasMore:boolean}>{
  if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return call(exactListQuery({q:f.q,category:f.category,tag:f.tag,page:String(f.page)},exactCategory,exactTag),'GET',undefined,signal);
  const found=[...records.values()].filter(x=>[x.title_md,x.body_md,x.category_md,x.tags_md].join('\n').toLowerCase().includes(f.q.toLowerCase())&&(exactCategory===null||x.category_md===exactCategory)&&(exactTag===null||splitTags(x.tags_md).includes(exactTag))&&(!f.category||x.category_md===f.category)&&(!f.tag||x.tags_md.toLowerCase().includes(f.tag.toLowerCase()))).sort((a,b)=>b.updated_at.localeCompare(a.updated_at));
  return {items:found.slice((f.page-1)*30,f.page*30).map(({body_md:_,...x})=>x),hasMore:found.length>f.page*30};
 },
 async get(id:string):Promise<Lesson>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await call<{lesson:Lesson}>('/'+id)).lesson;const l=records.get(id);if(!l)throw new ApiError(404,'not_found');return {...l};},
 async save(d:Draft):Promise<Lesson>{
  const {id,revision,title_md,body_md,category_md,tags_md}=d;
  const fields={title_md,body_md,category_md,tags_md};
  if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await revisionedSave(call<{lesson:Lesson}>,id,revision,fields)).lesson;
  const prior=records.get(id);if(prior&&!revision&&Object.entries(fields).every(([k,v])=>prior[k as keyof Lesson]===v))return {...prior};if((prior?.revision||0)!==revision)throw new ApiError(409,'revision_conflict');
  const l={...d,revision:revision+1,created_at:prior?.created_at||now(),updated_at:now()};records.set(id,l);return {...l};
 },
 async remove(d:Draft):Promise<void>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo')){await revisionedRemove(call,d.id,d.revision);return;}if(records.get(d.id)?.revision!==d.revision)throw new ApiError(409,'revision_conflict');records.delete(d.id);}
};
// Demo-only metadata snapshot, from the same mutable records used by the editor.
// 統計使用目前已儲存的教案快照，而非固定畫面數字。
export function demoLessonAnalytics(){if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))throw Error('demo_only');return [...records.values()].map(r=>({kind:'lesson',id:r.id,category:r.category_md,tags:r.tags_md,created_at:r.created_at}));}
