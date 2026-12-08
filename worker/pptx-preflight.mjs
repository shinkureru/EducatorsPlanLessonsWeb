// C1a: original-file storage candidate screening, NOT an upload authorization.
// No DOMParser, no renderer, no network, no Node-only APIs. Do not wire to POST
// until strict OPC semantics, D1/backup parity and runtime budgets are verified.
import {inspectPptxEnvelope,verifyPptxEnvelope,PPTX_LIMITS} from '../src/lib/pptxEnvelope.mjs';
export const PPTX_MEDIA_TYPE='application/vnd.openxmlformats-officedocument.presentationml.presentation';
export const STORAGE_PREFLIGHT_LIMITS=Object.freeze({file:PPTX_LIMITS.file,entries:256,total:16*1024*1024,xml:2*1024*1024,opaque:2*1024*1024});
const fail=()=>{throw Error('pptx_storage_preflight_rejected');};
const decoder=new TextDecoder('utf-8',{fatal:true});
const printer=/^ppt\/printerSettings\/printerSettings[1-9][0-9]*\.bin$/;
const workbook=/^ppt\/embeddings\/[A-Za-z0-9_.-]+\.xlsx$/;
export function inspectStorageCandidate(input){
 const {parts,total}=inspectPptxEnvelope(input);
 if(parts.length>STORAGE_PREFLIGHT_LIMITS.entries||total>STORAGE_PREFLIGHT_LIMITS.total)fail();
 let opaqueParts=0;
 for(const {name,expanded} of parts){
  if(printer.test(name)){if(!expanded||expanded>64*1024)fail();opaqueParts++;continue;}
  if(workbook.test(name)){if(!expanded||expanded>STORAGE_PREFLIGHT_LIMITS.opaque)fail();opaqueParts++;continue;}
  if(/macroenabled|vbaproject|activex|oleobject|\/(?:controls?|ctrlProps)\//i.test(name))fail();
  if(!/\.(?:xml|rels|png|jpe?g)$/i.test(name))fail();
  if(/\.(?:xml|rels)$/i.test(name)&&expanded>STORAGE_PREFLIGHT_LIMITS.xml)fail();
 }
 return {opaqueParts};
}
export async function preflightPptxArchive(input){
 const {opaqueParts}=inspectStorageCandidate(input);
 const report=await verifyPptxEnvelope(input,{onPart(name,bytes){
  if(!bytes)return;
  let xml;try{xml=decoder.decode(bytes);}catch{fail();}
  // Only a cheap declaration screen. XML parsing / relationship policy is
  // a separate mandatory gate; valid-looking text here is not proof of XML.
  if(!xml.trimStart().startsWith('<')||/<!\s*(?:DOCTYPE|ENTITY)\b|<\?xml-stylesheet\b|\u0000/i.test(xml))fail();
 }});
 return {...report,opaqueParts,stage:'archive-only',eligibleForStorage:false};
}
