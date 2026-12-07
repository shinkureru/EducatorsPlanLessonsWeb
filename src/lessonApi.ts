import {splitTags} from './lib/tags.mjs';
export type Draft={id:string;title_md:string;body_md:string;category_md:string;tags_md:string;revision:number};
export type Lesson=Draft&{created_at:string;updated_at:string};
export type Summary=Omit<Lesson,'body_md'>;
export type Filters={q:string;category:string;tag:string;page:number};
import {ApiError,jsonRequest} from './apiClient';
export {ApiError};
import {demo,publicDemo} from './demoMode';
import {sampleLesson,sampleExtraLesson} from './demoSamples';
export {demo};
const records=new Map<string,Lesson>();
const now=()=>new Date().toISOString();
if(publicDemo){records.set(sampleLesson.id,{...sampleLesson,created_at:now(),updated_at:now()});records.set(sampleExtraLesson.id,{...sampleExtraLesson,created_at:'2026-11-25T08:00:00Z',updated_at:'2026-11-26T08:00:00Z'});}
function call<T>(path:string,method='GET',body?:unknown,signal?:AbortSignal):Promise<T>{return jsonRequest<T>('/api/lessons'+path,method,body===undefined?undefined:JSON.stringify(body),body===undefined?undefined:{'Content-Type':'application/json'},12000,signal);}

export const lessonApi={
 async list(f:Filters,signal?:AbortSignal,exactCategory:string|null=null,exactTag:string|null=null):Promise<{items:Summary[];hasMore:boolean}>{
  if(!demo)return call('?'+new URLSearchParams({q:f.q,category:f.category,tag:f.tag,page:String(f.page),...(exactCategory===null?{}:{exactCategory}),...(exactTag===null?{}:{exactTag})}),'GET',undefined,signal);
  const found=[...records.values()].filter(x=>[x.title_md,x.body_md,x.category_md,x.tags_md].join('\n').toLowerCase().includes(f.q.toLowerCase())&&(exactCategory===null||x.category_md===exactCategory)&&(exactTag===null||splitTags(x.tags_md).includes(exactTag))&&(!f.category||x.category_md===f.category)&&(!f.tag||x.tags_md.toLowerCase().includes(f.tag.toLowerCase()))).sort((a,b)=>b.updated_at.localeCompare(a.updated_at));
  return {items:found.slice((f.page-1)*30,f.page*30).map(({body_md:_,...x})=>x),hasMore:found.length>f.page*30};
 },
 async get(id:string):Promise<Lesson>{if(!demo)return (await call<{lesson:Lesson}>('/'+id)).lesson;const l=records.get(id);if(!l)throw new ApiError(404,'not_found');return {...l};},
 async save(d:Draft):Promise<Lesson>{
  const {id,revision,title_md,body_md,category_md,tags_md}=d;
  const fields={title_md,body_md,category_md,tags_md};
  if(!demo)return (await call<{lesson:Lesson}>(revision?'/'+id:'',revision?'PUT':'POST',revision?{...fields,revision}:{...fields,id})).lesson;
  const prior=records.get(id);if(prior&&!revision&&Object.entries(fields).every(([k,v])=>prior[k as keyof Lesson]===v))return {...prior};if((prior?.revision||0)!==revision)throw new ApiError(409,'revision_conflict');
  const l={...d,revision:revision+1,created_at:prior?.created_at||now(),updated_at:now()};records.set(id,l);return {...l};
 },
 async remove(d:Draft):Promise<void>{if(!demo){await call('/'+d.id,'DELETE',{revision:d.revision});return;}if(records.get(d.id)?.revision!==d.revision)throw new ApiError(409,'revision_conflict');records.delete(d.id);}
};
// Demo-only metadata snapshot, from the same mutable records used by the editor.
export function demoLessonAnalytics(){if(!demo)throw Error('demo_only');return [...records.values()].map(r=>({kind:'lesson',id:r.id,category:r.category_md,tags:r.tags_md,created_at:r.created_at}));}
