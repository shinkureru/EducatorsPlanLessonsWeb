import {useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import {Skeleton} from '../LoadingFeedback';
import type {Summary} from '../lessonApi';
import {getCategories,categoryEvent} from '../features/settings/categoryCatalog';
// 純文字欄位以 UTF-8 位元組限制長度，不引入 Markdown 工具列。
export function PlainField({value,onChange,label,maxBytes,notify,rows=1}:{value:string;onChange:(v:string)=>void;label:string;maxBytes:number;notify:(s:string,kind?:'success'|'error'|'info')=>void;rows?:number}){
 return <textarea className="plain-field" rows={rows} aria-label={label} value={value} onChange={e=>{const next=e.target.value;if(new TextEncoder().encode(next).length>maxBytes){notify('內容超過 '+maxBytes+' bytes 上限','error');return;}onChange(next);}} placeholder={label}/>;
}
// 只在編輯器啟用時讀取分類，保留既有分類並允許重試。
export function CategorySelect({value,onChange,active}:{value:string;onChange:(v:string)=>void;active:boolean}){
 const [names,setNames]=useState<string[]>([]),[loading,setLoading]=useState(true),[failed,setFailed]=useState(false),[refresh,setRefresh]=useState(0);
 useEffect(()=>{if(!active)return;const change=()=>setRefresh(n=>n+1);window.addEventListener(categoryEvent,change);return()=>window.removeEventListener(categoryEvent,change);},[active]);
 useEffect(()=>{if(!active)return;const ac=new AbortController();let live=true;setLoading(true);setFailed(false);void getCategories(ac.signal).then(v=>{if(live)setNames(v.names);}).catch(()=>{if(live)setFailed(true);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;ac.abort();};},[active,refresh]);
 return <div className="resource-control"><select aria-label="分類" aria-busy={loading} disabled={loading||failed} value={value} onChange={e=>onChange(e.target.value)}><option value="">未分類</option>{value&&!names.includes(value)&&<option value={value}>{value}（既有分類）</option>}{names.map(n=><option key={n} value={n}>{n}</option>)}</select>{loading?<small role="status">載入分類…（可繼續編輯正文）</small>:failed?<div><small role="status">無法載入分類，保留原分類。</small><button type="button" className="secondary" onClick={()=>setRefresh(n=>n+1)}>重試</button></div>:<small>於工作台設定管理分類</small>}</div>;
}

export function CategoryTags({active,category,tags,onCategory,onTags,notify,heading='標籤',label='標籤'}:{active:boolean;category:string;tags:string;onCategory:(v:string)=>void;onTags:(v:string)=>void;notify:(s:string,kind?:'success'|'error'|'info')=>void;heading?:string;label?:string}){
 return <div className="lesson-meta"><div className="compact-editor"><h3>分類</h3><CategorySelect active={active} value={category} onChange={onCategory}/></div><div className="compact-editor"><h3>{heading}</h3><PlainField value={tags} onChange={onTags} label={label} maxBytes={2048} notify={notify} rows={2}/><small>以換行、逗號或頓號分隔標籤</small></div></div>;
}

// 關聯教案以分頁選取；目前關聯不在這一批時仍保留其值。
export function LinkedLesson({value,onChange,busy,lessons,page,more,previous,next,error}:{value:string|null;onChange:(v:string|null)=>void;busy:boolean;lessons:Summary[];page:number;more:boolean;previous:()=>void;next:()=>void;error?:string}){
 return <><label className="resource-control">關聯教案<select disabled={busy} aria-busy={busy} value={value||''} onChange={e=>onChange(e.target.value||null)}><option value="">不指定</option>{value&&!lessons.some(l=>l.id===value)&&<option value={value}>目前關聯教案</option>}{lessons.map(l=><option key={l.id} value={l.id}>{l.title_md.slice(0,80)}</option>)}</select></label>{busy&&<Skeleton variant="compact" label="載入關聯教案…"/>}{error&&<p role="alert">{error}</p>}<div className="lesson-pagination"><button className="icon" disabled={page<=1} aria-label="上一批教案" onClick={previous}><ChevronLeft size={16}/></button>教案選項 {page}<button className="icon" disabled={!more} aria-label="下一批教案" onClick={next}><ChevronRight size={16}/></button></div></>;
}
