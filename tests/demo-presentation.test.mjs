import test from 'node:test';import assert from 'node:assert/strict';
import {createDemoDeck,changeDemoDeck,MAX_SLIDES,TITLE_LIMIT,POINT_LIMIT} from '../src/features/presentation/demoDeck.mjs';
test('native demo deck preserves stable selection, immutable updates and bounded reorder/delete',()=>{
 const original=createDemoDeck();let d=changeDemoDeck(original,{type:'add'},true);assert.equal(d.slides.length,4);assert.equal(d.selected,4);assert.deepEqual(d.slides.map(s=>s.id),[1,4,2,3]);assert.equal(original.slides.length,3);
 d=changeDemoDeck(d,{type:'text',id:4,field:0,value:'新課程'},true);assert.equal(d.slides[1].title,'新課程');d=changeDemoDeck(d,{type:'move',id:4,direction:1},true);assert.deepEqual(d.slides.map(s=>s.id),[1,2,4,3]);assert.equal(d.selected,4);
 d=changeDemoDeck(d,{type:'remove',id:4},true);assert.equal(d.selected,3);d=changeDemoDeck(d,{type:'add'},true);assert.equal(d.selected,5);
 assert.deepEqual(createDemoDeck(),original);
});
test('read-only deck permits selection but rejects all mutations, caps page and text sizes',()=>{
 const d=createDemoDeck();for(const command of [{type:'add'},{type:'remove',id:1},{type:'move',id:1,direction:1},{type:'text',id:1,field:0,value:'x'}])assert.equal(changeDemoDeck(d,command,false),d);
 assert.equal(changeDemoDeck(d,{type:'select',id:2},false).selected,2);
 for(const command of [{type:'select',id:999},{type:'move',id:1,direction:-1},{type:'move',id:1,direction:2},{type:'text',id:1,field:0,value:'字'.repeat(TITLE_LIMIT+1)},{type:'text',id:1,field:1,value:'a'.repeat(POINT_LIMIT+1)},{type:'text',id:1,field:4,value:'x'},{type:'text',id:1,field:0,value:'\u0000'}])assert.equal(changeDemoDeck(d,command,true),d);
 let full=d;while(full.slides.length<MAX_SLIDES)full=changeDemoDeck(full,{type:'add'},true);assert.equal(changeDemoDeck(full,{type:'add'},true),full);
 let single=d;while(single.slides.length>1)single=changeDemoDeck(single,{type:'remove',id:single.selected},true);assert.equal(changeDemoDeck(single,{type:'remove',id:single.selected},true),single);
});
