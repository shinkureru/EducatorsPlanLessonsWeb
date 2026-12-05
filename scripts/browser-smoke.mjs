// Chromium smoke and synthetic performance test; no credentials or real cloud data.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const root=resolve('dist'),requests=[];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff'};
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;requests.push(path);
 if(path.startsWith('/api/')){
  const data=path==='/api/session'?{authenticated:true,version:'0.6.2'}:path.startsWith('/api/notes/')?{note:{body_md:'',revision:0}}:path==='/api/inventory'?{lessons:[],resources:[],planner:[],files:[],notes:[]}:{items:[],hasMore:false};
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify(data));
 }
 const file=path.startsWith('/assets/')?resolve(root,'.'+path):join(root,'index.html');
 if(!file.startsWith(root+'/')||!existsSync(file)){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port,profile=mkdtempSync(join(tmpdir(),'lesson-chrome-'));
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;let seq=0;const pending=new Map();
async function until(f,ms=25000){const start=Date.now();while(Date.now()-start<ms){const v=await f();if(v)return v;await wait(100);}throw Error('timed out waiting for browser condition');}
try{
 const port=await until(()=>existsSync(join(profile,'DevToolsActivePort'))&&readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result);}};
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const click=async selector=>{assert.equal(await ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e||!e.getClientRects().length)return false;e.click();return true;})()`),true,selector);};
 const visible=s=>ev(`!!document.querySelector(${JSON.stringify(s)})?.getClientRects().length`);
 const size=async(w,h)=>{await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<=900});await wait(200);};
 const overflow=async()=>assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth+1'),true,'horizontal overflow');
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Network.setCacheDisabled',{cacheDisabled:true});
 await size(390,844);await cdp('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:100000,connectionType:'cellular4g'});await cdp('Emulation.setCPUThrottlingRate',{rate:4});
 const started=Date.now();await cdp('Page.navigate',{url});
 await until(()=>visible('h1'));const shellMs=Date.now()-started;await until(()=>visible('textarea[aria-label="備課隨手記"]'));const noteMs=Date.now()-started;
 const timing=await ev(`({paint:performance.getEntriesByType('paint').map(x=>({name:x.name,ms:Math.round(x.startTime)})),navigation:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)})`);
 console.log('LESSON_BROWSER_METRICS '+JSON.stringify({shellMs,noteMs,...timing,profile:'local mock, Chromium, 390x844, 150ms RTT, 1.6Mbps down, 4x CPU'}));
 assert.equal(requests.includes('/api/notes/focus'),false,'hidden mobile note should not fetch');assert.equal(requests.includes('/api/inventory'),false,'backup must not fetch on homepage');await overflow();
 await cdp('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await cdp('Emulation.setCPUThrottlingRate',{rate:1});
 await click('[aria-label="切換快速筆記"]');await until(()=>visible('textarea[aria-label="快速筆記"]'));assert.equal(requests.includes('/api/notes/focus'),true);await overflow();
 await click('[aria-label="關閉快速筆記面板"]');
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/lessons"]');await until(()=>visible('.lesson-list .primary'));await click('.lesson-list .primary');
 const title='textarea[aria-label="教案標題"]';await until(()=>visible(title));await ev(`(()=>{const e=document.querySelector('${title}');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'草稿保留測試');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await until(()=>ev("document.querySelector('textarea[aria-label=\"教案標題\"]').value==='草稿保留測試'"));
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/resources"]');await until(()=>ev("document.querySelector('h1').textContent==='教材資源庫'"));await until(()=>ev("document.querySelector('main .lesson-library:not([hidden])')!==null"));await overflow();
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/lessons"]');await until(()=>visible(title));assert.equal(await ev("document.querySelector('textarea[aria-label=\"教案標題\"]').value"),'草稿保留測試');
 for(const [w,h] of [[320,640],[768,1024],[1440,900]]){await size(w,h);await overflow();}
 await size(390,844);await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/calendar"]');await until(()=>visible('.calendar-grid'));await overflow();
 await click('[aria-label="切換明暗主題"]');assert.equal(await ev('document.documentElement.dataset.theme'),'dark');
 console.log('LESSON_BROWSER_SMOKE passed: mobile note, lazy requests, draft retention, 320/390/768/1440 overflow, calendar, dark theme');
}finally{ws?.close();chrome.kill();await new Promise(r=>server.close(r));await wait(300);try{rmSync(profile,{recursive:true,force:true});}catch{}}
