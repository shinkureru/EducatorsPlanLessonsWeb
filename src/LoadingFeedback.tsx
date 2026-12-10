// 共用骨架畫面與處理中提示；不影響各功能自己的讀取與操作鎖。
type Variant='list'|'document'|'workspace'|'compact';
export function Skeleton({label='載入內容…',variant='list',rows=3}:{label?:string;variant?:Variant;rows?:number}){
 const count=Math.max(1,Math.min(rows,6));
 return <div className={'skeleton skeleton-'+variant} role="status" aria-label={label}><span className="sr-only">{label}</span><div aria-hidden="true" className="skeleton-content">{variant==='list'?Array.from({length:count},(_,i)=><div className="skeleton-row" key={i}><span className="skeleton-shape skeleton-icon"/><div><span className="skeleton-shape skeleton-line w40"/><span className="skeleton-shape skeleton-line w65"/></div></div>):variant==='compact'?<span className="skeleton-shape skeleton-line w65"/>:<><span className="skeleton-shape skeleton-line w40 skeleton-heading"/><span className="skeleton-shape skeleton-line w25"/><div className="skeleton-document-body">{Array.from({length:variant==='workspace'?6:4},(_,i)=><span key={i} className={'skeleton-shape skeleton-line '+(i%3===2?'w65':'w90')}/>)}</div></>}</div></div>;
}
export function PendingStatus({label='處理中…',immediate=false}:{label?:string;immediate?:boolean}){
 return <span className={'pending-status '+(immediate?'pending-immediate':'')} role="status" aria-live="polite"><span className="pending-dot" aria-hidden="true"/>{label}</span>;
}

// 教案、教材與規劃共用閱讀載入畫面，維持原 CSS 與無障礙標籤。
export function ReaderLoading(){return <div className="glass-section reader-panel"><Skeleton variant="document" label="載入詳細內容…"/></div>;}
// 編輯器延遲載入期間仍可取消；原本的草稿與取消確認由父層處理。
export function EditorLoading({name,cancel}:{name:string;cancel:()=>Promise<void>}){return <div className="glass-section" aria-label={name+'編輯器載入中'}><Skeleton variant="compact" label={'載入'+name+'編輯器…'}/><button className="secondary" onClick={()=>void cancel()}>取消編輯</button></div>;}
