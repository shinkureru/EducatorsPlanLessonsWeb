// Real production router with candidate authorization injected only by local adapter.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PPTX_MEDIA_TYPE} from '../../src/lib/attachmentPolicy.mjs';
const base='http://127.0.0.1:8800',origin='https://lesson.example',rid='00000000-0000-4000-8000-000000000001';
const bytes=new Uint8Array(readFileSync(new URL('./fixtures/zh-teaching.pptx',import.meta.url)));
const keys={};
const call=(owner,mode,path,method='GET',body,opts={},variant='candidate')=>fetch(base+'/qa/'+variant+'/'+owner+'/'+mode+'/api/'+path,{method,body,signal:AbortSignal.timeout(30000),headers:{Origin:origin,...(keys[owner]?{'X-Lesson-Account':keys[owner]}:{}),...opts}});
const expect=async(p,status)=>{const r=await p;if(r.status!==status)assert.equal(r.status,status,await r.text());return r;};
const read=async(p,status=200)=>(await (await expect(p,status)).json());
for(const owner of ['a','b'])keys[owner]=(await read(call(owner,'enabled','session'))).accountKey;
const cap=await read(call('a','enabled','attachment-capabilities'));assert.equal(cap.pptxAnalysis,true);
assert.equal((await read(call('a','enabled','attachment-capabilities','GET',undefined,{},'actual'))).pptxAnalysis,undefined);
for(const mode of ['off','read-only'])await expect(call('a',mode,'pptx-analysis/summary'),404);
await expect(call('a','enabled','pptx-analysis/summary','GET',undefined,{},'actual'),404);
await expect(call('anonymous','enabled','pptx-analysis/summary'),401);
await expect(call('a','enabled','pptx-analysis/summary','GET',undefined,{'X-Lesson-Account':keys.b}),409);
const savedKey=keys.a;delete keys.a;await expect(call('a','enabled','pptx-analysis/summary'),409);keys.a=savedKey;
const {file}=await read(call('a','enabled','files/'+rid,'POST',bytes,{'Content-Type':PPTX_MEDIA_TYPE,'X-File-Name':'qa.pptx'}),201);
try{
 const p='pptx-analysis/files/'+file.id;
 assert.deepEqual(await read(call('a','enabled',p)),{state:'unanalysed',attempts:0,error_code:null});
 await expect(call('b','enabled',p),404);await expect(call('b','enabled',p,'POST'),404);
 await expect(call('a','enabled',p,'POST',undefined,{Origin:'https://wrong.example'}),403);
 await expect(call('a','enabled',p,'POST',undefined,{},'candidate-read-failure'),503);
 assert.deepEqual(await read(call('a','enabled',p)),{state:'failed',attempts:1,error_code:'source_unavailable'});
 assert.deepEqual(await read(call('a','enabled',p,'POST')),{status:'ready',attempts:2});
 assert.deepEqual(await read(call('a','enabled','pptx-analysis/summary')),{complete:false,remaining:1});
 await expect(call('a','enabled','pptx-analysis/refresh','POST'),200);
 const response=await expect(call('a','enabled','pptx-analysis/summary'),200);
 assert.equal(response.headers.get('cache-control'),'private, no-store');
 const summary=await response.json();assert.equal(summary.materials,1);assert.equal(summary.uniqueOriginals,1);assert.deepEqual(summary.resourceIds,[rid]);
 assert.equal('suggestions' in summary,false);assert.equal(JSON.stringify(summary).includes('sourceSha256'),false);
 assert.equal((await read(call('b','enabled','pptx-analysis/summary'))).materials,0);
 // 真實認證路由的全文搜尋：使用已擷取的中文內容驗證原 ID、隔離及分頁。
 const path='pptx-analysis/resources/'+rid;
 const detail=await read(call('a','enabled',path));assert.equal(detail.suggestion.resourceId,rid);
 const sources=detail.suggestion.topics.flatMap(t=>t.sources);assert.ok(sources.length);assert.ok(sources.every(s=>s.attachmentId===file.id&&s.filename===file.filename));
 const search='pptx-analysis/search?q='+encodeURIComponent(sources[0].term);
 const found=await read(call('a','enabled',search));assert.ok(found.results.length>0);assert.ok(found.results.length<=25);assert.ok(found.results.every(row=>row.resourceId===rid&&row.attachmentId===file.id&&Number.isInteger(row.page)&&typeof row.text==='string'&&typeof row.notes==='string'&&!('source_sha256' in row)));
 assert.deepEqual(await read(call('b','enabled',search)),{results:[],hasMore:false});
 await expect(call('a','enabled',search,'GET',undefined,{},'actual'),404);
 await expect(call('a','enabled',search+'&offset=1'),400);
 await expect(call('a','enabled','pptx-analysis/search?q='),400);
 await expect(call('a','enabled',search,'GET',undefined,{'X-Lesson-Account':keys.b}),409);
 assert.deepEqual(await read(call('a','enabled',search+'&offset=25')),{results:[],hasMore:false});
 console.log('LOCAL_ANALYSIS_AUTH_SEARCH passed: literal Chinese source, exact IDs, pagination, owner and account isolation, hard-off production');
 await expect(call('b','enabled',path),404);
 const review={sourceKey:detail.suggestion.review.sourceKey,ruleVersion:detail.ruleVersion,revision:0,topics:['reading']};
 const put=(owner,value)=>call(owner,'enabled',path,'PUT',JSON.stringify(value),{'Content-Type':'application/json'});
 await expect(put('b',review),404);await expect(put('a',{...review,owner:'b'}),400);
 assert.deepEqual(await read(put('a',review)),{status:'saved',revision:1});
 await expect(put('a',review),409);
 assert.equal((await read(call('a','enabled','pptx-analysis/summary'))).confirmedMaterials,1);
 assert.equal((await read(call('a','enabled',path))).suggestion.review.state,'confirmed');
 // 備份端點只匯出目前帳號的教師決策，禁止正式 off、錯誤帳號及無授權讀取。
 const backup='pptx-analysis/backup-reviews';
 const decisions=await read(call('a','enabled',backup));
 assert.deepEqual(decisions,{topicReviews:[{resourceId:rid,ruleVersion:review.ruleVersion,sourceKey:review.sourceKey,revision:1,topics:['reading']}]});
 assert.deepEqual(await read(call('b','enabled',backup)),{topicReviews:[]});
 await expect(call('a','enabled',backup,'GET',undefined,{},'actual'),404);
 await expect(call('a','enabled',backup,'GET',undefined,{'X-Lesson-Account':keys.b}),409);
 await expect(call('anonymous','enabled',backup),401);
 console.log('LOCAL_AUTH_REVIEW_EXPORT passed: exact teacher decisions, no owner or derived text, account isolation, production hard-off');
 console.log('LOCAL_ANALYSIS_AUTH_API passed: hard-off production, capability modes, auth/account/CSRF, source failure/retry, private summary, owner isolation, review CAS');
}finally{
 await expect(call('a','enabled','files/'+file.id,'DELETE'),200);
 await expect(fetch(base+'/qa/a/review-cleanup/'+rid,{method:'DELETE'}),200);
}
