import test from 'node:test';
import assert from 'node:assert/strict';
import {stepSlide,keyboardDelta} from '../docs/spikes/presentation-controls.mjs';
test('presentation navigation clamps at both boundaries',()=>{assert.equal(stepSlide(0,-1,3),0);assert.equal(stepSlide(0,1,3),1);assert.equal(stepSlide(2,1,3),2);assert.equal(stepSlide(0,1,1),0);assert.throws(()=>stepSlide(0,1,0),RangeError);});
test('presentation keys do not capture Escape or unrelated keys',()=>{for(const key of ['ArrowRight','ArrowDown','PageDown',' '])assert.equal(keyboardDelta(key),1);for(const key of ['ArrowLeft','ArrowUp','PageUp'])assert.equal(keyboardDelta(key),-1);for(const key of ['Escape','Enter','a'])assert.equal(keyboardDelta(key),0);});
