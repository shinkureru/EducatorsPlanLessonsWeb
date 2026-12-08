import packageInfo from '../package.json' with {type:'json'};
import {handleWorkspace} from './workspace.mjs';
import {handleAnalytics} from './analytics.mjs';
import {handleCategories} from './categories.mjs';
import {handlePlanner} from './planner.mjs';
import {handleResources,handleFiles} from './resources.mjs';
import {handleLessons} from './lessons.mjs';
import {pptxCapabilities,validateOriginalPptx} from './pptx-admission.mjs';
import {PPTX_MEDIA_TYPE,ATTACHMENT_LIMITS} from '../src/lib/attachmentPolicy.mjs';
import {authenticate,config,sameOriginMutation} from './auth.mjs';
const CSP="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none';";
function secure(response,cacheStatic=false){
 const headers=new Headers(response.headers);
 headers.set('Content-Security-Policy',CSP);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('Referrer-Policy','no-referrer');
 headers.set('X-Frame-Options','DENY');
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 headers.set('Cache-Control',cacheStatic?'private, max-age=3600, immutable':'private, no-store');
 headers.delete('Access-Control-Allow-Origin');
 headers.delete('Access-Control-Allow-Credentials');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
const json=(data,status=200)=>secure(Response.json(data,{status}));
const fail=(status,error)=>json({error},status);
async function accountKey(identity,cfg){const bytes=new TextEncoder().encode(JSON.stringify([cfg.issuer,cfg.audience,identity.owner]));return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');}
export function createHandler(auth=authenticate){
 return async function handle(request,env){
  const cfg=config(env);
  if(!cfg)return fail(503,'configuration_required');
  const url=new URL(request.url);
  if(url.origin!==cfg.origin)return fail(403,'origin_not_allowed');
  const identity=await auth(request,cfg);
  if(!identity)return fail(401,'authentication_required');
  if(!sameOriginMutation(request,cfg.origin))return fail(403,'origin_not_allowed');
  const path=url.pathname;
  if(path==='/api'||path.startsWith('/api/')){
   // Older deployed clients did not send the header; authorization still uses verified JWT owner.
   // A current client pins the document to one account to prevent accidental cross-account writes.
   const expected=request.headers.get('X-Lesson-Account');
   if(expected!==null&&(!/^[a-f0-9]{64}$/.test(expected)||expected!==await accountKey(identity,cfg))){
    return secure(Response.json({error:'account_changed'},{status:409,headers:{'X-Lesson-Account-Changed':'1'}}));
   }
   const pptx=pptxCapabilities(env);
   if(path==='/api/attachment-capabilities'){
    if(request.method!=='GET')return fail(405,'method_not_allowed');
    return json(pptx);
   }
   if(path==='/api/pptx/preflight'){
    if(request.method!=='POST')return fail(405,'method_not_allowed');
    if(!pptx.pptxDownload)return fail(415,'unsupported_file');
    if(request.headers.get('content-type')!==PPTX_MEDIA_TYPE)return fail(415,'unsupported_file');
    const reader=request.body?.getReader();if(!reader)return fail(400,'invalid_file');
    const chunks=[];let size=0;
    try{
     for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>ATTACHMENT_LIMITS.fileBytes){await reader.cancel();return fail(413,'file_too_large');}chunks.push(value);}
     const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
     await validateOriginalPptx(bytes);return json({valid:true});
    }catch{return fail(415,'pptx_unsupported');}finally{reader.releaseLock();}
   }
   if(path==='/api/analytics'){
    if(!env.DB)return fail(503,'storage_not_configured');
    try{return secure(await handleAnalytics(request,env.DB,identity.owner));}catch{return fail(503,'storage_unavailable');}
   }
   if(path==='/api/categories'){
    if(!env.DB)return fail(503,'storage_not_configured');
    try{return secure(await handleCategories(request,env.DB,identity.owner));}catch{return fail(503,'storage_unavailable');}
   }
   if(path==='/api/inventory'||path.startsWith('/api/notes/')){
    if(!env.DB)return fail(503,'storage_not_configured');
    try{return secure(await handleWorkspace(request,env.DB,identity.owner));}catch{return fail(503,'storage_unavailable');}
   }
   if(path==='/api/planner'||path.startsWith('/api/planner/')){
    if(!env.DB)return fail(503,'storage_not_configured');
    try{return secure(await handlePlanner(request,env.DB,identity.owner));}catch{return fail(503,'storage_unavailable');}
   }
   if(path==='/api/resources'||path.startsWith('/api/resources/')||path.startsWith('/api/files/')){
    if(!env.DB||!env.FILES)return fail(503,'storage_not_configured');
    try{return secure(await (path.startsWith('/api/files/')?handleFiles(request,env.DB,env.FILES,identity.owner,{...pptx,verify:validateOriginalPptx}):handleResources(request,env.DB,identity.owner)));}catch{return fail(503,'storage_unavailable');}
   }
   if(path==='/api/lessons'||path.startsWith('/api/lessons/')){
    if(!env.DB)return fail(503,'storage_not_configured');
    try{return secure(await handleLessons(request,env.DB,identity.owner));}catch{return fail(503,'storage_unavailable');}
   }
   if(request.method!=='GET')return fail(405,'method_not_allowed');
   if(path==='/api/session')return json({authenticated:true,version:packageInfo.version,accountKey:await accountKey(identity,cfg)});
   if(path==='/api/health'){
    if(!env.DB||!env.FILES)return fail(503,'storage_not_configured');
    try{
     const row=await env.DB.prepare('SELECT version FROM schema_meta WHERE version = ?').bind(7).first();
     if(!row)return fail(503,'migration_required');
     await env.FILES.head('__lesson_studio_health_probe__');
     return json({database:'ready',storage:'ready'});
    }catch{return fail(503,'storage_unavailable');}
   }
   return fail(404,'not_found');
  }
  if(!['GET','HEAD'].includes(request.method))return fail(405,'method_not_allowed');
  if(!env.ASSETS)return fail(503,'assets_not_configured');
  const asset=await env.ASSETS.fetch(request);
  // Only successful, fingerprinted build assets may be cached in the user's browser.
  // Never cache HTML/SPA fallback, API, R2 attachments, errors, or shared responses.
  const type=(asset.headers.get('content-type')||'').split(';')[0].trim();
  const cacheStatic=request.method==='GET'&&asset.status===200&&!asset.headers.has('set-cookie')&&/^\/assets\/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8,}\.(?:js|css|woff2?|ttf)$/.test(path)&&['text/javascript','application/javascript','text/css','font/woff2','font/woff','font/ttf','application/font-woff'].includes(type);
  return secure(asset,cacheStatic);
 };
}
export default {fetch:createHandler()};
