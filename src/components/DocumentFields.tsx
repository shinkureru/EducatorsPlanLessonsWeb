import {useEffect,useState} from 'react';
import {getCategories,categoryEvent} from '../features/settings/categoryCatalog';
export function PlainField({value,onChange,label,maxBytes,notify,rows=1}:{value:string;onChange:(v:string)=>void;label:string;maxBytes:number;notify:(s:string,kind?:'success'|'error'|'info')=>void;rows?:number}){
 return <textarea className="plain-field" rows={rows} aria-label={label} value={value} onChange={e=>{const next=e.target.value;if(new TextEncoder().encode(next).length>maxBytes){notify('內容超過 '+maxBytes+' bytes 上限','error');return;}onChange(next);}} placeholder={label}/>;
}
export function CategorySelect({value,onChange,active}:{value:string;onChange:(v:string)=>void;active:boolean}){
 const [names,setNames]=useState<string[]>([]),[loading,setLoading]=useState(true),[failed,setFailed]=useState(false),[refresh,setRefresh]=useState(0);
 useEffect(()=>{if(!active)return;const change=()=>setRefresh(n=>n+1);window.addEventListener(categoryEvent,change);return()=>window.removeEventListener(categoryEvent,change);},[active]);
 useEffect(()=>{if(!active)return;const ac=new AbortController();let live=true;setLoading(true);setFailed(false);void getCategories(ac.signal).then(v=>{if(live)setNames(v.names);}).catch(()=>{if(live)setFailed(true);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;ac.abort();};},[active,refresh]);
 return <div className="resource-control"><select aria-label="分類" aria-busy={loading} disabled={loading||failed} value={value} onChange={e=>onChange(e.target.value)}><option value="">未分類</option>{value&&!names.includes(value)&&<option value={value}>{value}（既有分類）</option>}{names.map(n=><option key={n} value={n}>{n}</option>)}</select>{loading?<small role="status">載入分類…（可繼續編輯正文）</small>:failed?<div><small role="status">無法載入分類，保留原分類。</small><button type="button" className="secondary" onClick={()=>setRefresh(n=>n+1)}>重試</button></div>:<small>於工作台設定管理分類</small>}</div>;
}
