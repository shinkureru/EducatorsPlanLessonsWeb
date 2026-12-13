import {lazy,Suspense} from 'react';
import type {ReactNode} from 'react';
import {CalendarDays,Link2,Star,Tag} from 'lucide-react';
import ChunkBoundary from './ChunkBoundary';
import {Skeleton,PendingStatus,ReaderLoading} from './LoadingFeedback';
import {ReaderToolbar,ReaderEnd} from './ReadingNavigation';
import {DocumentMenu} from './DocumentActions';
import {safeLink} from './lib/policy.mjs';
// 閱讀正文的 Markdown 渲染按需載入；清單不預先載入解析器。
const Preview=lazy(()=>import('./MarkdownPreview'));
type Doc={title_md:string;body_md:string;category_md:string;tags_md:string;revision:number;scheduled_date?:string|null;start_time?:string|null;end_time?:string|null;status?:string;favorite?:number;url?:string;lesson_id?:string|null};
// 閱讀器及上課清單共用安全來源連結；不預載、不傳送來源頁網址。
export function SourceLink({url}:{url?:string}){const href=safeLink(url||'');return href?<a className="secondary external-link" href={href} target="_blank" rel="noopener noreferrer nofollow">開啟原始來源</a>:null;}
// 共用文件閱讀介面：呈現分類、標籤、來源及關聯，不直接修改資料。
export default function ReadDocument({doc,children}:{doc:Doc;children?:ReactNode}){
 return <article className="read-document" aria-label="閱讀內容"><div className="reader-meta"><span><Tag size={13} aria-hidden="true"/>{doc.category_md||'未分類'}</span>{doc.favorite===1&&<span><Star size={13} aria-hidden="true"/>已收藏</span>}{doc.status&&<span>{doc.status==='done'?'已完成':'待處理'}</span>}{doc.scheduled_date&&<span><CalendarDays size={13} aria-hidden="true"/>{doc.scheduled_date}{doc.start_time?' · '+doc.start_time+'–'+doc.end_time:''}</span>}{doc.lesson_id&&<span><Link2 size={13} aria-hidden="true"/>已關聯教案</span>}</div><ChunkBoundary><Suspense fallback={<Skeleton variant="document" label="載入閱讀內容…"/>}><div className="reader-title" role="heading" aria-level={2}><Preview value={doc.title_md}/></div>{doc.tags_md&&<div className="reader-tags" aria-label="標籤">{doc.tags_md.split(/\r?\n/).filter(Boolean).map((tag,i)=><span key={i}>{tag}</span>)}</div>}<div className="reader-body">{doc.body_md.trim()?<Preview value={doc.body_md} outline/>:<p className="reader-empty">尚未填寫內容，可透過編輯補充教學資料。</p>}</div></Suspense></ChunkBoundary><SourceLink url={doc.url}/>{children}</article>;
}

// 教案、教材與規劃共用閱讀框架，維持原工具列順序、投影容器及返回焦點契約。
export function ReaderFrame({doc,busy,error,onBack,edit,editLabel,copy,read,remove,lesson=false,before,leading,actions,children}:{doc:Doc;busy:boolean;error:string;onBack:()=>void;edit:()=>void;editLabel:string;copy?:()=>void;read:()=>void;remove:()=>void;lesson?:boolean;before?:ReactNode;leading?:ReactNode;actions?:ReactNode;children?:ReactNode}){
 return <div className={(lesson?'lesson-detail ':'')+'glass-section reader-panel'}><ReaderToolbar onBack={onBack} busy={busy} more={<DocumentMenu doc={doc} busy={busy} copy={copy} read={read} remove={remove}/>}>{busy&&<PendingStatus label="處理中…"/>}{leading}<button className="primary" disabled={busy} onClick={edit}>編輯{editLabel}</button>{actions}</ReaderToolbar>{error&&<p role="alert" className="lesson-error">{error}</p>}{before}<ReadDocument doc={doc}>{children}</ReadDocument><ReaderEnd onBack={onBack} busy={busy}/></div>;
}
// 編輯浮窗後方仍只呈現原文件，不暴露可互動控制；載入與失敗狀態沿用原條件。
export function ReaderStatus({active,opening,editing,doc,original,error}:{active:boolean;opening:boolean;editing:boolean;doc:Doc|null;original:Doc|null;error:string}){
 return <>{opening&&active&&!editing&&<ReaderLoading/>}{error&&!doc&&!opening&&<p role="alert" className="lesson-error">{error}</p>}{editing&&original&&!opening&&<div className="glass-section reader-panel reader-behind" aria-hidden="true"><ReadDocument doc={original}/></div>}</>;
}
