import test from 'node:test';
import assert from 'node:assert/strict';
import {fontHints} from '../scripts/font-preload.mjs';
const names=['assets/a-abc.woff2','assets/b-def.woff2','assets/c-ghi.woff2'];
const css=(base)=>[
 '@font-face{font-family:Huninn;src:url('+base+names[0]+') format("woff2");unicode-range:U+0000-00FF}',
 '@font-face{font-family:Huninn;src:url(./b-def.woff2) format("woff2");unicode-range:U+4E00-9FFF}',
 '@font-face{font-family:Huninn;src:url(./c-ghi.woff2) format("woff2");unicode-range:U+4???}',
 '@font-face{font-family:Huninn;src:url(https://other.invalid/x.woff2);unicode-range:U+0-10FFFF}'
].join('');
for(const base of ['/','/EducatorsPlanLessonsWeb/'])test('startup hints are same-origin, bounded, and use built base '+base,()=>{
 const hints=fontHints({base,cssFile:'assets/fonts-hash.css',cssText:css(base),fontSizes:{[names[0]]:12000,[names[1]]:30000,[names[2]]:60000}});
 assert.deepEqual(new Set(hints.files),new Set(names.slice(0,2)));
 assert.equal(hints.bytes,42000);assert.ok(hints.covered>0);
 assert.ok(hints.markup.includes('href="'+base+names[0]+'"'));
 assert.ok(hints.markup.includes('href="'+base+'assets/fonts-hash.css"'));
 assert.equal((hints.markup.match(/as="font"/g)||[]).length,2);
 assert.ok(!hints.markup.includes('other.invalid'));assert.ok(!hints.markup.includes(names[2]));
});
test('fails instead of emitting missing, foreign or over-budget fonts',()=>{
 assert.throws(()=>fontHints({base:'/',cssFile:'assets/fonts-hash.css',cssText:css('/'),fontSizes:{[names[1]]:49000}}),/No matching/);
 assert.throws(()=>fontHints({base:'/foreign/',cssFile:'assets/fonts-hash.css',cssText:css('/'),fontSizes:{}}),/Invalid/);
});
