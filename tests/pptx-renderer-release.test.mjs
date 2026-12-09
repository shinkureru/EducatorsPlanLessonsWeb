import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {crossOriginRenderer} from '../docs/spikes/cross-origin-renderer.mjs';
import {verifyRendererRelease,verifyRendererResponse,validateSyntheticOrigins} from '../docs/spikes/renderer-release-check.mjs';
import {fixtures} from '../scripts/pptx-staging-evidence.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),json=v=>Buffer.from(JSON.stringify(v));
function scenario(){
 const source=new Map([['vendor/isolated-child.js',Buffer.from("const a='__PPTX_TRUSTED_PARENT_ORIGIN__',b='__PPTX_SYNTHETIC_HASHES__';")],['vendor/pptxjs.css',Buffer.from('body{}')],['deps/package-lock.json',Buffer.from('{}')]]);
 const pack=new Map(),fixturesPack=new Map(),rows=[];
 for(const [name,expected] of Object.entries(fixtures)){
  const filename=name+'.pptx',b=Buffer.from('synthetic-'+name);
  fixturesPack.set(filename,b);rows.push({filename,expected,bytes:b.length,sha256:sha(b)});
 }
 fixturesPack.set('manifest.json',json({synthetic:true,fixtures:rows}));
 const manifest={syntheticOnly:true,protocolVersion:1,parentOrigin:'https://lesson.example',rendererOrigin:'https://renderer.example',fixtureHashes:rows.slice(0,2).map(x=>x.sha256),files:{},dependencyLockSha256:sha(source.get('deps/package-lock.json'))};
 const r=crossOriginRenderer({script:source.get('vendor/isolated-child.js').toString(),css:source.get('vendor/pptxjs.css').toString(),parentOrigin:manifest.parentOrigin,rendererOrigin:manifest.rendererOrigin,hashes:manifest.fixtureHashes});
 pack.set('renderer.html',Buffer.from(r.html));pack.set('headers.json',json(r.headers));manifest.files={'renderer.html':sha(pack.get('renderer.html')),'headers.json':sha(pack.get('headers.json'))};
 const sync=()=>pack.set('manifest.json',json(manifest));sync();
 const read=m=>(p,max)=>{const b=m.get(p);if(!b||b.length>max)throw Error('missing or too large');return b;};
 return {source,pack,fixturesPack,manifest,sync,verify:()=>verifyRendererRelease(read(pack),read(source),read(fixturesPack))};
}
test('generated synthetic artifact rebuild matches locked input and exact response; no authorization',async()=>{
 const s=scenario(),r=s.verify(),v=await verifyRendererResponse(new Response(r.html,{headers:r.headers}),r);
 assert.equal(v.syntheticOnly,true);assert.equal(v.httpContractVerified,true);assert.equal(v.productionActivationAuthorized,false);
});
test('reject replaced content even if manifest hashes are recomputed; reject source, fixture or header drift',()=>{
 const a=scenario();a.pack.set('renderer.html',Buffer.from('<script>bad</script>'));a.manifest.files['renderer.html']=sha(a.pack.get('renderer.html'));a.sync();assert.throws(a.verify,/html_rebuild/);
 const b=scenario(),headers=JSON.parse(b.pack.get('headers.json'));headers['Content-Security-Policy']="default-src *";b.pack.set('headers.json',json(headers));b.manifest.files['headers.json']=sha(b.pack.get('headers.json'));b.sync();assert.throws(b.verify,/header_rebuild/);
 const c=scenario();c.source.set('deps/package-lock.json',Buffer.from('changed'));assert.throws(c.verify,/dependency_lock/);
 const d=scenario();d.manifest.fixtureHashes.reverse();d.sync();assert.throws(d.verify,/fixture_hashes/);
 const e=scenario();e.manifest.parentOrigin='https://real.example';e.sync();assert.throws(e.verify,/example_origins/);
 const f=scenario();f.manifest.syntheticOnly=false;f.sync();assert.throws(f.verify,/manifest/);
});
test('HTTP header mismatch, cookies, reporting, CORS, redirect and altered or oversized body fail closed',async()=>{
 const r=scenario().verify();
 for(const [k,v] of [['Content-Security-Policy',"default-src *"],['Set-Cookie','test=x'],['Access-Control-Allow-Origin','*'],['Access-Control-Allow-Credentials','true'],['Access-Control-Allow-Headers','X'],['Report-To','{}'],['NEL','{}'],['Link','<https://other.example>; rel=preload'],['Location','https://other.example'],['Cache-Control','public']]){
  await assert.rejects(verifyRendererResponse(new Response(r.html,{headers:{...r.headers,[k]:v}}),r));
 }
 for(const status of [302,401,404,500])await assert.rejects(verifyRendererResponse(new Response(r.html,{status,headers:r.headers}),r),/http_status/);
 await assert.rejects(verifyRendererResponse(new Response(r.html+'x',{headers:r.headers}),r),/body_size/);
 await assert.rejects(verifyRendererResponse(new Response(r.html.slice(1),{headers:r.headers}),r),/body_hash/);
 await assert.rejects(verifyRendererResponse(new Response('x'.repeat(Buffer.byteLength(r.html)),{headers:r.headers}),r),/body_hash/);
 await assert.rejects(verifyRendererResponse(new Response(r.html,{headers:{...r.headers,'Content-Length':'1'}}),r),/length/);
 const redirected=new Response(r.html,{headers:r.headers});Object.defineProperty(redirected,'redirected',{value:true});await assert.rejects(verifyRendererResponse(redirected,r),/http_status/);
});
test('canonical HTTPS origin syntax and obvious overlaps rejected; manual registrable-domain check still required',()=>{
 assert.doesNotThrow(()=>validateSyntheticOrigins('https://lesson.example','https://renderer.example'));
 for(const r of ['http://renderer.example','https://renderer.example/','https://renderer.example:8443','https://lesson.example','https://child.lesson.example','https://u@renderer.example','https://renderer.example?a=1'])assert.throws(()=>validateSyntheticOrigins('https://lesson.example',r));
});
