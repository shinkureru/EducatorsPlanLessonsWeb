import {PLANNER_FIELDS,pickFields} from './lib/documentFields.mjs';
import {revisionedSave,revisionedRemove,exactListQuery} from './lib/documentRequests.mjs';
import {splitTags} from './lib/tags.mjs';
import {jsonBodyRequest} from './apiClient';
import {ApiError,demoLessonAnalytics} from './lessonApi';
import {demoCourseLinks} from './lib/courseCoverage.mjs';
import {publicDemo} from './demoMode';
import {sampleLessonId,samplePlanner} from './demoSamples';
import {todayLocal} from './lib/calendar.mjs';
import type {Kind} from './features/planner/pages';
import {plannerPages} from './features/planner/pages';
export type {Kind} from './features/planner/pages';
export {plannerPages} from './features/planner/pages';
export type Entry={id:string;kind:Kind;title_md:string;body_md:string;category_md:string;tags_md:string;scheduled_date:string|null;start_time:string|null;end_time:string|null;status:'planned'|'done';lesson_id:string|null;revision:number};
export type EntrySummary=Omit<Entry,'body_md'>;
export type CourseFilter='total'|'unlinked'|'material'|'worksheet';
export type CourseScope={from:string;to:string;filter:CourseFilter};
// 示範資料僅存記憶體，重新整理後重設。
const mem=new Map<string,Entry>(),created=new Map<string,string>();
if(publicDemo)plannerPages.forEach((p,i)=>{const id='00000000-0000-4000-8000-00000000030'+(i+1),s=samplePlanner[p.kind];mem.set(id,{id,kind:p.kind,title_md:s.title,body_md:s.body,category_md:'高三國語文',tags_md:'專題閱讀\n展示資料',scheduled_date:p.kind==='calendar'?todayLocal():null,start_time:p.kind==='calendar'?'09:00':null,end_time:p.kind==='calendar'?'09:50':null,status:p.kind==='reflection'?'done':'planned',lesson_id:sampleLessonId,revision:2});created.set(id,new Date().toISOString());});
function call<T>(p:string,m='GET',body?:unknown,signal?:AbortSignal):Promise<T>{return jsonBodyRequest<T>('/api/planner'+p,m,body,15000,signal);}

function summary(e:Entry):EntrySummary{const {body_md:_,...s}=e;return s;}
// lessonId 選填精確關聯，工作空間使用分頁摘要，不讀取全部文件。
// 規劃文件的清單與版本化寫入；正式模式由固定 API 契約驗證。
export const plannerApi={
 async list(kind:Kind,q:string,page:number,range?:{from:string;to:string},signal?:AbortSignal,exactCategory:string|null=null,coverage?:CourseFilter,exactTag:string|null=null,lessonId:string|null=null):Promise<{items:EntrySummary[];hasMore:boolean}>{
  if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return call(exactListQuery({kind,q,page:String(page),...(range||{})},exactCategory,exactTag,{...(coverage?{coverage}:{}),...(lessonId===null?{}:{lessonId})}),'GET',undefined,signal);
  if(coverage&&range){const {demoResourceAnalytics}=await import('./resourceApi');signal?.throwIfAborted();const ids=new Set(demoCourseLinks([...demoLessonAnalytics(),...demoResourceAnalytics(),...demoPlannerAnalytics()],range).filter(r=>r[coverage]).map(r=>r.id));const items=[...mem.values()].filter(e=>ids.has(e.id)).map(summary);return {items,hasMore:false};}
  const r=[...mem.values()].filter(e=>e.kind===kind&&(lessonId===null||e.lesson_id===lessonId)&&(exactCategory===null||e.category_md===exactCategory)&&(exactTag===null||splitTags(e.tags_md).includes(exactTag))&&(!range||e.scheduled_date!==null&&e.scheduled_date>=range.from&&e.scheduled_date<=range.to)&&(!q||[e.title_md,e.body_md,e.category_md,e.tags_md].join('\n').toLowerCase().includes(q.toLowerCase()))).reverse();
  return {items:(range?r:r.slice((page-1)*30,page*30)).map(summary),hasMore:!range&&r.length>page*30};
 },
 async get(id:string):Promise<Entry>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await call<{entry:Entry}>('/'+id)).entry;const e=mem.get(id);if(!e)throw new ApiError(404,'not_found');return {...e};},
 async save(e:Entry):Promise<Entry>{
  const {id,revision}=e;const v=pickFields(e,PLANNER_FIELDS);
  if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await revisionedSave(call<{entry:Entry}>,id,revision,v)).entry;
  const old=mem.get(id);if((old?.revision||0)!==revision)throw new ApiError(409,'revision_conflict');const next={...v,id,revision:revision+1};mem.set(id,next);if(!old)created.set(id,new Date().toISOString());return {...next};
 },
 async remove(e:Entry){if(!(import.meta.env.DEV||import.meta.env.MODE==='demo')){await revisionedRemove(call,e.id,e.revision);return;}if(mem.get(e.id)?.revision!==e.revision)throw new ApiError(409,'revision_conflict');mem.delete(e.id);created.delete(e.id);}
};
export function demoPlannerAnalytics(){if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))throw Error('demo_only');return [...mem.values()].map(r=>({kind:r.kind,id:r.id,lesson_id:r.lesson_id,scheduled_date:r.scheduled_date,status:r.status,category:r.category_md,tags:r.tags_md,created_at:created.get(r.id)??null}));}
