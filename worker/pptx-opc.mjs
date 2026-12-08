// C1b: semantic screening for original-file candidates, not upload authorization.
import {inspectStorageCandidate} from './pptx-preflight.mjs';
import {makeServerXmlParser} from './pptx-xml.mjs';
import {verifyChartWorkbook,screenWorkbookElement,WORKBOOK_LIMITS} from './pptx-workbook.mjs';
import {screenRaster,PPTX_MEDIA_LIMITS} from './pptx-media.mjs';
import {verifyPptxOpc} from '../src/lib/pptxOpcPolicy.mjs';
export async function preflightPptxOpc(input){
 const {opaqueParts}=inspectStorageCandidate(input);
 let workbooks=0,nestedExpandedBytes=0,mediaCount=0,mediaPixels=0;
 const parseWorkbook=makeServerXmlParser({onElement:screenWorkbookElement});
 const report=await verifyPptxOpc(input,makeServerXmlParser(),{async onMedia(name,bytes){
  if(++mediaCount>PPTX_MEDIA_LIMITS.count)throw Error('pptx_media_budget');
  mediaPixels+=await screenRaster(name,bytes);
  if(mediaPixels>PPTX_MEDIA_LIMITS.totalPixels)throw Error('pptx_media_budget');
 },async onEmbedded(name,bytes){
  if(++workbooks>WORKBOOK_LIMITS.count)throw Error('pptx_workbook_budget');
  const r=await verifyChartWorkbook(bytes,parseWorkbook,WORKBOOK_LIMITS.total-nestedExpandedBytes);
  nestedExpandedBytes+=r.expandedBytes;
 }});
 return {...report,opaqueParts,workbooks,nestedExpandedBytes,mediaCount,mediaPixels,unparsedParts:opaqueParts-workbooks,stage:'opc-screened',eligibleForStorage:false};
}
