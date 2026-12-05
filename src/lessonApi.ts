export type Draft={id:string;title_md:string;body_md:string;category_md:string;tags_md:string;revision:number};
export type Lesson=Draft&{created_at:string;updated_at:string};
export type Summary=Omit<Lesson,'body_md'>;
export type Filters={q:string;category:string;tag:string;page:number};
export class ApiError extends Error{constructor(public status:number,public code:string){super(code);}}
import {demo,publicDemo} from './demoMode';
import {sampleLesson} from './demoSamples';
export {demo};
const records=new Map<string,Lesson>();
const now=()=>new Date().toISOString();
if(publicDemo)records.set(sampleLesson.id,{...sampleLesson,created_at:now(),updated_at:now()});
async function call<T>(path:string,method='GET',body?:unknown):Promise<T>{
 const ac=new AbortController();const timer=setTimeout(()=>ac.abort(),12000);
 try{const res=await fetch('/api/lessons'+path,{method,credentials:'same-origin',cache:'no-store',redirect:'error',signal:ac.signal,...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 if(!res.headers.get('content-type')?.includes('application/json'))throw new ApiError(res.status,'connection_unconfirmed');
 const data=await res.json();if(!res.ok)throw new ApiError(res.status,data.error||'request_failed');return data;
 }finally{clearTimeout(timer);}
}
export const lessonApi={
 async list(f:Filters):Promise<{items:Summary[];hasMore:boolean}>{
  if(!demo)return call('?'+new URLSearchParams({q:f.q,category:f.category,tag:f.tag,page:String(f.page)}));
  const found=[...records.values()].filter(x=>[x.title_md,x.body_md,x.category_md,x.tags_md].join('\n').toLowerCase().includes(f.q.toLowerCase())&&(!f.category||x.category_md===f.category)&&(!f.tag||x.tags_md.toLowerCase().includes(f.tag.toLowerCase()))).sort((a,b)=>b.updated_at.localeCompare(a.updated_at));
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
