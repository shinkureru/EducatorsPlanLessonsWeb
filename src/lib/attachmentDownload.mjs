import {ATTACHMENT_LIMITS,attachmentCandidateExtension} from './attachmentPolicy.mjs';
/** @param {{state:string,media_type:string,size_bytes:number}} file */
export function canDownloadOriginal(file){
 return file?.state==='ready'&&!!attachmentCandidateExtension(file.media_type)&&Number.isSafeInteger(file.size_bytes)&&file.size_bytes>0&&file.size_bytes<=ATTACHMENT_LIMITS.fileBytes;
}
/** @param {Response} response @param {{state:string,media_type:string,size_bytes:number}} file @returns {Promise<Blob>} */
export function boundedOriginal(response,file){return boundedAttachment(response,file,canDownloadOriginal(file));}
/** Shared stream reader; callers must pass their own eligibility check (image preview remains 2 MiB). */
export async function boundedAttachment(response,file,eligible){
 const reject=async code=>{await response.body?.cancel().catch(()=>{});throw Error(code);};
 if(!eligible||!response.ok||response.headers.get('content-type')!==file.media_type||!response.body)return reject('attachment_download_failed');
 const length=response.headers.get('content-length');
 if(length!==null&&(!/^\d+$/.test(length)||Number(length)!==file.size_bytes))return reject('attachment_size_mismatch');
 const reader=response.body.getReader(),parts=[];let size=0;
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;
   if(size>file.size_bytes){await reader.cancel().catch(()=>{});throw Error('attachment_size_mismatch');}
   parts.push(value);
  }
  if(size!==file.size_bytes)throw Error('attachment_size_mismatch');
  return new Blob(parts,{type:file.media_type});
 }finally{reader.releaseLock();}
}
