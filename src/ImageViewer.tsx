import {useEffect,useLayoutEffect,useRef,useState,useId} from 'react';
import {X,ZoomIn,ZoomOut,RefreshCw} from 'lucide-react';
import {resourceApi} from './resourceApi';
import type {Attachment} from './resourceApi';
import {dimensions} from './lib/imagePreview.mjs';
export default function ImageViewer({file,onClose}:{file:Attachment;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId();const [url,setUrl]=useState(''),[error,setError]=useState(false),[retry,setRetry]=useState(0),[actual,setActual]=useState(false);
 useLayoutEffect(()=>{const d=dialog.current;if(!d)return;d.showModal();return()=>{if(d.open)d.close();};},[]);
 useEffect(()=>{const ac=new AbortController();let live=true,objectURL='';setUrl('');setError(false);setActual(false);
 void(async()=>{try{const blob=await resourceApi.previewBlob(file,ac.signal);if(!live)return;const dim=dimensions(new Uint8Array(await blob.arrayBuffer()),blob.type);if(!dim||dim.some(x=>!Number.isInteger(x)||x<1||x>8192)||dim[0]*dim[1]>16000000)throw Error('image_dimensions');if(!live)return;objectURL=URL.createObjectURL(blob);setUrl(objectURL);}catch{if(live)setError(true);}})();
 return()=>{live=false;ac.abort();if(objectURL)URL.revokeObjectURL(objectURL);};},[file.id,file.media_type,file.size_bytes,retry]);
 return <dialog className="image-viewer" ref={dialog} aria-labelledby={title} onCancel={e=>{e.preventDefault();e.stopPropagation();onClose();}} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose();}}}><header className="image-viewer-head"><h2 id={title}>{file.filename}</h2><button type="button" className="icon" autoFocus aria-label="關閉圖片預覽" onClick={onClose}><X size={22}/></button></header><div className={'image-viewer-body '+(actual?'actual-size':'')} aria-busy={!url&&!error}>{error?<button className="secondary" onClick={()=>setRetry(n=>n+1)}><RefreshCw size={16}/>重新載入圖片</button>:url?<img src={url} alt={file.filename} decoding="async" onError={()=>{setUrl('');setError(true);}}/>:<div className="preview-skeleton" role="status" aria-label="載入原圖"><span className="skeleton-shape"/></div>}</div><footer className="image-viewer-footer"><button type="button" className="secondary" disabled={!url} aria-pressed={actual} onClick={()=>setActual(v=>!v)}>{actual?<ZoomOut size={17}/>:<ZoomIn size={17}/>} {actual?'符合畫面':'原始尺寸'}</button><span>圖片僅於目前工作階段顯示</span></footer></dialog>;
}
