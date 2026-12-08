// Strict chart data workbook subset. No calculation, execution or external I/O.
import {inspectPptxEnvelope,verifyPptxEnvelope} from '../src/lib/pptxEnvelope.mjs';
import {resolveTarget} from '../src/lib/pptxOpcPolicy.mjs';
const CT='http://schemas.openxmlformats.org/package/2006/content-types',REL='http://schemas.openxmlformats.org/package/2006/relationships',O='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',S='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const fail=code=>{throw Error('pptx_workbook_'+code);};
const mime='application/vnd.openxmlformats-officedocument.';
const specs=[
 [/^xl\/workbook\.xml$/,mime+'spreadsheetml.sheet.main+xml','workbook',S,O+'officeDocument'],
 [/^xl\/worksheets\/sheet[1-9][0-9]*\.xml$/,mime+'spreadsheetml.worksheet+xml','worksheet',S,O+'worksheet'],
 [/^xl\/sharedStrings\.xml$/,mime+'spreadsheetml.sharedStrings+xml','sst',S,O+'sharedStrings'],
 [/^xl\/styles\.xml$/,mime+'spreadsheetml.styles+xml','styleSheet',S,O+'styles'],
 [/^xl\/theme\/theme[1-9][0-9]*\.xml$/,mime+'theme+xml','theme','http://schemas.openxmlformats.org/drawingml/2006/main',O+'theme'],
 [/^docProps\/core\.xml$/,'application/vnd.openxmlformats-package.core-properties+xml','coreProperties','http://schemas.openxmlformats.org/package/2006/metadata/core-properties',REL+'/metadata/core-properties'],
 [/^docProps\/app\.xml$/,mime+'extended-properties+xml','Properties','http://schemas.openxmlformats.org/officeDocument/2006/extended-properties',O+'extended-properties']
];
const spec=name=>specs.find(x=>x[0].test(name));
const meta=name=>name==='[Content_Types].xml'||name==='_rels/.rels'||name==='xl/_rels/workbook.xml.rels';
export const WORKBOOK_LIMITS=Object.freeze({file:2*1024*1024,entries:64,total:4*1024*1024,count:4});
export function screenWorkbookElement(tag){
 if(tag.uri===S&&['f','definedName','externalReference','externalReferences','oleObject','oleObjects','controls','hyperlink','hyperlinks','dataValidation','dataValidations','extLst'].includes(tag.local))fail('active_element');
}
export async function verifyChartWorkbook(input,parsePart,remaining=WORKBOOK_LIMITS.total){
 const {parts,total}=inspectPptxEnvelope(input,{kind:'xlsx'});
 if(input.length>WORKBOOK_LIMITS.file||parts.length>WORKBOOK_LIMITS.entries||total>remaining||total>WORKBOOK_LIMITS.total)fail('budget');
 const names=new Set(parts.map(p=>p.name)),declared=new Set(),referenced=new Set();
 for(const name of names)if(!meta(name)&&!spec(name))fail('part');
 let main=false;
 await verifyPptxEnvelope(input,{kind:'xlsx',onPart(name,bytes){
  if(!bytes)fail('part');
  const root=parsePart(bytes).documentElement;
  if(name==='[Content_Types].xml'){
   if(root.namespaceURI!==CT||root.localName!=='Types')fail('type');
   const defaults=new Set();
   for(const el of root.children){
    if(el.namespaceURI!==CT)fail('type');
    const type=el.getAttribute('ContentType');
    if(el.localName==='Default'){
     const ext=el.getAttribute('Extension');
     if(defaults.has(ext)||!((ext==='xml'&&type==='application/xml')||(ext==='rels'&&type==='application/vnd.openxmlformats-package.relationships+xml')))fail('type');defaults.add(ext);
    }else if(el.localName==='Override'){
     const path=el.getAttribute('PartName')||'',part=path.slice(1);
     if(!path.startsWith('/')||!names.has(part)||spec(part)?.[1]!==type||declared.has(part))fail('type');declared.add(part);
    }else fail('type');
   }
  }else if(name.endsWith('.rels')){
   if(root.namespaceURI!==REL||root.localName!=='Relationships')fail('relationship');
   const source=name==='_rels/.rels'?'':'xl/workbook.xml',ids=new Set();
   for(const el of root.children){
    const id=el.getAttribute('Id'),type=el.getAttribute('Type'),mode=el.getAttribute('TargetMode');
    if(el.namespaceURI!==REL||el.localName!=='Relationship'||!id||ids.has(id)||mode!==null&&mode!=='Internal')fail('relationship');
    ids.add(id);
    const dest=resolveTarget(source,el.getAttribute('Target'));
    if(!names.has(dest)||spec(dest)?.[4]!==type||referenced.has(dest))fail('relationship');
    if(source===''&&!/^(xl\/workbook\.xml|docProps\/)/.test(dest)||source!==''&&(!dest.startsWith('xl/')||dest==='xl/workbook.xml'))fail('relationship');
    referenced.add(dest);
    if(source===''&&dest==='xl/workbook.xml')main=true;
   }
  }else{
   const expected=spec(name);
   if(!expected||root.localName!==expected[2]||root.namespaceURI!==expected[3])fail('root');
  }
 }});
 if(!main||[...names].some(n=>!meta(n)&&(!declared.has(n)||!referenced.has(n))))fail('coverage');
 return {entries:parts.length,expandedBytes:total};
}
