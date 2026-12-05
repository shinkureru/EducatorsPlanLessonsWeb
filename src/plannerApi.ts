import {demo,ApiError} from './lessonApi';
import {publicDemo} from './demoMode';
import {sampleLessonId} from './demoSamples';
import {todayLocal} from './lib/calendar.mjs';
export type Kind='calendar'|'template'|'worksheet'|'idea'|'reflection';
export type Entry={id:string;kind:Kind;title_md:string;body_md:string;category_md:string;tags_md:string;scheduled_date:string|null;start_time:string|null;end_time:string|null;status:'planned'|'done';lesson_id:string|null;revision:number};
export type EntrySummary=Omit<Entry,'body_md'>;
export const plannerPages:{kind:Kind;path:string;label:string;starter:string}[]=[
 {kind:'calendar',path:'/calendar',label:'課程',starter:'## 課程安排\n\n## 備課事項'},
 {kind:'template',path:'/templates',label:'範本',starter:'## 教學目標\n\n## 教材準備\n\n## 課堂流程\n\n## 成果檢核\n\n## 課後反思'},
 {kind:'worksheet',path:'/worksheets',label:'學習單／活動',starter:'## 活動目標\n\n## 引導問題\n\n## 練習任務\n\n## 教師備註'},
 {kind:'idea',path:'/ideas',label:'靈感／提示詞',starter:'## 使用情境\n\n## GPT 提示詞\n\n## 延伸想法'},
 {kind:'reflection',path:'/reflection',label:'教學反思',starter:'## 課程觀察\n\n## 有效的教學方法\n\n## 待改善事項\n\n## 下次調整（不記錄學生個資）'}
];
const mem=new Map<string,Entry>();
if(publicDemo)plannerPages.forEach((p,i)=>{const id='00000000-0000-4000-8000-00000000030'+(i+1);mem.set(id,{id,kind:p.kind,title_md:p.label+'示範',body_md:p.starter+'\n\n以短片故事為例，設計引導提問與寫作練習。',category_md:'國語',tags_md:'展示資料',scheduled_date:p.kind==='calendar'?todayLocal():null,start_time:p.kind==='calendar'?'09:00':null,end_time:p.kind==='calendar'?'09:40':null,status:'planned',lesson_id:sampleLessonId,revision:1});});
async function call<T>(p:string,m='GET',body?:unknown):Promise<T>{
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),15000);
 try{const r=await fetch('/api/planner'+p,{method:m,credentials:'same-origin',redirect:'error',cache:'no-store',signal:ac.signal,...(body!==undefined?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});if(!r.headers.get('content-type')?.includes('application/json'))throw new ApiError(r.status,'connection_unconfirmed');const data=await r.json();if(!r.ok)throw new ApiError(r.status,data.error||'request_failed');return data;}finally{clearTimeout(timer);}
}
function summary(e:Entry):EntrySummary{const {body_md:_,...s}=e;return s;}
export const plannerApi={
 async list(kind:Kind,q:string,page:number,range?:{from:string;to:string}):Promise<{items:EntrySummary[];hasMore:boolean}>{
  if(!demo)return call('?'+new URLSearchParams({kind,q,page:String(page),...(range||{})}));
  const r=[...mem.values()].filter(e=>e.kind===kind&&(!range||e.scheduled_date!==null&&e.scheduled_date>=range.from&&e.scheduled_date<=range.to)&&(!q||[e.title_md,e.body_md,e.category_md,e.tags_md].join('\n').toLowerCase().includes(q.toLowerCase()))).reverse();
  return {items:(range?r:r.slice((page-1)*30,page*30)).map(summary),hasMore:!range&&r.length>page*30};
 },
 async get(id:string):Promise<Entry>{if(!demo)return (await call<{entry:Entry}>('/'+id)).entry;const e=mem.get(id);if(!e)throw new ApiError(404,'not_found');return {...e};},
 async save(e:Entry):Promise<Entry>{
  const {id,kind,title_md,body_md,category_md,tags_md,scheduled_date,start_time,end_time,status,lesson_id,revision}=e;
  const v={kind,title_md,body_md,category_md,tags_md,scheduled_date,start_time,end_time,status,lesson_id};
  if(!demo)return (await call<{entry:Entry}>(revision?'/'+id:'',revision?'PUT':'POST',revision?{...v,revision}:{...v,id})).entry;
  const old=mem.get(id);if((old?.revision||0)!==revision)throw new ApiError(409,'revision_conflict');const next={...v,id,revision:revision+1};mem.set(id,next);return {...next};
 },
 async remove(e:Entry){if(!demo){await call('/'+e.id,'DELETE',{revision:e.revision});return;}if(mem.get(e.id)?.revision!==e.revision)throw new ApiError(409,'revision_conflict');mem.delete(e.id);}
};
