// Generate a self-contained synthetic renderer with no network permissions.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const dir=process.argv[2];
if(!dir)throw Error('vendor directory required');
const script=readFileSync(join(dir,'isolated-child.js'),'utf8'),css=readFileSync(join(dir,'pptxjs.css'),'utf8');
if(/<\/script/i.test(script)||/<\/style/i.test(css)||script.includes('\r'))throw Error('unsafe inline asset boundary');
const hash=createHash('sha256').update(script).digest('base64');
const policy="default-src 'none'; script-src 'sha256-"+hash+"'; style-src 'unsafe-inline'; img-src blob: data:; font-src blob: data:; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'";
writeFileSync(join(dir,'isolated-child.html'),'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><title>隔離簡報</title><style>'+css+'\n*{box-sizing:border-box}body{margin:0;background:#080b10;color:white;font:16px system-ui}#status{margin:0;height:24px}#stage{height:calc(100dvh - 24px);overflow:hidden}#stage:focus-visible{outline:2px solid #92b9ff}.pptxjs-toolbar .pptxjs-fs-btn{display:none}</style></head><body><p id="status" role="status">準備簡報</p><main id="stage" tabindex="0" aria-label="唯讀簡報"></main><script>'+script+'</script></body></html>');
