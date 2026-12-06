import packageInfo from '../package.json' with {type:'json'};
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT} from 'jose';
import {authenticate,config,sameOriginMutation} from '../worker/auth.mjs';
import {createHandler} from '../worker/index.mjs';
const origin='https://lesson-studio.example.workers.dev',issuer='https://example.cloudflareaccess.com',aud='a'.repeat(64);
const env={APP_ORIGIN:origin,ACCESS_ISSUER:issuer,ACCESS_AUD:aud,ALLOWED_EMAILS:'teacher@example.com'};
const cfg=config(env);
const {privateKey,publicKey}=await generateKeyPair('RS256');
const jwk=await exportJWK(publicKey);jwk.kid='test';
const resolve=()=>createLocalJWKSet({keys:[jwk]});
const now=Math.floor(Date.now()/1000);
async function token(claims={}){
 return new SignJWT({email:'teacher@example.com',type:'app',...claims}).setProtectedHeader({alg:'RS256',kid:'test'}).setIssuer(claims.iss??issuer).setAudience(claims.aud??aud).setSubject('owner-1').setIssuedAt(now).setExpirationTime(claims.exp??now+300).sign(privateKey);
}
const req=(path='/',t='',opts={})=>new Request(origin+path,{...opts,headers:{...(t?{'Cf-Access-Jwt-Assertion':t}:{}),...opts.headers}});
test('config defaults closed',()=>{assert.equal(config({}),null);assert.equal(config({...env,ACCESS_ISSUER:'https://evil.example'}),null);assert.equal(config({...env,ALLOWED_EMAILS:'*'}),null);});
test('JWT accepts only authorized signed application token',async()=>{assert.deepEqual(await authenticate(req('/',await token()),cfg,resolve),{owner:'owner-1'});for(const claims of [{email:'other@example.com'},{aud:'wrong'},{iss:'https://evil.cloudflareaccess.com'},{exp:now-60},{type:'org'}])assert.equal(await authenticate(req('/',await token(claims)),cfg,resolve),null);});
test('missing, forged and oversized token fail',async()=>{assert.equal(await authenticate(req(),cfg,resolve),null);const parts=(await token()).split('.');parts[1]=Buffer.from(JSON.stringify({email:'teacher@example.com'})).toString('base64url');assert.equal(await authenticate(req('/',parts.join('.')),cfg,resolve),null);assert.equal(await authenticate(req('/','x'.repeat(17000)),cfg,resolve),null);});
test('all paths protected, spoofed email cannot grant access',async()=>{const handler=createHandler((r,c)=>authenticate(r,c,resolve));for(const path of ['/','/theme-init.js','/assets/main.js','/api/session','/api/health','/api']){const r=await handler(req(path,'',{headers:{'Cf-Access-Authenticated-User-Email':'teacher@example.com'}}),env);assert.equal(r.status,401);assert.equal(r.headers.get('cache-control'),'private, no-store');}});
test('wrong origin and cross-site writes denied',async()=>{const handler=createHandler(async()=>({owner:'x'}));assert.equal((await handler(new Request('https://other.example/api/session'),env)).status,403);assert.equal(sameOriginMutation(req('/api/session','',{method:'POST',headers:{Origin:'https://evil.example'}}),origin),false);assert.equal((await handler(req('/api/session','',{method:'POST',headers:{Origin:origin}}),env)).status,405);});
test('session, protected asset and API not-found',async()=>{const handler=createHandler(async()=>({owner:'x'}));const s=await handler(req('/api/session'),env);const session=await s.json();assert.equal(session.authenticated,true);assert.equal(session.version,packageInfo.version);assert.equal((await handler(req('/api/unknown'),env)).status,404);const a=await handler(req('/'),{...env,ASSETS:{fetch:async()=>new Response('asset')}});assert.equal(await a.text(),'asset');assert.match(a.headers.get('content-security-policy'),/frame-ancestors 'none'/);});
test('storage health requires migration and private binding',async()=>{const handler=createHandler(async()=>({owner:'x'}));assert.equal((await handler(req('/api/health'),env)).status,503);const DB={prepare:q=>({bind:n=>({first:async()=>n===7&&q.includes('?')?{version:7}:null})})};const FILES={head:async()=>null};const r=await handler(req('/api/health'),{...env,DB,FILES});assert.deepEqual(await r.json(),{database:'ready',storage:'ready'});});

test('only authenticated fingerprinted static assets receive private browser cache',async()=>{
 const handler=createHandler((r,c)=>authenticate(r,c,resolve)),t=await token();
 const assets={fetch:async r=>{const p=new URL(r.url).pathname;return new Response('asset',{status:p.includes('error-')?404:200,headers:{'Content-Type':p.includes('fallback-')?'text/html':p.endsWith('.woff2')?'font/woff2':'text/javascript',...(p.includes('cookie-')?{'Set-Cookie':'x=1'}:{})}});}};
 const e={...env,ASSETS:assets};
 for(const path of ['/assets/index-Abcd1234.js','/assets/noto-Abcd1234.woff2']){
  assert.equal((await handler(req(path,t),e)).headers.get('cache-control'),'private, max-age=3600, immutable');
  assert.equal((await handler(req(path),e)).headers.get('cache-control'),'private, no-store');
 }
 for(const path of ['/','/theme-init.js','/assets/unhashed.js','/assets/fallback-Abcd1234.js','/assets/error-Abcd1234.js','/assets/cookie-Abcd1234.js','/api/session'])assert.equal((await handler(req(path,t),e)).headers.get('cache-control'),'private, no-store');
 assert.equal((await handler(req('/assets/index-Abcd1234.js',t,{method:'HEAD'}),e)).headers.get('cache-control'),'private, no-store');
});

test('account pin rejects another authenticated identity before any data handler',async()=>{
 let owner='a';const handler=createHandler(async()=>({owner}));
 const a=await (await handler(req('/api/session'),env)).json();assert.match(a.accountKey,/^[a-f0-9]{64}$/);assert.equal(a.accountKey,(await (await handler(req('/api/session'),env)).json()).accountKey);
 owner='b';const b=await (await handler(req('/api/session'),env)).json();assert.notEqual(a.accountKey,b.accountKey);
 for(const [path,method] of [['/api/lessons','POST'],['/api/notes/history','GET'],['/api/files/test','GET']]){const r=await handler(req(path,'',{method,headers:{Origin:origin,'X-Lesson-Account':a.accountKey}}),env);assert.equal(r.status,409);assert.equal(r.headers.get('X-Lesson-Account-Changed'),'1');assert.equal(r.headers.get('Cache-Control'),'private, no-store');}
 assert.equal((await handler(req('/api/unknown','',{headers:{'X-Lesson-Account':b.accountKey}}),env)).status,404);
});
