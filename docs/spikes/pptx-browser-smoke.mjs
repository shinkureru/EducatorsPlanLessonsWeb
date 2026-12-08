import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url)),profile=mkdtempSync(join(tmpdir(),'pptx-spike-'));
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation'};
const server=createServer((req,res)=>{try{const path=resolve(root, '.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(resolve(root)+sep)||!types[extname(path)])throw Error('not found');const bytes=readFileSync(path);res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-store'});res.end(bytes);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws,seq=0;const pending=new Map(),external=[],errors=[];
const until=async(f,ms=30000)=>{const end=Date.now()+ms;while(Date.now()<end){if(await f())return;await new Promise(r=>setTimeout(r,100));}throw Error('browser timeout');};
try{
 const portFile=join(profile,'DevToolsActivePort');await until(()=>existsSync(portFile));
 const port=readFileSync(portFile,'utf8').split('\n')[0];
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Network.requestWillBeSent'){const url=m.params.request.url;if(/^https?:/.test(url)&&!url.startsWith(origin+'/'))external.push(url);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.id&&pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(JSON.stringify(m.error))):r(m.result);}};
 const cdp=(method,params={})=>new Promise((r,j)=>{const id=++seq;pending.set(id,[r,j]);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Runtime.enable');
 for(const [width,height,fixture] of [[1280,800,'zh-teaching'],[390,844,'zh-teaching-4x3']]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await cdp('Page.navigate',{url:origin+'/pptx-viewer.html?fixture='+fixture});
  await until(()=>ev("document.readyState==='complete'&&!!document.querySelector('#load')&&location.search.includes("+JSON.stringify(fixture)+")"));
  const start=Date.now();await ev("document.querySelector('#load').click()");
  await until(()=>ev("document.querySelector('#status')?.textContent.startsWith('已載入 3 頁')"));
  assert.equal(await ev("document.querySelector('#slides').textContent.includes('現代詩的意象')"),true,'Chinese title in renderer DOM');
  assert.equal(await ev("document.documentElement.scrollWidth<=innerWidth+1"),true,'no horizontal overflow');
  assert.equal(await ev("document.querySelectorAll('input[type=file], [contenteditable=true]').length"),0);
  await ev("document.querySelector('#reset').click()");assert.equal(await ev("document.querySelector('#slides').childElementCount"),0);
  console.log(JSON.stringify({fixture,width,height,loadMs:Date.now()-start}));
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
}finally{ws?.close();chrome.kill();server.close();await new Promise(r=>setTimeout(r,300));rmSync(profile,{recursive:true,force:true});}
