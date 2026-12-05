import test from 'node:test';
import assert from 'node:assert/strict';
import {outlinePage,OUTLINE_PAGE_SIZE} from '../src/lib/readerOutline.mjs';
const headings=Array.from({length:85},(_,i)=>({title:`段落 ${i+1}`,index:i}));
test('long outline paginates every heading in document order without truncation',()=>{
 const first=outlinePage(headings,'',0),last=outlinePage(headings,'',99);
 assert.equal(first.items.length,OUTLINE_PAGE_SIZE);assert.equal(first.pages,5);
 assert.equal(last.index,4);assert.equal(last.items.at(-1),headings[84]);
 assert.deepEqual(Array.from({length:first.pages},(_,i)=>outlinePage(headings,'',i).items).flat(),headings);
});
test('search covers later headings, preserves duplicates and handles empty result',()=>{
 const items=[...headings,{title:'ＡＢＣ 重複',index:85},{title:'abc 重複',index:86}];
 assert.deepEqual(outlinePage(items,' abc ',10).items,items.slice(-2));
 assert.equal(outlinePage(items,'段落 85',0).items[0],items[84]);
 assert.deepEqual(outlinePage(items,'不存在',8),{items:[],total:0,pages:1,index:0});
 assert.equal(outlinePage(items,'',-1).index,0);
});
