import {courseRange} from '../src/lib/courseCoverage.mjs';
// Chromium smoke and synthetic performance test; no credentials or real cloud data.
import assert from 'node:assert/strict';
import {summarizeFrames} from './frame-metrics.mjs';
import packageInfo from '../package.json' with {type:'json'};
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const staging=process.argv.includes('--staging'),demo=process.argv.includes('--demo'),prefix=demo?'/EducatorsPlanLessonsWeb':'';
const root=resolve(demo?'dist-demo':'dist'),requests=[],historyScopes=[];let account='a'.repeat(64),fault=0,listFault=false,categoryNames=[];const writes=[];let heldSearch='';const heldSearchStarts=[],cancelledSearches=[];
let analysisMock=false,analysisState='unanalysed',analysisAttempts=0,analysisConfirmed=false,analysisEvidence=false;
const analysisFile='00000000-0000-4000-8000-000000000889';
let analyticsFault=false;const categoryQueries=[],courseQueries=[],presentationQueries=[];
const libraryQueries=[],libraryId='00000000-0000-4000-8000-000000000888';
let holdCategories=false,categoryFault=false,heldCategoryStarts=0,cancelledCategories=0;
let probeMode='off',probeOutcome='accepted',probePosts=0,probeCancelled=0;
let holdEntry=false,holdFonts=false,holdLibrary=false,failLibrary=false,failedLibraryResponses=0;const heldEntries=[],heldFonts=[],heldLibrary=[];
function releaseLibrary(){holdLibrary=false;for(const send of heldLibrary.splice(0))send();}
function releaseFonts(){holdFonts=false;for(const send of heldFonts.splice(0))send();}
function releaseEntries(){holdEntry=false;for(const send of heldEntries.splice(0))send();}
const isFontRequest=path=>/\/assets\/(?:fonts-[^/]+\.(?:css|js)|[^/]+\.woff2?)$/i.test(path);
const types={'.svg':'image/svg+xml','.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff'};
const server=createServer((req,res)=>{
 const parsed=new URL(req.url,'http://localhost'),fullPath=parsed.pathname;requests.push(fullPath);if(parsed.searchParams.has('coverage'))courseQueries.push({path:fullPath,filter:parsed.searchParams.get('coverage'),from:parsed.searchParams.get('from'),to:parsed.searchParams.get('to')});if(parsed.searchParams.has('exactCategory'))categoryQueries.push({path:fullPath,category:parsed.searchParams.get('exactCategory'),page:parsed.searchParams.get('page')});if(fullPath==='/api/resources'&&parsed.searchParams.get('exactTag')==='簡報')presentationQueries.push({kind:parsed.searchParams.get('kind'),account:req.headers['x-lesson-account']});if(fullPath==='/api/notes/history')historyScopes.push(parsed.searchParams.get('slot'));
 if(demo&&(!fullPath.startsWith(prefix+'/')||fullPath.includes('/api/'))){res.writeHead(403);return res.end('demo must never call API');}
 const path=demo?fullPath.slice(prefix.length):fullPath;
 if(path.startsWith('/api/')){
  if(path!=='/api/session'&&req.headers['x-lesson-account']!==account){res.writeHead(409,{'Content-Type':'application/json','X-Lesson-Account-Changed':'1'});return res.end(JSON.stringify({error:'account_changed'}));}
  if(!['GET','HEAD'].includes(req.method)){writes.push({path,method:req.method,account});if(fault){res.writeHead(fault,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:fault===401?'authentication_required':'storage_unavailable'}));}}
  if(analysisMock){
   const files=[{id:analysisFile,filename:'測試原檔.pptx',state:analysisState,attempts:analysisAttempts}];
   const respond=(value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify(value));};
   if(path==='/api/attachment-capabilities')return respond({pptxUpload:true,pptxDownload:true,pptxAnalysis:true});
   if(path==='/api/pptx-analysis/search'){
    const offset=parsed.searchParams.get('offset');return respond({results:[{attachmentId:analysisFile,resourceId:libraryId,page:offset==='25'?2:1,text:'IA3跨庫測試 閱讀',notes:'備忘稿'}],hasMore:offset==='0'});
   }
   if(path==='/api/pptx-analysis/summary')return respond({complete:true,materials:1,uniqueOriginals:1,confirmedMaterials:Number(analysisConfirmed),states:{ready:Number(analysisState==='ready'),failed:Number(analysisState==='failed'),unanalysed:Number(analysisState==='unanalysed'),running:0},topics:[{id:'reading',label:'閱讀理解',materialCount:1,confirmedMaterialCount:Number(analysisConfirmed)}]});
   if(path==='/api/pptx-analysis/files/'+analysisFile&&req.method==='POST'){
    analysisAttempts++;analysisState=analysisAttempts===1?'failed':'ready';return respond(analysisAttempts===1?{error:'source_unavailable'}:{status:'ready'},analysisAttempts===1?503:200);
   }
   if(path==='/api/pptx-analysis/refresh'&&req.method==='POST'){analysisEvidence=true;return respond({saved:1,remaining:0});}
   if(path==='/api/pptx-analysis/resources/'+libraryId){
    if(req.method==='PUT'){analysisConfirmed=true;return respond({status:'saved',revision:1});}
    if(analysisState==='ready'&&!analysisEvidence)return respond({complete:false,remaining:1,files});
    return respond({complete:true,files,ruleVersion:'zh-teaching-topics-v1',topics:[{id:'reading',label:'閱讀理解',materialCount:1,confirmedMaterialCount:Number(analysisConfirmed)},{id:'writing',label:'寫作表達',materialCount:0,confirmedMaterialCount:0}],suggestion:analysisEvidence?{review:{state:analysisConfirmed?'confirmed':'pending',topics:analysisConfirmed?['reading']:[],sourceKey:'a'.repeat(64),revision:Number(analysisConfirmed)},topics:[{id:'reading',label:'閱讀理解',sources:[{attachmentId:analysisFile,filename:'測試原檔.pptx',page:2,field:'text',term:'閱讀'}]}]}:null});
   }
  }
  if(staging&&path==='/api/attachment-capabilities'){
   res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({pptxUpload:probeMode==='enabled',pptxDownload:probeMode!=='off'}));
  }
  if(staging&&path==='/api/pptx/preflight'&&req.method==='POST'){
   probePosts++;const chunks=[];
   req.on('data',c=>chunks.push(c));req.on('end',()=>{
    assert.equal(req.headers['content-type'],'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    assert.deepEqual(Buffer.concat(chunks),Buffer.from([80,75,3,4]));
    if(probeOutcome==='hold'){
     const timer=setTimeout(()=>{if(!res.destroyed){res.writeHead(503,{'Content-Type':'application/json'});res.end('{}');}},10000);
     res.on('close',()=>{clearTimeout(timer);if(!res.writableEnded)probeCancelled++;});return;
    }
    res.writeHead(probeOutcome==='accepted'?200:415,{'Content-Type':'application/json'});
    return res.end(JSON.stringify(probeOutcome==='accepted'?{valid:true,private:'must-not-export'}:{error:'pptx_unsupported'}));
   });return;
  }
  // Deliberately hold a selected GET until the browser cancels it; timeout prevents a stuck server on failure.
  if(heldSearch&&path==='/api/lessons'&&req.method==='GET'&&parsed.searchParams.get('q')===heldSearch){
   const q=heldSearch;heldSearchStarts.push(q);const timer=setTimeout(()=>{if(!res.destroyed){res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'test_hold_timeout'}));}},10000);
   res.on('close',()=>{clearTimeout(timer);if(!res.writableEnded)cancelledSearches.push(q);});return;
  }
  if(path==='/api/categories'&&req.method==='GET'){
   if(holdCategories){heldCategoryStarts++;const timer=setTimeout(()=>{if(!res.destroyed){res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'test_hold_timeout'}));}},10000);res.on('close',()=>{clearTimeout(timer);if(!res.writableEnded)cancelledCategories++;});return;}
   if(categoryFault){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'storage_unavailable'}));}
  }
  if(listFault&&path==='/api/lessons'&&req.method==='GET'){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'storage_unavailable'}));}
  if(path==='/api/analytics'&&analyticsFault){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'storage_unavailable'}));}
  // 跨庫搜尋的第二頁才有目標，並保留同一 ID 的精確讀取；測試不接受第一頁本機篩選。
  if(req.method==='GET'&&parsed.searchParams.get('q')==='IA3跨庫測試'){
   const kind=parsed.searchParams.get('kind')||'note',page=Number(parsed.searchParams.get('page'));
   libraryQueries.push({path,kind,page,account:req.headers['x-lesson-account'],tag:parsed.searchParams.get('exactTag'),favorite:parsed.searchParams.get('favorite')});
   const favorite=Number(parsed.searchParams.get('favorite')==='1');
   const items=kind==='material'?(page===2?[{id:libraryId,kind:'material',title_md:'第二頁原始簡報',category_md:'測試',tags_md:'簡報',favorite,revision:7}]:Array.from({length:30},(_,i)=>({id:'00000000-0000-4000-8000-000000000'+String(900+i),kind:'material',title_md:'第一頁素材 '+i,category_md:'測試',tags_md:'',favorite,revision:1}))):[];
   res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({items,hasMore:kind==='material'&&page===1}));
  }
  if(req.method==='GET'&&path==='/api/resources/'+libraryId){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({resource:{id:libraryId,kind:'material',title_md:'第二頁原始簡報',body_md:'原始正文',category_md:'測試',tags_md:'簡報',favorite:0,lesson_id:null,url:'',revision:7},files:analysisMock?[{id:analysisFile,filename:'測試原檔.pptx',media_type:'application/vnd.openxmlformats-officedocument.presentationml.presentation',size_bytes:100,state:'ready'}]:[]}));}
  const range=courseRange();
  const data=path==='/api/analytics'?{...(analysisMock?{pptxAnalysis:true}:{}),dayBasis:'Asia/Taipei',asOf:range.from,groups:[],days:[],topics:[],registeredCategories:['未準備分類'],coverage:{...range,total:0,linked:0,missingMaterial:0,missingWorksheet:0}}:path==='/api/session'?{authenticated:true,version:packageInfo.version,accountKey:account}:path==='/api/categories'?{names:categoryNames,revision:0}:path==='/api/notes/history'?{items:[],hasMore:false}:path.startsWith('/api/notes/')?{note:{body_md:'',revision:0}}:path==='/api/inventory'?{lessons:[],resources:[],planner:[],files:[],notes:[],history:[]}:{items:[],hasMore:false};
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});if(path==='/api/notes/history')return setTimeout(()=>res.end(JSON.stringify(data)),250);return res.end(JSON.stringify(data));
 }
 const file=path.startsWith('/assets/')||path==='/theme-init.js'?resolve(root,'.'+path):join(root,'index.html');
 if(!file.startsWith(root+'/')||!existsSync(file)){res.writeHead(404);return res.end();}
 const send=()=>{if(res.destroyed)return;res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file));};
 if(failLibrary&&/^\/assets\/LibrarySearch-[^/]+\.js$/.test(path)){failedLibraryResponses++;res.writeHead(503,{'Cache-Control':'no-store','Content-Type':'text/plain'});return res.end('synthetic library chunk failure');}
 if(holdLibrary&&/^\/assets\/LibrarySearch-[^/]+\.js$/.test(path)){heldLibrary.push(send);return;}
 if(holdEntry&&path.startsWith('/assets/')&&path.endsWith('.js')){heldEntries.push(send);return;}
 if(holdFonts&&/\.woff2?$/.test(path)){heldFonts.push(send);return;}send();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+prefix+'/',profile=mkdtempSync(join(tmpdir(),'lesson-chrome-'));
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;let seq=0;const pending=new Map(),nativeDialogs=[],fontNetwork=[];let traceEvents=null,traceComplete=false,traceLost=false;
async function until(f,ms=25000){const start=Date.now();while(Date.now()-start<ms){const v=await f();if(v)return v;await wait(100);}throw Error('timed out waiting for browser condition');}
try{
 const port=await until(()=>existsSync(join(profile,'DevToolsActivePort'))&&readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Network.requestWillBeSent'){const p=m.params,path=new URL(p.request.url).pathname;if(isFontRequest(path))fontNetwork.push({path,loaderId:p.loaderId,type:p.type,initiator:p.initiator?.type});return;}if(m.method==='Tracing.dataCollected'){if(traceEvents)for(const x of m.params.value||[])if(x.ph==='X'&&/^(Paint|RasterTask|CompositeLayers|DrawFrame|Commit|UpdateLayerTree|Layout|PrePaint|AnimationFrame)$/.test(x.name))traceEvents.push({name:x.name,ts:x.ts,dur:x.dur,pid:x.pid,tid:x.tid});else if(x.name==='TimeStamp'&&x.args?.data?.message==='aurora-clock')traceEvents.push({name:'clock',ts:x.ts});return;}if(m.method==='Tracing.tracingComplete'){traceComplete=true;traceLost=!!m.params?.dataLossOccurred;return;}if(m.method==='Page.javascriptDialogOpening'){nativeDialogs.push(m.params.type);ws.send(JSON.stringify({id:++seq,method:'Page.handleJavaScriptDialog',params:{accept:false}}));return;}if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result);}};
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 // Navigation acknowledgements can precede the new HTML document and its root.
 // Poll only when the nodes exist; never swallow unexpected evaluation errors.
 const fontVisible=(status,previousOrigin=null)=>ev(`(()=>{const html=document.documentElement,root=document.getElementById('root');return !!(html&&root&&(${JSON.stringify(previousOrigin)}===null||performance.timeOrigin!==${JSON.stringify(previousOrigin)})&&${JSON.stringify(status)}.includes(html.dataset.fontStatus)&&getComputedStyle(root).visibility==='visible'&&root.querySelector('h1'));})()`);
 // 首頁字型決策完成後才載入統計；先等待舊頁內容及字型穩定，避免把舊頁延遲請求混入下一次 reload 的計數。
 const settleDemoFonts=async()=>{await until(()=>visible('main .analytics-counts'));await ev('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');await ev('document.fonts.ready.then(()=>true)');};
 const fontCheckpoint=async()=>({server:requests.length,network:fontNetwork.length,loader:(await cdp('Page.getFrameTree')).frameTree.frame.loaderId});
 // 保留原本全伺服器零請求門檻，額外記錄 CDP loader 與請求來源；不忽略舊頁或未知請求。
 const assertNoFontTraffic=async(checkpoint,label)=>{const loader=(await cdp('Page.getFrameTree')).frameTree.frame.loaderId,server=requests.slice(checkpoint.server).filter(isFontRequest),network=fontNetwork.slice(checkpoint.network);console.log('FONT_RELOAD_REQUESTS '+JSON.stringify({label,previousLoader:checkpoint.loader,loader,server,network}));assert.notEqual(loader,checkpoint.loader,'reload must use a new document loader');assert.equal(server.length,0,label);assert.equal(network.length,0,label+' (CDP)');};
 const click=async selector=>{assert.equal(await ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e||!e.getClientRects().length)return false;e.click();return true;})()`),true,selector);};
 const visible=s=>ev(`Array.from(document.querySelectorAll(${JSON.stringify(s)})).some(x=>x.getClientRects().length)`);
 const confirmChoice=async(yes=true)=>{await until(()=>visible('dialog.confirm-dialog[open]'));assert.equal(await ev("document.activeElement.textContent.trim()"),'取消','safe default focus');await overflow();await click('dialog.confirm-dialog[open] .confirm-actions button:'+(yes?'last-child':'first-child'));await until(()=>ev("!document.querySelector('dialog.confirm-dialog[open]')"));};
 const escape=async()=>{await cdp('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27});};
 const size=async(w,h)=>{await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<=900});await wait(200);};
 const overflow=async()=>assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth+1'),true,'horizontal overflow');
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Network.setCacheDisabled',{cacheDisabled:true});
 if(staging){
  await size(390,844);await cdp('Page.navigate',{url:url+'settings'});await until(()=>visible('.staging-metrics'));assert.equal(await visible('.staging-banner'),true);assert.equal(await visible('.demo-banner:not(.staging-banner)'),false);await click('.staging-metrics .primary');await until(()=>visible('.staging-metrics tbody tr'),40000);assert.equal(await ev("document.querySelectorAll('.staging-metrics tbody tr').length"),5);assert.equal(await ev("document.querySelector('.staging-metrics').innerText.includes("+JSON.stringify('版本：'+packageInfo.version)+")"),true,'report version matches package');assert.equal(writes.length,0);await overflow();console.log('STAGING_METRICS passed: isolated banner, authenticated read-only report, five targets, no writes');
  const probe='[aria-label="PPTX 原檔預檢量測"]';
  await until(()=>visible(probe));
  const pick=()=>ev(`(()=>{const p=document.querySelector(${JSON.stringify(probe+' input[type=file]')}),t=new DataTransfer();t.items.add(new File([new Uint8Array([80,75,3,4])],"private-synthetic-name.pptx"));p.files=t.files;p.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const status=message=>ev(`document.querySelector(${JSON.stringify(probe+' [role=status]')})?.textContent.includes(${JSON.stringify(message)})`);
  const error=message=>ev(`document.querySelector(${JSON.stringify(probe+' [role=alert]')})?.textContent.includes(${JSON.stringify(message)})`);
  await pick();await until(()=>error('尚未開啟'));assert.equal(probePosts,0);
  probeMode='read-only';await pick();await until(()=>status('預檢通過'));assert.equal(probePosts,1);
  await ev("(()=>{window.__probeReport=null;HTMLAnchorElement.prototype.click=function(){if(this.download==='staging-pptx-preflight.json')fetch(this.href).then(r=>r.json()).then(r=>window.__probeReport=r);};})()");
  await click(probe+' .lesson-actions button:last-child');await until(()=>ev('!!window.__probeReport'));
  const report=await ev('window.__probeReport');
  assert.deepEqual(Object.keys(report).sort(),['recordedAt','result','version']);
  assert.deepEqual(Object.keys(report.result).sort(),['bytes','elapsedMs','httpStatus','mode','outcome']);
  assert.equal(report.result.bytes,4);assert.equal(report.result.mode,'read-only');assert.equal(report.result.outcome,'accepted');assert.equal(report.result.httpStatus,200);
  assert.equal(JSON.stringify(report).includes('private'),false);assert.equal(JSON.stringify(report).includes(account),false);
  probeMode='enabled';probeOutcome='rejected';await pick();await until(()=>status('文件規格不支援'));assert.equal(probePosts,2);
  probeOutcome='hold';await pick();await until(()=>probePosts===3);await click(probe+' .lesson-actions button:last-child');await until(()=>error('取消'));await until(()=>probeCancelled===1);
  assert.equal(await ev(`document.querySelectorAll(${JSON.stringify(probe+' .lesson-actions button')}).length`),1,'cancel clears report and action');
  probeOutcome='accepted';await pick();await until(()=>status('預檢通過'));assert.equal(probePosts,4);
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();assert.equal(await visible(probe),true);}
  assert.deepEqual(writes.map(w=>[w.method,w.path]),Array(4).fill(['POST','/api/pptx/preflight']));
  console.log('STAGING_PPTX_PROBE passed: disabled without upload, read-only report allowlist, rejection, cancel, retry, four viewports, no storage writes');
 }else if(demo){
  await size(390,844);
  await cdp('Page.navigate',{url});await until(()=>fontVisible(['ready']));await until(()=>visible('.demo-banner'));assert.equal(await visible('.staging-banner'),false);
  // Block the actual app bundle on reload; verify the theme is already applied without React.
  await ev("localStorage.setItem('lesson-theme','dark')");
  await settleDemoFonts();
  const themeReloadOrigin=await ev('performance.timeOrigin'),beforeFontRequests=await fontCheckpoint();
  holdEntry=true;
  try{
   await cdp('Page.reload',{ignoreCache:true});
   await until(async()=>heldEntries.length>0&&await ev(`performance.timeOrigin!==${themeReloadOrigin}&&document.documentElement?.dataset.themeBoot==='true'&&document.documentElement.dataset.theme==='dark'&&document.querySelector('#root')?.childElementCount===0`));
   assert.equal(await ev("getComputedStyle(document.documentElement).backgroundColor"),'rgb(21, 29, 29)','dark background before React');
   assert.equal(await ev("getComputedStyle(document.documentElement).colorScheme"),'dark');
   assert.equal(await ev("document.querySelectorAll('link[data-font-preload],link[as=font]').length"),0,'no speculative font hints');
   await assertNoFontTraffic(beforeFontRequests,'no font requests before app release');
   assert.equal(await ev("document.querySelector('#root').childElementCount"),0,'React remains blocked');
   console.log('FONT_PRIORITY passed: app bundle precedes font requests');
  }finally{releaseEntries();}
  await until(()=>fontVisible(['ready'],themeReloadOrigin));
  await until(()=>visible('.demo-banner'));
  assert.equal(await ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeBoot&&!document.documentElement.dataset.themeReveal&&!document.documentElement.style.backgroundColor"),true,'React handoff clears temporary styles without a theme transition');
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  console.log('THEME_STARTUP passed: saved dark before React, CSP-safe same-origin script, handoff and normal toggle');
  assert.equal(await ev("document.fonts.check('400 16px Huninn',document.querySelector('h1').textContent)&&getComputedStyle(document.querySelector('h1')).fontFamily.startsWith('Huninn')"),true,'startup shell Huninn before reveal');
  // Deliberately stall actual font files. The bounded fallback must not swap after late delivery.
  await settleDemoFonts();
  const fontReloadOrigin=await ev('performance.timeOrigin');
  holdFonts=true;
  try{
   await cdp('Page.reload',{ignoreCache:true});
   await until(async()=>heldFonts.length>0&&await fontVisible(['fallback'],fontReloadOrigin));
   assert.equal(await ev("getComputedStyle(document.querySelector('h1')).fontFamily.includes('Huninn')"),false,'fallback is locked for this navigation');
  }finally{releaseFonts();}
  await ev("document.fonts.ready");assert.equal(await ev("document.documentElement.dataset.fontStatus==='fallback'&&!getComputedStyle(document.querySelector('h1')).fontFamily.includes('Huninn')"),true,'late fonts cannot change visible fallback');
  const recoveryOrigin=await ev('performance.timeOrigin');
  await cdp('Page.reload',{ignoreCache:true});await until(()=>fontVisible(['ready'],recoveryOrigin));await until(()=>visible('.demo-banner'));
  console.log('FONT_STARTUP passed: cold/reload Huninn, stalled-font bounded fallback, no late swap');
  // A late app has exhausted the font deadline. It must reveal without requesting font assets.
  await settleDemoFonts();
  const lateOrigin=await ev('performance.timeOrigin'),lateRequests=await fontCheckpoint();
  holdEntry=true;
  try{
   await cdp('Page.reload',{ignoreCache:true});
   await until(async()=>heldEntries.length>0&&await ev(`performance.timeOrigin!==${lateOrigin}&&document.querySelector('#root')?.childElementCount===0`));
   await until(()=>ev('performance.now()>=3300'));
   await assertNoFontTraffic(lateRequests,'late app still has no font traffic');
  }finally{releaseEntries();}
  await until(()=>fontVisible(['fallback'],lateOrigin));
  assert.equal(await ev("document.documentElement.dataset.fontReason"),'deadline');
  assert.equal(await ev("getComputedStyle(document.querySelector('h1')).fontFamily.includes('Huninn')"),false);
  await wait(200);await assertNoFontTraffic(lateRequests,'expired font deadline skips import rather than downloading unused fonts');
  const normalOrigin=await ev('performance.timeOrigin');
  await cdp('Page.reload',{ignoreCache:true});await until(()=>fontVisible(['ready'],normalOrigin));await until(()=>visible('.demo-banner'));
  console.log('FONT_DEADLINE passed: no font traffic after delayed app, normal reload restores Huninn');
  // The header shortcut uses the same intent-only code warming as the other navigation controls.
  const noteModuleRequests=()=>requests.filter(p=>/\/assets\/CloudNote-[^/]+\.js$/.test(p)).length;
  const warmBefore=noteModuleRequests();
  const featureBefore=await ev("performance.getEntriesByType('resource').filter(e=>/\\/assets\\/CloudNote-[^/]+\\.js$/.test(new URL(e.name).pathname)).length");
  assert.equal(featureBefore,0,'cold overview has not loaded note code');
  // Network quality estimates may change after the intentionally stalled font/app reloads above.
  // Exercise both guard branches explicitly, without changing actual network transport.
  await size(1440,900);await until(()=>visible('[aria-label="前往筆記庫"]'));
  // Headless CDP may update activeElement without dispatching focusin when the page itself lacks focus.
  await cdp('Page.bringToFront');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
  assert.equal(await ev("document.hasFocus()"),true,'headless document must have real focus');
  await ev("(()=>{const b=document.querySelector('[aria-label=前往筆記庫]');const d={focus:0,pointer:0,errors:[]};window.__noteIntentDiagnostics=d;b.addEventListener('focusin',()=>d.focus++);b.addEventListener('pointerenter',()=>d.pointer++);window.addEventListener('vite:preloadError',e=>d.errors.push(String(e.payload||'preload error')));document.addEventListener('securitypolicyviolation',e=>d.errors.push(e.violatedDirective+' '+e.blockedURI));})()");
  const focusNote=()=>ev("(()=>{const b=document.querySelector('[aria-label=前往筆記庫]'),d=window.__noteIntentDiagnostics,n=d.focus;b.blur();b.focus();return {active:document.activeElement===b,focused:document.hasFocus(),event:d.focus-n};})()");
  const hoverNote=async()=>{await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});const p=await ev("(()=>{const r=document.querySelector('[aria-label=前往筆記庫]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()");await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});};
  const setIntentNetwork=(saveData,effectiveType)=>ev(`(()=>{Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:${JSON.stringify(saveData)},effectiveType:${JSON.stringify(effectiveType)}}});return [navigator.connection.saveData,navigator.connection.effectiveType];})()`);
  const nativeNetwork=await ev("(()=>{window.__intentNetworkDescriptor=Object.getOwnPropertyDescriptor(navigator,'connection');return {saveData:navigator.connection?.saveData??null,effectiveType:navigator.connection?.effectiveType??null};})()");
  try{
   for(const [saveData,type] of [[true,'4g'],[false,'2g'],[false,'slow-2g']]){
    assert.deepEqual(await setIntentNetwork(saveData,type),[saveData,type]);
    assert.deepEqual(await focusNote(),{active:true,focused:true,event:1},'header shortcut dispatches native focusin');
    const priorPointer=await ev("window.__noteIntentDiagnostics.pointer");await hoverNote();assert.equal(await ev("window.__noteIntentDiagnostics.pointer"),priorPointer+1,'guard also exercised by real pointer input');
    await wait(300);
    assert.equal(noteModuleRequests(),warmBefore,'guard prevents module warming');
   }
   assert.deepEqual(await setIntentNetwork(false,'4g'),[false,'4g']);
   assert.deepEqual(await focusNote(),{active:true,focused:true,event:1},'native focusin on fast network');
   try{await until(()=>noteModuleRequests()>warmBefore,5000);}catch(e){
    // Report whether the native event reached the control and whether Vite or CSP rejected the load.
    const d=await ev("window.__noteIntentDiagnostics");throw Error('Note focus warming did not request module: '+JSON.stringify({nativeNetwork,diagnostics:d,requests:requests.slice(-20)}),{cause:e});
   }
   await until(()=>ev("performance.getEntriesByType('resource').some(e=>/\\/assets\\/CloudNote-[^/]+\\.js$/.test(new URL(e.name).pathname))"));
   assert.equal(noteModuleRequests(),warmBefore+1,'exactly one note module request');
   assert.deepEqual(await focusNote(),{active:true,focused:true,event:1});await hoverNote();await wait(300);assert.equal(noteModuleRequests(),warmBefore+1,'repeated focus and pointer intent do not request the module again');
   assert.equal(await visible('main .note-history-head'),false,'intent loads code, not note UI');
   assert.equal(await ev("document.querySelector('main').dataset.route"),'/');
   assert.equal(requests.some(p=>p.includes('/api/')),false,'demo intent never requests private data');
  }finally{
   await ev("(()=>{const d=window.__intentNetworkDescriptor;if(d)Object.defineProperty(navigator,'connection',d);else delete navigator.connection;delete window.__intentNetworkDescriptor;document.querySelector('[aria-label=前往筆記庫]').blur();})()");
   await cdp('Emulation.setFocusEmulationEnabled',{enabled:false});await size(390,844);
  }
  console.log('NOTE_INTENT_WARM passed: saveData/2g/slow-2g skip, 4g focus once, no navigation, note mount or API; native network '+JSON.stringify(nativeNetwork));
  await until(()=>visible('main .analytics-counts'));
  assert.equal(requests.some(p=>p.includes('/assets/demo-figure-')),false,'no figure traffic before reader');
  assert.equal(await ev("!document.querySelector('main .hero,main .quick-grid,main img.demo-figure')&&document.querySelector('main h1').textContent==='備課分析'"),true,'old overview replaced');
  const analyticsCount=kind=>ev(`Number(document.querySelector(${JSON.stringify('.analytics-count[data-kind="'+kind+'"] strong')})?.textContent)`);
  assert.equal(await analyticsCount('lesson'),2);assert.equal(await analyticsCount('note'),2);assert.equal(await analyticsCount('calendar'),1);
  assert.equal(await analyticsCount('material'),1);assert.equal(await analyticsCount('film'),1);
  assert.equal(await ev("document.querySelectorAll('.analytics-count').length"),9);
  const coverageCount=kind=>ev(`Number(document.querySelector(${JSON.stringify('[data-course="'+kind+'"]')})?.textContent)`);
  const expectedCourse=await ev("(()=>{const n=new Date(),local=[n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-'),tw=new Date(n.getTime()+8*3600000).toISOString().slice(0,10),end=new Date(Date.parse(tw)+6*86400000).toISOString().slice(0,10);return Number(local>=tw&&local<=end);})()");
  assert.equal(await coverageCount('total'),expectedCourse);assert.equal(await coverageCount('unlinked'),0);
  if(expectedCourse){assert.equal(await coverageCount('material'),0);assert.equal(await coverageCount('worksheet'),0);}
  assert.equal(await ev("document.querySelector('.analytics-directions').open"),false);
  await click('.analytics-directions summary');assert.equal(await ev("document.querySelector('.analytics-directions').open"),true);await click('.analytics-directions summary');
  console.log('COURSE_COVERAGE_DEMO passed: seeded relations, Taiwan range, compact directions disclosure');
  assert.equal(await ev("document.querySelectorAll('.analytics-day').length"),30);
  // Scope the controls by purpose, not their visual styling class or position on the page.
  const trendButton=n=>'[aria-label="新增趨勢期間"] [aria-label="'+n+'天新增趨勢"]';
  const trendDays=()=>ev("document.querySelectorAll('.analytics-day').length");
  await click(trendButton(7));await until(async()=>await trendDays()===7);assert.equal(await trendDays(),7);
  assert.equal(await ev("document.querySelector('[aria-label=分析分布模式] button:first-child').getAttribute('aria-pressed')"),'true');
  await click('[aria-label="分析分布模式"] button:last-child');await until(()=>visible('.topic-stat'));assert.equal(await trendDays(),7,'topic switch does not change trend period');
  await click(trendButton(30));await until(async()=>await trendDays()===30);assert.equal(await visible('.topic-stat'),true,'trend switch preserves topic mode');
  await click('[aria-label="分析分布模式"] button:first-child');await until(()=>visible('.category-stat'));assert.equal(await trendDays(),30);
  console.log('ANALYTICS_CONTROL_GROUPS passed: independent topic/category and 7/30-day controls');
  assert.equal(await visible('main .note-history-head'),false,'notes are not appended to homepage');assert.equal(await ev("document.querySelector('.right-panel')===null"),true);
  assert.equal(await visible('.mobile-tabbar'),true,'phone bottom navigation visible');
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  const touch=async selector=>{const p=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
  await touch('.mobile-tabbar a[href$="#/lessons"]');await until(()=>ev("document.querySelector('main')?.dataset.route==='/lessons'"));await until(()=>visible('main .lesson-list'));
  await touch('.mobile-tabbar a[href$="#/"]');await until(()=>ev("document.querySelector('main')?.dataset.route==='/'"));
  await touch('.mobile-tabbar [aria-label="更多功能"]');await until(()=>visible('.sidebar.mobile-open'));await click('.sidebar .mobile-close');await until(()=>ev("!document.querySelector('.sidebar.mobile-open')"));
  assert.equal(await ev("Array.from(document.querySelectorAll('.mobile-tabbar a,.mobile-tabbar button')).every(e=>e.getBoundingClientRect().height>=44)"),true);
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});
  // Modal mobile navigation: focus entry, wrap in both directions, and restore focus.
  const tab=async(shift=false)=>{const mods=shift?8:0;await cdp('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9,modifiers:mods});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9,modifiers:mods});};
  await click('[aria-label="開啟導覽"]');
  await until(()=>ev("document.activeElement.matches('.sidebar .mobile-close')"));
  assert.equal(await ev("document.querySelector('.sidebar').getAttribute('aria-modal')==='true'&&document.querySelector('main').inert&&document.querySelector('.mobile-tabbar').inert"),true,'drawer isolates background');
  await tab(true);assert.equal(await ev("document.activeElement.matches('.sidebar .theme-btn')"),true,'Shift+Tab wraps to last control');
  await tab();assert.equal(await ev("document.activeElement.matches('.sidebar .mobile-close')"),true,'Tab wraps to first control');
  await escape();await until(()=>ev("!document.querySelector('main').inert&&document.activeElement.matches('.mobile-menu')"));
  await click('.mobile-tabbar [aria-label="更多功能"]');await until(()=>ev("document.activeElement.matches('.sidebar .mobile-close')"));
  await click('.sidebar .mobile-close');await until(()=>ev("document.activeElement.matches('.mobile-tabbar button')"));
  await click('[aria-label="開啟導覽"]');await until(()=>ev("document.activeElement.matches('.sidebar .mobile-close')"));
  await click('.sidebar a[href$="#/lessons"]');await until(()=>ev("document.querySelector('main').dataset.route==='/lessons'&&!document.querySelector('main').inert&&document.activeElement.matches('.page-heading h1')"));
  await click('[aria-label="開啟導覽"]');await until(()=>ev("document.activeElement.matches('.sidebar .mobile-close')"));
  await size(1440,900);await until(()=>ev("!document.querySelector('main').inert&&!document.querySelector('.sidebar').hasAttribute('aria-modal')&&document.body.style.overflow!=='hidden'"));
  await size(768,1024);await click('[aria-label="開啟導覽"]');await until(()=>ev("document.activeElement.matches('.sidebar .mobile-close')"));await escape();
  await until(()=>ev("!document.querySelector('main').inert&&document.activeElement.matches('.mobile-menu')"));await size(390,844);
  console.log('DRAWER_ACCESSIBILITY passed: modal semantics, focus wrap, Escape, both openers, route selection and breakpoint cleanup');
  // HashRouter uses a same-document #/path; match route suffix robustly across Chrome URL serialization.
  const route=async(path)=>{
   const mobile=await ev("matchMedia('(max-width: 900px)').matches");
   if(mobile){await until(()=>visible('[aria-label="開啟導覽"]'));await click('[aria-label="開啟導覽"]');await until(()=>ev("document.querySelector('.sidebar.mobile-open')?.getAttribute('aria-modal')==='true'"));}
   else await until(()=>ev("!document.querySelector('main').inert&&!document.querySelector('.sidebar').hasAttribute('aria-modal')&&document.querySelector('.sidebar').getClientRects().length>0"));
   // 舊素材經工作台設定抵達；四個日常入口仍直接可達，不跳過真實導覽。
   const core=['/','/lessons','/calendar','/notes','/settings'].includes(path),target=core?path:'/settings';
   await click('.sidebar a[href$="#'+target+'"]');
   await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(target)}`));
   if(mobile)await until(()=>ev("!document.querySelector('main').inert&&!document.querySelector('.sidebar.mobile-open')"));
   if(!core){await click('main [data-legacy-library]');await until(()=>visible('main [data-material-hub]'));if(path!=='/library'){await click('main [data-material-hub] a[href$="#'+path+'"]');await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(path)}`));}assert.equal(await ev("document.querySelector('.sidebar a.active')?.getAttribute('aria-label')"),'工作台設定');}
  };
  const textButton=async(label,scope='main')=>{await until(()=>ev(`Array.from(document.querySelectorAll(${JSON.stringify(scope+' button')})).some(x=>x.textContent.trim()===${JSON.stringify(label)}&&x.getClientRects().length&&!x.disabled)`));assert.equal(await ev(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(scope+' button')})].find(x=>x.textContent.trim()===${JSON.stringify(label)}&&x.getClientRects().length&&!x.disabled);if(!b)return false;b.click();return true;})()`),true,label);};
  const setText=async(selector,value)=>{await until(()=>visible(selector));await ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);};
  // 刻意阻擋搜尋模組的首次回應，確認原管理連結不依賴搜尋 bundle，並能實際開啟簡報庫。
  holdLibrary=true;
  try{
   await route('/library');await until(()=>heldLibrary.length>0);
   assert.equal(await visible('[data-library-search] input'),false);
   const link='main [data-material-hub] a[href$="#/presentations"]';
   await until(()=>visible(link));assert.equal(await ev("document.querySelectorAll('main [data-material-hub]').length"),1);
   await click(link);await until(()=>ev("document.querySelector('main')?.dataset.route==='/presentations'"));
   console.log('IA4_LIBRARY_COLD_MANAGEMENT passed: original link opens while search chunk response held');
  }finally{releaseLibrary();}
  // 四入口在桌機與手機一致，設定提供所有舊子類入口，無新增資料或假搜尋。
  await route('/library');await until(()=>visible('[data-library-search] input'));await until(()=>visible('main [data-material-hub]'));
  assert.deepEqual(await ev("Array.from(document.querySelectorAll('.sidebar nav a')).map(a=>a.getAttribute('aria-label'))"),['備課分析','我的課程','課程行事曆','筆記庫']);
  assert.equal(await ev("document.querySelectorAll('.mobile-tabbar a').length"),4);assert.equal(await ev("document.querySelectorAll('.sidebar a[href$=\"#/library\"],.mobile-tabbar a[href$=\"#/library\"]').length"),0,'legacy hub not in main navigation');
  assert.deepEqual(await ev("Array.from(document.querySelectorAll('main [data-material-hub] a')).map(a=>a.hash.slice(1)).sort()"),['/films','/ideas','/notes','/presentations','/reflection','/resources','/templates','/worksheets']);
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  console.log('IA_CORE_NAV passed: four task entries, eight reachable legacy collection routes via settings, desktop/mobile overflow');
  // IA-4 合成操作路徑：實際點擊可見導覽，記錄到達任務頁的點擊數與耗時；非真人理解或熟悉度測量。
  const iaNav=[];
  for(const [w,h] of [[390,844],[1440,900]]){
   await size(w,h);const scope=w<900?'.mobile-tabbar':'.sidebar nav';
   assert.deepEqual(await ev(`Array.from(document.querySelectorAll('${scope} a')).map(a=>a.getAttribute('aria-label'))`),['備課分析','我的課程','課程行事曆','筆記庫']);
   for(const path of ['/','/lessons','/calendar','/notes']){
    const selector=scope+' a[href$="#'+path+'"]';await until(()=>visible(selector));
    await ev("window.__iaClicks=0;window.__iaListener=e=>{if(e.target.closest('a,button'))window.__iaClicks++};document.addEventListener('click',window.__iaListener,true)");
    const started=Date.now();await click(selector);await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(path)}`));
    const clicks=await ev("document.removeEventListener('click',window.__iaListener,true);window.__iaClicks");assert.equal(clicks,1);
    assert.equal(await ev(`document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-current')`),'page');await overflow();
    iaNav.push({width:w,path,clicks,routeMs:Date.now()-started});
   }
  }
  console.log('IA4_CORE_TASK_ROUTES '+JSON.stringify(iaNav));
  // 320/390/600px 五個底部控制項均保留44px雙向觸控，直接進筆記庫且原選取狀態正確。
  for(const [w,h] of [[320,640],[390,844],[600,900]]){
   await size(w,h);await route('/');await overflow();
   const navGeometry=await ev("Array.from(document.querySelectorAll('.mobile-tabbar a,.mobile-tabbar button'),e=>({label:e.getAttribute('aria-label'),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))");
   console.log('IA_NOTE_NAV_GEOMETRY '+JSON.stringify({width:w,controls:navGeometry}));
   assert.equal(navGeometry.length,5);assert.ok(navGeometry.every(x=>x.width>=44&&x.height>=44),'mobile targets >=44px in both directions');
   await touch('.mobile-tabbar a[href$="#/notes"]');await until(()=>visible('main .note-collection'));assert.equal(await visible('main .page-heading a[href$="#/library"]'),false,'daily notes does not return to legacy hub');
   assert.equal(await ev("document.querySelector('.mobile-tabbar a[href$=\"#/notes\"]').getAttribute('aria-current')"),'page');
  }
  await size(1440,900);
  await route('/');await size(1440,900);await until(()=>visible('main .analytics-counts'));await wait(350);
  const homeGeometry=()=>ev("(()=>({viewport:{width:innerWidth,height:innerHeight,scrollHeight:document.documentElement.scrollHeight},blocks:Object.fromEntries(['body','#root','.workspace','.sidebar','.main','.topbar','.content','.demo-banner','.page-heading','.analytics-home','.analytics-counts','.analytics-panels'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return [s,{top:r.top,bottom:r.bottom,height:r.height,scrollHeight:e.scrollHeight,marginTop:c.marginTop,marginBottom:c.marginBottom}]}))}))()");
  const assertHomeFits=async(label)=>{const g=await homeGeometry();console.log('HOME_GEOMETRY '+JSON.stringify(g));assert.ok(g.viewport.scrollHeight<=g.viewport.height+1,label+' '+JSON.stringify(g));};
  await assertHomeFits('desktop 1440x900 home has no surplus document scroll');
  await size(1280,900);await assertHomeFits('desktop 1280x900 home fits without legacy single-column rule');
  await size(1920,1080);await assertHomeFits('desktop 1920x1080 home fits');
  await size(1440,600);assert.equal(await ev("document.documentElement.scrollHeight>innerHeight&&getComputedStyle(document.documentElement).overflowY!=='hidden'"),true,'short desktop may naturally scroll');
  for(const [w,h] of [[320,640],[390,844],[768,1024]]){await size(w,h);await overflow();assert.equal(await visible('.analytics-counts'),true);assert.equal(await visible('.analytics-course'),true);}
  await size(390,844);await overflow();console.log('HOME_HEIGHT passed: no surplus scroll, short viewport remains scrollable');
  await click('[data-course="total"]');await until(()=>visible('main .course-agenda'));
  if(expectedCourse){await until(()=>ev("document.querySelector('.course-agenda .lesson-rows')?.getAttribute('aria-busy')==='false'&&document.querySelectorAll('.course-agenda .lesson-row').length===1"));await click('.course-agenda .lesson-row');await until(()=>visible('main .reader-panel .reader-body'));await route('/');}
  else {await until(()=>visible('.course-agenda .collection-state[data-state="search"]'));await route('/');}
  await until(()=>visible('[data-course="unlinked"]'));await click('[data-course="unlinked"]');await until(()=>visible('.course-agenda .collection-state[data-state="search"]'));
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1280,900],[1440,900],[1920,1080]]){await size(w,h);await overflow();assert.equal(await visible('.course-agenda'),true);}
  await textButton('回到行事曆');await until(()=>visible('.calendar-grid'));assert.equal(await visible('.course-agenda'),false);
  await size(390,844);await route('/');await until(()=>visible('.analytics-counts'));console.log('COURSE_DRILLDOWN_DEMO passed: saved courses, zero result, clear and six widths');
  await route('/settings');await until(()=>visible('.category-form input'));
  const setCategoryName=async(value)=>{await ev(`(()=>{const e=document.querySelector('.category-form input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);};
  const hasCategory=name=>ev(`Array.from(document.querySelectorAll('.category-row>span')).some(x=>x.textContent===${JSON.stringify(name)})`);
  await setCategoryName('跨領域測試');await textButton('新增分類','.category-settings');await until(()=>hasCategory('跨領域測試'));
  await click('.category-settings [aria-label="編輯分類 跨領域測試"]');await setCategoryName('跨領域研習');await textButton('儲存分類名稱','.category-settings');await until(()=>hasCategory('跨領域研習'));assert.equal(await hasCategory('跨領域測試'),false);
  await setCategoryName('暫存分類');await textButton('新增分類','.category-settings');await until(()=>hasCategory('暫存分類'));
  await click('.category-settings [aria-label="刪除分類 暫存分類"]');await confirmChoice(false);assert.equal(await hasCategory('暫存分類'),true);
  await click('.category-settings [aria-label="刪除分類 暫存分類"]');await confirmChoice();await until(async()=>!await hasCategory('暫存分類'));
  await route('/');await until(()=>visible('.category-stat[data-category="跨領域研習"]'));assert.equal(await ev("document.querySelector('.category-stat[data-category=跨領域研習]').textContent.includes('0 份')"),true,'registered zero-count category appears on home');console.log('CATEGORY_SETTINGS passed: add, rename, custom delete confirmation');
  // From a real analytics row to each existing collection; do not pass category through URL or storage.
  const drill=async(category,kind,path)=>{
   const selector='.category-stat[data-category="'+category+'"]';await until(()=>visible(selector+' .category-expand'));
   await click(selector+' .category-expand');await click(selector+' [data-target="'+kind+'"]');
   await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(path)}`));await until(()=>visible('main .category-scope'));
   assert.equal(await ev(`document.querySelector('main .category-scope').textContent.includes(${JSON.stringify(category)})`),true);
   assert.equal(await ev(`!decodeURIComponent(location.href).includes(${JSON.stringify(category)})&&!JSON.stringify(history.state).includes(${JSON.stringify(category)})`),true,'category never stored in URL or history state');
  };
  for(const [kind,path,count] of [['lesson','/lessons',2],['material','/resources',1],['film','/films',1],['worksheet','/worksheets',1],['idea','/ideas',1],['template','/templates',1],['reflection','/reflection',1]]){
   await drill('高三國語文',kind,path);
   await until(()=>ev(`document.querySelector('main .collection-list:not([hidden]) .lesson-rows')?.getAttribute('aria-busy')==='false'&&document.querySelectorAll('main .collection-list:not([hidden]) .lesson-row').length===${count}`));
   await overflow();await route('/');await until(()=>visible('main .analytics-counts'));
  }
  await drill('跨領域研習','lesson','/lessons');await until(()=>visible('main .lesson-list .collection-state[data-state="search"]'));
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1280,900],[1440,900],[1920,1080]]){await size(w,h);await overflow();assert.equal(await visible('main .category-scope'),true);}
  await click('main .category-scope');await until(()=>ev("document.querySelector('main .lesson-rows')?.getAttribute('aria-busy')==='false'&&document.querySelectorAll('main .lesson-row').length===2"));assert.equal(await visible('main .category-scope'),false);
  await size(390,844);await route('/');await until(()=>visible('main .analytics-counts'));
  console.log('CATEGORY_DRILLDOWN passed: seven kinds, zero category, clear, privacy and six widths');
  await route('/');await until(()=>visible('.analytics-panels'));await textButton('主題','[aria-label="分析分布模式"]');await until(()=>visible('.topic-stat[data-topic="專題閱讀"]'));await click('.topic-stat[data-topic="專題閱讀"] .category-expand');await click('.topic-stat[data-topic="專題閱讀"] [data-target="material"]');await until(()=>visible('main [aria-label="清除分析標籤篩選"]'));await until(()=>ev("Array.from(document.querySelectorAll('main .lesson-row')).filter(x=>x.getClientRects().length).length===1"));assert.equal(await ev("!location.hash.includes('專題閱讀')"),true);await click('main [aria-label="清除分析標籤篩選"]');await until(()=>ev("!document.querySelector('main [aria-label=清除分析標籤篩選]')"));await route('/');await until(()=>visible('.analytics-counts'));console.log('TOPIC_DRILLDOWN_DEMO passed: actual saved labels, exact filter and clear');
  const reader=()=>visible('main .reader-panel:not(.reader-behind) .reader-body .markdown');
  const openSample=async()=>{await until(()=>ev("Array.from(document.querySelectorAll('main .lesson-row')).some(x=>x.getClientRects().length)"));const ok=await ev("(()=>{const x=Array.from(document.querySelectorAll('main .lesson-row')).find(x=>x.getClientRects().length);if(!x)return false;x.click();return true;})()");assert.equal(ok,true);await until(reader);};
  await click('[aria-label="前往筆記庫"]');await until(()=>ev("document.querySelector('main')?.dataset.route==='/notes'"));await until(()=>visible('main .note-history-head'));
  await until(()=>visible('main .note-rows .lesson-row'));await click('main .note-rows .lesson-row');await until(()=>ev("Array.from(document.querySelectorAll('main .note-reader img.demo-figure')).some(x=>x.complete&&x.naturalWidth===800)"));
  assert.ok(requests.some(p=>p===prefix+'/assets/demo-figure-space.svg'||p===prefix+'/assets/demo-figure-timeline.svg'),'fixed illustration requested only with reader');
  assert.equal(await ev("Array.from(document.querySelectorAll('main .note-reader img.demo-figure')).every(x=>x.src.startsWith(location.origin+"+JSON.stringify(prefix+'/assets/demo-figure-')+"))"),true,'same origin fixed illustration URLs');await route('/');await route('/notes');await until(()=>visible('main .note-collection'));assert.equal(await visible('main .note-reader'),false,'note re-entry shows list');
  assert.equal(await ev("(()=>{const h=document.querySelector('.note-history-head').getBoundingClientRect(),s=document.querySelector('.note-collection .section-heading').getBoundingClientRect();return s.top-h.bottom>=12})()"),true,'note heading breathing room');
  // Count actual formatting work, not just unchanged DOM, on input-only updates.
  await until(()=>ev("document.querySelector('main .note-rows')?.getAttribute('aria-busy')==='false'&&document.querySelectorAll('main .note-rows .lesson-row').length===2"));
  const noteInput='main .note-search input';
  const typeNoteSearch=async(value)=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(noteInput)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));return e.value;})()`);
  await ev("(()=>{const original=Date.prototype.toLocaleString;window.__noteFormatOriginal=original;window.__noteFormatCount=0;window.__noteRowNodes=[...document.querySelectorAll('main .note-rows .lesson-row')];Date.prototype.toLocaleString=function(...args){if(args[0]==='zh-TW'&&args[1]?.year==='numeric')window.__noteFormatCount++;return original.apply(this,args);};})()");
  try{
   for(const value of [' ','  ','   ','']){assert.equal(await typeNoteSearch(value),value);await wait(60);}
   await wait(400);
   assert.equal(await ev("window.__noteFormatCount"),0,'unchanged normalized search does not reformat note rows');
   assert.equal(await ev("window.__noteRowNodes.every((n,i)=>n===document.querySelectorAll('main .note-rows .lesson-row')[i])"),true,'input-only updates retain note rows');
   await click('[aria-label="重新載入筆記"]');
   await until(()=>ev("window.__noteFormatCount>0&&document.querySelector('main .note-rows')?.getAttribute('aria-busy')==='false'"));
   assert.equal(await ev("window.__noteFormatCount"),2,'real data refresh formats the two returned notes');
   console.log('NOTE_ROW_METRICS '+JSON.stringify({inputOnlyFormatCalls:0,refreshFormatCalls:await ev("window.__noteFormatCount"),rows:2}));
  }finally{await ev("(()=>{Date.prototype.toLocaleString=window.__noteFormatOriginal;delete window.__noteFormatOriginal;delete window.__noteFormatCount;delete window.__noteRowNodes;})()");}
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();assert.equal(await visible('main .note-rows .lesson-row'),true);}
  await size(390,844);
  const noteEditor='dialog[open] textarea[aria-label="備課隨手記"]';
  const noteEditorRequests=()=>requests.filter(path=>/\/assets\/NoteEditor-[^/]+\.js$/.test(path)).length;
  assert.equal(noteEditorRequests(),0,'note collection and reader must not load editor chunk');
  const editStarted=Date.now();await textButton('新增筆記','main .note-history');await until(()=>visible(noteEditor));
  assert.ok(noteEditorRequests()>0,'first edit loads dedicated editor chunk');
  console.log('NOTE_EDITOR_METRICS '+JSON.stringify({coldEditorMs:Date.now()-editStarted,editorRequests:noteEditorRequests()}));
  await textButton('取消編輯','dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));
  console.log('NOTE_EDITOR_LAZY passed: list and reader separate, edit on demand and cancel');
  const backNote=async()=>{await textButton('返回筆記庫','main .note-reader');await until(()=>visible('main .note-history-head'));};
  for(const body of ['第一筆獨立測試','第二筆獨立測試']){await textButton('新增筆記','main .note-history');await until(()=>visible(noteEditor));await setText(noteEditor,body);await textButton('儲存筆記','dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await until(()=>visible('main .note-reader'));if(body==='第一筆獨立測試')await backNote();}
  await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===4"));assert.equal(await visible('main .note-collection'),false);
  assert.equal(await ev("document.querySelector('main .note-reader').textContent.includes('第二筆獨立測試')"),true);
  await textButton('編輯筆記','main .note-reader');await setText(noteEditor,'第二筆修改後');await textButton('儲存筆記','dialog[open]');
  await until(()=>ev("document.querySelector('main .note-reader')?.textContent.includes('第二筆修改後')"));
  await click('main .note-reader .reader-more summary');await textButton('另存新筆記','main .note-reader');await setText(noteEditor,'第三筆副本');await textButton('儲存筆記','dialog[open]');await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===5"));
  await click('main .note-reader .reader-more summary');await textButton('刪除','main .note-reader');await confirmChoice(false);assert.equal(await ev("document.querySelectorAll('main .note-rows .lesson-row').length"),5,'cancel deletion retains note');await click('main .note-reader .reader-more summary');await textButton('刪除','main .note-reader');await confirmChoice();await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===4"));
  await textButton('新增快速筆記','main .note-history');await setText(noteEditor,'快速筆記測試');await textButton('儲存筆記','dialog[open]');await until(()=>visible('main .note-reader'));assert.equal(await ev("document.querySelector('main .note-reader').textContent.includes('快速筆記')"),true);await backNote();await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===5"));await textButton('快速筆記','main .note-filters');await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===2"));assert.equal(await ev("document.querySelector('main .note-rows').textContent.includes('快速筆記測試')"),true);await textButton('全部','main .note-filters');await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===5"));
  await route('/');await until(async()=>await analyticsCount('note')===5);await route('/notes');await until(()=>visible('main .note-rows'));console.log('ANALYTICS_DEMO passed: real editable demo records, category zero, nine counts, trend toggle and return refresh');
  // A synthetic 85-heading note exercises the same renderer used by every document reader.
  const longNote=Array.from({length:85},(_,i)=>'## '+(i===22||i===75?'重複標題':'長篇段落 '+String(i+1).padStart(2,'0'))+'\n\n'+('教學內容與引導問題。'.repeat(8))).join('\n\n')+'\n\n```text\n'+('x'.repeat(400))+'\n```\n\n| 欄位一 | 欄位二 | 欄位三 | 欄位四 |\n| --- | --- | --- | --- |\n| '+('教材'.repeat(35))+' | '+('觀察'.repeat(35))+' | '+('討論'.repeat(35))+' | '+('反思'.repeat(35))+' |';
  await textButton('新增筆記','main .note-history');await setText(noteEditor,longNote);await textButton('儲存筆記','dialog[open]');await until(()=>visible('main .note-reader .reader-outline summary'));
  const outline='main .note-reader .reader-outline';
  await click(outline+' summary');
  assert.equal(await ev("document.querySelector('main .note-reader .reader-outline summary').textContent.includes('85 個標題')"),true);
  assert.equal(await ev("document.querySelectorAll('main .note-reader .reader-outline nav button').length"),20);
  // Keep a live reference and horizontal scroll state of the real Markdown table.
  assert.equal(await ev("(()=>{const table=document.querySelector('main .note-reader .markdown-table-scroll');table.scrollLeft=60;window.__readerTable={node:table,left:table.scrollLeft};return table.scrollLeft>0})()"),true,'wide table has horizontal scroll');
  await textButton('下一頁',outline);assert.equal(await ev("document.querySelector('main .note-reader .reader-outline nav button').textContent"),'長篇段落 21');
  const searchOutline=async(value)=>{await ev(`(()=>{const e=document.querySelector('main .note-reader input[aria-label="搜尋本篇目錄"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);};
  await searchOutline('找不到');await until(()=>ev("document.querySelector('main .note-reader .reader-outline [role=status]').textContent.includes('沒有符合')"));
  await searchOutline('重複標題');await until(()=>ev("document.querySelectorAll('main .note-reader .reader-outline nav button').length===2"));
  assert.equal(await ev("(()=>{const table=document.querySelector('main .note-reader .markdown-table-scroll'),previous=window.__readerTable;delete window.__readerTable;return table===previous.node&&table.scrollLeft===previous.left})()"),true,'outline pagination and search preserve Markdown table node and scroll');
  await click(outline+' nav button:last-child');
  assert.equal(await ev("document.activeElement===document.querySelectorAll('main .note-reader .markdown h2')[75]"),true,'duplicate headings retain identity');
  await textButton('回到本篇目錄','main .note-reader');assert.equal(await ev("document.activeElement.matches('.reader-outline summary')"),true);
  await searchOutline('長篇段落 85');await textButton('長篇段落 85',outline);assert.equal(await ev("document.activeElement.textContent==='長篇段落 85'"),true,'heading beyond previous 60 cap');
  for(const [w,h] of [[320,640],[390,844],[844,390],[768,1024],[1440,900]]){
   await size(w,h);await overflow();
   assert.equal(await ev("(()=>{const e=document.querySelector('main .note-reader .markdown');return e.scrollHeight<=e.clientHeight+1||!['auto','scroll'].includes(getComputedStyle(e).overflowY)})()"),true,'reader has no nested vertical scroll');
   assert.equal(await ev("(()=>{const p=document.querySelector('main .note-reader .markdown pre'),t=document.querySelector('main .note-reader .markdown-table-scroll');return p.scrollWidth>p.clientWidth&&t.scrollWidth>t.clientWidth})()"),true,'wide content stays in local horizontal scrolling');
  }
  await size(390,844);await textButton('回到本篇目錄','main .note-reader');await click('main .note-reader .reader-more summary');await textButton('刪除','main .note-reader');await confirmChoice();await until(()=>ev("document.querySelectorAll('main .note-rows .lesson-row').length===5"));
  console.log('LONG_READER passed: 85 headings, pagination, search, preserved table identity and scroll, duplicate identity, five viewport sizes, local overflow');
  console.log('Demo note history: dedicated notes, both sources, create, edit, duplicate, delete and filter');
  await route('/lessons');await until(()=>visible('main .lesson-rows .lesson-row'));
  await ev(`(()=>{const input=Array.from(document.querySelectorAll('main input[aria-label="搜尋教案"]')).find(x=>x.getClientRects().length);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'no-fixture-zz-123');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await until(()=>visible('main .collection-state[data-state="search"]'));await textButton('清除篩選','main .collection-state');await until(()=>visible('main .lesson-rows .lesson-row'));await openSample();
  assert.equal(await visible('main .collection-list'),false,'collection hidden during reading');assert.equal(await visible('main .reader-back'),true);assert.equal(await ev("window.scrollY<=1"),true,'reader opens at top');await textButton('返回清單','main .reader-panel');await until(()=>visible('main .lesson-list'));await openSample();
  await until(()=>ev("Array.from(document.querySelectorAll('main .reader-body img.demo-figure')).some(x=>x.complete&&x.naturalWidth===800)"));
  assert.ok(await ev("parseFloat(getComputedStyle(document.querySelector('main .reader-body .markdown')).fontSize)>=17"));
  await click('main .reader-panel .reader-more summary');await textButton('投影大字','main .reader-panel');await until(()=>ev("document.querySelector('main .reader-panel[data-projection=true]')&&parseFloat(getComputedStyle(document.querySelector('main .reader-body .markdown')).fontSize)>=22"));await overflow();
  await size(320,640);await overflow();await size(1440,900);await overflow();assert.equal(await ev("parseFloat(getComputedStyle(document.querySelector('main .reader-body .markdown')).fontSize)"),28);
  await click('main .reader-panel .reader-more summary');await textButton('投影大字','main .reader-panel');await until(()=>ev("!document.querySelector('main .reader-panel[data-projection]')&&parseFloat(getComputedStyle(document.querySelector('main .reader-body .markdown')).fontSize)===18"));await size(390,844);
  console.log('PROJECTION_READER passed: toggle, mobile/desktop, normal reading restored');
  assert.equal(await visible('main .reader-body .markdown-table-scroll'),true,'table scroll container');
  await until(()=>visible('main .reader-panel .reader-outline summary'));
  assert.equal(await ev("document.querySelector('main .reader-panel .reader-outline').open"),false,'outline collapsed by default');
  await click('main .reader-panel .reader-outline summary');await textButton('課堂流程','main .reader-panel .reader-outline');
  assert.equal(await ev("document.activeElement.tagName==='H2'&&document.activeElement.textContent==='課堂流程'"),true,'outline focuses rendered heading');
  await textButton('回到頂部','main .reader-panel .reader-end');assert.equal(await ev('window.scrollY<=1'),true,'return top');
  assert.equal(await ev("document.querySelector('main .reader-panel .reader-more').open"),false,'secondary actions collapsed');
  await click('main .reader-panel .reader-more summary');await overflow();assert.equal(await visible('main .reader-panel .reader-more[open] .reader-more-actions'),true);
  await ev("document.querySelector('main .reader-panel .reader-more-actions button').focus()");await escape();await until(()=>ev("!document.querySelector('main .reader-panel .reader-more').open"));
  assert.equal(await ev("document.activeElement.matches('main .reader-panel .reader-more summary')"),true,'Escape restores reader menu focus');
  await click('main .reader-panel .reader-more summary');await wait(80);
  await ev("document.querySelector('main .reader-body').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'mouse'}))");await until(()=>ev("!document.querySelector('main .reader-panel .reader-more').open"));
  console.log('READER_MORE_DISMISS passed: keyboard focus and outside pointer');
  await size(320,640);await click('main .reader-panel .reader-more summary');await overflow();await click('main .reader-panel .reader-more summary');await size(390,844);
  await textButton('返回清單','main .reader-panel .reader-end');await until(()=>visible('main .lesson-list'));
  assert.equal(await ev("document.activeElement.matches('.lesson-row[data-record-id]')"),true,'return restores selected row focus');await openSample();
  console.log('READER_WORKFLOW passed: compact actions, outline jump, return top and list focus, narrow overflow');
  const lessonEditorRequests=()=>requests.filter(path=>/\/assets\/LessonEditor-[^/]+\.js$/.test(path)).length;
  assert.equal(lessonEditorRequests(),0,'lesson list and reader must not request editor chunk');
  const lessonEditStarted=Date.now();await textButton('編輯教案','main .reader-panel');await until(()=>visible('dialog[open] textarea[aria-label="教案內容"]'));
  assert.ok(lessonEditorRequests()>0,'first lesson edit loads dedicated chunk');
  console.log('LESSON_EDITOR_METRICS '+JSON.stringify({coldEditorMs:Date.now()-lessonEditStarted,editorRequests:lessonEditorRequests()}));
  await textButton('取消編輯','dialog.edit-dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await until(reader);
  console.log('LESSON_EDITOR_LAZY passed: list/reader separate, first edit and cancel');

  await size(320,640);await overflow();await size(390,844);
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));await overflow();
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));await overflow();
  // Repeat real theme and desktop collapse interactions; record frame gaps, not an unverified FPS claim.
  await size(1440,900);
  await until(()=>ev("Array.from(document.fonts).some(f=>f.family.replaceAll(String.fromCharCode(34),'')==='Huninn')"));
  assert.equal(await ev("(async()=>{const fonts=await document.fonts.load('400 16px Huninn','教師備課');return fonts.length>0&&fonts.every(f=>f.status==='loaded')})()"),true,'self-hosted Huninn loads');
  assert.equal(await ev("getComputedStyle(document.body).fontFamily.includes('Huninn')"),true);
  assert.equal(await ev("!document.querySelector('.brand,.brand-mark,.brand-name')"),true,'branding removed');
  assert.equal(await ev("getComputedStyle(document.querySelector('.sidebar a')).userSelect==='none'&&getComputedStyle(document.querySelector('main .reader-body .markdown')).userSelect==='text'"),true,'UI protected but document selectable');
  // The first group label and collapse control share a row; no abandoned branding gap.
  const compactSidebar=()=>ev("(()=>{const s=document.querySelector('.sidebar').getBoundingClientRect(),h=document.querySelector('.nav-controls').getBoundingClientRect(),l=document.querySelector('.nav-primary-label').getBoundingClientRect(),a=document.querySelector('.sidebar nav a').getBoundingClientRect();return h.top-s.top<=24&&h.height<=48&&Math.abs(l.top+l.height/2-h.top-h.height/2)<3&&a.top-h.bottom<=12&&a.top-s.top<=85})()");
  assert.equal(await compactSidebar(),true,'compact sidebar heading and first link');
  const sidebarMotionProperties=()=>ev("(()=>({width:getComputedStyle(document.querySelector('.sidebar')).transitionProperty,label:getComputedStyle(document.querySelector('.sidebar nav a span')).transitionProperty,account:getComputedStyle(document.querySelector('.sidebar .account div')).transitionProperty}))()");
  const desktopMotion=await sidebarMotionProperties();assert.deepEqual(desktopMotion,{width:'width',label:'opacity',account:'opacity'},'single sidebar width transition; labels fade without independent layout tween');
  await click('[aria-label="切換明暗主題"]');
  await until(()=>ev("document.documentElement.dataset.themeReveal==='sweep'&&document.getAnimations().some(a=>a.animationName==='aurora-sweep')"));
  await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
  await click('[aria-label="切換明暗主題"]');
  await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  // Pause the active CSS sweep so interruption assertions cannot pass merely by waiting for completion.
  const pauseSweep=async()=>{await until(()=>ev("document.documentElement.dataset.themeReveal==='sweep'&&document.getAnimations().some(a=>a.animationName==='aurora-sweep')"));await ev("document.getAnimations().filter(a=>a.animationName==='aurora-sweep').forEach(a=>a.pause())");};
  // Scoped suppression applies only during native snapshots, not ordinary control motion.
  const normalControlTransition=await ev("getComputedStyle(document.querySelector('[aria-label=切換明暗主題]')).transitionProperty");
  assert.notEqual(normalControlTransition,'none','ordinary desktop control transitions remain enabled');
  await click('[aria-label="切換明暗主題"]');await pauseSweep();
  assert.equal(await ev("getComputedStyle(document.querySelector('[aria-label=切換明暗主題]')).transitionProperty"),'none','snapshot suppresses redundant live control transitions');
  assert.equal(await ev("document.getAnimations().filter(a=>a.animationName==='aurora-sweep').length"),2,'both Aurora masks remain animated');
  // 保留正式動效的兩組原始關鍵影格與720ms時長，避免診斷改動改變視覺契約。
  // WAAPI 不保證序列化 shorthand；由 CSSOM 驗證宣告，並核對實際 effect 的端點與時長。
  const maskContract=await ev("document.getAnimations().filter(a=>a.animationName==='aurora-sweep').map(a=>({duration:a.effect.getTiming().duration,offsets:a.effect.getKeyframes().map(k=>k.computedOffset)}))");
  assert.equal(maskContract.length,2);
  for(const m of maskContract){assert.equal(m.duration,720);assert.deepEqual(m.offsets,[0,1]);}
  const maskRules=await ev("(()=>{const found=[];function scan(rules){for(const r of rules){if(r instanceof CSSKeyframesRule&&r.name==='aurora-sweep')found.push(Array.from(r.cssRules,k=>({key:k.keyText,position:k.style.getPropertyValue('mask-position')})));else if(r.cssRules)scan(r.cssRules)}}for(const sheet of document.styleSheets)scan(sheet.cssRules);return found})()");
  assert.equal(maskRules.length,1,'one original Aurora keyframes rule');
  assert.deepEqual(maskRules[0].map(r=>r.key),['0%','100%']);
  assert.deepEqual(maskRules[0].map(r=>((p)=>p.length===1?[p[0],p[0]]:p)(r.position.trim().split(/\\s+/).map(Number.parseFloat))),[[100,100],[0,0]],'original mask-position endpoints');
  await ev("window.dispatchEvent(new WheelEvent('wheel',{deltaY:80,bubbles:true}))");
  await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
  assert.equal(await ev("getComputedStyle(document.querySelector('[aria-label=切換明暗主題]')).transitionProperty"),normalControlTransition,'interruption restores normal control transitions');
  await click('[aria-label="切換明暗主題"]');await pauseSweep();
  await ev("document.querySelector('.sidebar a').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'mouse'}))");
  await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  await click('[aria-label="切換明暗主題"]');await pauseSweep();
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
  await cdp('Emulation.setEmulatedMedia',{features:[]});
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  console.log('SWEEP_INTERRUPT passed: wheel, pointer, live reduced motion');
  // 僅在合成瀏覽器測試中記錄 native transition Promise 邊界；不加入產品 bundle。
  await ev(`(()=>{const original=document.startViewTransition;window.__auroraLifecycle=[];window.__restoreAurora=()=>{document.startViewTransition=original;delete window.__restoreAurora};document.startViewTransition=function(callback){const sample={start:performance.now()};window.__auroraLifecycle.push(sample);const t=original.call(this,()=>{sample.callback=performance.now();return callback()});t.updateCallbackDone.then(()=>sample.updated=performance.now(),()=>sample.updateRejected=true);t.ready.then(()=>sample.ready=performance.now(),()=>sample.readyRejected=true);t.finished.then(()=>sample.finished=performance.now(),()=>sample.finishRejected=true);return t}})()`);
  const motionSamples=[],phaseSamples=[];
  for(let cycle=0;cycle<3;cycle++){
   await ev("(()=>{cancelAnimationFrame(window.__motionRaf||0);const frames=[];window.__motionFrames=frames;function sample(t){if(window.__motionFrames!==frames)return;frames.push(t);window.__motionRaf=requestAnimationFrame(sample)}window.__motionRaf=requestAnimationFrame(sample)})()");
   const boundaries=[await ev("performance.now()")];
   await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
   boundaries.push(await ev("performance.now()"));
   await click('[aria-label="收合導覽"]');await until(()=>ev("Math.abs(document.querySelector('.sidebar').getBoundingClientRect().width-72)<1"));await overflow();
   boundaries.push(await ev("performance.now()"));
   await click('[aria-label="展開導覽"]');await until(()=>ev("document.querySelector('.sidebar').getBoundingClientRect().width>180"));await wait(400);await overflow();
   boundaries.push(await ev("performance.now()"));
   await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
   boundaries.push(await ev("performance.now()"));
   const frames=await ev("(()=>{cancelAnimationFrame(window.__motionRaf);const frames=window.__motionFrames;window.__motionFrames=null;return frames})()");
   motionSamples.push(summarizeFrames(frames));
   // 各階段使用同一 rAF 樣本；略過跨階段的幀間隔。
   const labels=['darkSweep','collapse','expand','lightSweep'];
   phaseSamples.push(Object.fromEntries(labels.map((label,i)=>[label,{durationMs:Math.round(boundaries[i+1]-boundaries[i]),...summarizeFrames(frames.filter(t=>t>=boundaries[i]&&t<boundaries[i+1]))}])));
  }
  // 先記錄三輪與各階段數據，即使效能斷言失敗也可定位；原門檻完全不變。
  console.log('AURORA_MOTION_METRICS '+JSON.stringify(motionSamples));
  console.log('AURORA_PHASE_METRICS '+JSON.stringify(phaseSamples));
  const lifecycle=await ev("(()=>{window.__restoreAurora();const samples=window.__auroraLifecycle;delete window.__auroraLifecycle;return samples})()");
  console.log('AURORA_LIFECYCLE_METRICS '+JSON.stringify(lifecycle.map((x,i)=>({cycle:Math.floor(i/2)+1,direction:i%2?'light':'dark',callbackWaitMs:Math.round(x.callback-x.start),updateMs:Math.round(x.updated-x.callback),readyWaitMs:Math.round(x.ready-x.start),animationMs:Math.round(x.finished-x.ready)}))));
  assert.equal(lifecycle.length,6,'six native sweep lifecycle samples');
  assert.ok(lifecycle.every(x=>[x.start,x.callback,x.updated,x.ready,x.finished].every(Number.isFinite)&&x.callback>=x.start&&x.updated>=x.callback&&x.ready>=x.start&&x.finished>=x.ready),'completed native sweep lifecycle');
  // 原三輪樣本已固定；先輸出獨立追蹤，再執行原 gate，不以追蹤輪取代原樣本。
  let traceError;
  try{
  traceEvents=[];traceComplete=false;traceLost=false;
  await cdp('Tracing.start',{categories:'devtools.timeline,blink,cc,viz,disabled-by-default-devtools.timeline',transferMode:'ReportEvents'});
  let traced;
  try{
   const clock=await ev("(()=>{const t=performance.now();console.timeStamp('aurora-clock');const frames=[];window.__traceFrames=frames;function sample(t){frames.push(t);window.__traceRaf=requestAnimationFrame(sample)}window.__traceRaf=requestAnimationFrame(sample);return t})()");
   for(const theme of ['dark','light']){await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==="+JSON.stringify(theme)+"&&!document.documentElement.dataset.themeReveal"));}
   const frames=await ev("(()=>{cancelAnimationFrame(window.__traceRaf);const f=window.__traceFrames;delete window.__traceFrames;delete window.__traceRaf;return f})()");
   traced={clock,frames};
  }finally{await cdp('Tracing.end');await until(()=>traceComplete);}
  const events=traceEvents;traceEvents=null;
  const marker=events.find(x=>x.name==='clock');
  // CDP timestamps 為微秒；以同一頁 console.timeStamp 對齊 rAF 相對時間，僅輸出合成數字。
  const gaps=traced.frames.slice(1).map((end,i)=>({start:traced.frames[i],end})).sort((a,b)=>(b.end-b.start)-(a.end-a.start)).slice(0,8);
  const names=['Paint','RasterTask','CompositeLayers','DrawFrame','Commit','UpdateLayerTree','Layout','PrePaint','AnimationFrame'];
  const aligned=marker?gaps.map(g=>{const start=marker.ts+(g.start-traced.clock)*1000,end=marker.ts+(g.end-traced.clock)*1000;return {gapMs:Math.round(g.end-g.start),events:Object.fromEntries(names.map(name=>{const matches=events.filter(e=>e.name===name&&Number.isFinite(e.dur)&&e.ts<end&&e.ts+e.dur>start);return [name,{count:matches.length,overlapMs:Math.round(matches.reduce((n,e)=>n+Math.max(0,Math.min(end,e.ts+e.dur)-Math.max(start,e.ts)),0)/1000)}]}))}}):[];
  console.log('AURORA_RENDER_TRACE '+JSON.stringify({aligned:!!marker,dataLoss:traceLost,frames:traced.frames.length,eventCounts:Object.fromEntries(names.map(name=>[name,events.filter(e=>e.name===name).length])),gaps:aligned}));
  // 事件可能跨執行緒重疊，累計時間不是 wall time；缺少事件不等於零渲染成本。
  }catch(error){traceError=error;console.log('AURORA_RENDER_TRACE '+JSON.stringify({aligned:false,diagnosticError:String(error?.message||error)}));}
  finally{traceEvents=null;}
  assert.ok(motionSamples.every(x=>x.frames>10&&x.nonIncreasing===0&&x.medianMs>0&&x.medianMs<=34&&x.p95Ms<=150&&x.maxMs<350),'theme/collapse synthetic frame budget');
  if(traceError)throw traceError;
  // After the width transition settles, every collapsed icon and its highlight share a center.
  await click('[aria-label="收合導覽"]');await until(()=>ev("Math.abs(document.querySelector('.sidebar').getBoundingClientRect().width-72)<1"));await wait(400);
  const collapsedCenters=()=>ev("(()=>{const s=document.querySelector('.sidebar').getBoundingClientRect();return Array.from(document.querySelectorAll('.sidebar a,.sidebar .theme-btn')).map(e=>{const b=e.getBoundingClientRect(),i=e.querySelector('svg').getBoundingClientRect();return {x:Math.abs(b.left+b.width/2-i.left-i.width/2),y:Math.abs(b.top+b.height/2-i.top-i.height/2),rail:Math.abs(s.left+s.width/2-b.left-b.width/2),width:b.width,height:b.height};});})()");
  // 四核心入口加設定及主題共六個控制項；數量精確核對，原幾何門檻不變。
  const centers=await collapsedCenters();assert.equal(centers.length,6,'four core entries plus settings and theme');assert.ok(centers.every(c=>c.x<=1&&c.y<=1&&c.rail<=2&&Math.abs(c.width-c.height)<=1),'collapsed icon, ring and rail are centered '+JSON.stringify(centers));
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
  const darkCenters=await collapsedCenters();assert.equal(darkCenters.length,6);assert.ok(darkCenters.every(c=>c.x<=1&&c.y<=1&&c.rail<=2&&Math.abs(c.width-c.height)<=1),'dark collapsed alignment');
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  await click('[aria-label="展開導覽"]');await until(()=>ev("document.querySelector('.sidebar').getBoundingClientRect().width>180"));await wait(400);
  console.log('COLLAPSED_ALIGNMENT passed: all icon centers, square highlight and rail in both themes');
  const navPoint=await ev("(()=>{const r=document.querySelector('.sidebar a').getBoundingClientRect();return {x:r.left+25,y:r.top+r.height/2}})()");
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',...navPoint});await until(()=>ev("!!document.querySelector('.sidebar a[data-spotlight=true]')"));
  const firstSpot=await ev("document.querySelector('.sidebar a[data-spotlight=true]').style.getPropertyValue('--spot-x')");
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:navPoint.x+15,y:navPoint.y});await until(()=>ev("document.querySelector('.sidebar a[data-spotlight=true]').style.getPropertyValue('--spot-x')!=="+JSON.stringify(firstSpot)));
  // Invalidate an active spotlight without needing another pointer movement.
  await ev("window.dispatchEvent(new Event('blur'))");await until(()=>ev("!document.querySelector('[data-spotlight=true]')"));
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',...navPoint});await until(()=>ev("!!document.querySelector('.sidebar a[data-spotlight=true]')"));
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert.deepEqual(await sidebarMotionProperties(),{width:'none',label:'none',account:'none'},'reduced motion disables sidebar and label transitions');
  await until(()=>ev("!document.querySelector('[data-spotlight=true]')"));
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:navPoint.x+10,y:navPoint.y});await wait(100);
  assert.equal(await ev("!document.querySelector('[data-spotlight=true]')"),true,'reduced motion suppresses spotlight');
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:1000,y:20});
  await cdp('Emulation.setEmulatedMedia',{features:[]});
  // Rapid intent changes must settle on the final requested theme and remove reveal styles.
  await ev("(()=>{const b=document.querySelector('[aria-label=切換明暗主題]');b.click();b.click();b.click()})()");
  await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
  assert.equal(await ev("!document.documentElement.dataset.themeReveal&&!document.getAnimations().some(a=>a.animationName==='aurora-sweep')"),true,'no stale sweep animation');
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  await cdp('Emulation.setEmulatedMedia',{features:[]});
  // Unsupported native transitions must still switch themes without leaving an overlay.
  await ev("(()=>{const b=document.querySelector('[aria-label=切換明暗主題]'),old=document.startViewTransition;try{document.startViewTransition=undefined;b.click()}finally{document.startViewTransition=old}})()");
  await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  // 模擬支援原生轉場但不支援漸層遮罩；不得建立快照或留下掃掠狀態。
  await ev("(()=>{const b=document.querySelector('[aria-label=切換明暗主題]'),old=CSS.supports;try{CSS.supports=function(...args){return args[0]==='mask-image'?false:old.apply(this,args)};b.click()}finally{CSS.supports=old}})()");
  await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
  assert.equal(await ev("document.getAnimations().some(a=>a.animationName==='aurora-sweep')"),false,'unsupported mask uses live fallback');
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  await size(390,844);await click('[aria-label="開啟導覽"]');await wait(400);assert.equal(await compactSidebar(),true,'mobile sidebar compact');await overflow();await click('.sidebar .mobile-close');
  console.log('AURORA_SWEEP passed: native mask animation, fallback, compact desktop/mobile sidebar');
  console.log('PRODUCT_POLISH: no-result clear, selected state, contained table, both themes verified');
  assert.equal(await visible('main textarea[aria-label="教案標題"]'),false);
  assert.equal(await ev("Array.from(document.querySelectorAll('main .reader-body table')).some(x=>x.getClientRects().length)"),true,'Markdown table rendered');

  await size(1440,900);await ev("window.scrollTo(0,0)");await wait(200);
  // 在路由切換前監聽真實 WAAPI 圖層的 DOM 變化；微任務捕捉，不靠每100ms CDP 輪詢短暫動畫。
  // 不攔截 animate、不延長產品動畫、不重試點擊；未捕捉到實際目標圖層仍失敗。
  const captureNavSelection=(path,themeInterrupt=false)=>ev(`new Promise(resolve=>{
   const target=${JSON.stringify(path)},interrupt=${JSON.stringify(themeInterrupt)},link=document.querySelector('.sidebar a[href$="#'+target+'"]');
   const host=document.querySelector('.sidebar'),from=document.querySelector('main')?.dataset.route;
   if(!link?.getClientRects().length||!host||from===target){resolve({found:false,from,target,reason:'invalid source or target'});return;}
   let timer,done=false;const observer=new MutationObserver(sample);
   function finish(result){if(done)return;done=true;observer.disconnect();clearTimeout(timer);resolve(result);}
   function sample(){
    if(document.querySelector('main')?.dataset.route!==target)return;
    const layer=host.querySelector('[data-nav-selection-layer]'),g=layer?.querySelector('[data-interaction-motion=nav-shared]'),a=g?.getAnimations()[0];
    if(!a)return;
    const surfaces=Array.from(document.querySelectorAll('main [data-interaction-motion]')).every(x=>x.matches('.page-heading,.hero'));
    document.querySelectorAll('[data-interaction-motion]').forEach(x=>x.getAnimations().forEach(animation=>animation.pause()));
    a.currentTime=135;const x=g.getBoundingClientRect(),b=layer.getBoundingClientRect();
    const result={found:true,from,target,surfaces,clipped:getComputedStyle(layer).overflow==='hidden'&&x.left>=b.left-1&&x.right<=b.right+1&&x.top>=b.top-1&&x.bottom<=b.bottom+1,ghost:[x.left,x.top,x.right,x.bottom],layer:[b.left,b.top,b.right,b.bottom]};
    if(interrupt){const button=document.querySelector('[aria-label="切換明暗主題"]');result.liveBefore=!!host.querySelector('[data-interaction-motion=nav-shared]');button.click();result.cancelled=!document.querySelector('[data-interaction-motion]');}
    finish(result);
   }
   observer.observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-interaction-motion']});
   timer=setTimeout(()=>finish({found:false,from,target,route:document.querySelector('main')?.dataset.route,active:host.querySelector('a.active')?.getAttribute('aria-label'),viewport:[innerWidth,innerHeight],themeReveal:document.documentElement.dataset.themeReveal||null}),1500);
   link.click();sample();
  })`);
  const exclusion=await captureNavSelection('/settings',true);console.log('NAV_THEME_SELECTION '+JSON.stringify(exclusion));
  assert.equal(exclusion.found,true,'real shared selection required before theme');assert.equal(exclusion.surfaces,true,'only small page surfaces animate');assert.equal(exclusion.liveBefore,true,'paused shared selection exists before theme');assert.equal(exclusion.cancelled,true,'theme immediately cancels live interaction animations');
  await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.querySelector('[data-interaction-motion]')"));
  await until(()=>ev("!document.documentElement.dataset.themeReveal"));
  await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='light'&&!document.documentElement.dataset.themeReveal"));
  console.log('MOTION_EXCLUSION passed: bounded page surfaces, paused shared selection cleared before theme');
  // Smaller CSS viewport and higher device scale simulate enlarged desktop layout.
  await cdp('Emulation.setDeviceMetricsOverride',{width:1100,height:700,deviceScaleFactor:1.5,mobile:false});await wait(350);
  // 放大視窗同樣要求真實動畫；135ms 取樣及原裁切容差不變。
  const zoomSelection=await captureNavSelection('/lessons');
  console.log('NAV_ZOOM_SELECTION '+JSON.stringify(zoomSelection));assert.equal(zoomSelection.found,true,'real shared selection animation required');assert.equal(zoomSelection.clipped,true,'shared selection stays in clipped sidebar');
  await size(720,700);await until(()=>ev("!document.querySelector('[data-nav-selection-layer]')"));await overflow();
  await size(1440,900);await route('/notes');await until(()=>visible('main .note-collection'));assert.equal(await ev("document.querySelector('.sidebar a.active')?.getAttribute('aria-label')==='筆記庫'&&!document.querySelector('main').inert&&!document.querySelector('.sidebar').hasAttribute('aria-modal')"),true,'desktop route after zoom uses sidebar directly');await wait(350);
  console.log('NAV_ZOOM passed: enlarged desktop viewport, clipped shared selection and mobile breakpoint cleanup');
  await click('.sidebar a[href$="#/lessons"]');await until(()=>ev("document.querySelector('main').dataset.route==='/lessons'"));await until(()=>visible('main .lesson-list'));await openSample();await wait(350);
  const startInteractionSample=()=>ev("(()=>{const state={frames:[],tasks:[]};window.__interactionSample=state;const sample=t=>{if(window.__interactionSample!==state)return;state.frames.push(t);state.raf=requestAnimationFrame(sample)};state.raf=requestAnimationFrame(sample);if(PerformanceObserver.supportedEntryTypes.includes('longtask')){state.observer=new PerformanceObserver(l=>state.tasks.push(...l.getEntries().map(e=>e.duration)));state.observer.observe({type:'longtask'})}})()");
  const endInteractionSample=async()=>{const s=await ev("(()=>{const s=window.__interactionSample;window.__interactionSample=null;cancelAnimationFrame(s.raf);if(s.observer){s.tasks.push(...s.observer.takeRecords().map(e=>e.duration));s.observer.disconnect()}return {frames:s.frames,tasks:s.tasks,longTaskSupported:!!s.observer}})()");return {...summarizeFrames(s.frames),longTaskSupported:s.longTaskSupported,longTasks:s.tasks.length,maxTaskMs:Math.round(Math.max(0,...s.tasks))};};
  await startInteractionSample();
  await textButton('編輯教案','main .reader-panel');await until(()=>ev("!!document.querySelector('dialog[open][data-interaction-motion=dialog-morph]')"));
  await until(()=>ev("!document.querySelector('dialog[open][data-interaction-motion]')"));
  await until(()=>visible('dialog[open] .editor-body textarea'));
  assert.equal(await ev("(()=>{const d=document.querySelector('dialog[open]'),body=d.querySelector('.editor-body textarea'),title=d.querySelector('.plain-field[aria-label=\"教案標題\"]'),m=d.querySelector('.editor-meta');return !m.open&&d.querySelectorAll('.editor').length===1&&!d.querySelector('.compact-tools')&&!d.querySelector('.editor-more').open&&body.clientHeight>=300&&body.clientHeight>title.clientHeight*3&&body.getBoundingClientRect().top<innerHeight/2})()"),true,'content first desktop geometry');
  await click('dialog[open] .editor-meta summary');await until(()=>ev("!!document.querySelector('.editor-meta[open][data-interaction-motion=disclosure]')"));await until(()=>ev("!document.querySelector('.editor-meta[data-interaction-motion]')"));await until(()=>visible('dialog[open] select[aria-label="分類"]'));await until(()=>ev("Array.from(document.querySelector('dialog[open] select[aria-label=\"分類\"]').options).some(o=>o.value==='跨領域研習')"));
  assert.equal(await ev("(()=>{const d=document.querySelector('dialog[open]'),s=d.querySelector('select[aria-label=\"分類\"]');return s.value==='高三國語文'&&d.querySelector('textarea[aria-label=\"標籤\"]').classList.contains('plain-field')&&!d.querySelector('.editor-meta .toolbar')})()"),true,'plain title/tags and centrally managed category');
  await click('dialog[open] .editor-meta summary');
  await until(()=>ev("!document.querySelector('.editor-meta[data-interaction-motion]')"));
  const moreGeometry=()=>ev("(()=>{const d=document.querySelector('dialog[open]'),a=d.querySelector('.edit-dialog-actions').getBoundingClientRect(),b=d.querySelector('.editor-more summary').getBoundingClientRect();return {height:a.height,width:b.width}})()");
  const closedMore=await moreGeometry();await click('dialog[open] .editor-more summary');await until(()=>visible('dialog[open] .editor-more-items .danger'));
  const openMore=await moreGeometry();assert.ok(Math.abs(openMore.height-closedMore.height)<=1&&Math.abs(openMore.width-closedMore.width)<=1&&openMore.width<180,'more menu must not grow or push editor content');
  await ev("document.querySelector('dialog[open] .editor-more-items button').focus()");await escape();await until(()=>ev("!document.querySelector('.editor-more[open]')&&!!document.querySelector('dialog.edit-dialog[open]')"));
  assert.equal(await ev("document.activeElement.matches('dialog[open] .editor-more summary')"),true,'Escape closes only the menu and restores focus');
  const interaction=await endInteractionSample();console.log('EDITOR_INTERACTION_METRICS '+JSON.stringify(interaction));
  assert.ok(interaction.frames>10&&interaction.nonIncreasing===0&&interaction.medianMs>0&&interaction.medianMs<=34&&interaction.p95Ms<=150&&interaction.maxMs<350&&interaction.longTaskSupported&&interaction.maxTaskMs<350,'editor synthetic motion and long-task budgets');
  await click('dialog[open] .editor-more summary');await wait(80);
  await ev("document.querySelector('dialog[open] .plain-field').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'mouse'}))");await until(()=>ev("!document.querySelector('.editor-more[open]')&&!!document.querySelector('dialog.edit-dialog[open]')"));
  console.log('EDITOR_MORE_DISMISS passed: keyboard focus, modal remains open, outside pointer');
  // Observe and interrupt the real disclosure in one browser task. A 190ms
  // animation may finish (or be cancelled) between separate CDP polling calls.
  // Exercise this before changing the emulated media preference.
  const freezeDisclosure=async(event=null)=>{
   const state=await ev(`(()=>{const d=document.querySelector('dialog.edit-dialog[open] .editor-meta');if(!d)return {missing:true};const closed=!d.open,previousOverflow=d.style.overflow,beforeHeight=d.getBoundingClientRect().height,media=matchMedia('(prefers-reduced-motion: reduce)').matches;d.querySelector('summary').click();const animations=d.getAnimations().filter(a=>a.effect?.target===d),before={closed,open:d.open,motion:d.dataset.interactionMotion||null,count:animations.length,overflow:d.style.overflow,previousOverflow,beforeHeight,media,width:innerWidth,height:innerHeight,hidden:document.hidden,themeReveal:document.documentElement.dataset.themeReveal||null};animations.forEach(a=>a.pause());if(${JSON.stringify(event)}!==null)document.dispatchEvent(new Event(${JSON.stringify(event)},{bubbles:true}));return {before,open:d.open,motion:d.dataset.interactionMotion||null,overflow:d.style.overflow,playStates:animations.map(a=>a.playState),dialogOpen:!!document.querySelector('dialog.edit-dialog[open]')};})()`);
   assert.ok(state.before?.closed&&state.before.open&&!state.before.media&&state.before.motion==='disclosure'&&state.before.count>0&&state.before.overflow==='hidden','actual disclosure animation must start: '+JSON.stringify(state));
   return state;
  };
  for(const event of ['keydown','wheel']){
   const state=await freezeDisclosure(event);
   assert.ok(state.open&&state.dialogOpen&&!state.motion&&state.overflow===state.before.previousOverflow&&state.playStates.every(x=>x==='idle'),'shared interruption clears paused animation synchronously: '+event+' '+JSON.stringify(state));
   await click('dialog[open] .editor-meta summary');await until(()=>ev("!document.querySelector('.editor-meta').open&&!document.querySelector('.editor-meta[data-interaction-motion]')"));
  }
  console.log('MOTION_SCOPE passed: repeated keydown/wheel cancellation, inline cleanup and disclosure state retained');
  // Check reduced motion separately and explicitly settle the media change
  // before asking the application to animate again.
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await until(()=>ev("matchMedia('(prefers-reduced-motion: reduce)').matches"));
  await ev("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))");
  await click('dialog[open] .editor-meta summary');assert.equal(await ev("document.querySelector('.editor-meta').open&&!document.querySelector('.editor-meta[data-interaction-motion]')"),true);
  await click('dialog[open] .editor-meta summary');
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await until(()=>ev("!matchMedia('(prefers-reduced-motion: reduce)').matches"));
  await ev("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))");
  // Rapid disclosure reversal and modal teardown must not leave inline clipping or live animations.
  await freezeDisclosure();
  await click('dialog[open] .editor-meta summary');await until(()=>ev("!document.querySelector('.editor-meta').open&&!document.querySelector('.editor-meta[data-interaction-motion]')&&!document.querySelector('.editor-meta').style.overflow"));
  await freezeDisclosure();
  await textButton('取消編輯','dialog.edit-dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')&&!document.querySelector('[data-interaction-motion]')"));
  await textButton('編輯教案','main .reader-panel');await until(()=>visible('dialog.edit-dialog[open]'));await until(()=>ev("!document.querySelector('[data-interaction-motion]')"));
  console.log('AURORA_MOTION_II passed: shared highlight, modal morph, disclosure, reduced motion and teardown');
  await size(320,640);
  await until(()=>ev("document.querySelector('dialog.edit-dialog[open]').getBoundingClientRect().bottom<=visualViewport.height+1"));
  const footerVisible=()=>ev("(()=>{const d=document.querySelector('dialog.edit-dialog[open]'),a=d.querySelector('.edit-dialog-actions .primary').getBoundingClientRect(),s=d.querySelector('.edit-dialog-scroll');return a.bottom<=visualViewport.height+1&&a.top>=0&&a.left>=0&&a.right<=innerWidth+1&&s.clientHeight>40;})()");
  assert.equal(await footerVisible(),true,'320px save remains visible');
  assert.equal(await ev("(()=>{const d=document.querySelector('dialog.edit-dialog[open]'),f=d.querySelector('.toolbar-format'),u=d.querySelector('.toolbar-utilities');return f.scrollWidth>f.clientWidth&&u.getBoundingClientRect().right<=d.getBoundingClientRect().right&&[...u.querySelectorAll('button')].every(b=>b.getBoundingClientRect().width>=44);})()"),true,'scrollable formatting with fixed accessible utilities');
  const mobileMore=await moreGeometry();await click('dialog[open] .editor-more summary');await until(()=>visible('dialog[open] .editor-more-items .danger'));assert.deepEqual(await moreGeometry(),mobileMore,'mobile more does not change action row');assert.equal(await footerVisible(),true);await click('dialog[open] .editor-more summary');
  await setText('textarea[aria-label="教案內容"]','測試文字');
  await ev("(()=>{const e=document.querySelector('dialog.edit-dialog[open] textarea[aria-label=\"教案內容\"]');e.focus();e.setSelectionRange(0,4);})()");
  await click('dialog[open] .editor[aria-label="教案內容"] [aria-label="粗體"]');
  await until(()=>ev("document.querySelector('dialog.edit-dialog[open] textarea[aria-label=\"教案內容\"]').value==='**測試文字**'"));
  await size(390,420);await until(footerVisible);await overflow();
  await size(390,844);await until(footerVisible);await setText('textarea[aria-label="教案標題"]','取消修改測試');
  console.log('CONTENT_FIRST_EDITOR passed: compact metadata, overflow actions, large body, mobile formatting and save visibility');
  await textButton('取消編輯','dialog.edit-dialog[open]');await until(()=>visible('dialog.confirm-dialog[open]'));console.log('Nested discard dialog opened');await escape();await until(()=>ev("!document.querySelector('dialog.confirm-dialog[open]')"));console.log('Escape dismissed only confirmation');assert.equal(await ev("document.querySelector('dialog.edit-dialog[open] textarea[aria-label=\"教案標題\"]').value"),'取消修改測試','Escape cancels discard, draft retained');await textButton('取消編輯','dialog.edit-dialog[open]');await confirmChoice();await until(reader);
  assert.equal(await ev("Array.from(document.querySelectorAll('main .reader-title')).find(x=>x.getClientRects().length).textContent.includes('高三專題閱讀與研究｜校園公共空間的多元觀點')"),true);
  await textButton('編輯教案','main .reader-panel');await until(()=>visible('dialog.edit-dialog[open]'));
  await ev(`(()=>{const e=document.querySelector('dialog.edit-dialog[open] textarea[aria-label="教案標題"]');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'x'.repeat(513));e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await until(()=>visible('dialog.edit-dialog[open] .notice-error'));assert.equal(await ev("document.querySelector('dialog.edit-dialog[open] textarea[aria-label=\"教案標題\"]').value"),'高三專題閱讀與研究｜校園公共空間的多元觀點','oversized input rejected');
  const originalBody=await ev("document.querySelector('dialog[open] textarea[aria-label=\"教案內容\"]').value");
  const importBody=async(value)=>{await until(()=>ev("!document.querySelector('dialog.edit-dialog[open] .editor[aria-label=\"教案內容\"] textarea')?.disabled"));await ev(`(()=>{const el=document.querySelector('dialog.edit-dialog[open] .editor[aria-label="教案內容"] input[type=file]');const dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(value)}],'body.md',{type:'text/markdown'}));el.files=dt.files;el.dispatchEvent(new Event('change',{bubbles:true}));})()`);await until(()=>visible('dialog.confirm-dialog[open]'));};
  await importBody('不應覆蓋');await confirmChoice(false);assert.equal(await ev("document.querySelector('dialog.edit-dialog[open] textarea[aria-label=\"教案內容\"]').value"),originalBody,'cancel import retains body');
  await importBody('測試正文匯入');await confirmChoice();await until(()=>ev("document.querySelector('dialog.edit-dialog[open] textarea[aria-label=\"教案內容\"]').value==='測試正文匯入'"));
  await setText('textarea[aria-label="教案內容"]',originalBody);await setText('textarea[aria-label="教案標題"]','測試新標題');
  await click('dialog[open] .editor-meta summary');await until(()=>ev("Array.from(document.querySelector('dialog[open] select[aria-label=\"分類\"]').options).some(o=>o.value==='跨領域研習')"));
  await ev("(()=>{const s=document.querySelector('dialog[open] select[aria-label=\"分類\"]');s.value='跨領域研習';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await until(()=>ev("document.querySelector('dialog[open] select[aria-label=\"分類\"]').value==='跨領域研習'"));
  await ev("(()=>{const s=document.querySelector('dialog[open] select[aria-label=\"分類\"]');s.value='高三國語文';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await click('dialog[open] .editor-meta summary');console.log('PLAIN_FIELDS passed: plain metadata, managed category, body Markdown formatting and import, compact menus');
await textButton('儲存教案','dialog.edit-dialog[open]');await until(reader);await until(()=>visible('.toast'));assert.equal(await ev("document.querySelector('.toast').textContent.includes('教案已儲存')"),true);assert.equal(await visible('dialog[open]'),false,'save success is nonblocking');
  assert.equal(await ev("Array.from(document.querySelectorAll('main .reader-title')).find(x=>x.getClientRects().length).textContent.includes('測試新標題')"),true);
  const resourceEditorRequests=()=>requests.filter(path=>/\/assets\/ResourceEditor-[^/]+\.js$/.test(path)).length;
  const plannerEditorRequests=()=>requests.filter(path=>/\/assets\/PlannerEditor-[^/]+\.js$/.test(path)).length;
  for(const [path,label] of [['/resources','編輯教材'],['/films','編輯短片'],['/calendar','編輯課程'],['/worksheets','編輯學習單／活動'],['/ideas','編輯靈感／提示詞'],['/templates','編輯範本'],['/reflection','編輯教學反思']]){
   console.log('Demo reader route: '+path);await route(path);await until(()=>visible('main .collection-list'));assert.equal(await reader(),false,'entry shows list: '+path);if(path==='/calendar'){await until(()=>visible('.calendar-grid'));assert.equal(await ev("document.querySelector('.calendar-grid').dataset.mode"),'week','phone defaults to week');assert.equal(await ev("document.querySelectorAll('.calendar-grid .calendar-day').length"),7);await textButton('月','main .calendar-controls');await until(()=>ev("document.querySelectorAll('.calendar-grid .calendar-day').length===42"));await textButton('週','main .calendar-controls');await until(()=>ev("document.querySelectorAll('.calendar-grid .calendar-day').length===7"));assert.equal(await visible('[aria-label="前往日期"]'),true);}await openSample();await until(()=>ev("Array.from(document.querySelectorAll('main .reader-panel img.demo-figure')).some(x=>x.getClientRects().length&&x.complete&&x.naturalWidth===800)"));await overflow();assert.equal(await visible('main .collection-list'),false,'reader hides list: '+path);assert.equal(await visible('main .reader-back'),true);
   assert.equal(await ev("Array.from(document.querySelectorAll('main textarea')).some(x=>x.getClientRects().length)"),false,'reader should not show editor: '+path);
   if(path==='/resources')assert.equal(resourceEditorRequests(),0,'resource list and reader must not request editor chunk');
   if(path==='/calendar')assert.equal(plannerEditorRequests(),0,'calendar and reader must not load planner editor');
   if(path==='/resources'||path==='/films'){
    const favorite='main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite',filter='main .content > div:not([hidden]) > .lesson-library .collection-list:not([hidden]) .lesson-filters button[aria-pressed]';
    const pressed=()=>ev("document.querySelector('main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite')?.getAttribute('aria-pressed')");
    const toggle=async(value)=>{const start=Date.now();await click(favorite);await until(()=>ev("document.querySelector('main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite')?.getAttribute('aria-pressed')==='"+value+"'&&!document.querySelector('main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite').disabled"));return Date.now()-start;};
    const initially=await pressed(),times=[];
    if(initially==='true')times.push(await toggle('false'));
    times.push(await toggle('true'));
    await textButton('返回清單','main .reader-panel');await until(()=>visible(filter));await click(filter);await until(()=>visible('main .content > div:not([hidden]) > .lesson-library .collection-list:not([hidden]) .lesson-row'));await openSample();assert.equal(await pressed(),'true','favorite persisted and matched filter');
    times.push(await toggle('false'));await textButton('返回清單','main .reader-panel');await until(()=>visible('main .content > div:not([hidden]) > .lesson-library .collection-list:not([hidden]) .collection-state[data-state="search"]'));await until(()=>visible(filter));await click(filter);await openSample();assert.equal(await pressed(),'false','unfavorite removes filter result');
    if(initially==='true')times.push(await toggle('true'));
    console.log('FAVORITE_METRICS '+JSON.stringify({path,confirmedDemoToggleMs:times}));
   }
   const resourceEditStarted=Date.now();await textButton(label,'main .reader-panel');await until(()=>visible('dialog[open] textarea'));
   if(path==='/resources'){assert.ok(resourceEditorRequests()>0,'resource editor loads on first edit');console.log('RESOURCE_EDITOR_METRICS '+JSON.stringify({coldEditorMs:Date.now()-resourceEditStarted,editorRequests:resourceEditorRequests()}));}
   if(path==='/films'){assert.equal(resourceEditorRequests(),1,'film reuses the same loaded resource editor');console.log('RESOURCE_EDITOR_LAZY passed: resource and film share editor, load on demand');}
   if(path==='/resources'||path==='/films'){
    const dialog='dialog.edit-dialog[open]',favorite=dialog+' .resource-favorite';
    const getFavorite=()=>ev("document.querySelector('dialog.edit-dialog[open] .resource-favorite')?.getAttribute('aria-pressed')");
    const initialFavorite=await getFavorite();
    // Reproduce the bubbling DOM cancel event of a dismissed native picker. Headless Chromium does not drive OS file dialogs.
    const cancelPicker=async(selector)=>{assert.equal(await ev(`(async()=>{const d=document.querySelector('dialog.edit-dialog[open]'),input=d.querySelector(${JSON.stringify(selector)}),body=d.querySelector('textarea[aria-label="教材內容"]'),text=body.value,count=d.querySelectorAll('.attachment-row').length;input.dispatchEvent(new Event('cancel',{bubbles:true}));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return d.open&&d.isConnected&&!document.querySelector('dialog.confirm-dialog[open]')&&body.value===text&&d.querySelectorAll('.attachment-row').length===count;})()`),true,'file picker cancellation retains the editor and content');};
    for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){
     await size(w,h);await overflow();
     assert.equal(await ev("(()=>{const b=document.querySelector('dialog.edit-dialog[open] .resource-favorite'),d=b.closest('dialog'),r=b.getBoundingClientRect(),q=d.getBoundingClientRect();return r.width>=44&&r.left>=q.left-1&&r.right<=q.right+1&&(innerWidth>900||r.height>=44)})()"),true,'favorite fits the responsive editor');
     await cancelPicker('input[accept="image/jpeg,image/png,image/webp,application/pdf"]');
    }
    await size(390,844);await click(favorite);await until(async()=>await getFavorite()!==initialFavorite);
    await cancelPicker('input[accept=".md,.markdown,.txt"]');
    // Test actual keyboard Escape and a separate native dialog cancel event.
    const draftBefore=await ev("(()=>{const d=document.querySelector('dialog.edit-dialog[open]');window.__favoriteDraftDialog=d;return {body:d.querySelector('textarea[aria-label=教材內容]').value,favorite:d.querySelector('.resource-favorite').getAttribute('aria-pressed')};})()");
    const assertDraftRetained=async()=>{const result=await ev("(()=>{const d=window.__favoriteDraftDialog;return {connected:d.isConnected,open:d.open,body:d.querySelector('textarea[aria-label=教材內容]')?.value,favorite:d.querySelector('.resource-favorite')?.getAttribute('aria-pressed'),confirm:!!document.querySelector('dialog.confirm-dialog[open]')};})()");assert.deepEqual(result,{connected:true,open:true,...draftBefore,confirm:false},'cancel discard retains same editor, body and favorite');};
    // Focus a real control in the active editor before sending the browser key.
    await ev("document.querySelector('dialog.edit-dialog[open] .resource-favorite').focus({preventScroll:true})");
    await escape();await confirmChoice(false);await assertDraftRetained();
    assert.equal(await ev("!document.querySelector('dialog.edit-dialog[open]').dispatchEvent(new Event('cancel',{cancelable:true}))"),true,'native dialog cancel default prevented');
    await confirmChoice(false);await assertDraftRetained();
    // Model a non-cancelable native close request without losing the draft.
    await ev("(()=>{const d=document.querySelector('dialog.edit-dialog[open]');d.dispatchEvent(new Event('cancel'));d.close();})()");
    await until(()=>visible(dialog));await confirmChoice(false);await assertDraftRetained();
    await ev("delete window.__favoriteDraftDialog");
    await textButton('取消編輯',dialog);await confirmChoice();await until(reader);
    assert.equal(await ev("document.querySelector('main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite').getAttribute('aria-pressed')"),initialFavorite,'discard does not persist favorite');
    await textButton(label,'main .reader-panel');await until(()=>visible(favorite));await click(favorite);await textButton('儲存',dialog);await until(reader);
    assert.equal(await ev("document.querySelector('main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite').getAttribute('aria-pressed')"),initialFavorite==='true'?'false':'true','editor save persists favorite');
    // Restore the fixture for the following attachment and reset checks.
    await click('main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite');await until(()=>ev("document.querySelector('main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite')?.getAttribute('aria-pressed')==='"+initialFavorite+"'&&!document.querySelector('main .content > div:not([hidden]) > .lesson-library .reader-panel:not(.reader-behind) .resource-favorite').disabled"));
    await textButton(label,'main .reader-panel');await until(()=>visible(dialog+' textarea'));
    console.log('FAVORITE_PICKER passed: '+path+' reader/filter/save/discard, four viewports, bubbling attachment and Markdown cancellation, real Escape, native cancel and close recovery');
   }
   if(path==='/calendar'){assert.ok(plannerEditorRequests()>0,'calendar edit loads shared planner editor');console.log('PLANNER_EDITOR_METRICS '+JSON.stringify({coldEditorMs:Date.now()-resourceEditStarted,editorRequests:plannerEditorRequests()}));}
   if(['/worksheets','/ideas','/templates','/reflection'].includes(path))assert.equal(plannerEditorRequests(),1,'all planner routes reuse editor');
   if(path!=='/resources'&&path!=='/films')assert.equal(await ev("document.querySelector('dialog[open]').querySelectorAll('.editor').length===1&&!document.querySelector('dialog[open] .compact-tools')"),true,'planner metadata uses plain controls');
   await overflow();await textButton('取消編輯','dialog.edit-dialog[open]');await until(reader);await route('/');await route(path);await until(()=>visible('main .collection-list'));assert.equal(await reader(),false,'re-entry shows list: '+path);
  }
  // All collection pages have now been visited. Their state survives, but inactive list DOM must not accumulate.
  const hiddenLists=()=>ev("document.querySelectorAll('main .content > div[hidden] .collection-list').length");
  const listNodes=()=>ev("document.querySelectorAll('main .collection-list,main .collection-list *').length");
  await route('/lessons');await until(()=>visible('main .lesson-list .lesson-row'));
  const hiddenSearch='main .lesson-list input[aria-label="搜尋教案"]';
  const setHiddenSearch=async(value)=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(hiddenSearch)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await setHiddenSearch('保留搜尋-zz-105');await until(()=>visible('main .lesson-list .collection-state[data-state="search"]'));
  const activeNodes=await listNodes();assert.ok(activeNodes>0);assert.equal(await hiddenLists(),0,'only active collection DOM exists');
  await route('/');await until(async()=>await listNodes()===0);assert.equal(await hiddenLists(),0,'home retains no inactive collection DOM');
  for(const [w,h] of [[320,640],[768,1024],[1440,900]]){await size(w,h);await route('/lessons');await until(()=>visible('main .lesson-list .collection-state[data-state="search"]'));assert.equal(await ev("document.querySelector('main .lesson-list input[aria-label=搜尋教案]').value"),'保留搜尋-zz-105');assert.equal(await hiddenLists(),0);await overflow();await route('/');await until(async()=>await listNodes()===0);}
  await size(390,844);await route('/lessons');await until(()=>visible('main .lesson-list .collection-state[data-state="search"]'));await textButton('清除篩選','main .lesson-list');await until(()=>visible('main .lesson-list .lesson-row'));
  await route('/notes');await until(()=>visible('main .note-filters'));await textButton('快速筆記','main .note-filters');await until(()=>ev("document.querySelector('main .note-filters button[aria-pressed=true]')?.textContent==='快速筆記'"));
  await route('/');await until(async()=>await listNodes()===0);await route('/notes');await until(()=>visible('main .note-filters'));assert.equal(await ev("document.querySelector('main .note-filters button[aria-pressed=true]')?.textContent"),'快速筆記');await textButton('全部','main .note-filters');
  console.log('INACTIVE_COLLECTION_METRICS '+JSON.stringify({activeListNodes:activeNodes,homeListNodes:0,inactiveLists:await hiddenLists(),viewports:[320,768,1440],retainedSearch:true,retainedNoteFilter:true}));
  await route('/resources');if(await reader())await textButton('返回清單','main .reader-panel');await openSample();
  const seedSelector='main .attachment-tile:has(img[alt="閱讀角空間與動線.png"])';
  await until(()=>visible('main .attachment-tile'));await ev("document.querySelector('main .attachment-tile').scrollIntoView({block:'center'})");
  await until(()=>ev("Array.from(document.querySelectorAll('main .attachment-preview img')).some(x=>x.complete&&x.naturalWidth===480&&x.src.startsWith('blob:')&&x.alt==='閱讀角空間與動線.png')"));
  await click(seedSelector+' .preview-open');await until(()=>ev("document.querySelector('dialog.image-viewer[open] img')?.naturalWidth===800"));await escape();await until(()=>ev("!document.querySelector('dialog.image-viewer[open]')"));
  await ev("(()=>{const click=HTMLAnchorElement.prototype.click;window.__seedDownload=null;HTMLAnchorElement.prototype.click=function(){window.__seedDownload={name:this.download,url:this.href};HTMLAnchorElement.prototype.click=click;};document.querySelector('.attachment-tile .attachment-row button').click()})()");
  await until(()=>ev("window.__seedDownload?.name==='閱讀角空間與動線.png'&&window.__seedDownload.url.startsWith('blob:')"));
  console.log('DEMO_ATTACHMENT passed: seeded real PNG, lazy thumbnail, original viewer, download link');
  await textButton('編輯教材','main .reader-panel:not(.reader-behind)');await until(()=>visible('dialog.edit-dialog[open]'));
  await ev(`(async()=>{const canvas=document.createElement('canvas');canvas.width=640;canvas.height=320;const ctx=canvas.getContext('2d');ctx.fillStyle='#93a8c5';ctx.fillRect(0,0,640,320);const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const input=document.querySelector('dialog.edit-dialog[open] input[accept="image/jpeg,image/png,image/webp,application/pdf"]');const dt=new DataTransfer();dt.items.add(new File([blob],'demo-preview.png',{type:'image/png'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await until(()=>ev("Array.from(document.querySelectorAll('dialog.edit-dialog[open] .attachment-row')).some(x=>x.textContent.includes('demo-preview'))"));
  await textButton('取消編輯','dialog.edit-dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));
  await until(()=>visible('main .attachment-preview'));await ev("Array.from(document.querySelectorAll('main .attachment-tile')).find(x=>x.getClientRects().length&&x.textContent.includes('demo-preview')).scrollIntoView({block:'center'})");
  await until(()=>ev("Array.from(document.querySelectorAll('main .attachment-preview img')).some(x=>x.getClientRects().length&&x.complete&&x.naturalWidth===480&&x.naturalHeight===240&&x.src.startsWith('blob:'))"));
  console.log('Demo lazy attachment thumbnail verified: 480x240, local blob URL, no external image requests');
  await ev("Array.from(document.querySelectorAll('main .attachment-tile')).find(x=>x.getClientRects().length&&x.textContent.includes('demo-preview')).querySelector('.preview-open').click()");await until(()=>visible('dialog.image-viewer[open]'));
  await until(()=>ev("(()=>{const i=document.querySelector('dialog.image-viewer[open] img');return i?.complete&&i.naturalWidth===640&&i.naturalHeight===320&&i.src.startsWith('blob:');})()"));
  await textButton('原始尺寸','dialog.image-viewer[open]');await until(()=>visible('dialog.image-viewer .actual-size'));
  await overflow();await textButton('符合畫面','dialog.image-viewer[open]');await escape();await until(()=>ev("!document.querySelector('dialog.image-viewer[open]')"));
  console.log('Mobile image viewer: authenticated-path original, actual-size toggle, Escape close');
  await textButton('編輯教材','main .reader-panel:not(.reader-behind)');await until(()=>visible('dialog[open]'));
  await click('dialog[open] [aria-label="刪除 閱讀角空間與動線.png"]');await confirmChoice();await until(()=>ev("!document.querySelector('dialog[open] [aria-label=\"刪除 閱讀角空間與動線.png\"]')"));await textButton('取消編輯','dialog.edit-dialog[open]');await until(reader);
  await route('/');await route('/resources');await openSample();assert.equal(await ev("Array.from(document.querySelectorAll('main .attachment-tile')).some(x=>x.textContent.includes('閱讀角空間與動線.png'))"),false,'deleted seed must not resurrect on re-entry');

  for(const [w,h] of [[320,640],[768,1024],[1440,900]]){await size(w,h);await overflow();assert.equal(await visible('.mobile-tabbar'),w<=600);assert.equal(await ev("document.querySelector('.right-panel')===null"),true);assert.equal(await ev("['.workspace','.main','.content','.sidebar','.nav-scroll'].every(s=>{const e=document.querySelector(s);return !e.getClientRects().length||!['auto','scroll'].includes(getComputedStyle(e).overflowY)||e.scrollHeight<=e.clientHeight+1;})"),true,'no nested vertical layout scrolling');}
  // Content density is checked on every actual collection and settings route, using the same live UI.
  const densityGeometry=()=>ev("(()=>{const main=document.querySelector('main'),visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden',rect=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height}},find=s=>Array.from(main.querySelectorAll(s)).find(visible),list=find('.collection-list'),setting=find('.settings'),primary=find('.collection-list .primary')||find('.settings-quick .secondary'),first=find('.collection-list .lesson-row,.collection-list .collection-state .collection-copy,.calendar-grid,.settings .category-form input'),header=find('.page-heading'),nav=document.querySelector('.mobile-tabbar'),fold=visible(nav)?nav.getBoundingClientRect().top:innerHeight;return {route:main.dataset.route,viewport:innerWidth,fold,primary:primary&&rect(primary),first:first&&rect(first),heading:rect(header),nested:[main,main.querySelector('.content'),list,setting].filter(Boolean).some(e=>['auto','scroll'].includes(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1),eyebrow:visible(header.querySelector('.eyebrow'))}})()");
  const densityResults=[];
  for(const path of ['/notes','/lessons','/resources','/films','/calendar','/worksheets','/ideas','/templates','/reflection','/settings']){
   await size(390,844);await route(path);
   await until(()=>visible(path==='/settings'?'.category-form input':'main .collection-list'));
   await until(async()=>{const g=await densityGeometry();return !!g.first&&!!g.primary});
   for(const [w,h] of [[320,640],[390,844],[768,1024],[1280,900],[1440,900],[1920,1080]]){
    await size(w,h);await overflow();
    await ev('window.scrollTo({top:0,behavior:"instant"})');await wait(80);
    const g=await densityGeometry();assert.ok(g.primary&&g.first&&!g.nested&&!g.eyebrow,'content-first controls and one document scroll '+JSON.stringify(g));
    assert.ok(g.primary.bottom<=g.fold+1,'primary action above fold '+JSON.stringify(g));
    // A 320px phone can naturally scroll for filters; larger viewports must show the start of the content.
    if(w>=390)assert.ok(g.first.top<g.fold,'first content above fold '+JSON.stringify(g));
    if(w<=900)assert.ok(g.primary.height>=44,'touch target '+JSON.stringify(g));
    densityResults.push({path,width:w,firstTop:Math.round(g.first.top),primaryBottom:Math.round(g.primary.bottom),fold:Math.round(g.fold)});
   }
   if(path==='/settings'){const groups=await ev("Array.from(document.querySelectorAll('.settings-quick>section')).map(e=>({top:e.getBoundingClientRect().top,left:e.getBoundingClientRect().left}))");assert.equal(groups.length,2);assert.ok(Math.abs(groups[0].top-groups[1].top)<=1&&groups[0].left<groups[1].left,'settings controls share desktop row');}
  }
  console.log('COLLECTION_DENSITY '+JSON.stringify(densityResults));
  // Measure the reader's actual text/toolbar alignment without changing body typography or testing by snapshots alone.
  await route('/lessons');await until(()=>visible('main .collection-list .lesson-row'));await openSample();
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1280,900],[1440,900],[1920,1080]]){
   await size(w,h);await overflow();
   const g=await ev("(()=>{const p=document.querySelector('main .reader-panel:not(.reader-behind)'),r=s=>{const b=p.querySelector(s).getBoundingClientRect();return {left:b.left,right:b.right,top:b.top}},body=p.querySelector('.reader-body .markdown');return {toolbar:r('.reader-toolbar'),title:r('.reader-title'),meta:r('.reader-meta'),body:r('.reader-body .markdown'),font:parseFloat(getComputedStyle(body).fontSize),nested:['auto','scroll'].includes(getComputedStyle(body).overflowY)&&body.scrollHeight>body.clientHeight+1}})()");
   assert.ok([g.toolbar,g.title,g.meta].every(r=>Math.abs(r.left-g.body.left)<=2&&Math.abs(r.right-g.body.right)<=2)&&!g.nested&&g.font>=17,'aligned readable document column '+JSON.stringify(g));
  }
  console.log('READER_DENSITY passed: common toolbar/title/meta/body column, six widths, readable type and natural scroll');
  // The density suite ends inside a lesson reader. Leave that route before
  // the existing lesson re-entry/reset test; same-hash navigation is not re-entry.
  await size(1440,900);await route('/');await until(()=>visible('main .analytics-counts'));
  assert.equal(await reader(),false,'density suite leaves lesson reader before re-entry test');
  // A CDP reload acknowledgement is not a completed navigation. First settle
  // the hash route, then prove the document was actually replaced before reading it.
  await cdp('Page.navigate',{url:url+'#/lessons'});
  await until(()=>ev("document.querySelector('main')?.dataset.route==='/lessons'"));
  const titleText=()=>ev("Array.from(document.querySelectorAll('main .reader-title')).find(x=>x.getClientRects().length)?.textContent.trim()||''");
  await until(()=>visible('main .lesson-list'));assert.equal(await reader(),false,'lesson re-entry shows list');await until(()=>ev("Array.from(document.querySelectorAll('main .lesson-row')).some(x=>x.getClientRects().length&&x.textContent.includes('測試新標題'))"));await openSample();assert.equal(await titleText(),'測試新標題','edited demo data remains until full reload');
  const previousTimeOrigin=await ev('performance.timeOrigin');
  const documentCount=requests.filter(x=>x===prefix+'/').length;
  await cdp('Page.reload',{ignoreCache:true});
  await until(async()=>{try{return await ev(`performance.timeOrigin!==${previousTimeOrigin} && document.readyState==='complete' && document.querySelector('main')?.dataset.route==='/lessons' && !!document.querySelector('.demo-banner')`);}catch{return false;}});
  assert.ok(requests.filter(x=>x===prefix+'/').length>documentCount,'reload requested a new HTML document');
  await until(()=>visible('main .lesson-row'));
  assert.equal(await ev("Array.from(document.querySelectorAll('main .lesson-row')).filter(x=>x.getClientRects().length).map(x=>x.textContent).some(x=>x.includes('測試新標題'))"),false,'modified title must not survive full reload');
  await openSample();
  assert.equal(await titleText(),'高三專題閱讀與研究｜校園公共空間的多元觀點','demo refresh resets sample data');
  console.log('Demo reset verified after a new document: edited title discarded, original fixture restored');
  await route('/settings');await until(()=>visible('.category-form input'));assert.equal(await visible('[aria-label="PPTX 原檔預檢量測"]'),false,'Demo never exposes staging diagnostics');assert.equal(await hasCategory('跨領域研習'),false,'demo category changes reset on refresh');assert.equal(await hasCategory('高三國語文'),true,'demo category fixture restored');
  // Fresh demo data: the second lesson has no linked material or worksheet. Create one planned occurrence in the Taiwan window.
  await route('/calendar');await until(()=>visible('.calendar-grid'));await textButton('新增課程');await until(()=>visible('dialog.edit-dialog[open]'));await setText('dialog[open] textarea[aria-label="課程標題"]','關聯捷徑測試課程');
  await click('dialog[open] .editor-meta summary');await until(()=>visible('dialog[open] input[type=date]'));
  const linkedId='00000000-0000-4000-8000-000000000102';
  const linkedValue=()=>ev("Array.from(document.querySelectorAll('dialog.edit-dialog[open] select')).find(s=>Array.from(s.options).some(o=>o.value==='00000000-0000-4000-8000-000000000102'))?.value");
  await until(()=>ev("Array.from(document.querySelectorAll('dialog.edit-dialog[open] select')).some(s=>!s.disabled&&Array.from(s.options).some(o=>o.value==='00000000-0000-4000-8000-000000000102'))"));
  await ev(`(()=>{const d=document.querySelector('dialog.edit-dialog[open] input[type=date]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(d,${JSON.stringify(courseRange().from)});d.dispatchEvent(new Event('input',{bubbles:true}));d.dispatchEvent(new Event('change',{bubbles:true}));const s=Array.from(document.querySelectorAll('dialog.edit-dialog[open] select')).find(s=>Array.from(s.options).some(o=>o.value===${JSON.stringify(linkedId)}));Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(linkedId)});s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await until(async()=>await linkedValue()===linkedId);await textButton('儲存','dialog.edit-dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));
   // Retained rows can be visible while a new read temporarily disables the shortcut.
   async function clickCourseCreate(path,label){
    const selector='.course-action-row .course-create';
    // Guard and dispatch in one browser task: a retained row may become disabled
    // between two CDP calls when a route read begins. Retry readiness only,
    // never a dispatched click or the resulting draft/save assertions.
    await until(()=>ev(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});if(document.querySelector('main')?.dataset.route!=='/calendar'||!b||!b.getClientRects().length||b.disabled||b.closest('[inert]'))return false;b.click();return true;})()`));
    await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(path)}`));
    await until(()=>visible('dialog.edit-dialog[open] textarea[aria-label="'+label+'"]'));
   }
  for(const [filter,path,label] of [['material','/resources','教材標題'],['worksheet','/worksheets','學習單／活動標題']]){
   await route('/');await until(async()=>await coverageCount(filter)===1);await click('[data-course="'+filter+'"]');await until(()=>visible('.course-action-row .course-create'));
   for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
   await size(390,844);await clickCourseCreate(path,label);
   assert.equal(await ev("document.querySelector('dialog.edit-dialog[open] [role=status]')?.textContent.includes('尚未儲存')"),true);
   await click('dialog[open] .editor-meta summary');await until(async()=>await linkedValue()===linkedId);
   if(filter==='material'){await textButton('取消編輯','dialog.edit-dialog[open]');await confirmChoice();await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await route('/');await until(async()=>await coverageCount(filter)===1);await click('[data-course="'+filter+'"]');await until(()=>visible('.course-action-row .course-create'));await clickCourseCreate(path,label);await click('dialog[open] .editor-meta summary');await until(async()=>await linkedValue()===linkedId);}
   await setText('dialog[open] textarea[aria-label="'+label+'"]','關聯捷徑測試'+filter);await textButton('儲存','dialog.edit-dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));
   await route('/');await until(async()=>await coverageCount('total')>=1&&await coverageCount(filter)===0);assert.equal(await ev("location.hash==='#/'||location.hash==='#'"),true);
  }
  console.log('LINKED_CREATE_DEMO passed: direct drafts, lesson selection, cancel without write, save clears gap and four viewport sizes');
  // Presentation assets reuse the same owner-scoped material records; no native slide editor.
  await size(1440,900);await route('/presentations');
  const assetLibrary='main [data-presentation-assets]';
  await until(()=>visible(assetLibrary+' .collection-list .lesson-row'));
  assert.equal(await ev("document.querySelector('main h1').textContent"),'簡報資產庫');
  assert.equal(await ev("!document.querySelector('[data-demo-presentation],[data-edit-canvas],[aria-label=桌面投影片編輯]')"),true);
  await textButton('新增簡報',assetLibrary);await until(()=>visible('dialog.edit-dialog[open] textarea[aria-label="簡報標題"]'));
  await setText('dialog[open] textarea[aria-label="簡報標題"]','簡報資產回歸測試');
  await click('dialog[open] .editor-meta summary');
  await until(()=>visible('dialog[open] textarea[aria-label="簡報標籤"]'));
  assert.equal(await ev("document.querySelector('dialog[open] textarea[aria-label=簡報標籤]').value"),'簡報');
  await setText('dialog[open] textarea[aria-label="簡報標籤"]','');
  await textButton('儲存','dialog.edit-dialog[open]');await until(()=>ev("document.querySelector('dialog[open] [role=alert]')?.textContent.includes('簡報')"));
  await setText('dialog[open] textarea[aria-label="簡報標籤"]','簡報\n版本測試');
  await until(()=>ev("document.querySelector('dialog[open] select[aria-label=分類]')?.disabled===false&&Array.from(document.querySelectorAll('dialog[open] select[aria-label=分類] option')).some(o=>o.value==='高三國語文')"));
  await ev("(()=>{const s=document.querySelector('dialog[open] select[aria-label=分類]');s.value='高三國語文';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await until(()=>ev("Array.from(document.querySelectorAll('dialog.edit-dialog[open] select')).some(s=>!s.disabled&&Array.from(s.options).some(o=>o.value==='00000000-0000-4000-8000-000000000102'))"));
  await ev(`(()=>{const s=Array.from(document.querySelectorAll('dialog.edit-dialog[open] select')).find(s=>Array.from(s.options).some(o=>o.value===${JSON.stringify(linkedId)}));s.value=${JSON.stringify(linkedId)};s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await until(async()=>await linkedValue()===linkedId);
  const setPresentationUrl=value=>ev(`(()=>{const e=document.querySelector('dialog[open] input[type=url]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  for(const invalid of ['http://example.com/slides','https://user:pass@example.com/slides']){
   await setPresentationUrl(invalid);await textButton('儲存','dialog.edit-dialog[open]');await until(()=>ev("document.querySelector('dialog[open] [role=alert]')?.textContent.includes('HTTPS')"));
   assert.equal(await ev("!document.querySelector('dialog[open] a.external-link')"),true);
  }
  await setPresentationUrl('https://example.com/slides');
  await setText('dialog[open] textarea[aria-label="簡報備註"]','版本 v2，原檔於外部工具編輯');
  await textButton('儲存','dialog.edit-dialog[open]');await until(()=>visible(assetLibrary+' .reader-panel .read-document'));
  await until(()=>ev("document.querySelector('main [data-presentation-assets] .reader-panel .reader-body')?.textContent.includes('版本 v2')"));
  assert.equal(await ev("(()=>{const a=document.querySelector('main [data-presentation-assets] .read-document a.external-link');return a?.href==='https://example.com/slides'&&a.target==='_blank'&&a.rel.includes('noreferrer');})()"),true);
  assert.equal(await ev("(()=>{const e=document.querySelector('main [data-presentation-assets] .reader-meta');return e.textContent.includes('高三國語文')&&e.textContent.includes('已關聯教案');})()"),true);
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  await textButton('返回清單',assetLibrary+' .reader-panel');await until(()=>visible(assetLibrary+' .collection-list'));
  const assetSearch=value=>ev(`(()=>{const e=document.querySelector('main [data-presentation-assets] input[aria-label=搜尋簡報]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  const assetRows=()=>ev("Array.from(document.querySelectorAll('main [data-presentation-assets] .lesson-row')).filter(e=>e.getClientRects().length).map(e=>({id:e.dataset.recordId,text:e.textContent}))");
  await assetSearch('版本測試');await until(async()=>{const rows=await assetRows();return rows.length===1&&rows[0].text.includes('簡報資產回歸測試');});const assetId=(await assetRows())[0].id;
  await assetSearch('不存在的簡報名稱');await until(()=>visible(assetLibrary+' .collection-state[data-state=search]'));
  await assetSearch('高三國語文');await until(async()=>(await assetRows()).some(r=>r.id===assetId));await assetSearch('');await until(async()=>(await assetRows()).length===2);
  await route('/resources');await until(()=>ev(`Array.from(document.querySelectorAll('main .lesson-row')).some(e=>e.getClientRects().length&&e.dataset.recordId===${JSON.stringify(assetId)})`));
  await route('/presentations');await until(()=>ev("Array.from(document.querySelectorAll('main [data-presentation-assets] .lesson-row')).some(e=>e.getClientRects().length&&e.textContent.includes('簡報資產回歸測試'))"));
  // 由教案直接反查同一筆簡報及教材，驗證精確關聯、跨頁導覽與四種尺寸。
  const lessonAssets='main [data-linked-assets]';
  const openLinkedLesson=async()=>{await route('/lessons');await click('main .lesson-list [data-record-id="'+linkedId+'"]');await until(()=>visible(lessonAssets+' summary'));assert.equal(await ev("document.querySelector('main [data-linked-assets]').open"),false);await click(lessonAssets+' summary');await until(()=>visible(lessonAssets+' [data-record-id="'+assetId+'"]'));};
  await openLinkedLesson();
  assert.equal(await ev("document.querySelector('main [data-linked-assets]').textContent.includes('閱讀角提案')"),false,'不同教案的教材不得混入');
  await until(()=>ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).some(b=>b.textContent.includes('關聯捷徑測試material'))"));
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  await click(lessonAssets+' [data-record-id="'+assetId+'"]');await until(()=>ev("document.querySelector('main').dataset.route==='/presentations'"));
  await until(()=>ev("document.querySelector('main [data-presentation-assets] .reader-panel .reader-title')?.textContent.includes('簡報資產回歸測試')"));
  await openLinkedLesson();await until(()=>ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).some(b=>b.textContent.includes('關聯捷徑測試material'))"));
  await ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).find(b=>b.textContent.includes('關聯捷徑測試material')).click()");
  await until(()=>ev("document.querySelector('main').dataset.route==='/resources'"));
  await until(()=>ev("Array.from(document.querySelectorAll('main .reader-panel .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('關聯捷徑測試material'))"));
  // 目標庫有未儲存的新草稿時，反查捷徑必須保留草稿；取消後只顯示待處理入口，不可自動重播。
  await textButton('返回清單','main .reader-panel');await until(()=>visible('main .collection-list'));
  await textButton('新增教材');await until(()=>visible('dialog[open] textarea[aria-label="教材標題"]'));
  await setText('dialog[open] textarea[aria-label="教材標題"]','保留中的關聯資產草稿');
  // 模擬瀏覽器歷程切換：開啟中的 modal 不允許一般側欄點擊。
  await ev("location.hash='#/lessons'");await until(()=>ev("document.querySelector('main').dataset.route==='/lessons'&&!document.querySelector('dialog.edit-dialog[open]')"));
  await until(()=>visible('main .lesson-list [data-record-id="'+linkedId+'"]'));
  await click('main .lesson-list [data-record-id="'+linkedId+'"]');await until(()=>visible(lessonAssets+' summary'));await click(lessonAssets+' summary');
  await until(()=>ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).some(b=>b.textContent.includes('關聯捷徑測試material'))"));
  await ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).find(b=>b.textContent.includes('關聯捷徑測試material')).click()");
  await until(()=>ev("document.querySelector('main').dataset.route==='/resources'&&document.querySelector('dialog.edit-dialog[open] textarea[aria-label=教材標題]')?.value==='保留中的關聯資產草稿'"));
  await textButton('取消編輯','dialog.edit-dialog[open]');await confirmChoice(false);
  assert.equal(await ev("document.querySelector('dialog.edit-dialog[open] textarea[aria-label=教材標題]')?.value"),'保留中的關聯資產草稿');
  await textButton('取消編輯','dialog.edit-dialog[open]');await confirmChoice();await until(()=>visible('main .linked-create-pending'));
  assert.equal(await visible('main .reader-panel .reader-title'),false,'取消草稿後不得自動開啟資產');
  await textButton('開啟關聯資產','main .linked-create-pending');
  await until(()=>ev("Array.from(document.querySelectorAll('main .reader-panel .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('關聯捷徑測試material'))"));
  await until(()=>ev("!Array.from(document.querySelectorAll('main .linked-create-pending')).some(e=>e.getClientRects().length)"));
  console.log('LESSON_LINKED_DRAFT_QA passed: retained draft, cancel rejection, explicit discard, no automatic replay, explicit original asset open');
  console.log('LESSON_LINKED_ASSETS_QA passed: collapsed by default, exact lesson, same asset ID, material and presentation direct readers, four widths');
  // P1：已關聯學習單及排課以同一教案 ID 查詢，直接開啟原文件而不複製。
  const selectLinked=kind=>ev(`(()=>{const s=document.querySelector('main [aria-label="課程關聯類型"]');s.value=${JSON.stringify(kind)};s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  for(const [kind,path,title] of [['worksheet','/worksheets','關聯捷徑測試worksheet'],['calendar','/calendar','關聯捷徑測試課程']]){
   await openLinkedLesson();await selectLinked(kind);
   await until(()=>ev(`Array.from(document.querySelectorAll('main [data-linked-assets] [data-record-id]')).some(b=>b.textContent.includes(${JSON.stringify(title)}))`));
   const matches=await ev("Array.from(document.querySelectorAll('main [data-linked-assets] [data-record-id]')).map(b=>b.textContent)");
   assert.equal(matches.length,1,'只顯示精確關聯的規劃文件');
   await click(lessonAssets+' [data-record-id]');await until(()=>ev(`document.querySelector('main').dataset.route===${JSON.stringify(path)}&&Array.from(document.querySelectorAll('main .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes(${JSON.stringify(title)}))`));
  }
  await route('/lessons');await until(()=>visible('main .lesson-list'));await textButton('快速建立課程');
  await until(()=>visible('dialog[open] textarea[aria-label="教案標題"]'));
  assert.equal(await visible('dialog[open] [aria-label="教案內容"]'),false);
  await setText('dialog[open] textarea[aria-label="教案標題"]','P1 赤壁賦快速課程');
  await textButton('儲存教案','dialog[open]');await until(()=>visible('main .reader-panel .reader-empty'));
  await until(()=>visible(lessonAssets+' [aria-label="課程關聯類型"]'));
  assert.deepEqual(await ev("Array.from(document.querySelectorAll('main [aria-label=課程工作階段] button')).map(b=>b.textContent)"),['備課','上課模式','課後整理']);
  assert.equal(await ev("Array.from(document.querySelector('main [aria-label=課程關聯類型]').options).some(o=>o.value==='reflection')"),false);
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  await textButton('新增關聯簡報',lessonAssets);await until(()=>visible('dialog[open] textarea[aria-label="簡報標題"]'));
  await textButton('取消編輯','dialog[open]');await confirmChoice();await until(()=>ev("!document.querySelector('dialog[open]')"));
  console.log('PPT_COURSE_WORKSPACE passed: title-only create, empty body, exact worksheet/course readers, related presentation draft, four widths');
  // P2a：查閱其他課程素材不改綁原紀錄；提示詞可複製，關聯備課清單仍走原 Planner。
  const openQuick=async()=>{await route('/lessons');await until(()=>ev("Array.from(document.querySelectorAll('main .lesson-list [data-record-id]')).some(b=>b.getClientRects().length&&b.textContent.includes('P1 赤壁賦快速課程'))"));await ev("Array.from(document.querySelectorAll('main .lesson-list [data-record-id]')).find(b=>b.getClientRects().length&&b.textContent.includes('P1 赤壁賦快速課程')).click()");await until(()=>visible(lessonAssets+' [aria-label="課程關聯類型"]'));};
  const searchAsset=async(q)=>{await ev(`(()=>{const e=document.querySelector('main [aria-label="搜尋課程素材"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(q)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);await textButton('搜尋素材',lessonAssets);};
  await openQuick();await textButton('已關聯素材',lessonAssets);await searchAsset('閱讀角提案');
  await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000201"]'));
  await searchAsset('no-reuse-zz-106');await until(()=>ev("document.querySelector('main [data-linked-assets]').textContent.includes('沒有符合的素材')"));
  await searchAsset('閱讀角提案');await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000201"]'));
  await click(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000201"]');await until(()=>ev("document.querySelector('main').dataset.route==='/presentations'&&document.querySelector('main [data-presentation-assets] .reader-title')?.textContent.includes('閱讀角提案')"));
  // P2b：明確返回保留原課程、搜尋及查閱範圍；一般切頁仍清除閱讀器。
  const returnCourse=async()=>{await textButton('返回原課程');await until(()=>ev("document.querySelector('main').dataset.route==='/lessons'&&Array.from(document.querySelectorAll('main .lesson-library[aria-label=教案庫] .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('P1 赤壁賦快速課程'))"));};
  await returnCourse();
  await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000201"]'));
  assert.equal(await ev("document.querySelector('main [aria-label=搜尋課程素材]').value"),'閱讀角提案');
  assert.equal(await ev("document.querySelector('main [data-linked-assets] button[aria-pressed=true]')?.textContent"),'全部素材（查閱）');
  // 先再次開啟原素材，再透過一般路由返回；不得將一般導覽誤當明確返回。
  await click(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000201"]');await until(()=>ev("document.querySelector('main').dataset.route==='/presentations'&&Array.from(document.querySelectorAll('main [data-presentation-assets] .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('閱讀角提案'))"));
  await route('/lessons');await until(()=>visible('main .lesson-list'));
  assert.equal(await visible(lessonAssets),false,'一般切回教案庫必須清理原閱讀器');
  assert.equal(await ev("Array.from(document.querySelectorAll('main button')).some(b=>b.getClientRects().length&&b.textContent==='返回原課程')"),false);
  await openQuick();await until(()=>ev("document.querySelector('main [data-linked-assets]').textContent.includes('尚無關聯內容')"));
  await selectLinked('idea');await textButton('已關聯素材',lessonAssets);
  await searchAsset('多觀點閱讀提問');await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000304"]'));
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  await click(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000304"]');await until(()=>ev("document.querySelector('main').dataset.route==='/ideas'&&Array.from(document.querySelectorAll('main .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('多觀點閱讀提問'))"));
  // 以合成剪貼簿接收器核對複製文字，不要求真實裝置剪貼簿權限。
  await ev("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__p2Clipboard=text}}})");
  await textButton('複製內容至 GPT');await until(()=>ev("window.__p2Clipboard?.includes('你是高中國語文備課助理')"));
  await ev("delete navigator.clipboard;delete window.__p2Clipboard");
  await returnCourse();await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000304"]'));
  assert.equal(await ev("document.querySelector('main [aria-label=課程關聯類型]').value"),'idea');
  assert.equal(await ev("document.querySelector('main [aria-label=搜尋課程素材]').value"),'多觀點閱讀提問');
  await textButton('全部素材（查閱）',lessonAssets);await searchAsset('');
  await textButton('新增關聯靈感／提示詞',lessonAssets);
  await until(()=>visible('dialog[open] textarea[aria-label="靈感／提示詞標題"]'));
  await until(()=>ev("document.querySelector('dialog[open] textarea[aria-label=\"靈感／提示詞內容\"]')?.value.includes('備課清單')"));
  await setText('dialog[open] textarea[aria-label="靈感／提示詞標題"]','P2 赤壁賦備課清單');
  await textButton('儲存','dialog[open]');await until(()=>ev("!document.querySelector('dialog[open]')"));
  await returnCourse();
  // 同一可見、非載入快照取得新儲存的唯一備課清單 ID；返回取消後仍須完全相同。
  const prepRows=()=>ev("(()=>{const a=document.querySelector('main [data-linked-assets]');if(document.querySelector('main').dataset.route!=='/lessons'||!a?.getClientRects().length||a.querySelector('.skeleton')||a.querySelector('[aria-label=課程關聯類型]')?.value!=='idea')return false;const rows=Array.from(a.querySelectorAll('button[data-record-id]')).filter(b=>b.getClientRects().length);return rows.some(b=>b.textContent.includes('P2 赤壁賦備課清單'))?rows.map(b=>b.dataset.recordId):false;})()");
  const prepIds=await until(prepRows);assert.equal(prepIds.length,1,'儲存只建立一筆關聯備課清單');assert.ok(prepIds[0],'備課清單須有原紀錄 ID');
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  // 原課程已保存；再開啟關聯草稿並取消，不得留下額外紀錄或改綁。
  await textButton('新增關聯靈感／提示詞',lessonAssets);await until(()=>visible('dialog[open] textarea[aria-label="靈感／提示詞標題"]'));
  await textButton('取消編輯','dialog[open]');await confirmChoice();await until(()=>ev("!document.querySelector('dialog[open]')"));
  await returnCourse();const afterPrepIds=await until(prepRows);console.log('PPT_PREPARATION_IDS '+JSON.stringify({before:prepIds,after:afterPrepIds}));assert.deepEqual(afterPrepIds,prepIds,'取消不得新增備課清單或改變原紀錄 ID');
  console.log('PPT_PREPARATION_RETURN passed: source reader, query/type/scope, original resource and prompt, save/cancel linked drafts, ordinary navigation reset, four widths');
  console.log('PPT_PREPARATION_REUSE passed: cross-course original read, search/no-result, prompt copy adapter, linked preparation checklist, four widths');
  // P3a：由教案進入唯讀上課清單；精確簡報、直接 HTTPS 來源及無來源回退原紀錄。
  await route('/resources');await openLinkedLesson();await textButton('上課模式',lessonAssets);
  await until(()=>visible(lessonAssets+' a.external-link'));
  assert.equal(await ev("document.querySelector('main [data-linked-assets] [aria-label=課程關聯類型]').value"),'presentation');
  assert.equal(await ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).length"),1);
  assert.equal(await ev(`document.querySelector('main [data-linked-assets] button[data-record-id]').dataset.recordId===${JSON.stringify(assetId)}`),true);
  assert.equal(await ev("(()=>{const a=document.querySelector('main [data-linked-assets] a.external-link');return a.href==='https://example.com/slides'&&a.target==='_blank'&&a.rel.includes('noopener')&&a.rel.includes('noreferrer')})()"),true);
  assert.equal(await visible(lessonAssets+' [aria-label="搜尋課程素材"]'),false);
  assert.equal(await ev("Array.from(document.querySelectorAll('main [data-linked-assets] button')).some(b=>b.textContent.includes('新增關聯')||b.textContent.includes('全部素材'))"),false);
  assert.equal(await ev("Array.from(document.querySelectorAll('main [data-linked-assets] option')).some(o=>o.value==='idea')"),false);
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  await selectLinked('material');await until(()=>ev("document.querySelector('main [data-linked-assets]').textContent.includes('關聯捷徑測試material')"));
  assert.equal(await ev("(()=>{const b=Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).find(b=>b.textContent.includes('關聯捷徑測試material'));return !!b&&!b.parentElement.querySelector('a.external-link')})()"),true,'沒有網址的教材保留原紀錄入口');
  await selectLinked('worksheet');await until(()=>ev("document.querySelector('main [data-linked-assets]').textContent.includes('關聯捷徑測試worksheet')"));
  await selectLinked('calendar');await until(()=>ev("document.querySelector('main [data-linked-assets]').textContent.includes('關聯捷徑測試課程')"));
  await selectLinked('film');await until(()=>ev("document.querySelector('main [data-linked-assets]').textContent.includes('尚無關聯內容')"));
  await selectLinked('presentation');await until(()=>visible(lessonAssets+' [data-record-id="'+assetId+'"]'));
  await click(lessonAssets+' [data-record-id="'+assetId+'"]');await until(()=>ev("document.querySelector('main').dataset.route==='/presentations'&&Array.from(document.querySelectorAll('main [data-presentation-assets] .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('簡報資產回歸測試'))"));
  await textButton('返回原課程');await until(()=>visible(lessonAssets+' a.external-link'));
  await textButton('返回備課',lessonAssets);await until(()=>visible(lessonAssets+' [aria-label="搜尋課程素材"]'));
  assert.equal(await ev("document.querySelector('main [data-linked-assets] [aria-label=課程關聯類型]').value"),'material');
  assert.equal(await visible(lessonAssets+' a.external-link'),false);
  // P4：課後階段只提供原排課與反思；原紀錄不複製。
  await textButton('課後整理',lessonAssets);
  assert.deepEqual(await ev("Array.from(document.querySelector('main [aria-label=課程關聯類型]').options).map(o=>o.value)"),['calendar','reflection']);
  await selectLinked('calendar');await until(()=>ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).some(b=>b.textContent.includes('關聯捷徑測試課程')&&b.textContent.includes('待處理'))"));
  const calendarId=await ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).find(b=>b.textContent.includes('關聯捷徑測試課程')).dataset.recordId");
  await click(lessonAssets+' [data-record-id="'+calendarId+'"]');await until(()=>ev("document.querySelector('main').dataset.route==='/calendar'&&Array.from(document.querySelectorAll('main .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('關聯捷徑測試課程'))"));
  await textButton('編輯課程');await until(()=>visible('dialog[open] .editor-meta summary'));await click('dialog[open] .editor-meta summary');
  await until(()=>ev("Array.from(document.querySelectorAll('dialog[open] select')).some(s=>Array.from(s.options).some(o=>o.value==='done')&&s.getClientRects().length)"));
  await ev("(()=>{const s=Array.from(document.querySelectorAll('dialog[open] select')).find(s=>Array.from(s.options).some(o=>o.value==='done'));s.value='done';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await textButton('儲存','dialog[open]');await until(()=>ev("!document.querySelector('dialog[open]')"));
  await textButton('返回原課程');await until(()=>ev(`Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).some(b=>b.getClientRects().length&&b.dataset.recordId===${JSON.stringify(calendarId)}&&b.textContent.includes('已完成'))`));
  await selectLinked('reflection');await until(()=>ev("document.querySelector('main [data-linked-assets]').textContent.includes('尚無關聯內容')"));
  await textButton('新增關聯教學反思',lessonAssets);await until(()=>visible('dialog[open] textarea[aria-label="教學反思標題"]'));
  assert.equal(await ev("document.querySelector('dialog[open] textarea[aria-label=教學反思內容]').value.includes('下次調整')"),true);
  await setText('dialog[open] textarea[aria-label="教學反思標題"]','P4 赤壁賦課後反思');
  await setText('dialog[open] textarea[aria-label="教學反思內容"]','## 下次調整\n- [ ] 增加分組討論');
  await textButton('儲存','dialog[open]');await until(()=>ev("!document.querySelector('dialog[open]')"));
  await textButton('返回原課程');await until(()=>ev("Array.from(document.querySelectorAll('main [data-linked-assets] button[data-record-id]')).some(b=>b.getClientRects().length&&b.textContent.includes('P4 赤壁賦課後反思'))"));
  const reflectionId=await ev("document.querySelector('main [data-linked-assets] button[data-record-id]').dataset.recordId");
  await click(lessonAssets+' [data-record-id="'+reflectionId+'"]');await until(()=>ev("document.querySelector('main').dataset.route==='/reflection'&&Array.from(document.querySelectorAll('main .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('P4 赤壁賦課後反思'))"));
  await until(()=>ev("Array.from(document.querySelectorAll('main .reader-body')).some(e=>e.getClientRects().length&&e.textContent.includes('增加分組討論'))"));
  await textButton('返回原課程');await until(()=>visible(lessonAssets+' [data-record-id="'+reflectionId+'"]'));
  await textButton('新增關聯教學反思',lessonAssets);await until(()=>visible('dialog[open] textarea[aria-label="教學反思標題"]'));await textButton('取消編輯','dialog[open]');await confirmChoice();await until(()=>ev("!document.querySelector('dialog[open]')"));
  await textButton('返回原課程');
  // 返回會重新讀取摘要；同一次 DOM 快照驗證可見原 ID 與總數，避免兩次 CDP 之間切換載入骨架。
  const reflectionRows=()=>ev(`(()=>{const a=document.querySelector('main [data-linked-assets]');if(document.querySelector('main').dataset.route!=='/lessons'||!a?.getClientRects().length||a.querySelector('.skeleton'))return false;const ids=Array.from(a.querySelectorAll('button[data-record-id]')).filter(b=>b.getClientRects().length).map(b=>b.dataset.recordId);return ids.includes(${JSON.stringify(reflectionId)})?ids:false;})()`);
  assert.deepEqual(await until(reflectionRows),[reflectionId],'取消不得增加反思或遺失原紀錄');
  await textButton('已關聯素材',lessonAssets);await searchAsset('雙文本討論節奏');await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000305"]'));
  await click(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000305"]');await until(()=>ev("document.querySelector('main').dataset.route==='/reflection'&&Array.from(document.querySelectorAll('main .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('雙文本討論節奏'))"));
  await textButton('返回原課程');await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000305"]'));
  await textButton('全部素材（查閱）',lessonAssets);await searchAsset('');assert.deepEqual(await until(reflectionRows),[reflectionId],'跨課反思只讀，不改綁');
  await textButton('已關聯素材',lessonAssets);await searchAsset('課後反思');await until(()=>visible(lessonAssets+' [data-record-id="'+reflectionId+'"]'));
  await searchAsset('P4 不存在的反思');await until(()=>ev("document.querySelector('main [data-linked-assets]').textContent.includes('沒有符合的素材')"));
  await textButton('返回備課',lessonAssets);await selectLinked('material');await textButton('已關聯素材',lessonAssets);await searchAsset('閱讀角提案');await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000201"]'));
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  await textButton('上課模式',lessonAssets);await until(()=>visible(lessonAssets+' [data-record-id="'+assetId+'"]'));
  assert.equal(await ev("Array.from(document.querySelectorAll('main [data-linked-assets] option')).some(o=>o.value==='reflection')"),false);
  await textButton('返回備課',lessonAssets);
  console.log('PPT_COURSE_REFLECTION passed: original calendar completion, linked reflection save/read/cancel, next preparation body, history search, classroom isolation and four widths');
  // 同帳號另一課程的原影片沒有 URL，仍能從上課清單開啟原紀錄。
  await textButton('返回清單','main .lesson-library .reader-toolbar');await until(()=>visible('main .lesson-list'));
  await click('main .lesson-list [data-record-id="00000000-0000-4000-8000-000000000101"]');await until(()=>visible(lessonAssets+' summary'));
  await click(lessonAssets+' summary');await textButton('上課模式',lessonAssets);await selectLinked('film');
  await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000202"]'));
  assert.equal(await visible(lessonAssets+' a.external-link'),false);
  await click(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000202"]');await until(()=>ev("document.querySelector('main').dataset.route==='/films'&&Array.from(document.querySelectorAll('main .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('無聲分鏡'))"));
  await textButton('返回原課程');await until(()=>visible(lessonAssets+' [data-record-id="00000000-0000-4000-8000-000000000202"]'));
  console.log('PPT_CLASSROOM_MODE passed: exact presentation ID, source link safety, linked material/worksheet/calendar/film, empty and no-source fallback, no prep controls, return and four widths');



  // 從單一搜尋入口跨庫查找，直接開啟原 ID；不新增或改綁資料。
  await route('/library');await until(()=>visible('[data-library-search] input'));
  const librarySearch=async(q,group='0')=>{await ev(`(()=>{const root=document.querySelector('[data-library-search]'),input=root.querySelector('input'),select=root.querySelector('select');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(q)});input.dispatchEvent(new Event('input',{bubbles:true}));select.value=${JSON.stringify(group)};select.dispatchEvent(new Event('change',{bubbles:true}));})()`);await textButton('搜尋','[data-library-search]');};
  await librarySearch('閱讀角提案');const originalMaterial='00000000-0000-4000-8000-000000000201';
  await until(()=>visible('[data-library-source=material] [data-record-id="'+originalMaterial+'"]'));
  // 未送出的輸入不改變查詢；舊結果顯示已套用條件，而不是假稱已套用新範圍。
  await ev("(()=>{const root=document.querySelector('[data-library-search]'),i=root.querySelector('input'),s=root.querySelector('[aria-label=素材用途]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'尚未送出的條件');i.dispatchEvent(new Event('input',{bubbles:true}));s.value='4';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await until(()=>ev("document.querySelector('[data-library-applied]')?.textContent.includes('全部素材 · 閱讀角提案（條件已變更，請按搜尋套用）')"));
  assert.equal(await visible('[data-library-source=material] [data-record-id="'+originalMaterial+'"]'),true);
  await librarySearch('閱讀角提案');await until(()=>visible('[data-library-source=material] [data-record-id="'+originalMaterial+'"]'));
  assert.equal(await ev("document.querySelector('[data-library-applied]').textContent"),'搜尋結果：全部素材 · 閱讀角提案');
  const iaGeometry=[];
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){
   await size(w,h);await overflow();
   const geometry=await ev("(()=>{const root=document.querySelector('[data-library-search]'),hub=root.querySelector('[data-material-hub]'),first=root.querySelector('[data-library-source]'),controls=[...root.querySelectorAll('form button,form select,form input,[data-material-hub] a')],a=hub.getBoundingClientRect(),b=first.getBoundingClientRect();return {width:innerWidth,managementBeforeResults:a.bottom<=b.top,managementHeight:Math.round(a.height),minControlHeight:Math.min(...controls.map(x=>x.getBoundingClientRect().height)),innerScroll:[...root.querySelectorAll('section,.lesson-rows')].filter(e=>/(auto|scroll)/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1).length};})()");
   console.log('IA4_LIBRARY_GEOMETRY '+JSON.stringify(geometry));
   assert.equal(geometry.managementBeforeResults,true);assert.equal(geometry.innerScroll,0);if(w<900)assert.ok(geometry.minControlHeight>=43.5,'mobile controls retain 44px target height');if(w===320||w===390)assert.ok(geometry.managementHeight<(w===320?435:383),`mobile management ${w}px: ${geometry.managementHeight}px must be shorter than published baseline`);iaGeometry.push(geometry);
  }
  console.log('IA4_LIBRARY_CONTEXT '+JSON.stringify({pendingLabel:true,appliedLabel:true,originalId:originalMaterial,geometry:iaGeometry}));
  await until(()=>visible('[data-library-source=material] [data-record-id="'+originalMaterial+'"]'));
  assert.equal(await ev(`document.querySelectorAll(${JSON.stringify('[data-library-search] [data-record-id="'+originalMaterial+'"]')}).length`),1,'material/presentation deduplicated');
  await click('[data-library-source=material] [data-record-id="'+originalMaterial+'"]');await until(()=>ev("document.querySelector('main')?.dataset.route==='/presentations'"));await until(()=>visible('main [data-presentation-assets] .reader-title'));
  await click('main .page-heading a[href$="#/library"]');await until(()=>visible('[data-library-source=material] [data-record-id="'+originalMaterial+'"]'));
  assert.equal(await ev("document.querySelector('[data-library-search] input').value"),'閱讀角提案');
  await librarySearch('兩節課共用教案範本','2');await until(()=>visible('[data-library-source=template] [data-record-id]'));assert.deepEqual(await ev("Array.from(document.querySelectorAll('[data-library-source]'),x=>x.dataset.librarySource)"),['idea','template','note']);await click('[data-library-source=template] [data-record-id]');await until(()=>visible('main .reader-title'));assert.equal(await ev("document.querySelector('main').dataset.route"),'/templates');
  await click('main .page-heading a[href$="#/library"]');await librarySearch('下次投影提醒','2');await until(()=>visible('[data-library-source=note] [data-record-id="00000000-0000-4000-8000-000000000402"]'));await click('[data-library-source=note] [data-record-id="00000000-0000-4000-8000-000000000402"]');await until(()=>ev("document.querySelector('main .note-reader')?.textContent.includes('下次投影提醒')"));
  await click('main .page-heading a[href$="#/library"]');await until(()=>visible('[data-library-source=note] [data-record-id="00000000-0000-4000-8000-000000000402"]'));
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();}
  console.log('IA_LIBRARY_DEMO passed: original presentation/template/note, deduplication, purpose filter, retained query and four widths');
  // 單一新增入口直接開原編輯器，八種類型取消後不得留下新紀錄。
  const createFromLibrary=async(path)=>{await route('/library');await until(()=>visible('[data-library-search] [aria-label="新增素材類型"]'));await ev(`document.querySelector('[aria-label="新增素材類型"]').value=${JSON.stringify(path)}`);await textButton('新增素材','[data-library-search]');await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(path)}`));};
  const returnLibrary=async()=>{await click('main .page-heading a[href$="#/library"]');await until(()=>visible('[data-library-search] input'));};
  const cancelledTitle='IA3B取消新增驗收';
  const options=[['/presentations','簡報標題'],['/resources','教材標題'],['/films','教材標題'],['/worksheets','學習單／活動標題'],['/ideas','靈感／提示詞標題'],['/templates','範本標題'],['/notes','備課隨手記'],['/reflection','教學反思標題']];
  assert.deepEqual(await ev("Array.from(document.querySelector('[aria-label=新增素材類型]').options,o=>o.value).sort()"),options.map(x=>x[0]).sort());
  for(const [path,label] of options){
   await createFromLibrary(path);const field='dialog[open] textarea[aria-label="'+label+'"]';await setText(field,cancelledTitle);
   await textButton('取消編輯','dialog.edit-dialog[open]');await confirmChoice();await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await returnLibrary();
  }
  await librarySearch(cancelledTitle);await until(()=>ev("document.querySelectorAll('[data-library-source]').length===7&&Array.from(document.querySelectorAll('[data-library-source]')).every(s=>s.textContent.includes('沒有符合的素材。'))"));assert.equal(await ev("document.querySelectorAll('[data-library-source] [data-record-id]').length"),0);
  // 新增、收藏、原 ID 編輯、刪除確認及返回搜尋都在同一流程；不另存副本。
  const managedTitle='IA3B素材管理驗收';
  await createFromLibrary('/presentations');await setText('dialog[open] textarea[aria-label="簡報標題"]',managedTitle);
  await textButton('儲存','dialog.edit-dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await until(()=>ev("document.querySelector('main [data-presentation-assets] .reader-title')?.textContent.includes('IA3B素材管理驗收')"));
  await returnLibrary();await librarySearch(managedTitle);await until(()=>visible('[data-library-source=material] [data-record-id]'));
  const managedIds=()=>ev("Array.from(document.querySelectorAll('[data-library-source=material] [data-record-id]'),x=>x.dataset.recordId)");
  const ids=await managedIds();assert.equal(ids.length,1);const record='[data-library-source=material] [data-record-id="'+ids[0]+'"]';
  await librarySearch(managedTitle,'4');await until(()=>ev("document.querySelector('[data-library-source=material]')?.textContent.includes('沒有符合的素材。')"));
  assert.deepEqual(await ev("Array.from(document.querySelectorAll('[data-library-source]'),x=>x.dataset.librarySource)"),['material','film']);
  await librarySearch(managedTitle);await until(()=>visible(record));await click(record);await until(()=>visible('main .reader-panel .resource-favorite'));await click('main .reader-panel .resource-favorite');await until(()=>ev("document.querySelector('main .reader-panel .resource-favorite')?.getAttribute('aria-pressed')==='true'"));
  await returnLibrary();await librarySearch(managedTitle,'4');await until(()=>visible(record));assert.deepEqual(await managedIds(),ids);assert.equal(await ev(`document.querySelector(${JSON.stringify(record)}).textContent.includes('已收藏')`),true);
  await click(record);await textButton('編輯簡報','main .reader-panel');await setText('dialog[open] textarea[aria-label="簡報標題"]',managedTitle+'修訂');await textButton('儲存','dialog.edit-dialog[open]');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));
  await returnLibrary();await until(()=>ev(`document.querySelector(${JSON.stringify(record)})?.textContent.includes('修訂')`));assert.deepEqual(await managedIds(),ids);
  await click(record);await until(()=>visible('main .reader-panel .reader-more summary'));await click('main .reader-panel .reader-more summary');await textButton('刪除','main .reader-panel');await confirmChoice(false);await until(()=>visible('main .reader-panel .reader-title'));
  await click('main .reader-panel .reader-more summary');await textButton('刪除','main .reader-panel');await confirmChoice();await until(()=>visible('main [data-presentation-assets] .collection-list'));await returnLibrary();await until(()=>ev("document.querySelector('[data-library-source=material]')?.textContent.includes('沒有符合的素材。')"));assert.deepEqual(await managedIds(),[]);
  console.log('IA_LIBRARY_ACTIONS_DEMO '+JSON.stringify({cancelledTypes:options.length,id:ids[0],favorite:true,editedSameId:true,deleteCancelledThenConfirmed:true,remaining:0}));


  await route('/presentations');
  await cdp('Page.reload',{ignoreCache:true});await until(()=>visible(assetLibrary+' .collection-list .lesson-row'));
  assert.equal(await ev("!document.querySelector('main [data-presentation-assets] .collection-list').textContent.includes('簡報資產回歸測試')"),true);
  console.log('PRESENTATION_ASSET_QA passed: exact tag, identical record ID, search/category/linked lesson, invalid URL rejection, external link, four widths, reload reset, no native editor');
  console.log('DEMO_STATIC_FIGURE_QA passed: no eager requests, same-origin fixed SVG, original reader and PNG attachment regressions');
  // 獨立新文件注入搜尋 JS 503，驗證實際錯誤邊界、原管理入口、取消重整及恢復；不以延遲測試冒充下載失敗。
  failLibrary=true;
  try{
   await route('/lessons');await cdp('Page.reload',{ignoreCache:true});await until(()=>visible('main .lesson-list .lesson-row'));
   await route('/library');await until(()=>failedLibraryResponses>0&&visible('main .lesson-error[role=alert]'));
   assert.equal(await visible('[data-library-search] input'),false);
   assert.equal(await ev("document.querySelectorAll('main [data-material-hub]').length"),1);
   assert.equal(await ev("document.querySelectorAll('main [data-material-hub] a').length"),8);
   await size(320,640);await overflow();
   await click('main [data-material-hub] a[href$="#/presentations"]');await until(()=>visible(assetLibrary+' .collection-list .lesson-row'));
   await click(assetLibrary+' .collection-list .lesson-row');await until(()=>visible(assetLibrary+' .reader-title'));
   // 故障狀態不應等待正常搜尋輸入框；實際返回原素材庫並驗證錯誤介面。
   await click('main .page-heading a[href$="#/library"]');await until(()=>visible('main .lesson-error[role=alert]'));
   const failedOrigin=await ev('performance.timeOrigin');
   await textButton('重新整理','main .lesson-error');await confirmChoice(false);
   assert.equal(await ev('performance.timeOrigin'),failedOrigin);assert.equal(await visible('main .lesson-error[role=alert]'),true);
   failLibrary=false;
   await textButton('重新整理','main .lesson-error');await confirmChoice();
   await until(()=>ev(`performance.timeOrigin!==${failedOrigin}`));await until(()=>visible('[data-library-search] input'));
   await librarySearch('閱讀角提案');await until(()=>visible('[data-library-source=material] [data-record-id="00000000-0000-4000-8000-000000000201"]'));
   assert.equal(await visible('main .lesson-error[role=alert]'),false);
   console.log('IA4_LIBRARY_FAILURE_RECOVERY '+JSON.stringify({failedResponses:failedLibraryResponses,managementLinks:8,originalReader:true,cancelReload:true,recoveredOriginalId:'00000000-0000-4000-8000-000000000201'}));
  }finally{failLibrary=false;}
  // A4 首頁示範與既有素材入口；只操作合成記憶體資料，不改原首頁計數。
  await route('/');await until(()=>visible('.analytics-counts'));
  const a4Count=await analyticsCount('material'),a4Panel='[data-demo-pptx-topics]';
  await click('[aria-label="簡報分析示範"]');await until(()=>visible(a4Panel+' [data-pptx-confirmed]'));
  await until(()=>ev("document.querySelector('[data-demo-pptx-topics]').textContent.includes('閱讀角提案')"));
  assert.equal(await analyticsCount('material'),a4Count);
  assert.equal(await ev("document.querySelector('[data-pptx-confirmed]').textContent"),'0');
  const chooseWriting=a4Panel+' [aria-label="調整簡報主題"] button:nth-child(4)';
  await click(chooseWriting);assert.equal(await ev(`document.querySelector(${JSON.stringify(chooseWriting)}).getAttribute('aria-pressed')`),'true');
  await textButton('取消調整',a4Panel);assert.equal(await ev(`document.querySelector(${JSON.stringify(chooseWriting)}).getAttribute('aria-pressed')`),'false');
  await click(chooseWriting);await textButton('確認分類',a4Panel);
  await until(()=>ev("document.querySelector('[data-pptx-confirmed]').textContent==='1'"));
  await click(a4Panel+' summary');
  assert.equal(await ev("document.querySelector('[data-demo-pptx-topics] details').open"),true);
  for(const [w,h] of [[320,640],[390,844],[600,900],[768,1024],[1440,900]]){
   await size(w,h);await overflow();
   assert.equal(await ev("Array.from(document.querySelectorAll('[data-demo-pptx-topics] button'),b=>b.getBoundingClientRect()).every(r=>r.width>=44&&r.height>=44)"),true);
  }
  await size(390,844);await textButton('開啟原教材',a4Panel);
  await until(()=>ev("document.querySelector('main').dataset.route==='/resources'&&Array.from(document.querySelectorAll('main .reader-title')).some(e=>e.getClientRects().length&&e.textContent.includes('閱讀角提案'))"));
  await route('/');await until(()=>visible('[aria-label="簡報分析示範"]'));await click('[aria-label="簡報分析示範"]');
  await until(()=>ev("document.querySelector('[data-pptx-confirmed]')?.textContent==='1'"));
  assert.equal(await analyticsCount('material'),a4Count);
  const a4Origin=await ev('performance.timeOrigin');
  await cdp('Page.reload',{ignoreCache:true});await until(()=>ev(`performance.timeOrigin!==${a4Origin}`));await until(()=>visible('[aria-label="簡報分析示範"]'));
  await click('[aria-label="簡報分析示範"]');await until(()=>visible(a4Panel+' [data-pptx-confirmed]'));
  assert.equal(await ev("document.querySelector('[data-pptx-confirmed]').textContent"),'0');
  await textButton('返回分類',a4Panel);await until(()=>visible('.category-stat'));assert.equal(await analyticsCount('material'),a4Count);
  console.log('A4_DEMO_TOPICS passed: adjustment cancel/confirm, 44px controls five widths, exact original resource, memory reset, no original count change');
  assert.equal(requests.some(x=>x.includes('/api/')),false,'demo must not contact any API');assert.deepEqual(nativeDialogs,[],'all app confirmations must be custom');assert.equal(await visible('.jelly-overlay'),false);console.log('Custom feedback verified: delete cancel/confirm, nested Escape, import cancel/confirm, nonblocking save toast');
  assert.match(readFileSync(join(root,'index.html'),'utf8'),/connect-src 'none'/);
  console.log('LESSON_DEMO_SMOKE passed: independent Pages base and hash routes, all eight readers, edit cancel/save, demo reset, no API requests, mobile/tablet/desktop');
 }else{
 await size(390,844);await cdp('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:100000,connectionType:'cellular4g'});await cdp('Emulation.setCPUThrottlingRate',{rate:4});
 const initialRequestIndex=requests.length,started=Date.now();await cdp('Page.navigate',{url});
 await until(()=>fontVisible(['ready','fallback']));const shellMs=Date.now()-started,initialFontRequests=requests.slice(initialRequestIndex).filter(isFontRequest).length;assert.equal(requests.includes('/api/notes/history'),false,'home no longer fetches notes');assert.equal(requests.includes('/api/categories'),false,'home must not fetch categories');await ev("(()=>{window.__firstNoteStates=[];const watch=()=>{const state=document.querySelector('main .note-history .skeleton-list')?'loading':document.querySelector('main .note-history .empty-lessons')?'empty':null;if(state&&window.__firstNoteStates.at(-1)!==state)window.__firstNoteStates.push(state);};window.__firstNoteObserver=new MutationObserver(watch);window.__firstNoteObserver.observe(document.querySelector('main'),{childList:true,subtree:true});})()");
 const analyticsStarted=Date.now();await until(()=>visible('main .analytics-counts'));assert.match(await ev("document.querySelector('.analytics-toolbar').textContent"),/台灣時間/);const analyticsMs=Date.now()-analyticsStarted;
 const homeApi=requests.filter(p=>p.startsWith('/api/')&&p!=='/api/session');assert.deepEqual(homeApi,['/api/analytics'],'homepage reads only one aggregate, not individual collections');
 assert.equal(await ev("Array.from(document.querySelectorAll('.analytics-count strong')).every(e=>e.textContent==='0')"),true,'successful empty response displays genuine zeros');
 assert.equal(await ev("document.querySelector('.category-stat[data-category=未準備分類]')?.textContent.includes('0 份')"),true);
 assert.equal(await ev("document.querySelector('[data-course=total]').textContent"),'0','empty upcoming courses');
 assert.equal(await ev("document.querySelector('[data-course=material]')===null"),true,'no material judgment without linked courses');
 console.log('ANALYTICS_HOME_METRICS '+JSON.stringify({aggregateRequests:homeApi.length,afterShellMs:analyticsMs}));
 const noteStartPerf=await ev("performance.now()"),noteStarted=Date.now();await click('[aria-label="前往筆記庫"]');await until(()=>visible('main .note-history .empty-lessons'));const noteMs=Date.now()-noteStarted,noteReadyPerf=await ev("performance.now()");
 const firstNoteStates=await ev("(()=>{window.__firstNoteObserver.disconnect();const states=window.__firstNoteStates;delete window.__firstNoteObserver;delete window.__firstNoteStates;return states;})()");
 assert.deepEqual(firstNoteStates,['loading','empty'],'cold note list displays loading before confirmed empty result');
 console.log('NOTE_FIRST_STATE passed: loading before empty, no unconfirmed empty flash');
 // Split the first note visit into request initiation, transport, and post-response UI/polling.
 const noteNetwork=await ev("performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname==='/api/notes/history').map(e=>({start:e.startTime,responseStart:e.responseStart,end:e.responseEnd}))");
 assert.equal(noteNetwork.length,1,'first note visit has exactly one completed history resource');
 const noteEntry=noteNetwork[0];assert.ok(noteEntry.end>=noteEntry.responseStart&&noteEntry.responseStart>=noteEntry.start&&noteEntry.end<=noteReadyPerf,'valid note resource timing');
 console.log('NOTE_LOAD_PHASE_METRICS '+JSON.stringify({beforeRequestMs:Math.round(noteEntry.start-noteStartPerf),firstByteMs:Math.round(noteEntry.responseStart-noteEntry.start),responseTransferMs:Math.round(noteEntry.end-noteEntry.responseStart),afterResponseMs:Math.round(noteReadyPerf-noteEntry.end),totalMs:Math.round(noteReadyPerf-noteStartPerf)}));
 const timing=await ev(`({fontStatus:document.documentElement.dataset.fontStatus,fontReason:document.documentElement.dataset.fontReason,fontWaitMs:Number(document.documentElement.dataset.fontWaitMs),paint:performance.getEntriesByType('paint').map(x=>({name:x.name,ms:Math.round(x.startTime)})),navigation:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)})`);
 console.log('LESSON_BROWSER_METRICS '+JSON.stringify({shellMs,noteMs,initialFontRequests,fontRequests:requests.slice(initialRequestIndex).filter(isFontRequest).length,...timing,profile:'local mock, Chromium, 390x844, 150ms RTT, 1.6Mbps down, 4x CPU'}));
 assert.ok(Number.isFinite(timing.fontWaitMs)&&timing.fontWaitMs>=0&&['ready','deadline','timeout','error'].includes(timing.fontReason),'font wait telemetry');
 if(timing.fontReason==='deadline')assert.equal(requests.slice(initialRequestIndex).filter(isFontRequest).length,0,'expired font deadline leaves bandwidth for the note route');
 const fcp=timing.paint.find(p=>p.name==='first-contentful-paint')?.ms;
 const startupWithinBudget=shellMs>0&&shellMs<=5000&&noteMs>0&&noteMs<=2500&&typeof fcp==='number'&&fcp>0&&fcp<=5000;
 if(!startupWithinBudget){
  // Capture additional diagnostics after the measured window; never change the budget or retry a failing sample.
  const details=await ev("(()=>{const n=performance.getEntriesByType('navigation')[0];const fields=['fetchStart','requestStart','responseStart','responseEnd','domInteractive','domContentLoadedEventStart','domContentLoadedEventEnd','domComplete','loadEventEnd'];return {navigation:Object.fromEntries(fields.map(k=>[k,Math.round(n[k])])),timeOrigin:performance.timeOrigin,resources:performance.getEntriesByType('resource').filter(e=>{const p=new URL(e.name).pathname;return p.startsWith('/assets/')||p==='/theme-init.js'||p==='/api/session';}).map(e=>({path:new URL(e.name).pathname,initiator:e.initiatorType,start:Math.round(e.startTime),request:Math.round(e.requestStart),firstByte:Math.round(e.responseStart),end:Math.round(e.responseEnd),transferBytes:e.transferSize})),fontStatus:document.documentElement.dataset.fontStatus,fontReason:document.documentElement.dataset.fontReason};})()");
  console.log('STARTUP_BUDGET_DIAGNOSTICS '+JSON.stringify({shellMs,noteMs,fcp,details}));
 }
 assert.ok(startupWithinBudget,'throttled startup and note-list regression budget');
 assert.equal(historyScopes.includes('focus'),false,'notes initially query both sources once');assert.equal(requests.includes('/api/inventory'),false,'backup must not fetch on homepage');await overflow();
 await cdp('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await cdp('Emulation.setCPUThrottlingRate',{rate:1});
 await ev("Array.from(document.querySelectorAll('main .note-filters button')).find(b=>b.textContent.trim()==='快速筆記').click()");await until(()=>visible('main .note-history .skeleton-list'));assert.equal(await visible('.jelly-overlay'),false,'loading must not block screen');await until(()=>visible('main .note-history .empty-lessons'));assert.equal(historyScopes.includes('focus'),true);await overflow();
 // Check a failed aggregate is never presented as zero, and manual retry recovers.
 analyticsFault=true;await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/"]');await until(()=>visible('main .analytics-status [role="alert"]'));assert.equal(await visible('.analytics-counts'),false);
 analyticsFault=false;await click('.analytics-status button');await until(()=>visible('.analytics-counts'));assert.equal(await ev("document.querySelector('.analytics-count[data-kind=lesson] strong').textContent"),'0');
 await click('.category-stat[data-category="未準備分類"] .category-expand');await click('.category-stat[data-category="未準備分類"] [data-target="material"]');await until(()=>visible('main .category-scope'));await until(()=>categoryQueries.some(x=>x.path==='/api/resources'&&x.category==='未準備分類'&&x.page==='1'));await until(()=>visible('main .collection-state[data-state="search"]'));await click('main .category-scope');await until(()=>visible('main .collection-state[data-state="empty"]'));assert.equal(await visible('main .category-scope'),false);console.log('CATEGORY_DRILLDOWN_CLOUD passed: exact query, zero and clear');
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/"]');await until(()=>visible('[data-course="unlinked"]'));await click('[data-course="unlinked"]');await until(()=>visible('.course-agenda .collection-state[data-state="search"]'));
 await until(()=>courseQueries.some(x=>x.path==='/api/planner'&&x.filter==='unlinked'&&x.from===courseRange().from&&x.to===courseRange().to));
 assert.equal(await ev("location.search===''&&location.pathname==='/calendar'"),true,'coverage scope is not in navigation URL');
 await click('.calendar-workspace>.section-heading .secondary');await until(()=>visible('.calendar-grid'));console.log('COURSE_DRILLDOWN_CLOUD passed: lazy precise query and return');
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/settings"]');await until(()=>ev("document.querySelector('main')?.dataset.route==='/settings'&&!document.querySelector('main').inert"));await until(()=>visible('main [data-legacy-library]'));await click('main [data-legacy-library]');await until(()=>visible('main [data-material-hub]'));await click('main [data-material-hub] a[href="/notes"]');await until(()=>visible('main .note-history-head'));
 // A stable calendar range should not re-read even after the 10-second metadata cache expires.
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/calendar"]');await until(()=>visible('.calendar-grid'));await until(()=>ev("document.querySelector('.calendar-grid')?.getAttribute('aria-busy')==='false'"));
 const calendarReads=()=>requests.filter(x=>x==='/api/planner').length;
 await ev("Array.from(document.querySelectorAll('.calendar-controls button')).find(b=>b.textContent.trim()==='月').click()");await until(()=>ev("document.querySelector('.calendar-grid')?.dataset.mode==='month'&&document.querySelector('.calendar-grid')?.getAttribute('aria-busy')==='false'"));
 const jumpCalendar=async(date)=>{await ev(`(()=>{const e=document.querySelector('input[aria-label="前往日期"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(date)});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()`);await until(()=>ev(`document.querySelector('.calendar-day[aria-pressed="true"]')?.getAttribute('aria-label')?.startsWith(${JSON.stringify(date+'，')})&&document.querySelector('.calendar-grid')?.getAttribute('aria-busy')==='false'`));};
 const beforeCalendar=calendarReads();await jumpCalendar('2040-06-15');await until(()=>calendarReads()===beforeCalendar+1);await wait(10200);
 const sameMonthReads=calendarReads();
 const calendarGeometry=()=>ev("(()=>{const p=document.querySelector('.calendar-picker').getBoundingClientRect(),a=document.querySelector('.calendar-agenda').getBoundingClientRect(),h=document.querySelector('.calendar-agenda h3').getBoundingClientRect();return {pickerLeft:p.left,pickerRight:p.right,pickerTop:p.top,agendaLeft:a.left,agendaTop:a.top,headingTop:h.top,headingBottom:h.bottom,viewport:innerHeight};})()");
 const calendarLayouts=[];
 for(const [w,h,date] of [[320,640,'2040-06-16'],[390,844,'2040-06-17'],[768,1024,'2040-06-18'],[1440,900,'2040-06-19']]){
  await size(w,h);await jumpCalendar(date);await ev("window.scrollTo(0,0)");
  if(w===1440){const g=await calendarGeometry();assert.ok(g.agendaLeft>=g.pickerRight&&Math.abs(g.agendaTop-g.pickerTop)<=2&&g.headingBottom<g.viewport,'desktop agenda beside calendar and above fold '+JSON.stringify(g));}
  await ev("document.querySelector('.calendar-day[aria-pressed=true]').click()");
  await until(async()=>{const g=await calendarGeometry();return g.headingTop>=0&&g.headingBottom<g.viewport;});
  await overflow();calendarLayouts.push({width:w,...await calendarGeometry()});
 }
 console.log('CALENDAR_LAYOUT_METRICS '+JSON.stringify(calendarLayouts));
 await wait(400);assert.equal(calendarReads(),sameMonthReads,'same month jumps do not re-read after cache expiry');
 await size(390,844);await jumpCalendar('2040-07-15');await until(()=>calendarReads()===sameMonthReads+1);const monthChangeReads=calendarReads()-sameMonthReads;
 console.log('CALENDAR_QUERY_METRICS '+JSON.stringify({sameMonthRequests:calendarReads()-sameMonthReads-monthChangeReads,changedMonthRequests:monthChangeReads,viewports:[320,390,768,1440]}));
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/lessons"]');await until(()=>visible('.lesson-list .primary'));await until(()=>visible('main .lesson-list .collection-state[data-state="empty"]'));
 const searchReads=()=>requests.filter(x=>x==='/api/lessons').length;
 const setLessonSearch=async(value)=>ev(`(()=>{const e=document.querySelector('main .lesson-list input[aria-label="搜尋教案"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 const beforeSearch=searchReads();await setLessonSearch('快');await setLessonSearch('快速');await setLessonSearch('快速搜尋');await click('main .lesson-list .lesson-filters button[type="submit"]');await until(()=>visible('main .lesson-list .collection-state[data-state="search"]'));await wait(450);assert.equal(searchReads(),beforeSearch+1,'debounced typing and submit make one query');
 await wait(10200);const repeatedSearch=searchReads();await click('main .lesson-list .lesson-filters button[type="submit"]');await wait(450);assert.equal(searchReads(),repeatedSearch,'unchanged submit does not re-read after cache expiry');
 await click('main .lesson-list [aria-label="重新載入清單"]');await until(()=>searchReads()===repeatedSearch+1);await until(()=>visible('main .lesson-list .collection-state[data-state="search"]'));console.log('SEARCH_QUERY_METRICS '+JSON.stringify({rapidTypingRequests:1,unchangedSubmitRequests:0,explicitRefreshRequests:1}));
 // Verify real transport cancellation on superseded search and route departure.
 heldSearch='取消讀取-搜尋';await setLessonSearch(heldSearch);await click('main .lesson-list .lesson-filters button[type="submit"]');await until(()=>heldSearchStarts.includes('取消讀取-搜尋'));
 await setLessonSearch('取消後的新搜尋');await click('main .lesson-list .lesson-filters button[type="submit"]');await until(()=>cancelledSearches.includes('取消讀取-搜尋'));await until(()=>visible('main .lesson-list .collection-state[data-state="search"]'));
 heldSearch='取消讀取-離頁';await setLessonSearch(heldSearch);await click('main .lesson-list .lesson-filters button[type="submit"]');await until(()=>heldSearchStarts.includes('取消讀取-離頁'));
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/settings"]');await until(()=>ev("document.querySelector('main')?.dataset.route==='/settings'&&!document.querySelector('main').inert"));await until(()=>visible('main [data-legacy-library]'));await click('main [data-legacy-library]');await until(()=>visible('main [data-material-hub]'));await click('main [data-material-hub] a[href="/resources"]');await until(()=>cancelledSearches.includes('取消讀取-離頁'));await until(()=>visible('main .lesson-library .collection-state[data-state="empty"]'));await wait(350);
 assert.deepEqual(heldSearchStarts,['取消讀取-搜尋','取消讀取-離頁'],'cancelled reads never retry');assert.deepEqual(cancelledSearches,heldSearchStarts,'both unused transports closed');
 heldSearch='';await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/lessons"]');await until(()=>visible('main .lesson-list .collection-state[data-state="search"]'));assert.equal(await ev("document.querySelector('main .lesson-list input[aria-label=搜尋教案]').value"),'取消讀取-離頁');await overflow();
 console.log('LIST_CANCEL_METRICS '+JSON.stringify({abandonedRequests:heldSearchStarts.length,cancelledTransports:cancelledSearches.length,retries:0,restoredSearch:true}));
 await click('main .lesson-list .collection-state button');await until(()=>visible('main .lesson-list .collection-state[data-state="empty"]'));listFault=true;await click('main .lesson-list [aria-label="重新載入清單"]');await until(()=>visible('main .lesson-list .collection-state[data-state="error"]'));listFault=false;await click('main .lesson-list .collection-state button');await until(()=>visible('main .lesson-list .collection-state[data-state="empty"]'));
 // 新版空狀態為快速建課；先驗證只需標題與取消無寫入，再進完整編輯器執行原正文/Activity/草稿測試。
 const emptyQuickWrites=writes.length;await click('main .lesson-list .collection-state button');
 await until(()=>visible('dialog.edit-dialog[open] textarea[aria-label="教案標題"]'));assert.equal(await visible('dialog.edit-dialog[open] textarea[aria-label="教案內容"]'),false,'empty state opens title-only course');
 await click('dialog.edit-dialog[open] [aria-label="關閉編輯視窗"]');await confirmChoice();await until(()=>visible('main .lesson-list .collection-state[data-state="empty"]'));assert.equal(writes.length,emptyQuickWrites,'cancel title-only draft makes no writes');
 await click('main .lesson-list .section-heading .secondary');await until(()=>visible('dialog.edit-dialog[open] textarea[aria-label="教案內容"]'));
 console.log('IA_EMPTY_QUICK passed: title-only empty action, cancelled without write, full editor remains accessible');
 const title='textarea[aria-label="教案標題"]';await until(()=>visible(title));await ev(`(()=>{const e=document.querySelector('${title}');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'草稿保留測試');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await until(()=>ev("document.querySelector('textarea[aria-label=\"教案標題\"]').value==='草稿保留測試'"));
 assert.equal(await visible('dialog.edit-dialog[open]'),true,'new lesson must open modal');
 const browserRoute=async(path)=>{await ev(`(()=>{history.pushState({usr:null,key:'smoke-route',idx:(history.state?.idx||0)+1},'',${JSON.stringify(path)});dispatchEvent(new PopStateEvent('popstate',{state:history.state}));})()`);await until(()=>ev(`document.querySelector('main')?.dataset.route===${JSON.stringify(path)}`));};
 // 跨庫搜尋驗證伺服器查詢而非第一頁篩選，逐來源分頁、原始 ID 與帳號，不寫入。
 await browserRoute('/library');await until(()=>visible('[data-library-search] input'));const libraryWrites=writes.length;
 await ev("(()=>{const input=document.querySelector('[data-library-search] input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'IA3跨庫測試');input.dispatchEvent(new Event('input',{bubbles:true}));})()");
 await click('[data-library-search] button[type=submit]');await until(()=>libraryQueries.length===7);
 assert.deepEqual(libraryQueries.map(x=>x.kind).sort(),['film','idea','material','note','reflection','template','worksheet']);
 assert.ok(libraryQueries.every(x=>x.page===1&&x.account===account&&x.tag===null));
 await until(()=>ev("!document.querySelector('[data-library-source=material] [aria-label=下一頁]')?.disabled&&!!document.querySelector('[data-library-source=material] [aria-label=下一頁]')"));
 assert.equal(await ev("document.querySelectorAll('[data-library-source=material] [data-record-id]').length"),30,'first page has 30 records');await click('[data-library-source=material] [aria-label=下一頁]');await until(()=>visible('[data-library-source=material] [data-record-id="'+libraryId+'"]'));
 assert.equal(libraryQueries.filter(x=>x.kind==='material'&&x.page===2).length,1);
 await click('[data-library-source=material] [data-record-id="'+libraryId+'"]');await until(()=>visible('main [data-presentation-assets] .reader-title'));assert.ok(requests.includes('/api/resources/'+libraryId));
 await click('main .page-heading a[href="/library"]');await until(()=>visible('[data-library-source=material] [data-record-id="'+libraryId+'"]'));assert.equal(await ev("document.querySelector('[data-library-search] input').value"),'IA3跨庫測試');
 // 收藏集合由原 API 分頁查詢，不能以第一頁收藏狀態冒充完整集合。
 await ev("(()=>{const s=document.querySelector('[aria-label=素材用途]');s.value='4';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
 await click('[data-library-search] button[type=submit]');await until(()=>libraryQueries.filter(x=>x.favorite==='1'&&x.page===1).length===2);
 assert.deepEqual(libraryQueries.filter(x=>x.favorite==='1'&&x.page===1).map(x=>x.kind).sort(),['film','material']);
 await until(()=>ev("document.querySelectorAll('[data-library-source=material] [data-record-id]').length===30"));
 await click('[data-library-source=material] [aria-label=下一頁]');await until(()=>visible('[data-library-source=material] [data-record-id="'+libraryId+'"]'));assert.equal(libraryQueries.filter(x=>x.favorite==='1'&&x.kind==='material'&&x.page===2).length,1);
 assert.ok(libraryQueries.filter(x=>x.favorite==='1').every(x=>x.account===account&&x.tag===null));assert.equal(writes.length,libraryWrites);
 console.log('IA_LIBRARY_FAVORITES_CLOUD passed: two owner-scoped favorite sources, second-page original ID, zero writes');
 // 新增素材捷徑不可覆蓋另一頁保留的未儲存草稿，也不可在取消後自動重播。
 await browserRoute('/resources');await until(()=>visible('main .lesson-library .collection-list .section-heading .primary'));await click('main .lesson-library .collection-list .section-heading .primary');
 const resourceTitle='dialog[open] textarea[aria-label="教材標題"]';await until(()=>visible(resourceTitle));
 await ev(`(()=>{const e=document.querySelector(${JSON.stringify(resourceTitle)});Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'IA3B保留草稿');e.dispatchEvent(new Event('input',{bubbles:true}));window.__libraryDraft=e;})()`);
 await browserRoute('/library');await until(()=>visible('[data-library-search] [aria-label=新增素材類型]'));
 await ev("document.querySelector('[aria-label=新增素材類型]').value='/resources'");await click('[data-library-search] form:last-child button[type=submit]');
 await until(()=>visible(resourceTitle));assert.equal(await ev(`document.querySelector(${JSON.stringify(resourceTitle)})===window.__libraryDraft&&window.__libraryDraft.value==='IA3B保留草稿'`),true,'standalone request retains exact prior editor and draft');
 await click('dialog[open] [aria-label="關閉編輯視窗"]');await confirmChoice(false);assert.equal(await ev(`document.querySelector(${JSON.stringify(resourceTitle)}).value`),'IA3B保留草稿');
 await click('dialog[open] [aria-label="關閉編輯視窗"]');await confirmChoice();await until(()=>visible('main .linked-create-pending'));
 assert.equal(await visible(resourceTitle),false,'no automatic replay after discard');
 await click('main .linked-create-pending button:first-of-type');await until(()=>visible(resourceTitle));assert.equal(await ev(`document.querySelector(${JSON.stringify(resourceTitle)}).value`),'','explicit standalone action opens blank draft');
 await click('dialog[open] [aria-label="關閉編輯視窗"]');await confirmChoice();await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await ev("delete window.__libraryDraft");assert.equal(writes.length,libraryWrites);
 console.log('IA_LIBRARY_CREATE_GUARD passed: same prior draft, rejected discard, explicit replay, zero writes');

 assert.equal(writes.length,libraryWrites);await browserRoute('/resources');await until(()=>ev("!document.querySelector('[data-library-source]')"));console.log('IA_LIBRARY_CLOUD passed: seven owner-scoped sources, second-page original ID, retained query/page, inactive DOM cleanup, zero writes');

 const presentationWrites=writes.length;await browserRoute('/presentations');await until(()=>visible('main [data-presentation-assets] .collection-state[data-state=empty]'));
 assert.ok(presentationQueries.some(q=>q.kind==='material'&&q.account===account),'authenticated exact presentation tag request');assert.equal(writes.length,presentationWrites);
 assert.equal(await ev("!document.querySelector('[data-demo-presentation],[data-edit-canvas]')"),true);await overflow();
 await browserRoute('/lessons');await until(()=>visible('dialog.edit-dialog[open] textarea[aria-label=教案標題]'));
 console.log('PRESENTATION_PRIVATE_ROUTE_QA passed: authenticated material exactTag, no writes, retired editor absent, existing draft preserved');

 // Inspect real registered event listeners via CDP, not synthetic app counters.
 const listenerCount=async(expression,type)=>{const v=await cdp('Runtime.evaluate',{expression});const objectId=v.result.objectId;assert.ok(objectId,'listener target exists');try{const r=await cdp('DOMDebugger.getEventListeners',{objectId});return r.listeners.filter(l=>l.type===type).length;}finally{await cdp('Runtime.releaseObject',{objectId});}};
 await until(()=>ev("document.querySelector('dialog.edit-dialog select[aria-label=分類]')?.getAttribute('aria-busy')==='false'"));
 // React attaches its own non-delegated toggle listener to <details> even without an onToggle prop.
 // EditorMeta is an equivalent React-rendered <details> with no app toggle subscription.
 const detailsBaseline=await listenerCount("document.querySelector('dialog.edit-dialog .editor-meta')",'toggle');
 assert.equal(detailsBaseline,1,'React details control listener baseline');
 const lifeCounts=async()=>{
  const framework=await listenerCount("document.querySelector('dialog.edit-dialog .editor-meta')",'toggle');
  const menuTotal=await listenerCount("document.querySelector('dialog.edit-dialog .editor-more')",'toggle');
  assert.equal(framework,detailsBaseline,'framework control listener remains stable');
  assert.ok(menuTotal>=framework,'menu retains framework listener');
  return {category:await listenerCount('window','lesson:categories-changed'),notice:await listenerCount('window','lesson:notice'),guard:await listenerCount('window','beforeunload'),menu:menuTotal-framework};
 };
 await click('dialog.edit-dialog[open] .editor-more summary');
 await until(()=>ev("!!document.querySelector('dialog.edit-dialog[open] .editor-more[open]')"));
 await ev("window.dispatchEvent(new CustomEvent('lesson:notice',{detail:{msg:'生命週期通知',kind:'info'}}))");
 await until(()=>visible('dialog.edit-dialog[open] .edit-dialog-notice'));
 const activeListeners=await lifeCounts();assert.deepEqual(activeListeners,{category:1,notice:1,guard:1,menu:1});
 const categoryReads=()=>requests.filter(x=>x==='/api/categories').length;
 const categoryBefore=categoryReads();
 const lessonReadsBefore=requests.filter(x=>x==='/api/lessons').length;
 // Keep the DOM reference in Chromium; Runtime.evaluate(returnByValue) must only return a primitive.
 assert.equal(await ev("(()=>{window.__retainedEditor=document.querySelector('dialog.edit-dialog[open]');return !!window.__retainedEditor;})()"),true,'capture active editor reference');
 await browserRoute('/resources');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await overflow();
 await until(()=>visible('main .lesson-library .empty-lessons'));
 assert.equal(await ev("document.querySelectorAll('main .content > div[hidden] .collection-list').length"),0,'inactive collection nodes are removed even with an unsaved draft');
 assert.equal(await ev("window.__retainedEditor.isConnected&&!window.__retainedEditor.open"),true,'inactive draft editor remains mounted but closed');
 assert.equal(requests.filter(x=>x==='/api/lessons').length,lessonReadsBefore,'inactive lesson page does not start list reads');
 await until(async()=>{const n=await lifeCounts();return n.category===0&&n.notice===0&&n.menu===0&&n.guard===1;});
 const backgroundListeners=await lifeCounts();
 assert.equal(await ev("!window.__retainedEditor.querySelector('.editor-more').open&&!window.__retainedEditor.querySelector('.edit-dialog-notice')"),true,'transient menu and notice cleaned on departure');
 categoryNames=['生命週期測試'];
 await ev("window.dispatchEvent(new Event('lesson:categories-changed'));window.dispatchEvent(new CustomEvent('lesson:notice',{detail:{msg:'背景通知',kind:'info'}}))");
 await wait(500);assert.equal(categoryReads(),categoryBefore,'inactive category select must not refetch on event');
 assert.equal(await ev("!window.__retainedEditor.querySelector('.edit-dialog-notice')"),true,'inactive editor ignores notifications');
 await browserRoute('/lessons');await until(()=>visible('dialog[open] '+title));assert.equal(await ev("document.querySelector('dialog[open] textarea[aria-label=\"教案標題\"]').value"),'草稿保留測試');
 assert.equal(await ev("window.__retainedEditor===document.querySelector('dialog.edit-dialog[open]')"),true,'same draft editor instance restored');await ev("delete window.__retainedEditor");console.log('INACTIVE_DRAFT passed: no inactive list DOM or reads, same editor instance and draft restored');
 await until(()=>ev("Array.from(document.querySelectorAll('dialog.edit-dialog[open] select[aria-label=分類] option')).some(o=>o.value==='生命週期測試')"));
 assert.equal(categoryReads(),categoryBefore+1,'return refreshes missed category changes once');
 const resumedListeners=await lifeCounts();assert.deepEqual(resumedListeners,activeListeners,'one subscription each on resume, no duplicates');
 assert.equal(await ev("!document.querySelector('dialog.edit-dialog[open] .edit-dialog-notice')"),true,'no stale notification on resume');
 console.log('EDITOR_LIFECYCLE_METRICS '+JSON.stringify({frameworkToggleBaseline:detailsBaseline,active:activeListeners,inactive:backgroundListeners,resumed:resumedListeners,inactiveCategoryReads:0,resumeCategoryReads:categoryReads()-categoryBefore}));
 // The Activity boundary encloses only the read-only preview, not the editor or draft guard.
 const previewBody='dialog.edit-dialog[open] textarea[aria-label="教案內容"]';
 const previewSelector='dialog.edit-dialog .editor-body .markdown';
 const sampleMarkdown='## Activity 草稿保留測試';
 await ev(`(()=>{const e=document.querySelector(${JSON.stringify(previewBody)});Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,${JSON.stringify(sampleMarkdown)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await until(()=>ev(`document.querySelector(${JSON.stringify(previewBody)})?.value===${JSON.stringify(sampleMarkdown)}`));
 await click('dialog.edit-dialog[open] [aria-label="切換預覽"]');
 await until(()=>visible(previewSelector));
 assert.equal(await ev("(()=>{const p=document.querySelector('dialog.edit-dialog .editor-body .markdown');window.__activityPreview=p;return !!p?.textContent.includes('Activity 草稿保留測試');})()"),true,'capture rendered preview');
 for(const [w,h] of [[320,640],[768,1024],[1440,900],[390,844]]){
  await size(w,h);await overflow();
  await browserRoute('/resources');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')&&window.__activityPreview.isConnected&&getComputedStyle(window.__activityPreview).display==='none'"));
  assert.equal(await listenerCount('window','beforeunload'),1,'draft guard stays outside Activity');
  await overflow();await browserRoute('/lessons');await until(()=>visible(previewSelector));
  assert.equal(await ev("window.__activityPreview===document.querySelector('dialog.edit-dialog .editor-body .markdown')&&window.__activityPreview.textContent.includes('Activity 草稿保留測試')"),true,'same preview DOM restored');
  await overflow();
 }
 await click('dialog.edit-dialog[open] [aria-label="切換編輯"]');await until(()=>visible(previewBody));
 assert.equal(await ev(`document.querySelector(${JSON.stringify(previewBody)}).value`),sampleMarkdown,'draft body retained after Activity hide/reveal');
 await ev("delete window.__activityPreview");
 console.log('MARKDOWN_ACTIVITY passed: four viewports, preview DOM retained and hidden, draft guard retained, edit mode and content restored');
 // Category GETs are independent reads: editor cleanup and settings unmount cancel only their own request.
 const categorySelector='dialog.edit-dialog[open] select[aria-label="分類"]';
 const categoryEditor='dialog.edit-dialog[open]';
 const categoryOptions=()=>ev(`Array.from(document.querySelectorAll(${JSON.stringify(categorySelector+' option')})).map(o=>o.value)`);
 const categoryReady=()=>ev(`document.querySelector(${JSON.stringify(categorySelector)})?.getAttribute('aria-busy')==='false'&&!document.querySelector(${JSON.stringify(categorySelector)})?.disabled`);
 const showMeta=async()=>{if(!await ev("document.querySelector('dialog.edit-dialog[open] .editor-meta')?.open"))await click(categoryEditor+' .editor-meta summary');await until(()=>visible(categorySelector));};
 const categoryChange=()=>ev("window.dispatchEvent(new Event('lesson:categories-changed'))");
 await until(categoryReady);await showMeta();
 const originalOptions=await categoryOptions();assert.ok(originalOptions.includes('生命週期測試'));
 holdCategories=true;await categoryChange();await until(()=>heldCategoryStarts===1);
 await until(()=>ev(`document.querySelector(${JSON.stringify(categorySelector)})?.getAttribute('aria-busy')==='true'&&document.querySelector(${JSON.stringify(categorySelector)})?.disabled`));
 assert.equal(await visible(categoryEditor+' .resource-control small[role="status"]'),true,'slow category feedback is visible');
 assert.equal(await ev(`!document.querySelector(${JSON.stringify(previewBody)})?.disabled`),true,'slow category GET does not block body editing');
 await overflow();
 await browserRoute('/resources');await until(()=>cancelledCategories===1);await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));
 await browserRoute('/settings');await until(()=>heldCategoryStarts===2);
 await until(()=>ev("document.querySelector('.category-settings')?.getAttribute('aria-busy')==='true'"));
 await browserRoute('/resources');await until(()=>cancelledCategories===2);
 await wait(350);assert.equal(heldCategoryStarts,2,'abandoned category GETs do not retry');
 holdCategories=false;categoryFault=true;
 const failedReadStart=categoryReads();
 await browserRoute('/lessons');await until(()=>visible(categoryEditor));await showMeta();
 await until(()=>visible(categoryEditor+' .resource-control button'));
 assert.equal(categoryReads(),failedReadStart+1,'failed category read does not retry automatically');
 assert.deepEqual(await categoryOptions(),originalOptions,'failed refresh retains old options for display only');
 assert.equal(await ev(`document.querySelector(${JSON.stringify(categorySelector)})?.disabled`),true,'unconfirmed category options are not selectable');
 categoryFault=false;categoryNames=['生命週期測試','重新取得分類'];
 await click(categoryEditor+' .resource-control button');await until(categoryReady);assert.ok((await categoryOptions()).includes('重新取得分類'));
 for(const [w,h] of [[320,640],[390,844],[768,1024],[1440,900]]){await size(w,h);await overflow();assert.equal(await visible(categorySelector),true);assert.equal(await ev(`document.querySelector(${JSON.stringify(previewBody)}).value`),sampleMarkdown,'category cancellation and retry preserve body');}
 await size(390,844);
 console.log('CATEGORY_READ_METRICS '+JSON.stringify({abandoned:heldCategoryStarts,cancelled:cancelledCategories,retries:0,manualRetryRecovered:true,viewports:[320,390,768,1440]}));
 for(const [w,h] of [[320,640],[768,1024],[1440,900]]){await size(w,h);await overflow();}
 await size(390,844);
 const draftValue=()=>ev("document.querySelector('dialog.edit-dialog[open] textarea[aria-label=\"教案標題\"]').value");
 const saveClick=()=>click('dialog.edit-dialog[open] .edit-dialog-actions .primary');
 const editorError=()=>visible('dialog.edit-dialog[open] .lesson-error');
 fault=503;const before=writes.length;await saveClick();await until(editorError);assert.equal(writes.length,before+1,'failed mutation must not retry');assert.equal(await draftValue(),'草稿保留測試');assert.equal(await visible('dialog.edit-dialog[open]'),true);assert.equal(await ev("!document.querySelector('.toast-success')?.textContent.includes('教案已儲存')"),true);
 fault=401;await saveClick();await until(()=>visible('dialog.edit-dialog[open] .connection-banner'));assert.equal(await draftValue(),'草稿保留測試');assert.equal(await ev("document.querySelector('dialog.edit-dialog[open] .connection-banner').textContent.includes('需要重新登入')"),true);
 fault=0;await click('dialog.edit-dialog[open] .connection-banner button');await until(()=>ev("!document.querySelector('dialog.edit-dialog[open] .connection-banner')"));assert.equal(await draftValue(),'草稿保留測試');
 await cdp('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});await until(()=>ev("document.querySelector('dialog.edit-dialog[open] .connection-banner')?.textContent.includes('網路已中斷')"));const offlineWrites=writes.length;await saveClick();await until(editorError);assert.equal(writes.length,offlineWrites);assert.equal(await draftValue(),'草稿保留測試');
 await cdp('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await until(()=>ev("!document.querySelector('dialog.edit-dialog[open] .connection-banner')"));assert.equal(await draftValue(),'草稿保留測試');
 account='b'.repeat(64);const priorWrites=writes.length;await saveClick();await until(()=>ev("document.querySelector('dialog.edit-dialog[open] .connection-banner')?.textContent.includes('登入帳號已變更')"));assert.equal(writes.length,priorWrites,'different account must not reach write handler');assert.equal(await draftValue(),'草稿保留測試');
 await saveClick();await until(editorError);assert.equal(writes.length,priorWrites);await overflow();
 console.log('RELEASE_RECOVERY passed: 503 single write, 401 draft preservation, reconnect, offline protection, account switch write blocked');
 await click('dialog.edit-dialog[open] [aria-label="關閉編輯視窗"]');await confirmChoice();await until(()=>ev("!document.querySelector('dialog.edit-dialog[open]')"));await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/calendar"]');await until(()=>visible('.calendar-grid'));await overflow();
 await click('[aria-label="切換明暗主題"]');await until(()=>ev("document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.themeReveal"));
 // 新文件的導覽與 API 狀態必須就緒後才操作；保留實際點擊及原驗收。
 assert.equal(requests.some(p=>p.startsWith('/api/pptx-analysis/')),false);
 analysisMock=true;account='a'.repeat(64);
 const priorDocument=await ev('performance.timeOrigin');await cdp('Page.navigate',{url});await until(()=>ev('performance.timeOrigin!=='+priorDocument));await until(()=>visible('.analytics-counts'));
 const privatePanel='[data-private-pptx-analysis]';
 const textClick=async(label,scope='main')=>{await until(()=>ev(`Array.from(document.querySelectorAll(${JSON.stringify(scope+' button')})).some(b=>b.textContent.trim()===${JSON.stringify(label)}&&b.getClientRects().length&&!b.disabled)`));await ev(`Array.from(document.querySelectorAll(${JSON.stringify(scope+' button')})).find(b=>b.textContent.trim()===${JSON.stringify(label)}&&b.getClientRects().length&&!b.disabled).click()`);};
 // 私人首頁直接顯示完整簡報統計，不需切換原分類；兩者同時存在。
 await until(()=>visible(privatePanel));await until(()=>ev("document.querySelector('[data-private-pptx-analysis]').textContent.includes('唯一原檔 1')"));
 assert.equal(await visible('.analytics-counts'),true);assert.equal(await visible('.category-stat'),true);
 await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/settings"]');await until(()=>ev("document.querySelector('main')?.dataset.route==='/settings'&&!document.querySelector('main').inert"));await until(()=>visible('main [data-legacy-library]'));await click('main [data-legacy-library]');await until(()=>visible('[data-library-search] input'));
 const search='[data-library-search] input';
 await ev(`(()=>{const e=document.querySelector(${JSON.stringify(search)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'IA3跨庫測試');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await click('[data-library-search] button[type=submit]');await until(()=>ev("!document.querySelector('[data-library-source=material] [aria-label=下一頁]')?.disabled&&!!document.querySelector('[data-library-source=material] [aria-label=下一頁]')"));
 // 私人全文分頁及原教材導流，原素材搜尋仍獨立分頁。
 await until(()=>visible('[data-library-source=pptx] [data-record-id="'+libraryId+'"]'));
 await click('[data-library-source=pptx] [aria-label=下一頁]');
 await until(()=>ev("document.querySelector('[data-library-source=pptx] .row-title')?.textContent==='第 2 頁'"));
 // 原本第二頁素材導流驗收仍保留，不以新增全文搜尋取代。
 await click('[data-library-source=material] [aria-label=下一頁]');await until(()=>visible('[data-library-source=material] [data-record-id="'+libraryId+'"]'));await click('[data-library-source=material] [data-record-id="'+libraryId+'"]');
 await until(()=>visible(privatePanel));
 console.log('PRIVATE_PPTX_SEARCH_UI passed: explicit capability, second-page hit, exact original ID; original material navigation retained');
 await until(()=>visible(privatePanel));await textClick('分析原檔',privatePanel);
 await until(()=>ev("document.querySelector('[data-private-pptx-analysis]').textContent.includes('失敗（1/3）')"));await textClick('重試分析',privatePanel);
 await until(()=>ev("document.querySelector('[data-private-pptx-analysis]').textContent.includes('已分析（2/3）')"));await textClick('建立分類證據',privatePanel);
 await until(()=>ev("document.querySelector('[data-private-pptx-analysis]').textContent.includes('測試原檔.pptx 第2頁')"));await textClick('確認分類',privatePanel);
 await until(()=>ev("document.querySelector('[data-private-pptx-analysis]').textContent.includes('已確認')"));
 for(const [w,h] of [[320,640],[390,844],[600,900],[768,1024],[1440,900]]){await size(w,h);await overflow();}
 // 另外從全文命中列點擊，保留前段原素材第二頁導流與確認驗收。
 await size(390,844);await click('[aria-label="開啟導覽"]');await click('.sidebar a[href="/settings"]');await until(()=>ev("document.querySelector('main')?.dataset.route==='/settings'&&!document.querySelector('main').inert"));await until(()=>visible('main [data-legacy-library]'));await click('main [data-legacy-library]');await until(()=>visible('[data-library-search] input'));
 await ev(`(()=>{const e=document.querySelector(${JSON.stringify(search)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'IA3跨庫測試');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await click('[data-library-search] button[type=submit]');await until(()=>visible('[data-library-source=pptx] [data-record-id="'+libraryId+'"]'));
 await click('[data-library-source=pptx] [data-record-id="'+libraryId+'"]');
 await until(()=>ev("document.querySelector('[data-private-pptx-analysis]')?.textContent.includes('已確認')"));
 console.log('PRIVATE_PPTX_SEARCH_NAV passed: clicked exact original and retained teacher review');
 console.log('PRIVATE_PPTX_ANALYSIS_UI passed: explicit mock capability, live summary, exact source, failed retry, evidence, teacher confirmation, five widths');
 assert.deepEqual(nativeDialogs,[],'no native application dialogs');console.log('LESSON_BROWSER_SMOKE passed: mobile note, lazy requests, draft retention, 320/390/768/1440 overflow, calendar, dark theme');
 }
}finally{releaseLibrary();releaseEntries();releaseFonts();ws?.close();chrome.kill();await new Promise(r=>server.close(r));await wait(300);try{rmSync(profile,{recursive:true,force:true});}catch{}}
