import test from 'node:test';
import assert from 'node:assert/strict';
import {createInterruptionScope} from '../src/motion/interruptions.mjs';
// Record DOM-compatible listener identity, including capture. Node EventTarget
// differs from browsers for removeEventListener's boolean capture option.
function target(){
 const listeners=new Map();let adds=0,removes=0;
 const capture=options=>typeof options==='boolean'?options:!!options?.capture;
 return {
  addEventListener(type,fn,options){const key=type+':'+capture(options);if(!listeners.has(key))listeners.set(key,new Set());listeners.get(key).add(fn);adds++;},
  removeEventListener(type,fn,options){const key=type+':'+capture(options);listeners.get(key)?.delete(fn);removes++;},
  emit(type){for(const c of [true,false])for(const fn of [...(listeners.get(type+':'+c)||[])])fn();},
  count(){return [...listeners.values()].reduce((n,s)=>n+s.size,0);},
  counts(){return {adds,removes};}
 };
}
const fixture=()=>({document:target(),window:target(),media:target()});
test('concurrent animation registrations share exactly one listener set, then detach',()=>{
 const targets=fixture();let interrupts=0;const scope=createInterruptionScope(targets,()=>{interrupts++;scope.stop();});
 scope.start();scope.start();scope.start();
 assert.deepEqual(Object.values(targets).map(t=>t.count()),[5,2,1]);
 assert.deepEqual(Object.values(targets).map(t=>t.counts().adds),[5,2,1]);
 targets.document.emit('pointerdown');assert.equal(interrupts,1);
 assert.deepEqual(Object.values(targets).map(t=>t.count()),[0,0,0]);
 scope.stop();targets.window.emit('resize');assert.equal(interrupts,1);
 assert.deepEqual(Object.values(targets).map(t=>t.counts().removes),[5,2,1]);
});
test('all original interruption events are preserved across repeated start/stop cycles',()=>{
 const targets=fixture();let calls=0;const scope=createInterruptionScope(targets,()=>{calls++;scope.stop();});
 for(const [key,type] of [['document','pointerdown'],['document','keydown'],['document','wheel'],['document','touchmove'],['window','resize'],['window','blur'],['document','visibilitychange'],['media','change']]){
  scope.start();targets[key].emit(type);assert.equal(Object.values(targets).reduce((n,t)=>n+t.count(),0),0);
  targets[key].emit(type);
 }
 assert.equal(calls,8);
});
