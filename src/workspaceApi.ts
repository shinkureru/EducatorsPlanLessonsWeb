import {jsonBodyRequest,ApiError} from './apiClient';
import {publicDemo} from './demoMode';
import {sampleNote,sampleQuickNote} from './demoSamples';
import type {Draft} from './lessonApi';
import type {Resource,Attachment} from './resourceApi';
import type {Entry} from './plannerApi';
// 筆記、歷史與庫存資料契約；備份只處理已儲存資料。
export type Slot='home'|'focus';
export type Note={body_md:string;revision:number};
export type HistoryNote={id:string;slot:Slot;body_md:string;revision:number;created_at:string|null;updated_at:string};
export type HistorySummary=Omit<HistoryNote,'body_md'>&{excerpt:string};
type Ref={id:string;revision:number};
export type Inventory={lessons:Ref[];resources:(Ref&Pick<Resource,'kind'|'lesson_id'>)[];planner:(Ref&Pick<Entry,'kind'|'lesson_id'>)[];files:(Attachment&{resource_id:string|null})[];notes:{slot:Slot;revision:number}[];history:Ref[]};
const local:Record<Slot,Note>={home:publicDemo?{body_md:sampleNote,revision:1}:{body_md:'',revision:0},focus:{body_md:'',revision:0}};
function call<T>(p:string,m='GET',body?:unknown,signal?:AbortSignal):Promise<T>{return jsonBodyRequest<T>('/api/'+p,m,body,30000,signal);}

// Demo 歷史資料只存目前文件記憶體，不寫入雲端。
const history=new Map<string,HistoryNote>();
if(publicDemo){const id='00000000-0000-4000-8000-000000000401',now=new Date().toISOString();history.set(id,{id,slot:'home',body_md:sampleNote,revision:2,created_at:now,updated_at:now});const quick='00000000-0000-4000-8000-000000000402';history.set(quick,{id:quick,slot:'focus',body_md:sampleQuickNote,revision:1,created_at:'2026-11-26T08:00:00Z',updated_at:'2026-11-26T08:00:00Z'});}
// 正式操作由已驗證的 API 處理；Demo 保留原本筆記版本與配額規則。
export const workspaceApi={
 async listHistory(slot:Slot|'',q:string,page:number,signal?:AbortSignal):Promise<{items:HistorySummary[];hasMore:boolean}>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return call('notes/history?'+new URLSearchParams({slot,q,page:String(page)}),'GET',undefined,signal);const a=[...history.values()].filter(n=>(!slot||slot===n.slot)&&n.body_md.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.updated_at.localeCompare(a.updated_at)||b.id.localeCompare(a.id));return {items:a.slice((page-1)*20,page*20).map(({body_md,...n})=>({...n,excerpt:body_md.slice(0,200)})),hasMore:a.length>page*20};},
 async getHistory(id:string):Promise<HistoryNote>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await call<{note:HistoryNote}>('notes/history/'+id)).note;const n=history.get(id);if(!n)throw new ApiError(404,'not_found');return {...n};},
 async createHistory(n:{id:string;slot:Slot;body_md:string;created_at?:string|null}):Promise<HistoryNote>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await call<{note:HistoryNote}>('notes/history','POST',n)).note;const old=history.get(n.id);if(old){if(old.slot===n.slot&&old.body_md===n.body_md)return {...old};throw new ApiError(409,'note_conflict');}if(history.size>=500)throw new ApiError(409,'note_quota');const now=new Date().toISOString(),v={...n,created_at:n.created_at===undefined?now:n.created_at,updated_at:now,revision:1};history.set(n.id,v);return {...v};},
 async updateHistory(n:HistoryNote):Promise<HistoryNote>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await call<{note:HistoryNote}>('notes/history/'+n.id,'PUT',{body_md:n.body_md,revision:n.revision})).note;const old=history.get(n.id);if(!old||old.revision!==n.revision)throw new ApiError(409,'revision_conflict');const v={...old,body_md:n.body_md,revision:n.revision+1,updated_at:new Date().toISOString()};history.set(n.id,v);return {...v};},
 async removeHistory(n:HistoryNote):Promise<void>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo')){await call('notes/history/'+n.id,'DELETE',{revision:n.revision});return;}if(history.get(n.id)?.revision!==n.revision)throw new ApiError(409,'revision_conflict');history.delete(n.id);},

 async note(slot:Slot):Promise<Note>{return (import.meta.env.DEV||import.meta.env.MODE==='demo')?{...local[slot]}:(await call<{note:Note}>('notes/'+slot)).note;},
 async save(slot:Slot,n:Note):Promise<Note>{if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))return (await call<{note:Note}>('notes/'+slot,'PUT',n)).note;if(local[slot].revision!==n.revision)throw new ApiError(409,'revision_conflict');local[slot]={body_md:n.body_md,revision:n.revision+1};return {...local[slot]};},
 async inventory():Promise<Inventory>{if(import.meta.env.DEV||import.meta.env.MODE==='demo')throw new ApiError(403,'demo_only');return call('inventory');}
};
export type TopicReview={resourceId:string;ruleVersion:string;sourceKey:string;topics:string[];revision:number};
export type Backup={format:'lesson-studio';version:1|2|3|4|5;topicReviews?:TopicReview[];createdAt:string;lessons:Draft[];resources:Resource[];planner:Entry[];files:(Attachment&{resource_id:string})[];notes:{slot:Slot;body_md:string}[];history?:HistoryNote[];categories?:string[]};
export function demoNoteAnalytics(){if(!(import.meta.env.DEV||import.meta.env.MODE==='demo'))throw Error('demo_only');return [...history.values()].map(r=>({kind:'note',category:null,created_at:r.created_at}));}
