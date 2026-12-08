import test from 'node:test';import assert from 'node:assert/strict';
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
import {presentationPdfMatches} from '../src/lib/presentationFallback.mjs';
import {boundedOriginal,canDownloadOriginal} from '../src/lib/attachmentDownload.mjs';
const pptx={id:'p',filename:'國語.pptx',media_type:PPTX_MEDIA_TYPE,state:'ready',size_bytes:4},pdf={id:'d',filename:'國語.PDF',media_type:'application/pdf',state:'ready',size_bytes:4};
test('unique same-stem ready PDF within supplied resource, no guess on duplicates or invalid metadata',()=>{
 assert.equal(presentationPdfMatches([pptx,pdf]).get('p'),pdf);
 for(const other of [{...pdf,filename:'其他.pdf'},{...pdf,state:'pending'},{...pdf,size_bytes:0},{...pdf,media_type:'image/png'},{...pdf,filename:'../國語.pdf'}])assert.equal(presentationPdfMatches([pptx,other]).size,0);
 assert.equal(presentationPdfMatches([pptx,pdf,{...pdf,id:'d2',state:'failed'}]).size,0);
 assert.equal(presentationPdfMatches([pptx,pdf,{...pptx,id:'p2'}]).size,0);
 assert.equal(presentationPdfMatches([{...pptx,filename:'Cafe\u0301.pptx'},{...pdf,filename:'Café.pdf'}]).size,1);
 assert.equal(presentationPdfMatches([{...pptx,filename:'A.pptx'},{...pdf,filename:'a.pdf'}]).size,0);
});
test('bounded download exact MIME and bytes; bad headers rejected before read, oversized streams cancelled',async()=>{
 const bytes=Uint8Array.of(1,2,3,4),mime=pdf.media_type;
 assert.equal(canDownloadOriginal(pdf),true);assert.equal(canDownloadOriginal({...pdf,size_bytes:10485761}),false);
 const r=(body=bytes,headers={})=>new Response(body,{headers:{'content-type':mime,...headers}});
 assert.deepEqual(new Uint8Array(await (await boundedOriginal(r(),pdf)).arrayBuffer()),bytes);
 await assert.rejects(boundedOriginal(r(bytes,{'content-length':'5'}),pdf),/attachment_size_mismatch/);
 await assert.rejects(boundedOriginal(r(bytes,{'content-type':'text/html'}),pdf),/attachment_download_failed/);
 await assert.rejects(boundedOriginal(r(bytes.slice(0,3)),pdf),/attachment_size_mismatch/);
 let cancelled=false;const stream=new ReadableStream({start(c){c.enqueue(new Uint8Array(5));},cancel(){cancelled=true;}});
 await assert.rejects(boundedOriginal(r(stream),pdf),/attachment_size_mismatch/);assert.equal(cancelled,true);
});
