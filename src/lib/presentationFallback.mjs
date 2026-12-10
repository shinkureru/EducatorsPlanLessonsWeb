import {PPTX_MEDIA_TYPE,validAttachmentName} from './attachmentPolicy.mjs';
import {canDownloadOriginal} from './attachmentDownload.mjs';
// Only a filename suggestion within the current resource, never an asserted conversion or version match.
// 去除合法副檔名並正規化 Unicode，以同一教材內的檔名配對。
function stem(f){
 if(!validAttachmentName(f?.filename))return null;
 const extension=f.media_type===PPTX_MEDIA_TYPE?'pptx':f.media_type==='application/pdf'?'pdf':null;
 if(!extension||!f.filename.toLowerCase().endsWith('.'+extension))return null;
 const name=f.filename.slice(0,-extension.length-1).normalize('NFC');
 return name.trim()?name:null;
}
/** @template {{id:string,filename:string,media_type:string,size_bytes:number,state:string}} T
 * @param {T[]} files
 * @returns {Map<string,T>}
 */
// 只有唯一 PPTX 與唯一 PDF、兩者均可下載時才提出備援建議。
export function presentationPdfMatches(files){
 const groups=new Map(),matches=new Map();
 for(const f of files){
  const key=stem(f);if(!key)continue;
  let group=groups.get(key);if(!group){group={pptx:[],pdf:[]};groups.set(key,group);}
  group[f.media_type===PPTX_MEDIA_TYPE?'pptx':'pdf'].push(f);
 }
 for(const g of groups.values()){
  if(g.pptx.length!==1||g.pdf.length!==1)continue;
  const [p]=g.pptx,[d]=g.pdf;
  if(p.id!==d.id&&canDownloadOriginal(p)&&canDownloadOriginal(d))matches.set(p.id,d);
 }
 return matches;
}
