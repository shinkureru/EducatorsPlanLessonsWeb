// Offline synthetic contract verification + injectable response check; no deployment/network CLI.
import {createHash} from 'node:crypto';
import {crossOriginRenderer} from './cross-origin-renderer.mjs';
import {directoryReader,verifyFixturePack} from '../../scripts/pptx-staging-evidence.mjs';
import {pathToFileURL} from 'node:url';
const LIMIT=16*1024*1024,JSON_LIMIT=16384;
const hash=b=>createHash('sha256').update(b).digest('hex');
const exact=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const requireCheck=(condition,label)=>{if(!condition)throw Error('renderer_release_'+label);};
const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
const parse=(read,path)=>JSON.parse(decode(read(path,JSON_LIMIT)));
const safeOrigin=s=>{
 requireCheck(typeof s==='string','origin');
 const u=new URL(s);
 requireCheck(u.origin===s&&u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash,'origin');
 return u;
};
// This is not a public-suffix lookup. Registrable-domain and cookie-scope approval remains manual.
export function validateSyntheticOrigins(parentOrigin,rendererOrigin){
 const p=safeOrigin(parentOrigin),r=safeOrigin(rendererOrigin);
 requireCheck(p.hostname!==r.hostname&&!p.hostname.endsWith('.'+r.hostname)&&!r.hostname.endsWith('.'+p.hostname),'origin_overlap');
 return {parentOrigin:p.origin,rendererOrigin:r.origin};
}
export function verifyRendererRelease(readPack,readSource,readFixtures){
 const m=parse(readPack,'manifest.json');
 requireCheck(exact(m,['syntheticOnly','protocolVersion','parentOrigin','rendererOrigin','fixtureHashes','files','dependencyLockSha256'])&&m.syntheticOnly===true&&m.protocolVersion===1,'manifest');
 // Only the existing CI example contract; never authorize an actual workspace by modifying its manifest.
 requireCheck(m.parentOrigin==='https://lesson.example'&&m.rendererOrigin==='https://renderer.example','example_origins');
 validateSyntheticOrigins(m.parentOrigin,m.rendererOrigin);
 const rows=verifyFixturePack(readFixtures);
 const hashes=['zh-teaching','zh-teaching-4x3'].map(n=>rows.get(n).sha256);
 requireCheck(Array.isArray(m.fixtureHashes)&&m.fixtureHashes.length===2&&m.fixtureHashes.every((h,i)=>h===hashes[i]),'fixture_hashes');
 requireCheck(exact(m.files,['renderer.html','headers.json']),'files');
 requireCheck(m.dependencyLockSha256===hash(readSource('deps/package-lock.json',LIMIT)),'dependency_lock');
 const htmlBytes=readPack('renderer.html',LIMIT),headerBytes=readPack('headers.json',JSON_LIMIT);
 requireCheck(hash(htmlBytes)===m.files['renderer.html']&&hash(headerBytes)===m.files['headers.json'],'file_hash');
 const expected=crossOriginRenderer({script:decode(readSource('vendor/isolated-child.js',LIMIT)),css:decode(readSource('vendor/pptxjs.css',LIMIT)),parentOrigin:m.parentOrigin,rendererOrigin:m.rendererOrigin,hashes});
 requireCheck(decode(htmlBytes)===expected.html,'html_rebuild');
 const headers=JSON.parse(decode(headerBytes));
 requireCheck(exact(headers,Object.keys(expected.headers))&&Object.entries(expected.headers).every(([k,v])=>headers[k]===v),'header_rebuild');
 return {html:expected.html,headers:expected.headers,manifest:m};
}
// Check the exact response, not merely the presence of a CSP header. A real HTTPS check requires a separately approved host.
export async function verifyRendererResponse(response,release){
 requireCheck(response.status===200&&!response.redirected,'http_status');
 const h=response.headers;
 for(const [name,value] of Object.entries(release.headers))requireCheck(h.get(name)===value,'header_'+name.toLowerCase());
 for(const name of ['set-cookie','set-cookie2','location','refresh','access-control-allow-origin','access-control-allow-credentials','content-disposition','link','clear-site-data','www-authenticate','proxy-authenticate','content-security-policy-report-only'])requireCheck(!h.has(name),'unexpected_'+name);
 requireCheck(!Array.from(h.keys()).some(k=>k.startsWith('access-control-')||k==='report-to'||k==='reporting-endpoints'||k==='nel'),'unexpected_reporting_or_cors');
 const expected=Buffer.from(release.html);
 requireCheck(expected.length>0&&expected.length<=LIMIT&&response.body,'body');
 const length=h.get('content-length');
 // Fetch can decompress a wire response; content-length is only comparable without content-encoding.
 if(length!==null&&!h.has('content-encoding'))requireCheck(/^\d+$/.test(length)&&Number(length)===expected.length,'length');
 const reader=response.body.getReader(),digest=createHash('sha256');let total=0,complete=false;
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   total+=value.byteLength;requireCheck(total<=expected.length,'body_size');digest.update(value);
  }
  requireCheck(total===expected.length&&digest.digest('hex')===hash(expected),'body_hash');complete=true;
 }finally{if(!complete)await reader.cancel().catch(()=>{});reader.releaseLock();}
 return {syntheticOnly:true,httpContractVerified:true,bytes:total,manualReviewRequired:true,productionActivationAuthorized:false};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const args=process.argv.slice(2);
  requireCheck(args.length===3,'usage');
  const release=verifyRendererRelease(...args.map(directoryReader));
  // This is an in-memory HTTP-shaped response, not a request to an actual server.
  const result=await verifyRendererResponse(new Response(release.html,{headers:release.headers}),release);
  console.log(JSON.stringify({...result,httpContractVerified:undefined,localResponseFixtureVerified:true}));
 }catch(e){console.error(e.message);process.exitCode=1;}
}
