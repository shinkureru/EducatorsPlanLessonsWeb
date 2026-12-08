// C1b: semantic screening for original-file candidates, not upload authorization.
import {inspectStorageCandidate} from './pptx-preflight.mjs';
import {makeServerXmlParser} from './pptx-xml.mjs';
import {verifyPptxOpc} from '../src/lib/pptxOpcPolicy.mjs';
export async function preflightPptxOpc(input){
 const {opaqueParts}=inspectStorageCandidate(input);
 const report=await verifyPptxOpc(input,makeServerXmlParser());
 return {...report,opaqueParts,stage:'opc-screened',eligibleForStorage:false};
}
