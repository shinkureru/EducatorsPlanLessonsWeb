// Release candidate contract, synthetic-only. No credentials, private content, or deployment.
import {isolatedDocument} from './build-isolated-child.mjs';
const parentToken='__PPTX_TRUSTED_PARENT_ORIGIN__',hashToken='__PPTX_SYNTHETIC_HASHES__';
function parseOrigin(value,local){
 if(typeof value!=='string')throw Error('renderer_origin');
 let u;try{u=new URL(value);}catch{throw Error('renderer_origin');}
 if(u.origin!==value||u.username||u.password||u.search||u.hash||u.pathname!=='/'||!(u.protocol==='https:'||local&&u.protocol==='http:'&&u.hostname==='127.0.0.1'&&u.port))throw Error('renderer_origin');
 return u;
}
export function crossOriginRenderer({script,css,parentOrigin,rendererOrigin,hashes,local=false,longSynthetic=false}){
 const p=parseOrigin(parentOrigin,local),r=parseOrigin(rendererOrigin,local);
 if(p.origin===r.origin||!local&&p.hostname===r.hostname)throw Error('renderer_origin');
 if(!Array.isArray(hashes)||hashes.length!==2||new Set(hashes).size!==2||hashes.some(h=>typeof h!=='string'||!/^[0-9a-f]{64}$/.test(h)))throw Error('renderer_hashes');
 if(typeof longSynthetic!=='boolean'||longSynthetic&&(!local||p.protocol!=='http:'||r.protocol!=='http:'||p.hostname!=='127.0.0.1'||r.hostname!=='127.0.0.1'))throw Error('renderer_long_qa_origin');
 // Exact substitutions in an already locked, bundled script; no runtime origin from query.
 for(const token of [parentToken,hashToken])if(script.split(token).length!==2)throw Error('renderer_build_token');
 const bound=script.replace(parentToken,p.origin).replace(hashToken,hashes.map(h=>longSynthetic?h+':12':h).join(','));
 const {html,policy}=isolatedDocument(bound,css);
 return {html,headers:{
  'Content-Type':'text/html; charset=utf-8',
  'Content-Security-Policy':policy+'; frame-ancestors '+p.origin+'; sandbox allow-scripts',
  'Cache-Control':'no-store',
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'Cross-Origin-Resource-Policy':'cross-origin',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=(), fullscreen=()'
 }};
}
