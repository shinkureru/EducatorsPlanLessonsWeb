import {BookOpen,SearchX,AlertCircle,RefreshCw,Plus} from 'lucide-react';
type Props={title:string;detail:string;actionLabel:string;onAction:()=>void;kind?:'empty'|'search'|'error';disabled?:boolean};
export default function CollectionState({title,detail,actionLabel,onAction,kind='empty',disabled=false}:Props){
 const Icon=kind==='error'?AlertCircle:kind==='search'?SearchX:BookOpen,Action=kind==='error'?RefreshCw:kind==='empty'?Plus:SearchX;
 return <div className={'collection-state '+(kind==='error'?'collection-error lesson-error':'empty-lessons')} role={kind==='error'?'alert':'status'} data-state={kind}><span className="collection-icon"><Icon size={24} aria-hidden="true"/></span><div className="collection-copy"><h3>{title}</h3><p>{detail}</p></div><button type="button" disabled={disabled} className="secondary" onClick={onAction}><Action size={16}/>{actionLabel}</button></div>;
}
