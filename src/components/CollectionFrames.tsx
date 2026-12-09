import {Suspense} from 'react';
import type {ReactNode} from 'react';
import CollectionState from '../CollectionState';
import ChunkBoundary from '../ChunkBoundary';
import {Skeleton} from '../LoadingFeedback';

// Keep the existing DOM, lazy boundaries and feature-owned state. Render rows only
// after the same loading/error checks, including retained lists during refresh.
export function CollectionResults({loading,retaining,count,error,retry,renderRows,renderEmpty,label='載入清單…'}:{loading:boolean;retaining:boolean;count:number;error:string;retry:()=>void;renderRows:()=>ReactNode;renderEmpty:()=>ReactNode;label?:string}){
 if(loading&&!retaining)return <Skeleton label={label} rows={Math.max(1,Math.min(3,count||3))}/>;
 if(error)return <CollectionState kind="error" title="暫時無法載入" detail={error} actionLabel="重新載入" onAction={retry}/>;
 return count?renderRows():renderEmpty();
}

export function CollectionRow({id,selected,busy,onOpen,icon,title,detail,children,tail}:{id:string;selected:boolean;busy:boolean;onOpen:(id:string)=>void;icon:ReactNode;title:string;detail:ReactNode;children?:ReactNode;tail?:ReactNode}){
 return <button className={'lesson-row '+(selected?'selected':'')} aria-pressed={selected} data-record-id={id} disabled={busy} onClick={()=>onOpen(id)}>{icon}<span className="lesson-row-text"><span className="row-title">{title}</span><small>{detail}</small>{children}</span>{tail}</button>;
}

// Suspense stays inside the error boundary; cancellation remains owned by the feature.
export function CollectionEditorBoundary({active,label,cancel,status=false,children}:{active:boolean;label:string;cancel:()=>void;status?:boolean;children:ReactNode}){
 return <ChunkBoundary><Suspense fallback={active?<div className="glass-section" role={status?'status':undefined} aria-label={status?undefined:label+'編輯器載入中'}><Skeleton variant="compact" label={'載入'+label+'編輯器…'}/><button className="secondary" onClick={cancel}>取消編輯</button></div>:null}>{children}</Suspense></ChunkBoundary>;
}
