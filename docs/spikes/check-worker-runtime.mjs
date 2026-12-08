import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const url='http://127.0.0.1:8799';
let ready=false;
for(let i=0;i<100;i++){try{if(await (await fetch(url)).text()==='local-pptx-probe'){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,300));}
assert.ok(ready,'local worker started');
for(const [name,reason] of [['zh-teaching',null],['zh-teaching-4x3',null],['reject-external','pptx_opc_relationship_policy'],['reject-nested-external','pptx_workbook_relationship'],['reject-nested-formula','pptx_workbook_active_element'],['reject-outer-mime','pptx_opc_manifest_type'],['reject-outer-rel','pptx_opc_relationship_type'],['reject-outer-unknown','pptx_opc_unsupported_part'],['reject-media-dimensions','pptx_media_dimensions'],['reject-media-trailing','pptx_media_png_chunk'],['reject-png-filter','pptx_media_png_pixels'],['reject-png-short','pptx_media_png_pixels'],['reject-png-long','pptx_media_png_pixels'],['reject-png-interlace','pptx_media_png_profile'],['reject-jpeg-trailing','pptx_media_jpeg_structure'],['reject-jpeg-marker','pptx_media_jpeg_profile']]){
 const body=readFileSync(new URL('./fixtures/'+name+'.pptx',import.meta.url)),start=performance.now();
 const res=await fetch(url+'/probe',{method:'POST',body}),result=await res.json();
 if(reason){assert.equal(res.status,422);assert.equal(result.error,reason);}else{assert.equal(res.status,200);assert.equal(result.eligibleForStorage,false);assert.equal(result.workbooks,1);}
 console.log('LOCAL_WORKER',name,res.status,Math.round(performance.now()-start)+'ms',JSON.stringify(result));
}
