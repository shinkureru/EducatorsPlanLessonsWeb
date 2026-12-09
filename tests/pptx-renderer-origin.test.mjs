import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {crossOriginRenderer} from '../docs/spikes/cross-origin-renderer.mjs';
const options={script:"const a='__PPTX_TRUSTED_PARENT_ORIGIN__', b='__PPTX_SYNTHETIC_HASHES__';",css:'body{}',parentOrigin:'https://lesson.example',rendererOrigin:'https://renderer.example',hashes:['a'.repeat(64),'b'.repeat(64)]};
test('cross-origin document binds exact parent and synthetic bytes, hashes executable source and denies network',()=>{
 const r=crossOriginRenderer(options);
 assert.ok(r.html.includes(options.parentOrigin));assert.ok(r.html.includes(options.hashes.join(',')));assert.ok(!r.html.includes('__PPTX_'));
 const script=r.html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const hash=createHash('sha256').update(script).digest('base64');
 assert.ok(r.headers['Content-Security-Policy'].includes("script-src 'sha256-"+hash+"'"));
 assert.ok(r.headers['Content-Security-Policy'].includes("connect-src 'none'"));
 assert.ok(r.headers['Content-Security-Policy'].includes('frame-ancestors https://lesson.example; sandbox allow-scripts'));
 assert.equal(r.headers['Referrer-Policy'],'no-referrer');
 assert.equal(r.headers['Cross-Origin-Resource-Policy'],'cross-origin');
});
test('rejects same origin, noncanonical URL, unapproved local, invalid hashes and missing build tokens',()=>{
 for(const parentOrigin of ['https://renderer.example','https://renderer.example:8443','https://lesson.example/','https://lesson.example/path','https://lesson.example?x=1','http://lesson.example','https://u@lesson.example','http://127.0.0.1:1234','null'])assert.throws(()=>crossOriginRenderer({...options,parentOrigin}),/renderer_origin/);
 for(const hashes of [[],['a'.repeat(64),'a'.repeat(64)],['bad','b'.repeat(64)]])assert.throws(()=>crossOriginRenderer({...options,hashes}),/renderer_hashes/);
 assert.throws(()=>crossOriginRenderer({...options,script:'const a=1;'}),/renderer_build_token/);
 assert.doesNotThrow(()=>crossOriginRenderer({...options,parentOrigin:'http://127.0.0.1:1234',rendererOrigin:'http://127.0.0.1:1235',local:true}));
});

test('long fixture binding is restricted to explicit distinct loopback HTTP origins',()=>{
 assert.throws(()=>crossOriginRenderer({...options,longSynthetic:true}),/renderer_long_qa_origin/);
 assert.throws(()=>crossOriginRenderer({...options,local:true,longSynthetic:true}),/renderer_long_qa_origin/);
 const r=crossOriginRenderer({...options,parentOrigin:'http://127.0.0.1:1234',rendererOrigin:'http://127.0.0.1:1235',local:true,longSynthetic:true});
 assert.ok(r.html.includes(options.hashes.map(h=>h+':12').join(',')));
 assert.throws(()=>crossOriginRenderer({...options,longSynthetic:'true'}),/renderer_long_qa_origin/);
});
