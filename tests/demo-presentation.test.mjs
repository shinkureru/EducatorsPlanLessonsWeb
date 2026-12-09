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

test('fixed layouts preserve every text field and stable slide id across changes, reject unknown or read-only mutations',()=>{
 const d=createDemoDeck(),cmd={type:'layout',id:1,value:'center'};
 assert.equal(changeDemoDeck(d,cmd,false),d);
 const changed=changeDemoDeck(d,cmd,true);
 assert.deepEqual(changed.slides[0],{...d.slides[0],layout:'center'});
 assert.equal(changed.selected,d.selected);assert.equal(changed.slides[1],d.slides[1]);
 assert.equal(changeDemoDeck(changed,cmd,true),changed);
 for(const value of ['free','',null,{},'__proto__'])assert.equal(changeDemoDeck(d,{...cmd,value},true),d);
 assert.equal(changeDemoDeck(d,{...cmd,id:999},true),d);
 const restored=changeDemoDeck(changed,{...cmd,value:'points'},true);assert.deepEqual(restored,d);
 assert.equal(changeDemoDeck(changed,{type:'add'},true).slides[1].layout,'points');
});

test('slide text styles are immutable, bounded, resettable and desktop-only',()=>{
 const d=createDemoDeck();let changed=d;
 const settings={titleSize:48,pointSize:38,bold:true,color:'#62477b',align:'right'};
 for(const [key,value] of Object.entries(settings)){
  const command={type:'style',id:1,key,value};
  assert.equal(changeDemoDeck(d,command,false),d);
  changed=changeDemoDeck(changed,command,true);
  assert.equal(changeDemoDeck(changed,command,true),changed);
 }
 assert.deepEqual(changed.slides[0].style,settings);assert.equal(changed.slides[0].title,d.slides[0].title);
 assert.equal(changed.slides[0].points,d.slides[0].points);assert.equal(changed.slides[1],d.slides[1]);
 const invalid=[['titleSize',100],['pointSize',NaN],['bold','true'],['color','url(https://example.com)'],['align','justify'],['__proto__',{}],['constructor',1],['titleSize','48']];
 for(const [key,value] of invalid)assert.equal(changeDemoDeck(changed,{type:'style',id:1,key,value},true),changed);
 assert.equal(changeDemoDeck(changed,{type:'style',id:999,key:'bold',value:false},true),changed);
 const layout=changeDemoDeck(changed,{type:'layout',id:1,value:'center'},true);assert.equal(layout.slides[0].style,changed.slides[0].style);
 const added=changeDemoDeck(changed,{type:'add'},true);assert.deepEqual(added.slides[1].style,d.slides[0].style);
 assert.equal(changeDemoDeck(changed,{type:'reset-style',id:1},false),changed);
 assert.deepEqual(changeDemoDeck(changed,{type:'reset-style',id:1},true),d);
 assert.equal(changeDemoDeck(d,{type:'reset-style',id:1},true),d);
});
