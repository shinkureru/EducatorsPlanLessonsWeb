import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preflightPptxArchive} from '../../worker/pptx-preflight.mjs';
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
