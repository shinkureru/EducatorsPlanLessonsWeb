import {demo,ApiError} from './lessonApi';
import {publicDemo} from './demoMode';
import {sampleNote} from './demoSamples';
import type {Draft} from './lessonApi';
import type {Resource,Attachment} from './resourceApi';
import type {Entry} from './plannerApi';
export type Slot='home'|'focus';
export type Note={body_md:string;revision:number};
type Ref={id:string;revision:number};
export type Inventory={lessons:Ref[];resources:(Ref&Pick<Resource,'kind'|'lesson_id'>)[];planner:(Ref&Pick<Entry,'kind'|'lesson_id'>)[];files:(Attachment&{resource_id:string|null})[];notes:{slot:Slot;revision:number}[]};
const local:Record<Slot,Note>={home:publicDemo?{body_md:sampleNote,revision:1}:{body_md:'',revision:0},focus:{body_md:'',revision:0}};
async function call<T>(p:string,m='GET',body?:unknown):Promise<T>{
 const r=await fetch('/api/'+p,{method:m,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000),...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
 if(!r.headers.get('content-type')?.includes('application/json'))throw new ApiError(r.status,'connection_unconfirmed');const d=await r.json();if(!r.ok)throw new ApiError(r.status,d.error||'request_failed');return d;
}
export const workspaceApi={
 async note(slot:Slot):Promise<Note>{return demo?{...local[slot]}:(await call<{note:Note}>('notes/'+slot)).note;},
 async save(slot:Slot,n:Note):Promise<Note>{if(!demo)return (await call<{note:Note}>('notes/'+slot,'PUT',n)).note;if(local[slot].revision!==n.revision)throw new ApiError(409,'revision_conflict');local[slot]={body_md:n.body_md,revision:n.revision+1};return {...local[slot]};},
 async inventory():Promise<Inventory>{if(demo)throw new ApiError(403,'demo_only');return call('inventory');}
};
export type Backup={format:'lesson-studio';version:1;createdAt:string;lessons:Draft[];resources:Resource[];planner:Entry[];files:(Attachment&{resource_id:string})[];notes:{slot:Slot;body_md:string}[]};
