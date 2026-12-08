// Original-download admission only. Does not authorize rendering or promise malware-free content.
import {preflightPptxOpc} from './pptx-opc.mjs';
export const PPTX_ORIGINAL_PROFILE='originals-v1';
export function pptxCapabilities(env){
 const mode=env?.PPTX_ORIGINALS;
 return {pptxUpload:mode==='enabled',pptxDownload:mode==='enabled'||mode==='read-only'};
}
export async function validateOriginalPptx(bytes){
 const report=await preflightPptxOpc(bytes);
 // Printer metadata is bounded and relationship-checked but opaque. It is stored
 // only as part of the original, never parsed or served separately.
 if(report.unparsedParts>1)throw Error('pptx_printer_budget');
 return true;
}
