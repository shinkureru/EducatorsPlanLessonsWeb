import type {ReactNode} from 'react';
import {BookOpen,Search,SearchX,AlertCircle,RefreshCw,Plus} from 'lucide-react';
import {Skeleton} from './LoadingFeedback';
// 共用清單狀態元件；空白、搜尋無結果及錯誤保留各自圖示、文字及動作。
type Props={title:string;detail:string;actionLabel:string;onAction:()=>void;kind?:'empty'|'search'|'error';disabled?:boolean};
export default function CollectionState({title,detail,actionLabel,onAction,kind='empty',disabled=false}:Props){
 const Icon=kind==='error'?AlertCircle:kind==='search'?SearchX:BookOpen,Action=kind==='error'?RefreshCw:kind==='empty'?Plus:SearchX;
 return <div className={'collection-state '+(kind==='error'?'collection-error lesson-error':'empty-lessons')} role={kind==='error'?'alert':'status'} data-state={kind}><span className="collection-icon"><Icon size={24} aria-hidden="true"/></span><div className="collection-copy"><h3>{title}</h3><p>{detail}</p></div><button type="button" disabled={disabled} className="secondary" onClick={onAction}><Action size={16}/>{actionLabel}</button></div>;
}

// 優先顯示初次載入或錯誤；同查詢重新整理時保留既有列。
// 回傳 null 時由呼叫端呈現原本清單或空白狀態，避免額外 DOM 包裝。
export function collectionFeedback(pending:boolean,count:number,error:string,retry:()=>void,label='載入清單…'){
 return pending?<Skeleton label={label} rows={Math.max(1,Math.min(3,count||3))}/>:error?<CollectionState kind="error" title="暫時無法載入" detail={error} actionLabel="重新載入" onAction={retry}/>:null;
}

// 四庫共用搜尋與清單控制；各頁仍持有自己的查詢、分頁與草稿狀態，保留原控制項標籤及 DOM。
export function CollectionSearch({label,placeholder,value,change,submit,children,after,className='lesson-filters'}:{label:string;placeholder:string;value:string;change:(value:string)=>void;submit:()=>void;children?:ReactNode;after?:ReactNode;className?:string}){
 return <form className={className} onSubmit={e=>{e.preventDefault();submit();}}><label className="search-field"><Search size={16}/><input aria-label={label} maxLength={80} placeholder={placeholder} value={value} onChange={e=>change(e.target.value)}/></label>{children}<button className="secondary" type="submit">搜尋</button>{after}</form>;
}
export function CollectionRefresh({refresh,note=false,size=16,title}:{refresh:()=>void;note?:boolean;size?:number;title?:string}){
 return <button type="button" className="icon" title={title} aria-label={note?'重新載入筆記':'重新載入清單'} onClick={refresh}><RefreshCw size={size}/></button>;
}
export function CollectionAdd({busy,create,children,secondary=false,size=16}:{busy:boolean;create:()=>void;children:ReactNode;secondary?:boolean;size?:number}){
 return <button className={secondary?'secondary':'primary'} disabled={busy} onClick={create}><Plus size={size}/>{children}</button>;
}
