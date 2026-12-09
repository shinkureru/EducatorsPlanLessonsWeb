// Offline candidate screen only, deliberately disconnected from API, reader and deploy.
// Original-file admission remains independent. Passing this screen never authorizes rendering.
import {SaxesParser} from 'saxes';
import {inspectPptxEnvelope,verifyPptxEnvelope} from '../../src/lib/pptxEnvelope.mjs';
import {preflightPptxOpc} from '../../worker/pptx-opc.mjs';
import {makeServerXmlParser} from '../../worker/pptx-xml.mjs';
import {resolveTarget} from '../../src/lib/pptxOpcPolicy.mjs';
const P='http://schemas.openxmlformats.org/presentationml/2006/main';
const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const REL='http://schemas.openxmlformats.org/package/2006/relationships';
export const RENDER_CANDIDATE_LIMITS=Object.freeze({file:1024*1024,entries:256,expanded:16*1024*1024,slides:3,mediaCount:16,mediaPixels:8000000,minEmu:914400,maxEmu:18288000});
const fail=code=>{throw Error('render_candidate_'+code);};
const check=(ok,code)=>{if(!ok)fail(code);};
const slidePath=/^ppt\/slides\/slide[1-9][0-9]*\.xml$/;
const decoder=new TextDecoder('utf-8',{fatal:true});
const integer=(s,min,max)=>typeof s==='string'&&/^[1-9]\d*$/.test(s)&&Number.isSafeInteger(Number(s))&&Number(s)>=min&&Number(s)<=max;
function presentation(bytes,maxSlides){
 const p=new SaxesParser({xmlns:true}),stack=[],ids=[],relationships=new Set();
 let listCount=0,size=null;
 p.on('error',()=>fail('presentation'));
 p.on('doctype',()=>fail('presentation'));p.on('processinginstruction',()=>fail('presentation'));
 p.on('opentag',tag=>{
  const parent=stack.at(-1),depth=stack.length+1,attr=(uri,local)=>Object.values(tag.attributes).find(a=>a.uri===uri&&a.local===local)?.value;
  if(tag.uri===P&&tag.local==='sldIdLst'){check(depth===2&&++listCount===1,'slide_list');}
  if(tag.uri===P&&tag.local==='sldId'){
   check(depth===3&&parent?.uri===P&&parent.local==='sldIdLst','slide_list');
   const id=attr('','id'),rid=attr(R,'id');
   check(integer(id,256,2147483647)&&typeof rid==='string'&&rid.length<=128&&!ids.some(x=>x.id===id)&&!relationships.has(rid),'slide_id');
   ids.push({id,rid});relationships.add(rid);check(ids.length<=maxSlides,'slide_count');
  }
  if(tag.uri===P&&tag.local==='sldSz'){
   check(depth===2&&size===null,'slide_size');
   const cx=attr('','cx'),cy=attr('','cy'),{minEmu,maxEmu}=RENDER_CANDIDATE_LIMITS;
   check(integer(cx,minEmu,maxEmu)&&integer(cy,minEmu,maxEmu),'slide_size');
   const ratio=Number(cx)/Number(cy);
   const aspect=Math.abs(ratio-16/9)<.002?'16:9':Math.abs(ratio-4/3)<.002?'4:3':null;
   check(aspect,'aspect');size={aspect,widthEmu:Number(cx),heightEmu:Number(cy)};
  }
  stack.push(tag);
 });
 p.on('closetag',()=>stack.pop());
 p.write(decoder.decode(bytes)).close();
 check(listCount===1&&ids.length>0&&size!==null,'presentation');
 return {ids,size};
}
export async function screenRenderCandidate(input,{signal,longSynthetic=false}={}){
 signal?.throwIfAborted();
 check(typeof longSynthetic==='boolean','profile');
 const L=RENDER_CANDIDATE_LIMITS,maxSlides=longSynthetic?12:L.slides;
 check(input instanceof Uint8Array&&input.length>0&&input.length<=L.file,'file_size');
 // Own a snapshot so a caller cannot swap bytes between asynchronous passes.
 const bytes=new Uint8Array(input);
 const {parts,total}=inspectPptxEnvelope(bytes);
 const slides=parts.filter(p=>slidePath.test(p.name)).map(p=>p.name);
 check(parts.length<=L.entries&&total<=L.expanded,'archive_budget');
 check(slides.length>0&&slides.length<=maxSlides&&(!longSynthetic||slides.length===12),'slide_count');
 // No opaque printer data, nested workbook, chart, or JPEG (including thumbnail).
 // The narrow first profile is text, shapes and screened PNG, not arbitrary Office content.
 check(!parts.some(p=>/\.bin$|\.xlsx$|\.jpe?g$|^ppt\/charts\//i.test(p.name)),'unsupported_part');
 const storage=await preflightPptxOpc(bytes);signal?.throwIfAborted();
 check(storage.unparsedParts===0&&storage.workbooks===0&&storage.mediaCount<=L.mediaCount&&storage.mediaPixels<=L.mediaPixels,'media_budget');
 let pres,rels;
 const parse=makeServerXmlParser();
 await verifyPptxEnvelope(bytes,{onPart(name,b){
  signal?.throwIfAborted();
  if(name==='ppt/presentation.xml')pres=presentation(b,maxSlides);
  if(name==='ppt/_rels/presentation.xml.rels')rels=parse(b).documentElement;
  // Reject active slide features, including action-only hyperlinks without a relationship.
  if(slidePath.test(name)){
   const screen=makeServerXmlParser({onElement(tag){
    if((tag.uri===P&&['timing','transition','oleObj','control'].includes(tag.local))||['hlinkClick','hlinkHover'].includes(tag.local))fail('slide_feature');
   }});
   screen(b);
  }
 }});
 signal?.throwIfAborted();
 check(pres&&rels?.namespaceURI===REL&&rels.localName==='Relationships','presentation');
 const map=new Map();
 for(const rel of rels.children){
  if(rel.getAttribute('Type')===R+'/slide')map.set(rel.getAttribute('Id'),resolveTarget('ppt/presentation.xml',rel.getAttribute('Target')));
 }
 const targets=pres.ids.map(x=>map.get(x.rid));
 check(map.size===slides.length&&targets.length===slides.length&&new Set(targets).size===slides.length&&targets.every(t=>slides.includes(t)),'slide_mapping');
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 signal?.throwIfAborted();
 return {profile:longSynthetic?'render-candidate-long-qa-v1':'render-candidate-v1',bytes:bytes.length,sha256:digest,slides:slides.length,...pres.size,mediaCount:storage.mediaCount,mediaPixels:storage.mediaPixels,renderingAuthorized:false,productionActivationAuthorized:false};
}
