import test from 'node:test';import assert from 'node:assert/strict';
import {pptxCapabilities,validateOriginalPptx} from '../worker/pptx-admission.mjs';
import {createHandler} from '../worker/index.mjs';
import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
const origin='https://lesson.example',env={APP_ORIGIN:origin,ACCESS_ISSUER:'https://example.cloudflareaccess.com',ACCESS_AUD:'a'.repeat(64),ALLOWED_EMAILS:'a@example.com'};
const h=createHandler(async()=>({owner:'a'}));
test('server original-only capability is fail-closed, read-only permits export not upload',async()=>{
 for(const [value,upload,download] of [[undefined,false,false],['true',false,false],['read-only',false,true],['enabled',true,true]]){
  const e={...env,PPTX_ORIGINALS:value};assert.deepEqual(pptxCapabilities(e),{pptxUpload:upload,pptxDownload:download});
  const response=await h(new Request(origin+'/api/attachment-capabilities'),e);assert.equal(response.status,200);assert.deepEqual(await response.json(),{pptxUpload:upload,pptxDownload:download});assert.equal(response.headers.get('cache-control'),'private, no-store');
 }
 const req=(o=origin)=>new Request(origin+'/api/pptx/preflight',{method:'POST',headers:{Origin:o,'content-type':PPTX_MEDIA_TYPE},body:new Uint8Array([80,75,3,4])});
 assert.equal((await h(req(),env)).status,415);
 assert.equal((await h(req('https://evil.example'),{...env,PPTX_ORIGINALS:'enabled'})).status,403);
 assert.equal((await createHandler(async()=>null)(req(),{...env,PPTX_ORIGINALS:'enabled'})).status,401);
 assert.equal((await h(req(),{...env,PPTX_ORIGINALS:'enabled'})).status,415);
 await assert.rejects(validateOriginalPptx(new Uint8Array([80,75,3,4])));
});
