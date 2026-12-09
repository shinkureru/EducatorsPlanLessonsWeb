import test from 'node:test';import assert from 'node:assert/strict';import {demoMatches,demoPage} from '../src/lib/demoList.mjs';
test('demo collection matches literal case-insensitive text, exact category and split tags without altering records',()=>{
 const row={title_md:'ABC 教案',body_md:'內文',category_md:'高三',tags_md:' A，研究、閱讀\n論證'};
 for(const q of ['abc','內文','高三','研究',''])assert.equal(demoMatches(row,q,null,null),true);
 assert.equal(demoMatches(row,'abc','高三','研究'),true);assert.equal(demoMatches(row,'abc','高','研究'),false);assert.equal(demoMatches(row,'abc',null,'研'),false);assert.equal(demoMatches(row,'abc',null,'a'),false);assert.equal(demoMatches(row,' ABC',null,null),false);assert.equal(demoMatches(row,'missing',null,null),false);
 const rows=Array.from({length:31},(_,i)=>({...row,id:i}));const a=demoPage(rows,1),b=demoPage(rows,2);assert.equal(a.items.length,30);assert.equal(a.hasMore,true);assert.deepEqual(b,{items:[rows[30]],hasMore:false});assert.equal(a.items[0],rows[0]);assert.equal(rows.length,31);
});
