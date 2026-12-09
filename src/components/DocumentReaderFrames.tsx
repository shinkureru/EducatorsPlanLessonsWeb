import type {ComponentProps,ReactNode} from 'react';
import {Skeleton,PendingStatus} from '../LoadingFeedback';
import ReadDocument from '../ReadDocument';
import {ReaderToolbar,ReaderEnd} from '../ReadingNavigation';
type Doc=ComponentProps<typeof ReadDocument>['doc'];

export function DocumentReaderStatus({opening,active,editing,hasDraft,error}:{opening:boolean;active:boolean;editing:boolean;hasDraft:boolean;error:string}){
 return <>{opening&&active&&!editing&&<div className="glass-section reader-panel"><Skeleton variant="document" label="載入詳細內容…"/></div>}{error&&!hasDraft&&!opening&&<p role="alert" className="lesson-error">{error}</p>}</>;
}

export function DocumentReaderFrame({doc,busy,onBack,more,error,actions,children,lesson=false}:{doc:Doc;busy:boolean;onBack:()=>void;more:ReactNode;error:string;actions:ReactNode;children?:ReactNode;lesson?:boolean}){
 return <div className={(lesson?'lesson-detail ':'')+'glass-section reader-panel'}><ReaderToolbar onBack={onBack} busy={busy} more={more}>{busy&&<PendingStatus/>}{actions}</ReaderToolbar>{error&&<p role="alert" className="lesson-error">{error}</p>}<ReadDocument doc={doc}>{children}</ReadDocument><ReaderEnd onBack={onBack} busy={busy}/></div>;
}

export function DocumentReaderBehind({doc}:{doc:Doc}){
 return <div className="glass-section reader-panel reader-behind" aria-hidden="true"><ReadDocument doc={doc}/></div>;
}

