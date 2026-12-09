import {Suspense} from 'react';
import type {ComponentProps,ReactNode} from 'react';
import CollectionState from '../CollectionState';
import ChunkBoundary from '../ChunkBoundary';
import {Skeleton,PendingStatus} from '../LoadingFeedback';
import ReadDocument from '../ReadDocument';
import {ReaderToolbar,ReaderEnd} from '../ReadingNavigation';
type Doc=ComponentProps<typeof ReadDocument>['doc'];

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

export function DocumentReaderStatus({opening,active,editing,hasDraft,error}:{opening:boolean;active:boolean;editing:boolean;hasDraft:boolean;error:string}){
 return <>{opening&&active&&!editing&&<div className="glass-section reader-panel"><Skeleton variant="document" label="載入詳細內容…"/></div>}{error&&!hasDraft&&!opening&&<p role="alert" className="lesson-error">{error}</p>}</>;
}

export function DocumentReaderFrame({doc,busy,onBack,more,error,actions,children,lesson=false}:{doc:Doc;busy:boolean;onBack:()=>void;more:ReactNode;error:string;actions:ReactNode;children?:ReactNode;lesson?:boolean}){
 return <div className={(lesson?'lesson-detail ':'')+'glass-section reader-panel'}><ReaderToolbar onBack={onBack} busy={busy} more={more}>{busy&&<PendingStatus/>}{actions}</ReaderToolbar>{error&&<p role="alert" className="lesson-error">{error}</p>}<ReadDocument doc={doc}>{children}</ReadDocument><ReaderEnd onBack={onBack} busy={busy}/></div>;
}

export function DocumentReaderBehind({doc}:{doc:Doc}){
 return <div className="glass-section reader-panel reader-behind" aria-hidden="true"><ReadDocument doc={doc}/></div>;
}

// Suspense stays inside the error boundary; cancellation remains owned by the feature.
export function CollectionEditorBoundary({active,label,cancel,status=false,children}:{active:boolean;label:string;cancel:()=>void;status?:boolean;children:ReactNode}){
 return <ChunkBoundary><Suspense fallback={active?<div className="glass-section" role={status?'status':undefined} aria-label={status?undefined:label+'編輯器載入中'}><Skeleton variant="compact" label={'載入'+label+'編輯器…'}/><button className="secondary" onClick={cancel}>取消編輯</button></div>:null}>{children}</Suspense></ChunkBoundary>;
}
