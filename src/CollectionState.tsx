import type {ReactNode} from 'react';
import {Skeleton} from './LoadingFeedback';
import {BookOpen,SearchX,AlertCircle,RefreshCw,Plus} from 'lucide-react';
type Props={title:string;detail:string;actionLabel:string;onAction:()=>void;kind?:'empty'|'search'|'error';disabled?:boolean};
export default function CollectionState({title,detail,actionLabel,onAction,kind='empty',disabled=false}:Props){
 const Icon=kind==='error'?AlertCircle:kind==='search'?SearchX:BookOpen,Action=kind==='error'?RefreshCw:kind==='empty'?Plus:SearchX;
 return <div className={'collection-state '+(kind==='error'?'collection-error lesson-error':'empty-lessons')} role={kind==='error'?'alert':'status'} data-state={kind}><span className="collection-icon"><Icon size={24} aria-hidden="true"/></span><div className="collection-copy"><h3>{title}</h3><p>{detail}</p></div><button type="button" disabled={disabled} className="secondary" onClick={onAction}><Action size={16}/>{actionLabel}</button></div>;
}

/** Shared presentation only; the collection retains request and selection ownership. */
export function CollectionResults({loading,retaining,count,error,retry,label='載入清單…',children}:{loading:boolean;retaining:boolean;count:number;error:string;retry:()=>void;label?:string;children:()=>ReactNode}){
 return loading&&!retaining?<Skeleton label={label} rows={Math.max(1,Math.min(3,count||3))}/>:error?<CollectionState kind="error" title="暫時無法載入" detail={error} actionLabel="重新載入" onAction={retry}/>:children();
}
export function CollectionRow({id,selected,busy,onOpen,icon,title,detail,children}:{id:string;selected:boolean;busy:boolean;onOpen:()=>void;icon:ReactNode;title:string;detail:ReactNode;children?:ReactNode}){
 return <button key={id} data-record-id={id} className={'lesson-row '+(selected?'selected':'')} aria-pressed={selected} disabled={busy} onClick={onOpen}>{icon}<span className="lesson-row-text"><span className="row-title">{title}</span><small>{detail}</small></span>{children}</button>;
}
