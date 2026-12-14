// Shared conservative OPC policy. The caller supplies a bounded XML parser.
// Nested chart workbooks remain opaque; do not use this to trust user uploads.
import {inspectPptxEnvelope,verifyPptxEnvelope} from './pptxEnvelope.mjs';
const REL='http://schemas.openxmlformats.org/package/2006/relationships';
const CT='http://schemas.openxmlformats.org/package/2006/content-types';
const P='http://schemas.openxmlformats.org/presentationml/2006/main';
const OFFICE='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const fail=code=>{throw Error('pptx_opc_'+code);};
const active=/macroenabled|vbaproject|activex|oleobject|\/control(?:s)?(?:\/|$)|\.bin$|\.exe$|\.dll$|\.js$|\.html?$|\.svg$/i;
const printerPath=/^ppt\/printerSettings\/printerSettings[1-9][0-9]*\.bin$/;
const printerMime='application/vnd.openxmlformats-officedocument.presentationml.printerSettings';
const printerRel=OFFICE+'printerSettings';

// Initial Transitional OOXML subset; unsupported legal decks must use PDF fallback.
// The same strict manifest policy applies to browser and server.
const M='application/vnd.openxmlformats-officedocument.';
const A='http://schemas.openxmlformats.org/drawingml/2006/main';
const C='http://schemas.openxmlformats.org/drawingml/2006/chart';
const specs=[
 ['presentation',/^ppt\/presentation\.xml$/,M+'presentationml.presentation.main+xml',P,'presentation',OFFICE+'officeDocument'],
 ['slide',/^ppt\/slides\/slide[1-9][0-9]*\.xml$/,M+'presentationml.slide+xml',P,'sld',OFFICE+'slide'],
 ['layout',/^ppt\/slideLayouts\/slideLayout[1-9][0-9]*\.xml$/,M+'presentationml.slideLayout+xml',P,'sldLayout',OFFICE+'slideLayout'],
 ['master',/^ppt\/slideMasters\/slideMaster[1-9][0-9]*\.xml$/,M+'presentationml.slideMaster+xml',P,'sldMaster',OFFICE+'slideMaster'],
 ['notes',/^ppt\/notesSlides\/notesSlide[1-9][0-9]*\.xml$/,M+'presentationml.notesSlide+xml',P,'notes',OFFICE+'notesSlide'],
 ['notesMaster',/^ppt\/notesMasters\/notesMaster[1-9][0-9]*\.xml$/,M+'presentationml.notesMaster+xml',P,'notesMaster',OFFICE+'notesMaster'],
 ['theme',/^ppt\/theme\/theme[1-9][0-9]*\.xml$/,M+'theme+xml',A,'theme',OFFICE+'theme'],
 ['chart',/^ppt\/charts\/chart[1-9][0-9]*\.xml$/,M+'drawingml.chart+xml',C,'chartSpace',OFFICE+'chart'],
 ['presProps',/^ppt\/presProps\.xml$/,M+'presentationml.presProps+xml',P,'presentationPr',OFFICE+'presProps'],
 ['viewProps',/^ppt\/viewProps\.xml$/,M+'presentationml.viewProps+xml',P,'viewPr',OFFICE+'viewProps'],
 ['tableStyles',/^ppt\/tableStyles\.xml$/,M+'presentationml.tableStyles+xml',A,'tblStyleLst',OFFICE+'tableStyles'],
 ['core',/^docProps\/core\.xml$/,'application/vnd.openxmlformats-package.core-properties+xml','http://schemas.openxmlformats.org/package/2006/metadata/core-properties','coreProperties',REL+'/metadata/core-properties'],
 ['app',/^docProps\/app\.xml$/,M+'extended-properties+xml','http://schemas.openxmlformats.org/officeDocument/2006/extended-properties','Properties',OFFICE+'extended-properties'],
 ['printer',printerPath,printerMime,null,null,printerRel],
 ['workbook',/^ppt\/embeddings\/[A-Za-z0-9_.-]+\.xlsx$/,M+'spreadsheetml.sheet',null,null,OFFICE+'package'],
 ['thumbnail',/^docProps\/thumbnail\.jpe?g$/,'image/jpeg',null,null,REL+'/metadata/thumbnail'],
 ['png',/^ppt\/media\/[A-Za-z0-9_.-]+\.png$/,'image/png',null,null,OFFICE+'image'],
 ['jpeg',/^ppt\/media\/[A-Za-z0-9_.-]+\.jpe?g$/,'image/jpeg',null,null,OFFICE+'image']
];
const spec=name=>specs.find(x=>x[1].test(name));
const defaultTypes={bin:printerMime,xml:'application/xml',rels:'application/vnd.openxmlformats-package.relationships+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',xlsx:M+'spreadsheetml.sheet'};
const edges={
 root:['presentation','core','app','thumbnail'],
 presentation:['slide','master','notesMaster','theme','presProps','viewProps','tableStyles','printer'],
 slide:['layout','notes','chart','png','jpeg'],
 layout:['master','png','jpeg'],
 master:['layout','theme','png','jpeg'],
 notes:['slide','notesMaster','png','jpeg'],
 notesMaster:['theme','png','jpeg'],
 chart:['workbook']
};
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
export async function verifyPptxOpc(input,parsePart,{onEmbedded,onMedia}={}){
 const {parts}=inspectPptxEnvelope(input);
 const names=new Set(parts.map(p=>p.name));let main=false,officeRoot=false,relationships=0,printerDefault=false;
 const printerParts=new Set(),printerRefs=new Set(),defaults=new Map(),overrides=new Map(),graph=new Map();
 for(const {name,expanded} of parts){
  if(printerPath.test(name)){if(expanded>64*1024||expanded===0)fail('printer_size');printerParts.add(name);continue;}
  if(active.test(name)||/\/(?:activeX|ctrlProps)\//i.test(name))fail('active_part');
  if(!/\.(?:xml|rels|png|jpe?g|xlsx)$/i.test(name))fail('unsupported_part');
  if(/\.xlsx$/i.test(name)&&!/^ppt\/embeddings\/[A-Za-z0-9_.-]+\.xlsx$/.test(name))fail('embedded_part');
  if(name!=='[Content_Types].xml'&&!name.endsWith('.rels')&&!spec(name))fail('unsupported_part');
 }
 const report=await verifyPptxEnvelope(input,{capturePart:name=>!!onEmbedded&&/\.xlsx$/i.test(name)||!!onMedia&&/\.(png|jpe?g)$/i.test(name),async onPart(name,bytes){
  if(!bytes)return;
  if(/\.xlsx$/i.test(name)){await onEmbedded(name,bytes);return;}
  if(/\.(png|jpe?g)$/i.test(name)){await onMedia(name,bytes);return;}
  const doc=parsePart(bytes,name),root=doc.documentElement;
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
    if(el.localName==='Default'){
     const ext=el.getAttribute('Extension');if(!Object.hasOwn(defaultTypes,ext)||defaultTypes[ext]!==type||defaults.has(ext))fail('manifest_type');defaults.set(ext,type);
    }
    if(el.localName==='Override'){
     const part=el.getAttribute('PartName')||'';
     if(!part.startsWith('/')||!names.has(part.slice(1)))fail('content_type_target');
     if(printerParts.has(part.slice(1)))fail('printer_type');
     if(spec(part.slice(1))?.[2]!==type||overrides.has(part.slice(1)))fail('manifest_type');overrides.set(part.slice(1),type);
     if(part==='/ppt/presentation.xml'&&type==='application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml')main=true;
    }
   }
  }
  if(name==='ppt/presentation.xml'&&(root.namespaceURI!==P||root.localName!=='presentation'))fail('presentation');
  const expected=spec(name);if(expected&&expected[3]&&(root.namespaceURI!==expected[3]||root.localName!==expected[4]))fail('part_root');
  if(/\.rels$/i.test(name)){
   if(root.namespaceURI!==REL||root.localName!=='Relationships')fail('relationship_root');
   const source=relationshipSource(name),ids=new Set();
   if(source&&(!names.has(source)||!spec(source)||!edges[spec(source)[0]]))fail('relationship_source');
   const targets=[];graph.set(source,targets);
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
    const targetSpec=spec(dest),sourceKind=source?spec(source)[0]:'root';
    if(!targetSpec||targetSpec[5]!==type||!edges[sourceKind]?.includes(targetSpec[0]))fail('relationship_type');
    targets.push(dest);
    if(!source&&type===OFFICE+'officeDocument'&&dest==='ppt/presentation.xml')officeRoot=true;
    relationships++;
   }
  }
 }});
 if(!main||!officeRoot)fail('main_part');
 if(printerParts.size&&(!printerDefault||printerRefs.size!==printerParts.size))fail('printer_relationship');
 for(const name of names){
  if(name==='[Content_Types].xml')continue;
  const type=name.endsWith('.rels')?defaultTypes.rels:spec(name)?.[2];
  const actual=overrides.get(name)||defaults.get(name.split('.').pop());
  if(!type||actual!==type)fail('manifest_coverage');
 }
 const reachable=new Set(),pending=[''];
 while(pending.length){const source=pending.pop();for(const dest of graph.get(source)||[]){if(!reachable.has(dest)){reachable.add(dest);pending.push(dest);}}}
 for(const name of names){
  if(name==='[Content_Types].xml'||name==='_rels/.rels')continue;
  if(!reachable.has(name.endsWith('.rels')?relationshipSource(name):name))fail('unreachable_part');
 }
 return {...report,relationships};
}
