import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preflightPptxArchive} from '../../worker/pptx-preflight.mjs';
import {preflightPptxOpc} from '../../worker/pptx-opc.mjs';
const fixture=name=>new Uint8Array(readFileSync(new URL('./fixtures/'+name+'.pptx',import.meta.url)));
for(const name of ['zh-teaching','zh-teaching-4x3']){
 const result=await preflightPptxArchive(fixture(name));
 assert.ok(result.entries>0&&result.opaqueParts>0);
 assert.equal(result.eligibleForStorage,false);
 console.log('STORAGE_ARCHIVE_PREFLIGHT',name,JSON.stringify(result));
}
for(const name of ['reject-dtd','reject-unrelated-bin'])await assert.rejects(preflightPptxArchive(fixture(name)));
for(const name of ['reject-external','reject-macro-type','reject-missing-target','reject-printer-type','reject-printer-relationship']){
 // Archive-only is not a semantic validator. Even if it passes, storage stays disabled.
 try{assert.equal((await preflightPptxArchive(fixture(name))).eligibleForStorage,false);}catch(e){if(e instanceof assert.AssertionError)throw e;}
}

for(const name of ['zh-teaching','zh-teaching-4x3']){
 const r=await preflightPptxOpc(fixture(name));assert.ok(r.relationships>0&&r.opaqueParts>0);assert.equal(r.eligibleForStorage,false);
 console.log('STORAGE_OPC_PREFLIGHT',name,JSON.stringify(r));
}
for(const [name,reason] of Object.entries({'reject-external':'relationship_policy','reject-dtd':'declaration','reject-macro-type':'active_type','reject-missing-target':'missing_target','reject-printer-type':'printer_type','reject-printer-relationship':'printer_relationship'})){
 await assert.rejects(preflightPptxOpc(fixture(name)),new RegExp('pptx_opc_'+reason));
}
await assert.rejects(preflightPptxOpc(fixture('reject-unrelated-bin')));

for(const [name,reason] of [['reject-nested-external','relationship'],['reject-nested-formula','active_element']]){
 await assert.rejects(preflightPptxOpc(fixture(name)),new RegExp('pptx_workbook_'+reason));
}
const chart=await preflightPptxOpc(fixture('zh-teaching'));
assert.equal(chart.workbooks,1);assert.ok(chart.nestedExpandedBytes>0);assert.equal(chart.unparsedParts,1);

for(const [name,reason] of [['reject-outer-mime','manifest_type'],['reject-outer-rel','relationship_type'],['reject-outer-unknown','unsupported_part']]){
 await assert.rejects(preflightPptxOpc(fixture(name)),new RegExp('pptx_opc_'+reason));
}

for(const [name,reason] of [['reject-media-signature','dimensions'],['reject-media-dimensions','dimensions'],['reject-media-trailing','png_chunk']]){
 await assert.rejects(preflightPptxOpc(fixture(name)),new RegExp('pptx_media_'+reason));
}
const media=await preflightPptxOpc(fixture('zh-teaching'));assert.ok(media.mediaCount>=2&&media.mediaPixels>0);

for(const mode of ['filter','short','long','interlace']){
 await assert.rejects(preflightPptxOpc(fixture('reject-png-'+mode)),new RegExp('pptx_media_'+(mode==='interlace'?'png_profile':'png_pixels')));
}

for(const [name,reason] of [['reject-jpeg-trailing','jpeg_structure'],['reject-jpeg-marker','jpeg_profile']])await assert.rejects(preflightPptxOpc(fixture(name)),new RegExp('pptx_media_'+reason));
