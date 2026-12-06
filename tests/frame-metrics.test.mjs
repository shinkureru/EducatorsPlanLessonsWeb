import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeFrames} from '../scripts/frame-metrics.mjs';
test('same timestamp is one rendering opportunity; long gaps are preserved',()=>{
 const x=summarizeFrames([0,16,16,32,282,282,298]);
 assert.equal(x.duplicateTimestamps,2);assert.equal(x.frames,4);assert.equal(x.nonIncreasing,0);assert.equal(x.maxMs,250);assert.equal(x.over50ms,1);
});
test('backwards timestamps remain a failure and invalid values reject',()=>{
 assert.equal(summarizeFrames([10,26,25,41]).nonIncreasing,1);
 assert.throws(()=>summarizeFrames([0,NaN]),/invalid/);
});
