import {BookOpen,SearchX,AlertCircle,RefreshCw,Plus} from 'lucide-react';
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
