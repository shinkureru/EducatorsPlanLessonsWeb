// Browser adapter. Shared policy is copied from src/lib by the spike build.
import {verifyPptxOpc} from './vendor/pptxOpcPolicy.mjs';
export {resolveTarget} from './vendor/pptxOpcPolicy.mjs';
const fail=code=>{throw Error('pptx_opc_'+code);};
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
export const verifySyntheticOpc=input=>verifyPptxOpc(input,parsePart);
