import {useEffect,useRef,useState} from 'react';
import {Pencil,Trash2,Plus} from 'lucide-react';
import {useConfirm,deletion} from '../../Confirmation';
import {ApiError,explainOperation} from '../../apiClient';
import {CATEGORY_LIMIT,validCategoryName} from '../../lib/categories.mjs';
import {getCategories,saveCategories,categoryEvent} from './categoryCatalog';
import type {Catalog} from './categoryCatalog';
import './category-settings.css';
export default function CategorySettings({notify}:{notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm(),lock=useRef(false),[data,setData]=useState<Catalog|null>(null),[busy,setBusy]=useState(false),[name,setName]=useState(''),[editing,setEditing]=useState<string|null>(null),[error,setError]=useState(''),[refresh,setRefresh]=useState(0);
 useEffect(()=>{const ac=new AbortController();let live=true;setData(null);setError('');void getCategories(ac.signal).then(v=>{if(live)setData(v);}).catch(()=>{if(live)setError('無法載入分類，請重新讀取。');});return()=>{live=false;ac.abort();};},[refresh]);
 useEffect(()=>{const changed=()=>{if(!lock.current)setRefresh(n=>n+1);};window.addEventListener(categoryEvent,changed);return()=>window.removeEventListener(categoryEvent,changed);},[]);
 const reset=()=>{setName('');setEditing(null);};
 async function apply(names:string[]){
  if(!data||lock.current)return;lock.current=true;setBusy(true);setError('');
  try{setData(await saveCategories({names,revision:data.revision}));reset();notify('分類設定已儲存');}
  catch(e){setError(e instanceof ApiError&&e.status===409?'分類清單已變更，請重新讀取後再操作。':explainOperation(e,'分類未確認儲存，請核對後重試。'));}
  finally{lock.current=false;setBusy(false);}
 }
 function submit(){if(!data||busy)return;const next=name.trim();if(!validCategoryName(next)){setError('請輸入有效的單行分類名稱（最多 512 bytes）。');return;}if(data.names.includes(next)&&next!==editing){setError('已有相同分類。');return;}if(editing===null&&data.names.length>=CATEGORY_LIMIT){setError('分類上限為 100 個。');return;}if(editing!==null&&!data.names.includes(editing)){setError('分類已變更，請重新選擇。');return;}void apply(editing===null?[...data.names,next]:data.names.map(n=>n===editing?next:n));}
 async function remove(n:string){if(!data||busy||lock.current)return;if(await ask(deletion('移除「'+n+'」分類選項？已儲存的文章會保留原分類，不會刪除文章。')))await apply(data.names.filter(x=>x!==n));}
 return <section className="category-settings" aria-label="分類管理" aria-busy={busy||(!data&&!error)}><h2>分類管理</h2><small>教案、教材、影片及規劃文件共用分類。修改或移除選項不會改寫已儲存的文章；既有分類仍可保留。</small>{error&&<p className="lesson-error" role="alert">{error}</p>}{!data?<button type="button" className="secondary" disabled={!error} onClick={()=>setRefresh(n=>n+1)}>{error?'重新讀取':'載入分類…'}</button>:<><form className="category-form" onSubmit={e=>{e.preventDefault();submit();}}><input aria-label="分類名稱" placeholder="輸入分類名稱" value={name} onChange={e=>setName(e.target.value)} maxLength={512} disabled={busy}/><button className="primary" disabled={busy||!name.trim()}>{editing===null?<><Plus size={16}/>新增分類</>:'儲存分類名稱'}</button>{editing!==null&&<button type="button" className="secondary" disabled={busy} onClick={reset}>取消</button>}</form><div className="category-list">{data.names.map(n=><div className="category-row" key={n}><span>{n}</span><button type="button" className="icon" disabled={busy} aria-label={'編輯分類 '+n} onClick={()=>{setEditing(n);setName(n);setError('');}}><Pencil size={16}/></button><button type="button" className="icon danger" disabled={busy} aria-label={'刪除分類 '+n} onClick={()=>void remove(n)}><Trash2 size={16}/></button></div>)}</div>{!data.names.length&&<small>尚未建立分類</small>}<button type="button" className="secondary" disabled={busy} onClick={()=>{reset();setRefresh(n=>n+1);}}>重新讀取分類</button></>}</section>;
}
