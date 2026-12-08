import test from 'node:test';
import assert from 'node:assert/strict';
import {measurePptxPreflight} from '../src/lib/stagingPptxProbe.mjs';
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
const file=new Blob([Uint8Array.of(80,75,3,4)]);
test('staging preflight uses capability then one non-persisting authenticated endpoint and reports only bounded metadata',async()=>{
 const calls=[],times=[100,143];
 const result=await measurePptxPreflight(file,async(path,init)=>{
  calls.push(path);
  if(path.endsWith('capabilities')){assert.equal(init.method,'GET');return Response.json({pptxUpload:false,pptxDownload:true,account:'not included'});}
  assert.equal(init.method,'POST');assert.equal(init.headers['Content-Type'],PPTX_MEDIA_TYPE);assert.equal(init.body,file);
  return Response.json({valid:true,private:'not included'});
 },{now:()=>times.shift()});
 assert.deepEqual(calls,['/api/attachment-capabilities','/api/pptx/preflight']);
 assert.deepEqual(result,{bytes:4,elapsedMs:43,mode:'read-only',outcome:'accepted',httpStatus:200});
});
test('disabled mode, oversized input, unexpected errors and cancellation cannot pass',async()=>{
 let calls=0;const disabled=async()=>{calls++;return Response.json({pptxUpload:false,pptxDownload:false});};
 await assert.rejects(measurePptxPreflight(file,disabled),/pptx_disabled/);assert.equal(calls,1);
 await assert.rejects(measurePptxPreflight(new Blob([new Uint8Array(10*1024*1024+1)]),disabled),/file_too_large/);assert.equal(calls,1);
 const ac=new AbortController();ac.abort();await assert.rejects(measurePptxPreflight(file,disabled,{signal:ac.signal}));assert.equal(calls,1);
 const request=status=>async path=>path.endsWith('capabilities')?Response.json({pptxUpload:true,pptxDownload:true}):Response.json({error:'pptx_unsupported',private:'no'},{status});
 assert.equal((await measurePptxPreflight(file,request(415))).outcome,'rejected');
 await assert.rejects(measurePptxPreflight(file,request(503)),/preflight_unconfirmed/);
});

test('malformed or inconsistent capabilities do not send bytes; abort during response parsing rejects',async()=>{
 for(const caps of [null,{}, {pptxUpload:true,pptxDownload:false},{pptxUpload:'true',pptxDownload:true}]){
  let calls=0;await assert.rejects(measurePptxPreflight(file,async()=>{calls++;return Response.json(caps);}),/capability_unconfirmed/);assert.equal(calls,1);
 }
 const ac=new AbortController();
 await assert.rejects(measurePptxPreflight(file,async path=>path.endsWith('capabilities')?Response.json({pptxUpload:true,pptxDownload:true}):{status:200,json:async()=>{ac.abort();return {valid:true};}},{signal:ac.signal}),e=>e.name==='AbortError');
});
