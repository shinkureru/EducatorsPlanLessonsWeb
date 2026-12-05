import {memo,useEffect,useRef,useState} from 'react';
import {Image,RefreshCw,ZoomIn} from 'lucide-react';
import ImageViewer from './ImageViewer';
import {resourceApi} from './resourceApi';
import type {Attachment} from './resourceApi';
import {makeThumbnail,canPreview} from './lib/imagePreview.mjs';
export default memo(function AttachmentPreview({file,active}:{file:Attachment;active:boolean}){
 const host=useRef<HTMLDivElement>(null);const [near,setNear]=useState(false),[attempt,setAttempt]=useState(0),[result,setResult]=useState<{url:string;key:string}|null>(null),[failed,setFailed]=useState(false);
 const [viewing,setViewing]=useState(false);
 useEffect(()=>{if(!active)setViewing(false);},[active]);
 const eligible=canPreview(file),key=file.id+':'+attempt;
 useEffect(()=>{setNear(false);if(!active||!eligible||!host.current)return;const el=host.current;if(!('IntersectionObserver' in window)){setNear(true);return;}const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setNear(true);io.disconnect();}},{rootMargin:'80px'});io.observe(el);return()=>io.disconnect();},[active,eligible,file.id]);
 useEffect(()=>{if(!active||!near||!eligible)return;let live=true,objectURL='';const ac=new AbortController();setFailed(false);setResult(null);
 void (async()=>{try{const blob=await resourceApi.previewBlob(file,ac.signal);if(!live)return;const thumb=await makeThumbnail(blob);if(!live)return;objectURL=URL.createObjectURL(thumb);setResult({url:objectURL,key});}catch{if(live)setFailed(true);}})();
 return()=>{live=false;ac.abort();if(objectURL)URL.revokeObjectURL(objectURL);};},[active,near,eligible,file.id,file.media_type,file.size_bytes,key]);
 if(!eligible)return <div className="attachment-preview preview-unavailable"><Image size={20}/><span>{file.media_type.startsWith('image/')?'下載原圖查看':'附件檔案'}</span></div>;
 return <><div ref={host} className="attachment-preview" aria-busy={active&&near&&!failed&&result?.key!==key}>{active&&result?.key===key?<button type="button" className="preview-open" aria-label={'放大圖片 '+file.filename} onClick={()=>setViewing(true)}><img src={result.url} alt={file.filename} decoding="async" onError={()=>{setResult(null);setFailed(true);}}/><span className="preview-zoom"><ZoomIn size={17}/></span></button>:failed?<button type="button" className="secondary" onClick={()=>setAttempt(n=>n+1)}><RefreshCw size={15}/>重新載入圖片</button>:<div className="preview-skeleton" role="status" aria-label="載入圖片預覽"><span className="skeleton-shape"/></div>}</div>{active&&viewing&&<ImageViewer file={file} onClose={()=>setViewing(false)}/>}</>;
});
