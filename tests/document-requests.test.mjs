import test from 'node:test';
import assert from 'node:assert/strict';
import {revisionedSave,revisionedRemove,exactListQuery} from '../src/lib/documentRequests.mjs';
test('document write adapter preserves exact paths, payloads and one call',async()=>{
 for(const prefix of ['/api/lessons','/api/resources','/api/planner']){
  const calls=[],request=async(...args)=>{calls.push([prefix+args[0],...args.slice(1)]);return {ok:true};};
  const fields={title_md:'中文',body_md:'內容',category_md:'',tags_md:''};
  assert.deepEqual(await revisionedSave(request,'test-id',0,fields),{ok:true});
  await revisionedSave(request,'test-id',3,fields);
  await revisionedRemove(request,'test-id',3);
  assert.deepEqual(calls,[[prefix,'POST',{...fields,id:'test-id'}],[prefix+'/test-id','PUT',{...fields,revision:3}],[prefix+'/test-id','DELETE',{revision:3}]]);
  assert.equal(Object.hasOwn(fields,'revision'),false);
  const failure=Error('conflict');let attempts=0;
  await assert.rejects(revisionedSave(async()=>{attempts++;throw failure;},'test-id',3,fields),e=>e===failure);
  assert.equal(attempts,1);
 }
});
test('exact query preserves empty-vs-omitted filters and encoding/order',()=>{
 assert.equal(exactListQuery({q:'中文 & #',page:'1'},null,null),'?'+new URLSearchParams({q:'中文 & #',page:'1'}));
 assert.equal(exactListQuery({kind:'material',q:'',favorite:'1',page:'2'},'', '國文 & 詩'),'?'+new URLSearchParams({kind:'material',q:'',favorite:'1',page:'2',exactCategory:'',exactTag:'國文 & 詩'}));
 assert.equal(exactListQuery({kind:'calendar',q:'',page:'1',from:'2026-12-09',to:'2026-12-15'},null,null,{coverage:'material'}),'?kind=calendar&q=&page=1&from=2026-12-09&to=2026-12-15&coverage=material');
});
