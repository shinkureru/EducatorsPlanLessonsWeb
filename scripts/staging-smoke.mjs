import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {smoke,isDenied} from './deploy-smoke.mjs';
const fixedPaths=['/','/api/session','/api/health','/api/inventory','/api/attachment-capabilities','/api/pptx/preflight','/theme-init.js'];
const safeName=/^[A-Za-z0-9_-]+\.(?:js|css|woff2)$/;
/** Select real built entry, lazy JS (if present), CSS and WOFF2, not fictional filenames. */
export function stagingPaths(html,names){
 const files=names.filter(n=>typeof n==='string'&&safeName.test(n)).sort();
 const entry=html.match(/<script\b[^>]*\bsrc="\/assets\/([A-Za-z0-9_-]+\.js)"[^>]*>/)?.[1];
 const css=html.match(/<link\b[^>]*\bhref="\/assets\/([A-Za-z0-9_-]+\.css)"[^>]*>/)?.[1];
 const font=files.find(n=>n.endsWith('.woff2'));
 if(!html.includes('<script src="/theme-init.js"></script>')||!entry||!css||!font||!files.includes(entry)||!files.includes(css))throw Error('Staging build assets missing; anonymous asset check cannot be skipped');
 const lazy=files.find(n=>n.endsWith('.js')&&n!==entry);
 return [...fixedPaths,...[entry,lazy,css,font].filter(Boolean).map(n=>'/assets/'+n)];
}
export async function smokeStaging(cfg,mode,html,names,fetcher=fetch){
 if(!['bootstrap','staging'].includes(mode)||cfg?.name!=='lesson-studio-staging'||!/^https:\/\/lesson-studio-staging\.[a-z0-9-]+\.workers\.dev$/.test(cfg?.vars?.APP_ORIGIN||''))throw Error('Refusing non-staging smoke destination');
 await smoke(cfg,mode,fetcher,stagingPaths(html,names));
 // Probe the actual mutation method too: no credentials, tiny inert invalid file, no persistence.
 const r=await fetcher(cfg.vars.APP_ORIGIN+'/api/pptx/preflight',{method:'POST',headers:{Origin:cfg.vars.APP_ORIGIN,'Content-Type':'application/vnd.openxmlformats-officedocument.presentationml.presentation'},body:Uint8Array.of(80,75,3,4),redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(20000)});
 const body=mode==='bootstrap'&&r.status===503?await r.json().catch(()=>null):null;
 if(!isDenied(r.status,r.headers.get('location'),cfg.vars.ACCESS_ISSUER,mode,body))throw Error('Unexpected anonymous POST preflight response (HTTP '+r.status+')');
 console.log('Anonymous POST preflight denied (HTTP '+r.status+')');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  if(!readFileSync(new URL('../dist/theme-init.js',import.meta.url),'utf8').trim())throw Error('Missing theme bootstrap');
  const names=readdirSync(new URL('../dist/assets/',import.meta.url),{withFileTypes:true}).filter(d=>d.isFile()).map(d=>d.name);
  if(process.argv[2]==='--validate-build'){
   console.log('Staging anonymous probe paths (local build only): '+stagingPaths(html,names).length);
  }else{
   const cfg=JSON.parse(readFileSync(new URL('../wrangler.staging.jsonc',import.meta.url),'utf8'));
   await smokeStaging(cfg,process.env.STAGING_MODE,html,names);
  }
 }catch(e){console.error(e.message);process.exitCode=1;}
}
