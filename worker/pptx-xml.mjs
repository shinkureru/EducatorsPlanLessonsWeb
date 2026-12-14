// Namespace-aware SAX adapter: validate all XML, retain only root + direct children.
// No entity resolver, no DOM, no network, no custom XML tokenizer.
import {SaxesParser} from 'saxes';
const fail=code=>{throw Error('pptx_opc_'+code);};
const decoder=new TextDecoder('utf-8',{fatal:true});
export const XML_LIMITS=Object.freeze({bytes:2*1024*1024,depth:64,elements:50000,archiveElements:150000,attributes:128,directChildren:4096});
// 可選文字/結束標籤回呼供離線擷取使用；原預檢預設行為及全部限制不變。
export function makeServerXmlParser({onElement,onClose,onText}={}){
 let archiveElements=0;
 return bytes=>{
  if(!(bytes instanceof Uint8Array)||bytes.length>XML_LIMITS.bytes)fail('xml_budget');
  let text;try{text=decoder.decode(bytes);}catch{fail('encoding');}
  if(/<!\s*(?:DOCTYPE|ENTITY)\b|<\?xml-stylesheet\b|\u0000/i.test(text))fail('declaration');
  let root=null,depth=0,elements=0;
  const parser=new SaxesParser({xmlns:true});
  parser.on('error',()=>fail('malformed_xml'));
  parser.on('doctype',()=>fail('declaration'));
  parser.on('processinginstruction',()=>fail('declaration'));
  parser.on('xmldecl',d=>{if(d.version!=='1.0'||d.encoding&&!/^utf-8$/i.test(d.encoding))fail('encoding');});
  parser.on('opentag',tag=>{
   depth++;elements++;archiveElements++;
   const attrs=Object.values(tag.attributes);
   if(depth>XML_LIMITS.depth||elements>XML_LIMITS.elements||archiveElements>XML_LIMITS.archiveElements||attrs.length>XML_LIMITS.attributes)fail('xml_budget');
   onElement?.(tag);
   if(depth>2)return;
   const values=Object.create(null);
   for(const a of attrs)if(!a.uri)values[a.local]=a.value;
   const el={localName:tag.local,namespaceURI:tag.uri,children:[],getAttribute:key=>Object.hasOwn(values,key)?values[key]:null};
   if(depth===1)root=el;
   else {if(!root||root.children.length>=XML_LIMITS.directChildren)fail('xml_budget');root.children.push(el);}
  });
  parser.on('text',value=>onText?.(value));
  parser.on('cdata',value=>onText?.(value));
  parser.on('closetag',tag=>{onClose?.(tag);depth--;});
  parser.write(text).close();
  if(!root||depth!==0)fail('malformed_xml');
  return {documentElement:root};
 };
}
