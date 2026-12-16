// Browser integration with a synthetic API. Backend validation is covered separately by real local Workers/D1/R2.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
import {PPTX_MEDIA_TYPE as mime} from '../src/lib/attachmentPolicy.mjs';
import {openZip} from '../src/lib/zip.mjs';
const root=resolve('dist'),rid='00000000-0000-4000-8000-000000000001',fid='00000000-0000-4000-8000-000000000002';
const bytes=Uint8Array.of(80,75,3,4,12,34,56,78),pdfBytes=new TextEncoder().encode('%PDF-1.4\n%%EOF\n'),account='a'.repeat(64);
let mode='off',files=[],uploadCount=0,verifyCount=0,createdCount=0,downloads=0,badPdfLength=false,inventoryRace=false;
const original={id:rid,kind:'material',title_md:'合成簡報教材',body_md:'## 使用說明',category_md:'國語',tags_md:'',url:'',favorite:0,lesson_id:null,revision:1};
// v5 合成決策及競爭注入：只在明確分析能力下提供。
let analysis=false,reviewReads=0,race=false;
const decisions=[{resourceId:rid,ruleVersion:'zh-teaching-topics-v1',sourceKey:'a'.repeat(64),topics:['reading'],revision:1}];
const resources=new Map([[rid,original]]),category={names:['國語'],revision:1},mutations=[];
const response=(res,value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
const read=async req=>{const parts=[];for await(const c of req)parts.push(c);return Buffer.concat(parts);};
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname,m=req.method;
  if(path.startsWith('/api/')){
   if(m!=='GET'&&m!=='HEAD')mutations.push([m,path]);
   if(path==='/api/session')return response(res,{authenticated:true,accountKey:account});
   if(req.headers['x-lesson-account']!==account)return response(res,{error:'account_changed'},409);
   if(path==='/api/attachment-capabilities')return response(res,{pptxUpload:mode==='enabled',pptxDownload:mode!=='off',pptxAnalysis:analysis&&mode==='enabled'});
   if(path==='/api/pptx-analysis/backup-reviews'){
    if(!analysis||mode!=='enabled')return response(res,{error:'not_found'},404);
    if(m==='GET'){reviewReads++;return response(res,{topicReviews:decisions.map(d=>({...d,revision:d.revision+(race&&reviewReads%2===0?1:0)}))});}
    const {decision,resourceId}=JSON.parse((await read(req)).toString());assert.ok(resources.has(resourceId));assert.notEqual(resourceId,decision.resourceId);assert.ok(!decisions.some(d=>d.resourceId===resourceId));decisions.push({...decision,resourceId,revision:1});return response(res,{restored:1});
   }
   if(path==='/api/categories')return response(res,category);
   if(path==='/api/inventory')return response(res,{lessons:[],resources:[...resources.values()].map(r=>({id:r.id,revision:r.revision,kind:r.kind,lesson_id:r.lesson_id})),planner:[],files,notes:[],history:[]});
   if(path==='/api/pptx/preflight'&&m==='POST'){
    const b=await read(req);verifyCount++;assert.equal(req.headers['content-type'],mime);
    // 在 ZIP 建立後的原檔預檢期間模擬另一裝置儲存；必須拒絕舊版本備份。
    if(inventoryRace){inventoryRace=false;resources.get(rid).revision++;}
    return mode!=='off'&&Buffer.from(bytes).equals(b)?response(res,{valid:true}):response(res,{error:'pptx_unsupported'},415);
   }
   if(path==='/api/resources'&&m==='POST'){
    const r={...JSON.parse((await read(req)).toString()),revision:1};resources.set(r.id,r);createdCount++;return response(res,{resource:r},201);
   }
   if(path==='/api/resources')return response(res,{items:[...resources.values()],hasMore:false});
   if(path.startsWith('/api/resources/')){
    const id=path.split('/').at(-1);return response(res,{resource:resources.get(id),files:files.filter(f=>f.resource_id===id)});
   }
   if(path.startsWith('/api/files/')){
    const id=path.split('/').at(-1);
    if(m==='POST'){
     const b=await read(req);
     const type=req.headers['content-type'];const expected=type===mime&&mode==='enabled'?bytes:type==='application/pdf'?pdfBytes:null;
     if(!expected||!Buffer.from(expected).equals(b))return response(res,{error:'pptx_unsupported'},415);
     const f={id:uploadCount++===0?fid:crypto.randomUUID(),resource_id:id,filename:decodeURIComponent(req.headers['x-file-name']),media_type:type,size_bytes:expected.length,state:'ready'};
     files.push(f);return response(res,{file:f},201);
    }
    const stored=files.find(f=>f.id===id);
    if(m==='GET'&&stored&&(stored.media_type==='application/pdf'||mode!=='off')){
     const data=stored.media_type===mime?bytes:pdfBytes;downloads++;res.writeHead(200,{'Content-Type':stored.media_type,'Content-Length':data.length+(badPdfLength&&stored.media_type==='application/pdf'?1:0),'Content-Disposition':'attachment; filename=fixture'});return res.end(data);
    }
    return response(res,{error:'unsupported_file'},415);
   }
   return response(res,{items:[],hasMore:false});
  }
  const file=path.startsWith('/assets/')||path==='/theme-init.js'?resolve(root,'.'+path):join(root,'index.html');
  if(!file.startsWith(root+'/')||!existsSync(file)){res.writeHead(404);return res.end();}
  res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'})[extname(file)]||'application/octet-stream'});res.end(readFileSync(file));
 }catch(e){console.error(e);if(!res.headersSent)response(res,{error:'mock_failure'},500);else res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port,profile=mkdtempSync(join(tmpdir(),'pptx-client-'));
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label){for(let i=0;i<250;i++){if(await fn())return;await wait(100);}throw Error('timeout: '+label);}
let ws,seq=0;const pending=new Map();
try{
 // Chromium 可能先建立空白 DevToolsActivePort 再寫入動態埠號；不可把空字串交給 fetch（會落到 HTTP 80）。
 // 沿用原 250 次／100ms 啟動等待，只接受完整且有效的動態埠；不重試或略過任何產品驗收。
 const portFile=join(profile,'DevToolsActivePort');let port='';
 await until(()=>{
  if(chrome.exitCode!==null||chrome.signalCode!==null)throw Error('Chrome exited before DevTools port was ready');
  if(!existsSync(portFile))return false;
  const match=/^(\d+)\r?\n\/devtools\/browser\/[^\r\n]+/.exec(readFileSync(portFile,'utf8'));
  if(!match||Number(match[1])<1||Number(match[1])>65535)return false;
  port=match[1];return true;
 },'complete Chrome DevTools port');
 console.log('PPTX_CLIENT_DEVTOOLS_READY: valid dynamic port and browser endpoint');
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result);}};
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const visible=s=>ev('Array.from(document.querySelectorAll('+JSON.stringify(s)+')).some(e=>e.getClientRects().length)');
 const click=async s=>{await until(()=>visible(s),s);await ev('document.querySelector('+JSON.stringify(s)+').click()');};
 const size=async(width,height)=>cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<900});
 const picker='dialog.edit-dialog[open] input[type=file][accept*="application/pdf"]';
 const hasPptx=()=>ev('document.querySelector('+JSON.stringify(picker)+')?.accept.includes(".pptx")');
 const navigate=async path=>{const previous=await ev('performance.timeOrigin');await cdp('Page.navigate',{url:url+path});await until(()=>ev('performance.timeOrigin!=='+previous+'&&document.readyState==="complete"'),'new document');};
 async function openEditor(){
  await navigate('/resources');await click('main .lesson-row');await click('main .reader-panel .primary');
  await until(()=>ev('!!document.querySelector('+JSON.stringify(picker)+')'),'attachment picker');
 }
 await size(390,844);await openEditor();await wait(500);assert.equal(await hasPptx(),false);
 mode='enabled';await size(1440,900);await openEditor();await until(hasPptx,'enabled PPTX picker');
 await ev('(()=>{const p=document.querySelector('+JSON.stringify(picker)+'),t=new DataTransfer();t.items.add(new File([new Uint8Array('+JSON.stringify([...bytes])+')],"合成簡報.pptx",{type:""}));p.files=t.files;p.dispatchEvent(new Event("change",{bubbles:true}));})()');
 await until(()=>ev('Array.from(document.querySelectorAll("dialog.edit-dialog[open] .attachment-row")).some(x=>x.textContent.includes("合成簡報.pptx"))'),'uploaded row');
 assert.equal(uploadCount,1);
 await navigate('/resources');await click('main .lesson-row');await until(()=>visible('main .attachment-tile'),'reader tile');
 assert.equal(await ev('document.querySelector("main .attachment-tile").textContent.includes("PowerPoint")&&!document.querySelector("main .attachment-tile img,main .attachment-tile iframe")'),true);
 assert.equal(downloads,0,'no implicit PPTX retrieval/preview');
 await size(390,844);assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth+1'),true);
 // Upload an independently authored same-name PDF; no automatic conversion or fetch.
 await openEditor();await until(hasPptx,'enabled picker');
 await ev('(()=>{const p=document.querySelector('+JSON.stringify(picker)+'),t=new DataTransfer();t.items.add(new File([new Uint8Array('+JSON.stringify([...pdfBytes])+')],"合成簡報.pdf",{type:"application/pdf"}));p.files=t.files;p.dispatchEvent(new Event("change",{bubbles:true}));})()');
 await until(()=>uploadCount===2,'PDF upload');
 await navigate('/resources');await click('main .lesson-row');await until(()=>visible('.presentation-fallback button'),'same-name PDF shortcut');
 assert.equal(downloads,0,'matching metadata does not fetch files');
 await ev('(()=>{window.__qaOriginal=null;HTMLAnchorElement.prototype.click=function(){fetch(this.href).then(r=>r.arrayBuffer()).then(b=>window.__qaOriginal={name:this.download,bytes:Array.from(new Uint8Array(b))});};})()');
 // Header length mismatch must fail before creating any download URL.
 badPdfLength=true;await click('.presentation-fallback button');await until(()=>visible('main .reader-panel [role=alert]'),'invalid PDF transfer');
 assert.equal(await ev('window.__qaOriginal'),null);badPdfLength=false;
 await click('.presentation-fallback button');await until(()=>ev('!!window.__qaOriginal'),'explicit PDF download');
 assert.deepEqual(await ev('window.__qaOriginal'),{name:'合成簡報.pdf',bytes:[...pdfBytes]});
 await until(()=>ev('!document.querySelector(".presentation-fallback button").disabled'));
 assert.equal(downloads,2);
 assert.equal(await ev('document.querySelectorAll("iframe,object,embed").length'),0);
 for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth+1'),true);}
 // Even an accidentally disabled PPTX environment must leave its independent PDF readable.
 mode='off';await navigate('/resources');await click('main .lesson-row');await until(()=>visible('.presentation-fallback button'),'PDF remains available when PPTX is off');
 await until(()=>ev('document.querySelector(".presentation-attachment .attachment-row button").disabled&&document.querySelector(".presentation-fallback").textContent.includes("原檔下載目前未開放")'));
 await ev('(()=>{window.__qaOriginal=null;HTMLAnchorElement.prototype.click=function(){fetch(this.href).then(r=>r.arrayBuffer()).then(b=>window.__qaOriginal={name:this.download,bytes:Array.from(new Uint8Array(b))});};})()');
 await click('.presentation-fallback button');await until(()=>ev('!!window.__qaOriginal'),'off mode PDF download');assert.deepEqual(await ev('window.__qaOriginal'),{name:'合成簡報.pdf',bytes:[...pdfBytes]});
 assert.equal(downloads,3);
 console.log('PPTX_PDF_FALLBACK passed: explicit matching PDF download, bad-length refusal, disabled PPTX still permits PDF, four viewports');
 mode='read-only';await navigate('/settings');await until(()=>visible('.backup-panel'),'backup panel');
 await ev('(()=>{window.__qaZip=null;HTMLAnchorElement.prototype.click=function(){if(this.download.endsWith(".zip")){fetch(this.href).then(r=>r.arrayBuffer()).then(b=>window.__qaZip=Array.from(new Uint8Array(b)));}};})()');
 inventoryRace=true;await click('.backup-panel .lesson-actions .primary');
 await until(()=>ev('document.querySelector(".backup-panel [role=alert]")?.textContent.includes("資料已變更")'),'v4 inventory changed during final validation');
 assert.equal(await ev('window.__qaZip'),null);assert.equal(verifyCount,1);
 console.log('BACKUP_FINAL_SNAPSHOT passed: v4 rejects concurrent save during final ZIP validation');
 // 從最新版本重新匯出；原 v4/v5 內容、授權及還原測試皆保留。
 await click('.backup-panel .lesson-actions .primary');
 await until(()=>ev('Array.isArray(window.__qaZip)'),'read-only ZIP download');
 const exported=Uint8Array.from(await ev('window.__qaZip')),z=await openZip(new Blob([exported]));
 const manifest=JSON.parse(new TextDecoder().decode(await z.get('manifest.json').read()));
 assert.equal(manifest.version,4);assert.equal(manifest.files.length,2);assert.deepEqual(await z.get('files/'+fid).read(),bytes);assert.deepEqual(await z.get('files/'+files.find(f=>f.media_type==='application/pdf').id).read(),pdfBytes);assert.equal(verifyCount,2);
 const pickBackup=()=>ev('(()=>{const p=document.querySelector(".backup-panel input[type=file]"),t=new DataTransfer();t.items.add(new File([new Uint8Array('+JSON.stringify([...exported])+')],"test.zip",{type:"application/zip"}));p.files=t.files;p.dispatchEvent(new Event("change",{bubbles:true}));})()');
 const beforeRefusedRestore=mutations.slice();
 await pickBackup();await until(()=>ev('document.querySelector(".backup-panel [role=alert]")?.textContent.includes("尚未啟用")'),'read-only restore refused');
 assert.match(await ev('document.querySelector(".backup-panel [role=alert]").textContent'),/未寫入/);
 assert.equal(await visible('.backup-panel .focus-card'),false,'no restore confirmation offered');
 assert.equal(await visible('dialog.confirm-dialog[open]'),false);
 assert.deepEqual(mutations,beforeRefusedRestore,'read-only restore sends no mutation or preflight POST');
 assert.equal(verifyCount,2);assert.equal(createdCount,0);assert.equal(uploadCount,2);
 mode='enabled';await pickBackup();await until(()=>visible('.backup-panel .focus-card'),'v4 preflight');
 await click('.backup-panel .focus-card .primary');await until(()=>visible('dialog.confirm-dialog[open]'),'restore confirmation');
 await click('dialog.confirm-dialog[open] .confirm-actions button:last-child');
 await until(()=>uploadCount===4&&createdCount===1,'restore writes');
 await until(()=>ev('document.querySelector(".backup-panel")?.textContent.includes("已確認還原 3 項")'),'restore completion');
 assert.equal(verifyCount,4,'refused export + export + inspect + revalidate before writes');assert.equal(files.length,4);assert.notEqual(files[2].resource_id,rid);assert.equal(files[2].filename,files[0].filename);assert.equal(files[3].filename,files[1].filename);
 // Reopen only the restored resource; no cross-resource inference or remapping of original IDs.
 const restored=files[2].resource_id;assert.equal(files[3].resource_id,restored);
 await navigate('/resources');await click('main .lesson-row[data-record-id="'+restored+'"]');await until(()=>visible('.presentation-fallback button'),'restored PDF shortcut');
 assert.equal(await ev('document.querySelectorAll(".presentation-fallback button").length'),1);
 // v5 真實瀏覽器匯出/還原：保留原始位元、歷史決策、新 ID；競爭時不得下載。
 analysis=true;await navigate('/settings');await until(()=>visible('.backup-panel'),'v5 backup panel');
 await ev('(()=>{window.__qaZip=null;HTMLAnchorElement.prototype.click=function(){if(this.download.endsWith(".zip"))fetch(this.href).then(r=>r.arrayBuffer()).then(b=>window.__qaZip=Array.from(new Uint8Array(b)));};})()');
 race=true;reviewReads=0;await click('.backup-panel .lesson-actions .primary');
 await until(()=>ev('document.querySelector(".backup-panel [role=alert]")?.textContent.includes("資料已變更")'),'v5 race refused');assert.equal(await ev('window.__qaZip'),null);assert.equal(reviewReads,2);
 race=false;await click('.backup-panel .lesson-actions .primary');await until(()=>ev('Array.isArray(window.__qaZip)'),'v5 download');
 const v5=Uint8Array.from(await ev('window.__qaZip')),archive=await openZip(new Blob([v5])),manifest5=JSON.parse(new TextDecoder().decode(await archive.get('manifest.json').read()));
 assert.equal(manifest5.version,5);assert.deepEqual(manifest5.topicReviews,decisions);assert.deepEqual(await archive.get('files/'+fid).read(),bytes);
 const select5=()=>ev('(()=>{const p=document.querySelector(".backup-panel input[type=file]"),t=new DataTransfer();t.items.add(new File([new Uint8Array('+JSON.stringify([...v5])+')],"test-v5.zip",{type:"application/zip"}));p.files=t.files;p.dispatchEvent(new Event("change",{bubbles:true}));})()');
 analysis=false;const before=mutations.length;await select5();await until(()=>ev('document.querySelector(".backup-panel [role=alert]")?.textContent.includes("尚未啟用")'),'v5 capability refused');assert.equal(mutations.length,before);
 analysis=true;await select5();await until(()=>visible('.backup-panel .focus-card'),'v5 inspect');
 assert.match(await ev('document.querySelector(".backup-panel .focus-card").textContent'),/教師確認 1 筆/);
 await click('.backup-panel .focus-card .primary');await until(()=>visible('dialog.confirm-dialog[open]'),'v5 confirm');await click('dialog.confirm-dialog[open] .confirm-actions button:last-child');
 await until(()=>decisions.length===2&&uploadCount===8&&createdCount===3,'v5 restore');await until(()=>ev('document.querySelector(".backup-panel").textContent.includes("已確認還原 7 項")'),'v5 completion');
 assert.notEqual(decisions[1].resourceId,rid);assert.deepEqual(decisions[1].topics,decisions[0].topics);assert.equal(decisions[1].sourceKey,decisions[0].sourceKey);
 assert.ok(files.slice(4).some(f=>f.resource_id===decisions[1].resourceId&&f.media_type===mime));
 console.log('PPTX_V5_CLIENT_SMOKE passed: snapshot race refusal, capability refusal, exact original, new IDs, teacher decision restore');
 console.log('PPTX_CLIENT_SMOKE passed: disabled picker, enabled upload MIME normalization, original-only tile, read-only v4 export/blocked restore, enabled confirmed restore, byte roundtrip');
}finally{ws?.close();chrome.kill();server.closeAllConnections();await new Promise(r=>server.close(r));await wait(300);try{rmSync(profile,{recursive:true,force:true});}catch{}}
