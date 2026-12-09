import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {screenRenderCandidate} from './render-candidate.mjs';
import {validateOriginalPptx} from '../../worker/pptx-admission.mjs';
const fixture=n=>new Uint8Array(readFileSync(new URL('./fixtures/'+n+'.pptx',import.meta.url)));
for(const [name,aspect] of [['candidate-wide','16:9'],['candidate-classic','4:3']]){
 const r=await screenRenderCandidate(fixture(name));assert.equal(r.aspect,aspect);assert.equal(r.slides,3);assert.equal(r.mediaCount,1);assert.equal(r.renderingAuthorized,false);assert.equal(r.productionActivationAuthorized,false);
 console.log('RENDER_CANDIDATE_SCREENED',name,JSON.stringify(r));
}
for(const name of ['zh-teaching','zh-teaching-4x3','stress-raster']){
 assert.equal(await validateOriginalPptx(fixture(name)),true);
 await assert.rejects(screenRenderCandidate(fixture(name)));
}
for(const name of ['reject-nested-formula','reject-png-filter','reject-external','reject-dtd'])await assert.rejects(screenRenderCandidate(fixture(name)));
console.log('RENDER_CANDIDATE_QA passed: two narrow synthetic candidates, three original-only decks refused, negative files never rendered');

for(const [name,aspect] of [['candidate-long-wide','16:9'],['candidate-long-classic','4:3']]){
 const bytes=fixture(name);
 await assert.rejects(screenRenderCandidate(bytes),/slide_count/);
 const r=await screenRenderCandidate(bytes,{longSynthetic:true});
 assert.equal(r.profile,'render-candidate-long-qa-v1');assert.equal(r.slides,12);assert.equal(r.aspect,aspect);assert.equal(r.mediaCount,4);assert.equal(r.mediaPixels,41600);assert.equal(r.renderingAuthorized,false);assert.equal(r.productionActivationAuthorized,false);
 console.log('LONG_CANDIDATE_SCREENED',name,JSON.stringify(r));
}
