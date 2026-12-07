import {lazy,Suspense,useState} from 'react';
import {Copy,RefreshCw,Trash2} from 'lucide-react';
import {createPortal} from 'react-dom';
const MarkdownPreview=lazy(()=>import('./MarkdownPreview'));
import ChunkBoundary from './ChunkBoundary';
import {Skeleton} from './LoadingFeedback';
import {downloadBlob} from './lib/download';
export type Doc={title_md:string;body_md:string;category_md:string;tags_md:string;url?:string;scheduled_date?:string|null;start_time?:string|null;end_time?:string|null};
export default function DocumentActions({doc,disabled=false,allowPrint=true}:{doc:Doc;disabled?:boolean;allowPrint?:boolean}){
 const [show,setShow]=useState(false);
 // Assemble the full export only on demand; do not concatenate the document on every editor render.
 const format=()=>[doc.title_md,'分類：'+doc.category_md,'標籤：'+doc.tags_md,doc.scheduled_date?'日期：'+doc.scheduled_date+' '+(doc.start_time||'')+' '+(doc.end_time||''):'',doc.url?'來源：'+doc.url:'',doc.body_md].filter(Boolean).join('\n\n');
 return <><button className="secondary" type="button" disabled={disabled} onClick={()=>downloadBlob(new Blob([format()],{type:'text/markdown;charset=utf-8'}),'teaching-document.md')}>匯出完整 MD</button>{allowPrint&&<button className="secondary" type="button" disabled={disabled} onClick={()=>setShow(true)}>列印預覽</button>}{show&&createPortal(<div className="print-overlay" role="dialog" aria-modal="true" aria-label="教材列印預覽"><ChunkBoundary><Suspense fallback={<Skeleton variant="document" label="載入列印預覽…"/>}><div className="print-controls"><button autoFocus className="primary" onClick={()=>window.print()}>列印／另存 PDF</button><button className="secondary" onClick={()=>setShow(false)}>關閉預覽</button></div><article className="print-sheet"><MarkdownPreview value={format()}/></article></Suspense></ChunkBoundary><button className="icon print-close-fallback" aria-label="關閉列印視窗" onClick={()=>setShow(false)}>×</button></div>,document.body)}</>;
}

// Shared menu for read and edit; callbacks remain owned by each feature.
export function DocumentMenu({doc,busy,editor=false,copy,read,remove}:{doc:Doc;busy:boolean;editor?:boolean;copy?:()=>void;read?:()=>void;remove?:()=>void}){
 return <><DocumentActions doc={doc} disabled={busy} allowPrint={!editor}/>{copy&&<button className="secondary" disabled={busy} onClick={copy}><Copy size={16}/>另存副本</button>}{read&&<button className="secondary" disabled={busy} onClick={read}>{editor&&<RefreshCw size={16}/>}重新讀取</button>}{remove&&<button className="secondary danger" disabled={busy} onClick={remove}>{editor&&<Trash2 size={16}/>}刪除</button>}</>;
}
