// Chromium smoke and synthetic performance test; no credentials or real cloud data.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const demo=process.argv.includes('--demo'),prefix=demo?'/EducatorsPlanLessonsWeb':'';
const root=resolve(demo?'dist-demo':'dist'),requests=[],historyScopes=[];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff'};
const server=createServer((req,res)=>{
 const parsed=new URL(req.url,'http://localhost'),fullPath=parsed.pathname;requests.push(fullPath);if(fullPath==='/api/notes/history')historyScopes.push(parsed.searchParams.get('slot'));
 if(demo&&(!fullPath.startsWith(prefix+'/')||fullPath.includes('/api/'))){res.writeHead(403);return res.end('demo must never call API');}
 const path=demo?fullPath.slice(prefix.length):fullPath;
 if(path.startsWith('/api/')){
  const data=path==='/api/session'?{authenticated:true,version:'0.6.4'}:path==='/api/notes/history'?{items:[],hasMore:false}:path.startsWith('/api/notes/')?{note:{body_md:'',revision:0}}:path==='/api/inventory'?{lessons:[],resources:[],planner:[],files:[],notes:[],history:[]}:{items:[],hasMore:false};
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});if(path==='/api/notes/history')return setTimeout(()=>res.end(JSON.stringify(data)),250);return res.end(JSON.stringify(data));
 }
 const file=path.startsWith('/assets/')?resolve(root,'.'+path):join(root,'index.html');
 if(!file.startsWith(root+'/')||!existsSync(file)){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+prefix+'/',profile=mkdtempSync(join(tmpdir(),'lesson-chrome-'));
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;let seq=0;const pending=new Map();
async function until(f,ms=25000){const start=Date.now();while(Date.now()-start<ms){const v=await f();if(v)return v;await wait(100);}throw Error('timed out waiting for browser condition');}
try{
 const port=await until(()=>existsSync(join(profile,'DevToolsActivePort'))&&readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Page.javascriptDialogOpening'){ws.send(JSON.stringify({id:++seq,method:'Page.handleJavaScriptDialog',params:{accept:true}}));return;}if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result);}};
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const click=async selector=>{assert.equal(await ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e||!e.getClientRects().length)return false;e.click();return true;})()`),true,selector);};
 const visible=s=>ev(`Array.from(document.querySelectorAll(${JSON.stringify(s)})).some(x=>x.getClientRects().length)`);
 const size=async(w,h)=>{await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<=900});await wait(200);};
 const overflow=async()=>assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth+1'),true,'horizontal overflow');
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Network.setCacheDisabled',{cacheDisabled:true});
 if(demo){
  await size(390,844);
  await cdp('Page.navigate',{url});await until(()=>visible('.demo-banner'));
  await until(()=>visible('main .note-history-head'));
  // HashRouter uses a same-document #/path; match route suffix robustly across Chrome URL serialization.
  const route=async(path)=>{await click('[aria-label="開啟導覽"]');const selector='.sidebar a[href$="#'+path+'"]';await click(selector);await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(path)}`));};
  const textButton=async(label,scope='main')=>{await until(()=>ev(`Array.from(document.querySelectorAll(${JSON.stringify(scope+' button')})).some(x=>x.textContent.trim()===${JSON.stringify(label)}&&x.getClientRects().length&&!x.disabled)`));assert.equal(await ev(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(scope+' button')})].find(x=>x.textContent.trim()===${JSON.stringify(label)}&&x.getClientRects().length&&!x.disabled);if(!b)return false;b.click();return true;})()`),true,label);};
  const setText=async(selector,value)=>{await until(()=>visible(selector));await ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);};
  const reader=()=>visible('main .reader-panel .reader-body .markdown');
  const openSample=async()=>{await until(()=>ev("Array.from(document.querySelectorAll('main .lesson-row')).some(x=>x.getClientRects().length)"));const ok=await ev("(()=>{const x=Array.from(document.querySelectorAll('main .lesson-row')).find(x=>x.getClientRects().length);if(!x)return false;x.click();return true;})()");assert.equal(ok,true);await until(reader);};
  const noteEditor='dialog[open] textarea[aria-label="備課隨手記"]';
  for(const body of ['第一筆獨立測試','第二筆獨立測試']){await textButton('新增筆記','main .note-history');await until(()=>visible(noteEditor));await setText(noteEditor,body);await textButton('儲存筆記','dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));}
  await until(()=>ev("Array.from(document.querySelectorAll('main .note-rows .lesson-row')).filter(x=>x.getClientRects().length).length===3"));
  assert.equal(await ev("document.querySelector('main .note-reader').textContent.includes('第二筆獨立測試')"),true);
  await textButton('編輯筆記','main .note-reader');await setText(noteEditor,'第二筆修改後');await textButton('儲存筆記','dialog[open]');
  await until(()=>ev("document.querySelector('main .note-reader')?.textContent.includes('第二筆修改後')"));
  await textButton('另存新筆記','main .note-reader');await setText(noteEditor,'第三筆副本');await textButton('儲存筆記','dialog[open]');await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===4"));
  await textButton('刪除','main .note-reader');await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===3"));
  await click('[aria-label="切換快速筆記"]');await textButton('新增筆記','aside .note-history');await setText('dialog[open] textarea[aria-label="快速筆記"]','右欄測試筆記');await textButton('儲存筆記','dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));
  await click('[aria-label="關閉快速筆記面板"]');await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===4"));
  console.log('Demo note history: create twice, edit, duplicate, delete, synchronize focus and home');
  await route('/lessons');await openSample();
  assert.equal(await visible('main textarea[aria-label="教案標題"]'),false);
  assert.equal(await ev("Array.from(document.querySelectorAll('main .reader-body table')).some(x=>x.getClientRects().length)"),true,'Markdown table rendered');
  await textButton('編輯教案','main .reader-panel');await until(()=>visible('dialog.edit-dialog[open]'));await setText('textarea[aria-label="教案標題"]','取消修改測試');
  await textButton('取消編輯','dialog[open]');await until(reader);
  assert.equal(await ev("Array.from(document.querySelectorAll('main .reader-title')).find(x=>x.getClientRects().length).textContent.includes('從短片學習故事結構')"),true);
  await textButton('編輯教案','main .reader-panel');await setText('textarea[aria-label="教案標題"]','測試新標題');await textButton('儲存教案','dialog[open]');await until(reader);
  assert.equal(await ev("Array.from(document.querySelectorAll('main .reader-title')).find(x=>x.getClientRects().length).textContent.includes('測試新標題')"),true);
  for(const [path,label] of [['/resources','編輯教材'],['/films','編輯短片'],['/calendar','編輯課程'],['/worksheets','編輯學習單／活動'],['/ideas','編輯靈感／提示詞'],['/templates','編輯範本'],['/reflection','編輯教學反思']]){
   console.log('Demo reader route: '+path);await route(path);await openSample();await overflow();
   assert.equal(await ev("Array.from(document.querySelectorAll('main textarea')).some(x=>x.getClientRects().length)"),false,'reader should not show editor: '+path);
   await textButton(label,'main .reader-panel');await until(()=>visible('dialog[open] textarea'));await overflow();await textButton('取消編輯','dialog[open]');await until(reader);
  }
  for(const [w,h] of [[320,640],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  // A CDP reload acknowledgement is not a completed navigation. First settle
  // the hash route, then prove the document was actually replaced before reading it.
  await cdp('Page.navigate',{url:url+'#/lessons'});
  await until(()=>ev("document.querySelector('main')?.dataset.route==='/lessons'"));
  const titleText=()=>ev("Array.from(document.querySelectorAll('main .reader-title')).find(x=>x.getClientRects().length)?.textContent.trim()||''");
  assert.equal(await titleText(),'測試新標題','edited demo data remains until full reload');
  const previousTimeOrigin=await ev('performance.timeOrigin');
  const documentCount=requests.filter(x=>x===prefix+'/').length;
  await cdp('Page.reload',{ignoreCache:true});
  await until(async()=>{try{return await ev(`performance.timeOrigin!==${previousTimeOrigin} && document.readyState==='complete' && document.querySelector('main')?.dataset.route==='/lessons' && !!document.querySelector('.demo-banner')`);}catch{return false;}});
  assert.ok(requests.filter(x=>x===prefix+'/').length>documentCount,'reload requested a new HTML document');
  await until(()=>visible('main .lesson-row'));
  assert.equal(await ev("Array.from(document.querySelectorAll('main .lesson-row')).filter(x=>x.getClientRects().length).map(x=>x.textContent).some(x=>x.includes('測試新標題'))"),false,'modified title must not survive full reload');
  await openSample();
  assert.equal(await titleText(),'從短片學習故事結構','demo refresh resets sample data');
  console.log('Demo reset verified after a new document: edited title discarded, original fixture restored');
  assert.equal(requests.some(x=>x.includes('/api/')),false,'demo must not contact any API');
  assert.match(readFileSync(join(root,'index.html'),'utf8'),/connect-src 'none'/);
  console.log('LESSON_DEMO_SMOKE passed: independent Pages base and hash routes, all eight readers, edit cancel/save, demo reset, no API requests, mobile/tablet/desktop');
 }else{
 await size(390,844);await cdp('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:100000,connectionType:'cellular4g'});await cdp('Emulation.setCPUThrottlingRate',{rate:4});
 const started=Date.now();await cdp('Page.navigate',{url});
 await until(()=>visible('h1'));const shellMs=Date.now()-started;await until(()=>visible('main .note-history .empty-lessons'));const noteMs=Date.now()-started;
 const timing=await ev(`({paint:performance.getEntriesByType('paint').map(x=>({name:x.name,ms:Math.round(x.startTime)})),navigation:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)})`);
 console.log('LESSON_BROWSER_METRICS '+JSON.stringify({shellMs,noteMs,...timing,profile:'local mock, Chromium, 390x844, 150ms RTT, 1.6Mbps down, 4x CPU'}));
 assert.equal(historyScopes.includes('focus'),false,'hidden mobile note should not fetch');assert.equal(requests.includes('/api/inventory'),false,'backup must not fetch on homepage');await overflow();
 await cdp('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await cdp('Emulation.setCPUThrottlingRate',{rate:1});
 await click('[aria-label="切換快速筆記"]');await until(()=>visible('aside .note-history .jelly-loading'));await until(()=>visible('aside .note-history .empty-lessons'));assert.equal(historyScopes.includes('focus'),true);await overflow();
 await click('[aria-label="關閉快速筆記面板"]');
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/lessons"]');await until(()=>visible('.lesson-list .primary'));await click('.lesson-list .primary');
 const title='textarea[aria-label="教案標題"]';await until(()=>visible(title));await ev(`(()=>{const e=document.querySelector('${title}');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'草稿保留測試');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await until(()=>ev("document.querySelector('textarea[aria-label=\"教案標題\"]').value==='草稿保留測試'"));
 assert.equal(await visible('dialog.edit-dialog[open]'),true,'new lesson must open modal');
 const browserRoute=async(path)=>{await ev(`(()=>{history.pushState({usr:null,key:'smoke-route',idx:(history.state?.idx||0)+1},'',${JSON.stringify(path)});dispatchEvent(new PopStateEvent('popstate',{state:history.state}));})()`);await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(path)}`));};
 await browserRoute('/resources');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await overflow();
 await browserRoute('/lessons');await until(()=>visible('dialog[open] '+title));assert.equal(await ev("document.querySelector('dialog[open] textarea[aria-label=\"教案標題\"]').value"),'草稿保留測試');
 for(const [w,h] of [[320,640],[768,1024],[1440,900]]){await size(w,h);await overflow();}
 await size(390,844);await click('dialog[open] [aria-label="關閉編輯視窗"]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/calendar"]');await until(()=>visible('.calendar-grid'));await overflow();
 await click('[aria-label="切換明暗主題"]');assert.equal(await ev('document.documentElement.dataset.theme'),'dark');
 console.log('LESSON_BROWSER_SMOKE passed: mobile note, lazy requests, draft retention, 320/390/768/1440 overflow, calendar, dark theme');
 }
}finally{ws?.close();chrome.kill();await new Promise(r=>server.close(r));await wait(300);try{rmSync(profile,{recursive:true,force:true});}catch{}}
