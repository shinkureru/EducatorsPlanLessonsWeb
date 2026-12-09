import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FIGURE_KEYS,figureKey} from '../src/lib/demoFigureKey.mjs';
test('demo figures map only the five fixed exact keys; never accept encoded paths or external URLs',()=>{
 for(const key of FIGURE_KEYS){assert.equal(figureKey('demo-figure:'+key),key);const svg=readFileSync(new URL('../src/demo-figures/'+key+'.svg',import.meta.url),'utf8');assert.match(svg,/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="800" height="450" viewBox="0 0 800 450">/);assert.doesNotMatch(svg,/<(?:script|foreignObject|image|use|a)\b|\bon\w+\s*=|\b(?:href|src)\s*=/i);}
 for(const v of ['demo-figure:__proto__','demo-figure:../space','demo-figure:space?x=1','demo-figure:%73pace','demo-figure:space#x','demo-figure:space/','https://example.com/space.svg','data:image/svg+xml,','demo-figure:constructor','Demo-figure:space',null])assert.equal(figureKey(v),'');
});
