import packageInfo from '../package.json' with {type:'json'};
import {handleWorkspace} from './workspace.mjs';
import {handleAnalytics} from './analytics.mjs';
import {handleCategories} from './categories.mjs';
import {handlePlanner} from './planner.mjs';
import {handleResources,handleFiles,read} from './resources.mjs';
import {handleLessons} from './lessons.mjs';
import {pptxCapabilities,validateOriginalPptx} from './pptx-admission.mjs';
import {PPTX_MEDIA_TYPE,ATTACHMENT_LIMITS} from '../src/lib/attachmentPolicy.mjs';
import {analysisAllowed,handlePptxAnalysis} from './pptx-analysis-api.mjs';
import {authenticate,config,sameOriginMutation} from './auth.mjs';
const CSP="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none';";
// 統一套用 CSP、安全標頭與私人快取策略；不允許跨來源讀取。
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
// 將發行者、AUD 與 owner 雜湊成分頁帳號識別；不傳回原始身份資料。
async function accountKey(identity,cfg){const bytes=new TextEncoder().encode(JSON.stringify([cfg.issuer,cfg.audience,identity.owner]));return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');}
// 先驗證設定、來源與身份，才進入 API 或靜態資產；測試可注入合成身份驗證器。
export function createHandler(auth=authenticate,{analysisCandidate=false}={}){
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
   // 舊客戶端未帶帳號標頭仍須通過 JWT owner 驗證；目前客戶端固定分頁帳號，避免跨帳號誤寫。
   const expected=request.headers.get('X-Lesson-Account');
   if(expected!==null&&(!/^[a-f0-9]{64}$/.test(expected)||expected!==await accountKey(identity,cfg))){
    return secure(Response.json({error:'account_changed'},{status:409,headers:{'X-Lesson-Account-Changed':'1'}}));
   }
   const pptx=pptxCapabilities(env),analysis=analysisAllowed(env,analysisCandidate);
   if(path.startsWith('/api/pptx-analysis/')){
    if(!analysis)return fail(404,'not_found');
    // New private endpoints require the fixed account header, even for older clients.
    if(expected===null)return fail(409,'account_required');
    if(!env.DB||!env.FILES)return fail(503,'storage_not_configured');
    try{return secure(await handlePptxAnalysis(request,env.DB,env.FILES,identity.owner));}catch{return fail(503,'storage_unavailable');}
   }
   if(path==='/api/attachment-capabilities'){
    if(request.method!=='GET')return fail(405,'method_not_allowed');
    return json(analysis?{...pptx,pptxAnalysis:true}:pptx);
   }
   if(path==='/api/pptx/preflight'){
    if(request.method!=='POST')return fail(405,'method_not_allowed');
    if(!pptx.pptxDownload)return fail(415,'unsupported_file');
    if(request.headers.get('content-type')!==PPTX_MEDIA_TYPE)return fail(415,'unsupported_file');
    try{
     const bytes=await read(request,ATTACHMENT_LIMITS.fileBytes);if(!bytes)return fail(413,'file_too_large');
     await validateOriginalPptx(bytes);return json({valid:true});
    }catch{return fail(415,'pptx_unsupported');}
   }
   if(path==='/api/analytics'){
    if(!env.DB)return fail(503,'storage_not_configured');
    try{const response=await handleAnalytics(request,env.DB,identity.owner);return analysis&&response.ok?json({...await response.json(),pptxAnalysis:true}):secure(response);}catch{return fail(503,'storage_unavailable');}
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
  // 僅成功且有雜湊檔名的建置資產可在私人瀏覽器快取；HTML、SPA 備援、API、R2、錯誤與共享回應均不快取。
  const type=(asset.headers.get('content-type')||'').split(';')[0].trim();
  const cacheStatic=request.method==='GET'&&asset.status===200&&!asset.headers.has('set-cookie')&&/^\/assets\/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8,}\.(?:js|css|woff2?|ttf)$/.test(path)&&['text/javascript','application/javascript','text/css','font/woff2','font/woff','font/ttf','application/font-woff'].includes(type);
  return secure(asset,cacheStatic);
 };
}
export default {fetch:createHandler()};
