import {handleWorkspace} from './workspace.mjs';
import {handlePlanner} from './planner.mjs';
import {handleResources,handleFiles} from './resources.mjs';
import {handleLessons} from './lessons.mjs';
import {authenticate,config,sameOriginMutation} from './auth.mjs';
const CSP="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none';";
function secure(response){
 const headers=new Headers(response.headers);
 headers.set('Content-Security-Policy',CSP);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('Referrer-Policy','no-referrer');
 headers.set('X-Frame-Options','DENY');
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 headers.set('Cache-Control','private, no-store');
 headers.delete('Access-Control-Allow-Origin');
 headers.delete('Access-Control-Allow-Credentials');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
const json=(data,status=200)=>secure(Response.json(data,{status}));
const fail=(status,error)=>json({error},status);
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
    try{return secure(await (path.startsWith('/api/files/')?handleFiles(request,env.DB,env.FILES,identity.owner):handleResources(request,env.DB,identity.owner)));}catch{return fail(503,'storage_unavailable');}
   }
   if(path==='/api/lessons'||path.startsWith('/api/lessons/')){
    if(!env.DB)return fail(503,'storage_not_configured');
    try{return secure(await handleLessons(request,env.DB,identity.owner));}catch{return fail(503,'storage_unavailable');}
   }
   if(request.method!=='GET')return fail(405,'method_not_allowed');
   if(path==='/api/session')return json({authenticated:true,version:'0.6.0'});
   if(path==='/api/health'){
    if(!env.DB||!env.FILES)return fail(503,'storage_not_configured');
    try{
     const row=await env.DB.prepare('SELECT version FROM schema_meta WHERE version = ?').bind(5).first();
     if(!row)return fail(503,'migration_required');
     await env.FILES.head('__lesson_studio_health_probe__');
     return json({database:'ready',storage:'ready'});
    }catch{return fail(503,'storage_unavailable');}
   }
   return fail(404,'not_found');
  }
  if(!['GET','HEAD'].includes(request.method))return fail(405,'method_not_allowed');
  if(!env.ASSETS)return fail(503,'assets_not_configured');
  return secure(await env.ASSETS.fetch(request));
 };
}
export default {fetch:createHandler()};
