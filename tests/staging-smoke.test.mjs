import test from 'node:test';
import assert from 'node:assert/strict';
import {stagingPaths,smokeStaging} from '../scripts/staging-smoke.mjs';
const html='<script src="/theme-init.js"></script><script type="module" crossorigin src="/assets/index-Abcd1234.js"></script><link rel="stylesheet" crossorigin href="/assets/index-Efgh5678.css">';
const names=['index-Abcd1234.js','Reader-1234Abcd.js','index-Efgh5678.css','huninn-12345678.woff2','../escape.js'];
const cfg={name:'lesson-studio-staging',vars:{APP_ORIGIN:'https://lesson-studio-staging.example.workers.dev',ACCESS_ISSUER:'https://example.cloudflareaccess.com'}};
test('staging checks actual built entry, lazy module, stylesheet and font; rejects missing build assets',()=>{
 assert.deepEqual(stagingPaths(html,names),['/','/api/session','/api/health','/api/inventory','/api/attachment-capabilities','/api/pptx/preflight','/theme-init.js','/assets/index-Abcd1234.js','/assets/Reader-1234Abcd.js','/assets/index-Efgh5678.css','/assets/huninn-12345678.woff2']);
 assert.throws(()=>stagingPaths(html,names.filter(n=>!n.endsWith('.woff2'))));
 assert.throws(()=>stagingPaths(html.replace('<script src="/theme-init.js"></script>',''),names));
 assert.throws(()=>stagingPaths(html,names.filter(n=>!n.includes('index-Abcd'))));
 assert.throws(()=>stagingPaths(html.replace('/assets/','https://evil.example/'),names));
});
test('staging smoke checks real asset denial, never follows redirects or contacts production',async()=>{
 const calls=[];
 await smokeStaging(cfg,'staging',html,names,async(url,opts)=>{calls.push(url);assert.equal(opts.redirect,'manual');assert.equal(opts.cache,'no-store');return new Response(null,{status:403});});
 assert.equal(calls.length,12);
 await assert.rejects(smokeStaging(cfg,'staging',html,names,async(url)=>new Response(null,{status:url.endsWith('/theme-init.js')?200:403})),/Unexpected anonymous response/);
 assert.ok(calls.every(url=>url.startsWith(cfg.vars.APP_ORIGIN+'/')));
 for(const path of ['/api/attachment-capabilities','/api/pptx/preflight'])await assert.rejects(smokeStaging(cfg,'staging',html,names,async url=>new Response(null,{status:url.endsWith(path)?200:403})),/Unexpected anonymous response/);
 for(const suffix of ['.js','.css','.woff2'])await assert.rejects(smokeStaging(cfg,'staging',html,names,async(url)=>new Response(null,{status:url.endsWith(suffix)?200:401})),/Unexpected anonymous response/);
 await assert.rejects(smokeStaging({...cfg,name:'lesson-studio'},'staging',html,names,()=>{throw Error('must not fetch');}),/non-staging/);
 await assert.rejects(smokeStaging(cfg,'production',html,names,()=>{throw Error('must not fetch');}),/non-staging/);
});
test('bootstrap accepts only locked configuration or authentication denial; authenticated staging rejects configuration errors',async()=>{
 const locked=async()=>Response.json({error:'configuration_required'},{status:503});
 await smokeStaging(cfg,'bootstrap',html,names,locked);
 await assert.rejects(smokeStaging(cfg,'staging',html,names,locked),/Unexpected anonymous response/);
});

test('actual anonymous POST preflight denied even if GET is denied',async()=>{
 let posts=0;
 await smokeStaging(cfg,'staging',html,names,async(url,opts)=>{
  if(opts.method==='POST'){posts++;assert.equal(url,cfg.vars.APP_ORIGIN+'/api/pptx/preflight');assert.equal(opts.headers.Origin,cfg.vars.APP_ORIGIN);assert.deepEqual(opts.body,Uint8Array.of(80,75,3,4));assert.equal('Authorization' in opts.headers,false);assert.equal(opts.redirect,'manual');}
  return new Response(null,{status:403});
 });assert.equal(posts,1);
 await assert.rejects(smokeStaging(cfg,'staging',html,names,async(url,opts)=>new Response(null,{status:opts.method==='POST'?415:403})),/Unexpected anonymous POST/);
});
