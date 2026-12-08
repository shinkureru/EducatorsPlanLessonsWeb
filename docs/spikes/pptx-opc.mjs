// Browser-only conservative OPC screening for synthetic files. Not a sanitizer.
// Nested chart workbooks remain opaque; do not use this to trust user uploads.
import {inspectPptxEnvelope,verifyPptxEnvelope} from './pptx-envelope.mjs';
const REL='http://schemas.openxmlformats.org/package/2006/relationships';
const CT='http://schemas.openxmlformats.org/package/2006/content-types';
const P='http://schemas.openxmlformats.org/presentationml/2006/main';
const OFFICE='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const fail=code=>{throw Error('pptx_opc_'+code);};
const active=/macroenabled|vbaproject|activex|oleobject|\/control(?:s)?(?:\/|$)|\.bin$|\.exe$|\.dll$|\.js$|\.html?$|\.svg$/i;
const printerPath=/^ppt\/printerSettings\/printerSettings[1-9][0-9]*\.bin$/;
const printerMime='application/vnd.openxmlformats-officedocument.presentationml.printerSettings';
const printerRel=OFFICE+'printerSettings';
const decoder=new TextDecoder('utf-8',{fatal:true});
export function parsePart(bytes){
 let text;try{text=decoder.decode(bytes);}catch{fail('encoding');}
 // Reject declarations before invoking the XML parser, including unused DTDs.
 if(/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(text)||/<\?xml-stylesheet\b/i.test(text)||/\u0000/.test(text))fail('declaration');
 const doc=new DOMParser().parseFromString(text,'application/xml');
 if(!doc.documentElement||doc.getElementsByTagNameNS('*','parsererror').length)fail('malformed_xml');
 if(doc.doctype)fail('declaration');
 return doc;
}
function relationshipSource(name){
 if(name==='_rels/.rels')return '';
 const match=name.match(/^(.*\/)?_rels\/([^/]+)\.rels$/);
 if(!match)fail('relationship_path');
 return (match[1]||'')+match[2];
}
export function resolveTarget(source,target){
 if(!target||!/^\/?[A-Za-z0-9_.\/-]+$/.test(target)||target.startsWith('//'))fail('target');
 const path=target.startsWith('/')?[]:source.split('/').slice(0,-1);
 for(const segment of target.replace(/^\//,'').split('/')){
  if(segment==='..'){if(!path.length)fail('target');path.pop();}
  else if(segment==='.'||!segment)fail('target');
  else path.push(segment);
 }
 return path.join('/');
}
export async function verifySyntheticOpc(input){
 const {parts}=inspectPptxEnvelope(input);
 const names=new Set(parts.map(p=>p.name));let main=false,officeRoot=false,relationships=0,printerDefault=false;
 const printerParts=new Set(),printerRefs=new Set();
 for(const {name,expanded} of parts){
  if(printerPath.test(name)){if(expanded>64*1024||expanded===0)fail('printer_size');printerParts.add(name);continue;}
  if(active.test(name)||/\/(?:activeX|ctrlProps)\//i.test(name))fail('active_part');
  if(!/\.(?:xml|rels|png|jpe?g|xlsx)$/i.test(name))fail('unsupported_part');
  if(/\.xlsx$/i.test(name)&&!/^ppt\/embeddings\/[A-Za-z0-9_.-]+\.xlsx$/.test(name))fail('embedded_part');
 }
 const report=await verifyPptxEnvelope(input,{onPart(name,bytes){
  if(!bytes)return;
  const doc=parsePart(bytes),root=doc.documentElement;
  if(name==='[Content_Types].xml'){
   if(root.namespaceURI!==CT||root.localName!=='Types')fail('content_types');
   for(const el of root.children){
    if(el.namespaceURI!==CT||!['Default','Override'].includes(el.localName))fail('content_types');
    const type=el.getAttribute('ContentType')||'';
    if(!type||active.test(type))fail('active_type');
    if(el.localName==='Default'&&el.getAttribute('Extension')?.toLowerCase()==='bin'){
     if(type!==printerMime||printerDefault)fail('printer_type');printerDefault=true;
    }
    if(type===printerMime&&(el.localName!=='Default'||el.getAttribute('Extension')!=='bin'))fail('printer_type');
    if(el.localName==='Override'){
     const part=el.getAttribute('PartName')||'';
     if(!part.startsWith('/')||!names.has(part.slice(1)))fail('content_type_target');
     if(printerParts.has(part.slice(1)))fail('printer_type');
     if(part==='/ppt/presentation.xml'&&type==='application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml')main=true;
    }
   }
  }
  if(name==='ppt/presentation.xml'&&(root.namespaceURI!==P||root.localName!=='presentation'))fail('presentation');
  if(/\.rels$/i.test(name)){
   if(root.namespaceURI!==REL||root.localName!=='Relationships')fail('relationship_root');
   const source=relationshipSource(name),ids=new Set();
   if(source&&!names.has(source))fail('relationship_source');
   for(const rel of root.children){
    if(rel.namespaceURI!==REL||rel.localName!=='Relationship')fail('relationship_element');
    const id=rel.getAttribute('Id'),type=rel.getAttribute('Type')||'',mode=rel.getAttribute('TargetMode');
    if(!id||ids.has(id)||!type||active.test(type)||mode!==null&&mode!=='Internal')fail('relationship_policy');
    ids.add(id);
    const dest=resolveTarget(source,rel.getAttribute('Target'));
    if(!names.has(dest))fail('missing_target');
    if(printerParts.has(dest)||type===printerRel){
     if(source!=='ppt/presentation.xml'||type!==printerRel||!printerParts.has(dest)||printerRefs.has(dest))fail('printer_relationship');
     printerRefs.add(dest);
    }
    if(!source&&type===OFFICE+'officeDocument'&&dest==='ppt/presentation.xml')officeRoot=true;
    relationships++;
   }
  }
 }});
 if(!main||!officeRoot)fail('main_part');
 if(printerParts.size&&(!printerDefault||printerRefs.size!==printerParts.size))fail('printer_relationship');
 return {...report,relationships};
}
