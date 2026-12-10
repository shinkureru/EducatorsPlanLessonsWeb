import test from 'node:test';
import assert from 'node:assert/strict';
import {validPayload,validResource,validEntry,validText,validRevision,safeURL,TEXT_LIMITS} from '../src/lib/documentValidation.mjs';
import {detectType} from '../src/lib/attachmentSignature.mjs';
import {validPayload as lessonWorker} from '../worker/lessons.mjs';
import {validResource as resourceWorker,detectType as signatureWorker,safeURL as urlWorker} from '../worker/resources.mjs';
import {validEntry as plannerWorker} from '../worker/planner.mjs';
const id='00000000-0000-4000-8000-000000000001';
const common={id,title_md:'中文',body_md:'## 課堂\n- [ ] 練習',category_md:'',tags_md:''};
const resource={...common,kind:'material',url:'https://example.com/',favorite:0,lesson_id:id};
const planner={...common,kind:'calendar',scheduled_date:'2028-02-29',start_time:'09:00',end_time:'10:00',status:'planned',lesson_id:null};
test('Worker exports use exactly the shared offline validation implementations',()=>{
 assert.equal(lessonWorker,validPayload);assert.equal(resourceWorker,validResource);assert.equal(plannerWorker,validEntry);assert.equal(signatureWorker,detectType);assert.equal(urlWorker,safeURL);
});
test('shared document validation preserves field allowlists, UTF-8 limits and revision boundaries',()=>{
 for(const [value,validate] of [[common,(v,c)=>validPayload(v,c?'create':'update')],[resource,validResource],[planner,validEntry]]){
  assert.equal(validate(value,true),true);
  const {id:_,...fields}=value;
  assert.equal(validate({...fields,revision:1},false),true);
  for(const revision of [0,-1,1.5,2147483647,'1',null])assert.equal(validate({...fields,revision},false),false);
  for(const bad of [null,[],{}, {...value,owner_id:'other'}, {...value,revision:1},{...value,id:'not-a-uuid'},{...value,title_md:' '},{...value,body_md:'a\u0000b'},{...value,title_md:'字'.repeat(171)},{...value,tags_md:'x'.repeat(2049)}])assert.equal(validate(bad,true),false);
  const {tags_md:removed,...missing}=value;assert.equal(validate(missing,true),false);
  assert.equal(validate({...value,body_md:'x'.repeat(TEXT_LIMITS.body_md)},true),true);
  assert.equal(validate({...value,body_md:'x'.repeat(TEXT_LIMITS.body_md+1)},true),false);
 }
 assert.equal(validText('',0),true);assert.equal(validText('字',2),false);assert.equal(validRevision(2147483646),true);
});
test('resource and calendar rules and legacy signatures are not relaxed',()=>{
 for(const patch of [{url:'http://example.com'},{url:'https://u:p@example.com'},{url:'https://example.com/'+ 'x'.repeat(2048)},{favorite:true},{lesson_id:''},{kind:'pptx'}])assert.equal(validResource({...resource,...patch},true),false);
 assert.equal(validResource({...resource,url:'',lesson_id:null},true),true);
 for(const patch of [{scheduled_date:'2026-02-29'},{end_time:'09:00'},{start_time:null},{kind:'template'},{status:'unknown'},{lesson_id:''}])assert.equal(validEntry({...planner,...patch},true),false);
 assert.equal(validEntry({...planner,kind:'template',scheduled_date:null,start_time:null,end_time:null},true),true);
 assert.equal(validEntry({...planner,start_time:null,end_time:null},true),true);
 for(const [bytes,type] of [[[137,80,78,71,13,10,26,10],'image/png'],[[255,216,255,255,217],'image/jpeg'],[[82,73,70,70,0,0,0,0,87,69,66,80,0,0,0,0],'image/webp'],[[37,80,68,70,45,49,46,55],'application/pdf'],[[80,75,3,4],''],[[255,216,255,0],'']])assert.equal(detectType(Uint8Array.from(bytes)),type);
});


// API 與 ZIP 只選擇白名單，額外的伺服器欄位不得被帶入；驗證器仍拒絕不合法值。
import {TEXT_FIELDS,RESOURCE_FIELDS,PLANNER_FIELDS,pickFields} from '../src/lib/documentFields.mjs';
test('shared field projection preserves exact API and backup contracts',()=>{
 for(const [value,fields,validate] of [[common,TEXT_FIELDS,(v,c)=>validPayload(v,c?'create':'update')],[resource,RESOURCE_FIELDS,validResource],[planner,PLANNER_FIELDS,validEntry]]){
  const original={...value,revision:3,owner_id:'private',created_at:'date',updated_at:'date',files:[]};
  const {id,...expected}=value;
  const payload=pickFields(original,fields);
  assert.deepEqual(payload,expected);assert.equal(validate({...payload,id},true),true);assert.equal(validate({...payload,revision:3},false),true);
  const backup=pickFields(original,['id',...fields,'revision']);
  assert.deepEqual(backup,{...value,revision:3});
  assert.equal(original.owner_id,'private');assert.equal(original.revision,3);
  assert.equal(validate({...payload,id,title_md:''},true),false);
  assert.equal(Object.isFrozen(fields),true);
 }
});
