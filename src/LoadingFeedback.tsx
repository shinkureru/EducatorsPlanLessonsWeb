type Variant='list'|'document'|'workspace'|'compact';
export function Skeleton({label='載入內容…',variant='list',rows=3}:{label?:string;variant?:Variant;rows?:number}){
 const count=Math.max(1,Math.min(rows,6));
 return <div className={'skeleton skeleton-'+variant} role="status" aria-label={label}><span className="sr-only">{label}</span><div aria-hidden="true" className="skeleton-content">{variant==='list'?Array.from({length:count},(_,i)=><div className="skeleton-row" key={i}><span className="skeleton-shape skeleton-icon"/><div><span className="skeleton-shape skeleton-line w40"/><span className="skeleton-shape skeleton-line w65"/></div></div>):variant==='compact'?<span className="skeleton-shape skeleton-line w65"/>:<><span className="skeleton-shape skeleton-line w40 skeleton-heading"/><span className="skeleton-shape skeleton-line w25"/><div className="skeleton-document-body">{Array.from({length:variant==='workspace'?6:4},(_,i)=><span key={i} className={'skeleton-shape skeleton-line '+(i%3===2?'w65':'w90')}/>)}</div></>}</div></div>;
}
export function PendingStatus({label='處理中…',immediate=false}:{label?:string;immediate?:boolean}){
 return <span className={'pending-status '+(immediate?'pending-immediate':'')} role="status" aria-live="polite"><span className="pending-dot" aria-hidden="true"/>{label}</span>;
}
