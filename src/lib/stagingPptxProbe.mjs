// 僅供 Staging 診斷，不保存附件；報告不含檔名、雜湊或回應正文。
import {ATTACHMENT_LIMITS,PPTX_MEDIA_TYPE} from './attachmentPolicy.mjs';
/** @param {Blob} file
 * @param {(path:string, init:RequestInit)=>Promise<Response>} request
 * @param {{signal?:AbortSignal,now?:()=>number}} [options] */
// 先核對能力，再量測原檔預檢；只回傳允許的結果欄位。
export async function measurePptxPreflight(file,request,{signal,now=()=>performance.now()}={}){
 if(!(file instanceof Blob)||file.size<1||file.size>ATTACHMENT_LIMITS.fileBytes)throw Error('file_too_large');
 signal?.throwIfAborted();
 const caps=await request('/api/attachment-capabilities',{method:'GET',signal});
 if(!caps.ok)throw Error('capability_unconfirmed');
 const data=await caps.json();
 signal?.throwIfAborted();
 if(typeof data?.pptxUpload!=='boolean'||typeof data?.pptxDownload!=='boolean'||data.pptxUpload&&!data.pptxDownload)throw Error('capability_unconfirmed');
 if(!data.pptxDownload)throw Error('pptx_disabled');
 signal?.throwIfAborted();
 const start=now();
 const result=await request('/api/pptx/preflight',{method:'POST',headers:{'Content-Type':PPTX_MEDIA_TYPE},body:file,signal});
 signal?.throwIfAborted();
 const elapsed=now()-start;
 if(!Number.isFinite(elapsed)||elapsed<0)throw Error('invalid_timing');
 const payload=await result.json().catch(()=>null);
 signal?.throwIfAborted();
 let outcome;
 if(result.status===200&&payload?.valid===true)outcome='accepted';
 else if(result.status===415&&payload?.error==='pptx_unsupported')outcome='rejected';
 else if(result.status===413)outcome='too_large';
 else throw Error('preflight_unconfirmed');
 return {bytes:file.size,elapsedMs:Math.round(elapsed),mode:data.pptxUpload===true?'enabled':'read-only',outcome,httpStatus:result.status};
}
