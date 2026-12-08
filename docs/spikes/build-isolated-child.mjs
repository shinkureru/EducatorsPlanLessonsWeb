// Generate a self-contained synthetic renderer with no network permissions.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
export function isolatedDocument(script,css){
if(/<\/script/i.test(script)||/<\/style/i.test(css)||script.includes('\r'))throw Error('unsafe inline asset boundary');
const hash=createHash('sha256').update(script).digest('base64');
const policy="default-src 'none'; script-src 'sha256-"+hash+"'; style-src 'unsafe-inline'; img-src blob: data:; font-src blob: data:; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'";
const html='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><title>隔離簡報</title><style>'+css+'\n*{box-sizing:border-box}body{margin:0;background:#080b10;color:white;font:16px system-ui}#status{margin:0;height:24px}#stage{height:calc(100dvh - 24px);overflow:hidden}#stage:focus-visible{outline:2px solid #92b9ff}.pptxjs-toolbar{display:none!important}</style></head><body><p id="status" role="status">準備簡報</p><main id="stage" tabindex="0" aria-label="唯讀簡報"></main><script>'+script+'</script></body></html>'; 
 return {html,policy};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const dir=process.argv[2];if(!dir)throw Error('vendor directory required');
 const {html}=isolatedDocument(readFileSync(join(dir,'isolated-child.js'),'utf8'),readFileSync(join(dir,'pptxjs.css'),'utf8'));
 writeFileSync(join(dir,'isolated-child.html'),html);
}
