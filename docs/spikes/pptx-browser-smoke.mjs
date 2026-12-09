import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {crossOriginRenderer} from './cross-origin-renderer.mjs';
import {screenRenderCandidate} from './render-candidate.mjs';
const root=fileURLToPath(new URL('.',import.meta.url)),profile=mkdtempSync(join(tmpdir(),'pptx-spike-'));
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation'};
const requests=[],rendererRequests=[];let rendererOrigin='',rendererDoc,candidateDoc,corruptFixture=false,holdFixture=false,heldRequests=0,cancelledRequests=0;
const candidateNames=['candidate-wide','candidate-classic'],longNames=['candidate-long-wide','candidate-long-classic'];
const candidateBytes=new Map([...candidateNames,...longNames].map(n=>[n,readFileSync(join(root,'fixtures',n+'.pptx'))]));
const candidateHashes=Object.fromEntries([...candidateNames,...longNames].map(n=>[n,createHash('sha256').update(candidateBytes.get(n)).digest('hex')]));
let candidateMode='normal',candidateScreened=0,candidateDenied=0,candidateCancelled=0,candidateHeld=0;
const candidateRoute=/^\/fixtures\/(candidate-wide|candidate-classic|candidate-long-wide|candidate-long-classic)\.pptx$/;
const server=createServer(async(req,res)=>{requests.push(req.url);try{
 const candidateMatch=req.url.match(candidateRoute);
 if(candidateMatch){
  if(req.method!=='GET'){res.writeHead(405);return res.end();}
  const controller=new AbortController(),closed=()=>{if(!res.writableEnded)controller.abort();};
  res.once('close',closed);
  try{
   const name=candidateMatch[1],bytes=new Uint8Array(candidateBytes.get(name)),mode=candidateMode;
   if(mode==='hold'){
    candidateHeld++;
    await new Promise(resolve=>{if(controller.signal.aborted)return resolve();controller.signal.addEventListener('abort',resolve,{once:true});});
    controller.signal.throwIfAborted();
   }
   // Deliberately test a policy rejection without passing the rejected bytes to the client.
   const input=mode==='reject'?new Uint8Array(readFileSync(join(root,'fixtures','zh-teaching.pptx'))):bytes;
   const long=longNames.includes(name);
   const report=await screenRenderCandidate(input,{signal:controller.signal,longSynthetic:long});
   if(report.sha256!==candidateHashes[name]||report.slides!==(long?12:3)||report.aspect!==(name.endsWith('-wide')?'16:9':'4:3')||report.renderingAuthorized!==false)throw Error('candidate contract');
   controller.signal.throwIfAborted();candidateScreened++;
   console.log('CANDIDATE_QA_SCREENED',name,mode,report.bytes,report.aspect,report.slides);
   // Only the transport-negative test mutates the already screened bytes.
   if(mode==='corrupt')bytes[bytes.length-1]^=1;
   res.writeHead(200,{'Content-Type':types['.pptx'],'Content-Length':bytes.length,'Cache-Control':'no-store'});res.end(bytes);
  }catch(e){
   if(controller.signal.aborted){candidateCancelled++;return;}
   console.log('CANDIDATE_QA_REJECT',candidateMatch[1],candidateMode,typeof e?.message==='string'&&/^render_candidate_[a-z_]+$/.test(e.message)?e.message:'screen_or_contract');
   candidateDenied++;res.writeHead(415,{'Cache-Control':'no-store'});res.end();
  }finally{res.removeListener('close',closed);}
  return;
 }
 if(req.url==='/react-reader.html'||req.url==='/candidate-reader.html'||req.url==='/long-reader.html'){
  const candidate=req.url==='/candidate-reader.html',long=req.url==='/long-reader.html';
  const hashes=candidate||long?Object.fromEntries((long?longNames:candidateNames).map(n=>[n,candidateHashes[n]])):Object.fromEntries(['zh-teaching','zh-teaching-4x3'].map(n=>[n,createHash('sha256').update(readFileSync(join(root,'fixtures',n+'.pptx'))).digest('hex')]));
  const policy="default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-src "+rendererOrigin+"; img-src data:; base-uri 'none'; form-action 'none'";
  res.writeHead(200,{'Content-Type':'text/html','Content-Security-Policy':policy,'Cache-Control':'no-store'});
  return res.end('<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>React reader QA</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/vendor/react-reader.css"></head><body><div id="root" data-renderer="'+rendererOrigin+'/renderer.html" data-candidate="'+String(candidate)+'" data-long="'+String(long)+'" data-fixtures=\''+JSON.stringify(hashes)+'\'></div><script type="module" src="/vendor/react-reader.js"></script></body></html>');
 }
 if(req.url.split('?')[0]==='/cross-origin-player.html'){
  const html=readFileSync(join(root,'isolated-player.html'),'utf8').replace("frame-src 'self'","frame-src "+rendererOrigin).replace('id="frameHost"','id="frameHost" data-renderer-url="'+rendererOrigin+'/renderer.html"');
  res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return res.end(html);
 }
 if(holdFixture&&req.url==='/fixtures/zh-teaching.pptx'){
  heldRequests++;const timer=setTimeout(()=>{if(!res.destroyed){res.writeHead(503);res.end();}},10000);
  res.on('close',()=>{clearTimeout(timer);if(!res.writableEnded)cancelledRequests++;});return;
 }
 if(corruptFixture&&req.url==='/fixtures/zh-teaching.pptx'){const bytes=readFileSync(join(root,'fixtures/zh-teaching.pptx'));bytes[bytes.length-1]^=1;res.writeHead(200,{'Content-Type':types['.pptx']});return res.end(bytes);}
 const path=resolve(root, '.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(resolve(root)+sep)||!types[extname(path)])throw Error('not found');const bytes=readFileSync(path);res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-store'});res.end(bytes);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const renderer=createServer((req,res)=>{
 rendererRequests.push({path:req.url,cookie:!!req.headers.cookie,referer:!!req.headers.referer});
 if(req.url!=='/renderer.html'){res.writeHead(404);return res.end();}
 const doc=candidateDoc||rendererDoc;res.writeHead(200,doc.headers);res.end(doc.html);
});
await new Promise(r=>renderer.listen(0,'127.0.0.1',r));
rendererOrigin='http://127.0.0.1:'+renderer.address().port;
rendererDoc=crossOriginRenderer({script:readFileSync(join(root,'vendor/isolated-child.js'),'utf8'),css:readFileSync(join(root,'vendor/pptxjs.css'),'utf8'),parentOrigin:origin,rendererOrigin,local:true,hashes:['zh-teaching','zh-teaching-4x3'].map(n=>createHash('sha256').update(readFileSync(join(root,'fixtures',n+'.pptx'))).digest('hex'))});
// Untrusted parent is a third local origin, not a production host.
const untrusted=createServer((req,res)=>{
 if(req.url!=='/wrong-parent.html'){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end('<!doctype html><html><head><title>Untrusted synthetic parent</title><link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%201%201%27%3E%3C%2Fsvg%3E"></head><body></body></html>');
});
await new Promise(r=>untrusted.listen(0,'127.0.0.1',r));
const untrustedOrigin='http://127.0.0.1:'+untrusted.address().port;
const evidence=join(root,'evidence');mkdirSync(evidence,{recursive:true});
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let preview,ws,seq=0;const pending=new Map(),external=[],errors=[],securityLogs=[];
const until=async(f,ms=30000,label='browser condition')=>{const end=Date.now()+ms;while(Date.now()<end){if(await f())return;await new Promise(r=>setTimeout(r,100));}throw Error('browser timeout: '+label);};
try{
 const portFile=join(profile,'DevToolsActivePort');await until(()=>existsSync(portFile));
 const port=readFileSync(portFile,'utf8').split('\n')[0];
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Network.requestWillBeSent'){const url=m.params.request.url;if(/^https?:/.test(url)&&!url.startsWith(origin+'/')&&url!==rendererOrigin+'/renderer.html'&&url!==untrustedOrigin+'/wrong-parent.html'&&!(preview&&[preview.parentOrigin+'/',preview.parentOrigin+'/vendor/react-reader.js',preview.parentOrigin+'/vendor/react-reader.css',...longNames.map(n=>preview.parentOrigin+'/fixtures/'+n+'.pptx'),preview.rendererOrigin+'/renderer.html'].includes(url)))external.push(url);}if(m.method==='Log.entryAdded'&&m.params.entry.source==='security')securityLogs.push(m.params.entry.text);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='warning'&&['SYNTHETIC_CHILD_FAILURE','SYNTHETIC_READER_FAILURE'].includes(m.params.args[0]?.value))console.log('READER_PHASE',m.params.args[0].value,m.params.args[1]?.value);if(m.id&&pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(JSON.stringify(m.error))):r(m.result);}};
 const cdp=(method,params={})=>new Promise((r,j)=>{const id=++seq;pending.set(id,[r,j]);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const capture=async(name)=>{const result=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(join(evidence,name+'.png'),Buffer.from(result.data,'base64'));};
 const readGeometry=()=>ev("(()=>{const w=document.querySelector('#slides .pptxjs-slide-wrap:not([hidden])');if(!w)return null;const r=w.getBoundingClientRect(),h=(document.fullscreenElement||document.querySelector('#slides')).getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom,hostLeft:h.left,hostRight:h.right,hostTop:h.top,hostBottom:h.bottom};})()");
 const fits=(r,expected)=>!!r&&r.width>0&&r.height>0&&Math.abs(r.width/r.height-expected)<0.02&&r.left>=r.hostLeft-2&&r.right<=r.hostRight+2&&r.top>=r.hostTop-2&&r.bottom<=r.hostBottom+2;
 const geometry=async(expected,label='stage geometry')=>{let rect;try{await until(async()=>{rect=await readGeometry();return fits(rect,expected);},2000,label);}catch{throw Error(label+': '+JSON.stringify(rect));}assert.ok(fits(rect,expected),'slide fits stage');return rect;};
 const clickAt=async(selector)=>{const point=await ev("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");assert.ok(point,'control exists: '+selector);await cdp('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});};
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Runtime.enable');await cdp('Log.enable');
 for(const [width,height,fixture] of [[1280,800,'zh-teaching'],[1280,800,'zh-teaching-4x3'],[390,844,'zh-teaching'],[390,844,'zh-teaching-4x3']]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await cdp('Page.navigate',{url:origin+'/pptx-viewer.html?fixture='+fixture});
  await until(()=>ev("document.readyState==='complete'&&!!document.querySelector('#load')&&location.search.includes("+JSON.stringify(fixture)+")"));
  if(width===1280&&fixture==='zh-teaching'){
   const normal=await ev("(async()=>{const {verifySyntheticOpc}=await import('./pptx-opc.mjs');const r=await fetch('./fixtures/zh-teaching.pptx');if(!r.ok)throw Error('missing positive fixture');return verifySyntheticOpc(new Uint8Array(await r.arrayBuffer()));})()");
   assert.ok(normal.entries>0&&normal.relationships>0,'normal OPC with printer metadata accepted');
   const results=await ev("(async()=>{const {verifySyntheticOpc}=await import('./pptx-opc.mjs');const results={};for(const name of ['reject-external','reject-dtd','reject-macro-type','reject-missing-target','reject-unrelated-bin','reject-printer-type','reject-printer-relationship']){const r=await fetch('./fixtures/'+name+'.pptx');if(!r.ok)throw Error('missing negative fixture '+name);try{await verifySyntheticOpc(new Uint8Array(await r.arrayBuffer()));results[name]='accepted';}catch(e){results[name]=e.message;}}return results;})()");
   assert.deepEqual(results,{'reject-external':'pptx_opc_relationship_policy','reject-dtd':'pptx_opc_declaration','reject-macro-type':'pptx_opc_active_type','reject-missing-target':'pptx_opc_missing_target','reject-unrelated-bin':'pptx_opc_active_part','reject-printer-type':'pptx_opc_printer_type','reject-printer-relationship':'pptx_opc_printer_relationship'});
   console.log('OPC negative fixtures rejected before renderer',JSON.stringify(results));
  }
  const start=Date.now();await ev("document.querySelector('#load').click()");
  await until(()=>ev("document.querySelector('#status')?.textContent.startsWith('已載入 3 頁')"));
  assert.equal(await ev("document.querySelector('#slides').textContent.includes('現代詩的意象')"),true,'Chinese title in renderer DOM');
  assert.equal(await ev("document.documentElement.scrollWidth<=innerWidth+1"),true,'no horizontal overflow');
  assert.equal(await ev("document.querySelectorAll('input[type=file], [contenteditable=true]').length"),0);
  assert.equal(await ev("document.querySelector('#slides').dataset.slideCount"),'3');
  const expected=fixture.endsWith('4x3')?4/3:16/9, label=fixture+'-'+width+'x'+height;
  await ev("document.fonts.ready.then(()=>true)");
  const firstRect=await geometry(expected);await capture(label+'-slide1');writeFileSync(join(evidence,label+'-slide1.json'),JSON.stringify(firstRect));
  if(width===1280&&fixture==='zh-teaching'){
   for(let cycle=0;cycle<3;cycle++){
    await clickAt('#slides .pptxjs-fs-btn');
    await until(()=>ev("document.fullscreenElement?.classList.contains('pptxjs-viewer')===true"),10000,'native fullscreen entry');
    await geometry(expected,'fullscreen geometry cycle '+cycle);
    if(cycle===0)await capture(label+'-fullscreen');
    await ev("document.exitFullscreen().then(()=>true)");
    await until(()=>ev("document.fullscreenElement===null"),10000,'native fullscreen exit');
    await geometry(expected,'restored geometry cycle '+cycle);
    assert.equal(await ev("document.querySelector('#slides').dataset.slideIndex"),'0','exit preserves slide');
   }
   await capture(label+'-fullscreen-restored');
  }
  const key=async(key,code,n)=>{await cdp('Input.dispatchKeyEvent',{type:'rawKeyDown',key,code,windowsVirtualKeyCode:n});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n});};
  await ev("document.querySelector('#slides').focus()");
  assert.equal(await ev("document.activeElement.id"),'slides','keyboard host focus');
  await key('ArrowRight','ArrowRight',39);
  await until(()=>ev("document.querySelector('#slides').dataset.slideIndex==='1'"),30000,'navigate to second slide');
  await until(()=>ev("Array.from(document.querySelectorAll('#slides img')).some(x=>x.complete&&x.naturalWidth>0&&x.getBoundingClientRect().width>0)"),30000,'embedded PNG decoded');
  await geometry(expected);await capture(label+'-slide2');
  await key('ArrowRight','ArrowRight',39);
  await until(()=>ev("document.querySelector('#slides').dataset.slideIndex==='2'"),30000,'navigate to third slide');
  await geometry(expected);await capture(label+'-slide3');
  await key('ArrowRight','ArrowRight',39);
  assert.equal(await ev("document.querySelector('#slides').dataset.slideIndex"),'2','last slide boundary');
  await key('ArrowLeft','ArrowLeft',37);
  await until(()=>ev("document.querySelector('#slides').dataset.slideIndex==='1'"),30000,'navigate to second slide');
  await ev("document.querySelector('#reset').click()");assert.equal(await ev("document.querySelector('#slides').childElementCount"),0);
  const totalMs=Date.now()-start;
  const reloadStart=Date.now();
  await ev("document.querySelector('#load').click()");
  await until(()=>ev("document.querySelector('#status')?.textContent.startsWith('已載入 3 頁')"));
  assert.equal(await ev("document.querySelector('#slides').dataset.slideIndex"),'0');
  await ev("document.querySelector('#reset').click()");
  console.log(JSON.stringify({fixture,width,height,loadNavigateClearMs:totalMs,reloadMs:Date.now()-reloadStart}));
 }
 // Opaque sandbox regression, separate from the existing direct viewer tests.
 const isolatedGeometry=async(expected,label)=>{
  let snapshot;await until(async()=>{
   snapshot=await ev("(()=>{const h=document.querySelector('#frameHost'),f=h.querySelector('iframe');if(!f||!h.dataset.geometry)return null;const b=f.getBoundingClientRect();return {fits:h.dataset.fits==='true',frame:{width:b.width,height:b.height},...JSON.parse(h.dataset.geometry)};})()");
   if(!snapshot||!snapshot.fits)return false;
   const {frame,viewport,slide}=snapshot;
   return Math.abs(frame.width-viewport.width)<=2&&Math.abs(frame.height-viewport.height)<=2&&Math.abs(slide.width/slide.height-expected)<.02&&slide.width<=frame.width+2&&slide.height<=frame.height+2;
  },3000,label);
  console.log('ISOLATED_GEOMETRY',label,JSON.stringify(snapshot));return snapshot;
 };
 const pressKey=async(key,code,n)=>{await cdp('Input.dispatchKeyEvent',{type:'rawKeyDown',key,code,windowsVirtualKeyCode:n});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n});};
 const tapAt=async(selector)=>{const point=await ev("(()=>{const r=document.querySelector("+JSON.stringify(selector)+").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 for(const [width,height,fixture] of [[1280,800,'zh-teaching'],[390,844,'zh-teaching-4x3']]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await cdp('Page.navigate',{url:origin+'/isolated-player.html?fixture='+fixture});
  await until(()=>ev("document.readyState==='complete'&&!!document.querySelector('#open')&&location.search.includes("+JSON.stringify(fixture)+")"));
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:width<600,maxTouchPoints:1});
  const expected=fixture.endsWith('4x3')?4/3:16/9,activate=width<600?tapAt:clickAt;
  for(let cycle=0;cycle<2;cycle++){
   await activate('#open');
   await until(()=>ev("document.querySelector('#frameHost').dataset.probes==='blocked'&&document.querySelector('#frameHost').dataset.fits==='true'"),15000,'opaque sandbox playback and security probes');
   assert.equal(await ev("document.querySelector('#frameHost').dataset.slideCount"),'3');
   assert.equal(await ev("document.querySelector('iframe').getAttribute('sandbox')"),'allow-scripts');
   assert.equal(await ev("document.querySelector('iframe').contentDocument===null"),true,'parent cannot read opaque frame');
   assert.equal(await ev("document.querySelector('#prev').disabled"),true,'starts at first page');
   await isolatedGeometry(expected,'initial '+width);
   if(width===1280){
    await clickAt('iframe');
    await until(()=>ev("document.activeElement===document.querySelector('iframe')"),3000,'child focus');
    await pressKey('ArrowRight','ArrowRight',39);
    await until(()=>ev("document.querySelector('#page').textContent==='2 / 3'"),3000,'child keyboard next');
    await pressKey('ArrowLeft','ArrowLeft',37);
    await until(()=>ev("document.querySelector('#page').textContent==='1 / 3'"),3000,'child keyboard previous');
   }
   await activate('#next');
   await until(()=>ev("document.querySelector('#page').textContent==='2 / 3'&&!document.querySelector('#next').disabled"),3000,'parent navigation acknowledged');
   await activate('#next');
   await until(()=>ev("document.querySelector('#page').textContent==='3 / 3'&&!document.querySelector('#prev').disabled"),3000,'last slide acknowledged');
   assert.equal(await ev("document.querySelector('#next').disabled"),true);
   await activate('#prev');
   await until(()=>ev("document.querySelector('#page').textContent==='2 / 3'&&!document.querySelector('#prev').disabled"),3000,'previous slide acknowledged');
   if(width===1280&&cycle===0){
    await clickAt('#full');
    await until(()=>ev("document.fullscreenElement?.id==='player'"),10000,'sandbox host fullscreen');
    await isolatedGeometry(expected,'fullscreen');
    await capture('isolated-fullscreen');
    await clickAt('#full');
    await until(()=>ev("document.fullscreenElement===null"),10000,'sandbox host fullscreen exit');
    assert.equal(await ev("document.querySelector('#page').textContent"),'2 / 3');
    await isolatedGeometry(expected,'restored');
   }
   assert.equal(await ev("document.documentElement.scrollWidth<=innerWidth+1"),true,'isolated parent no horizontal overflow');
   await isolatedGeometry(expected,'second slide '+width);
   if(cycle===0)await capture('isolated-synthetic-player-'+width);
   await activate('#close');
   assert.equal(await ev("document.querySelectorAll('iframe').length"),0);
   assert.equal(await ev("document.querySelector('#page').textContent"),'—');
  }
 }
 await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});
 for(const [width,height,fixture] of [[1280,800,'zh-teaching'],[390,844,'zh-teaching-4x3']]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await cdp('Page.navigate',{url:origin+'/cross-origin-player.html?fixture='+fixture});
  await until(()=>ev("document.readyState==='complete'&&location.pathname==='/cross-origin-player.html'&&location.search.includes("+JSON.stringify(fixture)+")&&!!document.querySelector('#open')"));
  await clickAt('#open');
  await until(()=>ev("document.querySelector('#frameHost').dataset.probes==='blocked'&&document.querySelector('#frameHost').dataset.fits==='true'"),15000,'separate origin playback');
  assert.equal(await ev("new URL(document.querySelector('iframe').src).origin!==location.origin&&document.querySelector('iframe').contentDocument===null"),true);
  await isolatedGeometry(fixture.endsWith('4x3')?4/3:16/9,'cross origin '+width);
  await clickAt('#next');await until(()=>ev("document.querySelector('#page').textContent==='2 / 3'&&!document.querySelector('#next').disabled"),3000,'cross origin navigation');
  await capture('cross-origin-player-'+width);
  await clickAt('#close');assert.equal(await ev("document.querySelectorAll('iframe').length"),0);
 }
 // A changed file must be rejected and the frame/port disposed, then the same UI can reopen.
 corruptFixture=true;
 await cdp('Page.navigate',{url:origin+'/cross-origin-player.html?fixture=zh-teaching'});
 await until(()=>ev("document.readyState==='complete'&&location.search==='?fixture=zh-teaching'&&!!document.querySelector('#open')"));
 await clickAt('#open');
 await until(()=>ev("document.querySelector('#result').textContent.includes('失敗')&&!document.querySelector('iframe')"),15000,'wrong synthetic SHA denied');
 assert.equal(await ev("document.querySelector('#page').textContent==='—'&&!document.querySelector('#open').disabled"),true);
 corruptFixture=false;await clickAt('#open');
 await until(()=>ev("document.querySelector('#frameHost').dataset.probes==='blocked'"),15000,'retry after rejected bytes');
 await clickAt('#close');
 // Direct trusted-parent protocol tests use a real child, bypassing UI only for QA.
 await cdp('Page.navigate',{url:origin+'/cross-origin-player.html?fixture=protocol'});
 await until(()=>ev("document.readyState==='complete'&&location.search==='?fixture=protocol'&&!!document.querySelector('#frameHost')"));
 const protocol=await ev(`(async()=>{
  const data=await (await fetch('/fixtures/zh-teaching.pptx')).arrayBuffer();
  const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.referrerPolicy='no-referrer';
  f.src=${JSON.stringify(rendererOrigin+'/renderer.html')};
  const ready=new Promise(r=>f.addEventListener('load',r,{once:true}));document.querySelector('#frameHost').append(f);await ready;
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const bad=new MessageChannel();let ignored=0;bad.port1.onmessage=()=>ignored++;
  const copy=data.slice(0);f.contentWindow.postMessage({v:99,type:'load-synthetic',data:copy},'*',[bad.port2,copy]);
  await pause(250);bad.port1.close();
  const channel=new MessageChannel(),reports=[];channel.port1.onmessage=e=>reports.push(e.data);
  const waitFor=async(fn)=>{const end=performance.now()+10000;while(performance.now()<end){const v=reports.find(fn);if(v)return v;await pause(50);}throw Error('protocol response timeout');};
  try{
   f.contentWindow.postMessage({v:1,type:'load-synthetic',data},'*',[channel.port2,data]);
   const loaded=await waitFor(m=>m.type==='loaded');
   channel.port1.postMessage({v:1,type:'navigate',seq:1,index:2});
   const ack=await waitFor(m=>m.type==='navigated');
   channel.port1.postMessage({v:1,type:'navigate',seq:1,index:0});
   const error=await waitFor(m=>m.type==='error');
   return {ignored,loaded:loaded.count,ack,error};
  }finally{channel.port1.close();f.remove();}
 })()`);
 assert.deepEqual(protocol,{ignored:0,loaded:3,ack:{v:1,type:'navigated',seq:1,index:2},error:{v:1,type:'error'}});
 const validBytes=readFileSync(join(root,'fixtures/zh-teaching.pptx')).toString('base64');
 await cdp('Page.navigate',{url:untrustedOrigin+'/wrong-parent.html'});
 await until(()=>ev("document.readyState==='complete'&&location.pathname==='/wrong-parent.html'"));
 await ev(`(()=>{window.__foreignReports=[];const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.referrerPolicy='no-referrer';
  f.src=${JSON.stringify(rendererOrigin+'/renderer.html')};
  f.addEventListener('load',()=>{const channel=new MessageChannel();window.__foreignPort=channel.port1;channel.port1.onmessage=e=>window.__foreignReports.push(e.data);
   const data=Uint8Array.from(atob(${JSON.stringify(validBytes)}),c=>c.charCodeAt(0)).buffer;
   f.contentWindow.postMessage({v:1,type:'load-synthetic',data},'*',[channel.port2,data]);
  },{once:true});document.body.append(f);return true;})()`);
 await until(()=>securityLogs.some(t=>t.includes('frame-ancestors')&&t.includes(origin)&&/violat|block|refus/i.test(t)),10000,'browser frame-ancestors denial');
 await new Promise(r=>setTimeout(r,500));
 assert.equal(await ev("window.__foreignReports.length"),0);
 await ev("(()=>{window.__foreignPort?.close();document.querySelector('iframe').remove();})()");
 console.log('CROSS_ORIGIN_PROTOCOL passed: wrong version ignored, sequence replay rejected, browser CSP denied third origin');
 assert.equal(rendererRequests.length,6,'only renderer document requests before React reader');
 await cdp('Page.navigate',{url:origin+'/react-reader.html'});
 await until(()=>ev("location.pathname==='/react-reader.html'&&!!document.querySelector('#open-wide')"));
 const dialog='.synthetic-reader[open]',stage=dialog+' .synthetic-reader-stage';
 const reactGeometry=async(expected,label)=>{
  let r;await until(async()=>{
   r=await ev("(()=>{const s=document.querySelector('.synthetic-reader-stage'),f=s?.querySelector('iframe');if(!f||!s.dataset.geometry)return null;const g=JSON.parse(s.dataset.geometry),b=f.getBoundingClientRect(),h=s.getBoundingClientRect();return {fits:s.dataset.fits==='true',width:b.width,height:b.height,centerGap:Math.abs((b.top+b.bottom-h.top-h.bottom)/2),...g};})()");
   return r&&r.fits&&r.centerGap<=2&&Math.abs(r.width-r.viewport.width)<=2&&Math.abs(r.height-r.viewport.height)<=2&&Math.abs(r.slide.width/r.slide.height-expected)<.02&&r.slide.width<=r.width+2&&r.slide.height<=r.height+2;
  },3000,label);console.log('REACT_READER_GEOMETRY',label,JSON.stringify(r));
 };
 for(const [w,h,button] of [[1280,800,'#open-wide'],[390,844,'#open-classic'],[320,640,'#open-wide'],[768,1024,'#open-classic']]){
  await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
  const expected=button==='#open-wide'?16/9:4/3,activate=w<600?tapAt:clickAt;
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:w<600});
  await activate(button);
  await until(()=>ev("document.querySelector('.synthetic-reader-stage')?.dataset.fits==='true'"),15000,'React player fit');
  assert.equal(await ev("document.querySelector('iframe').contentDocument===null"),true);
  await reactGeometry(expected,'initial '+w);
  if(w<600)assert.equal(await ev("document.querySelector('.synthetic-reader').getBoundingClientRect().height<=innerWidth/"+expected+"+150"),true,'compact portrait dialog');
  assert.equal(await ev("document.querySelector('.synthetic-reader-page').textContent"),'1 / 3');
  assert.equal(await ev("document.querySelector('.synthetic-reader').scrollWidth<=document.querySelector('.synthetic-reader').clientWidth+1&&document.querySelector('.synthetic-reader').scrollHeight<=document.querySelector('.synthetic-reader').clientHeight+1"),true);
  await activate(dialog+' [aria-label="下一頁"]');
  await until(()=>ev("document.querySelector('.synthetic-reader-page')?.textContent==='2 / 3'&&!document.querySelector('[aria-label=下一頁]').disabled"),3000,'React navigation');
  if(w===1280){
   // Focus the parent stage, exercise real keys, then the embedded renderer's own key handler.
   await ev("document.querySelector('.synthetic-reader-stage').focus()");
   await pressKey('ArrowLeft','ArrowLeft',37);
   await until(()=>ev("document.querySelector('.synthetic-reader-page')?.textContent==='1 / 3'&&!document.querySelector('[aria-label=下一頁]').disabled"));
   await clickAt(stage+' iframe');await until(()=>ev("document.activeElement?.tagName==='IFRAME'"));
   await pressKey('ArrowRight','ArrowRight',39);
   await until(()=>ev("document.querySelector('.synthetic-reader-page')?.textContent==='2 / 3'"));
   await clickAt(dialog+' [aria-label="全螢幕"]');await until(()=>ev("document.fullscreenElement?.className==='synthetic-reader-surface'"),10000,'React fullscreen');
   await reactGeometry(expected,'fullscreen');await capture('react-reader-fullscreen');await clickAt(dialog+' [aria-label="退出全螢幕"]');await until(()=>ev('document.fullscreenElement===null'));
   assert.equal(await ev("document.querySelector('.synthetic-reader-page').textContent"),'2 / 3');
   await reactGeometry(expected,'restored');
  }
  await capture('react-reader-'+w);
  await activate(dialog+' [aria-label="關閉簡報"]');
  await until(()=>ev("!document.querySelector('.synthetic-reader')&&!document.querySelector('iframe')"));
 }
 await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});
 // Closing while a bounded fetch is pending must abort and never mount a late frame.
 holdFixture=true;await clickAt('#open-wide');await until(()=>heldRequests===1);
 await clickAt(dialog+' [aria-label="關閉簡報"]');await until(()=>cancelledRequests===1);
 assert.equal(await ev("document.querySelectorAll('iframe').length"),0);holdFixture=false;
 // Parent-side hash rejects modified synthetic bytes before any frame is mounted.
 corruptFixture=true;await clickAt('#open-wide');
 await until(()=>ev("document.querySelector('.synthetic-reader [role=alert]')?.textContent.includes('無法安全載入')"));
 assert.equal(await ev("document.querySelectorAll('iframe').length"),0);
 corruptFixture=false;await clickAt(dialog+' [role=alert] button');
 await until(()=>ev("document.querySelector('.synthetic-reader-stage')?.dataset.fits==='true'"),15000,'React retry');
 await clickAt(dialog+' [aria-label="關閉簡報"]');
 await until(()=>ev("!document.querySelector('iframe')"));
 assert.equal(rendererRequests.length,11,'only five additional legitimate React frames');
 console.log('REACT_PPTX_READER passed: four viewports, touch/keyboard, geometry/fullscreen, abort, parent-side hash, retry and dispose');
 // A separate local-only phase binds the renderer to exactly the two screened candidate hashes.
 // The packaged example artifact and TLS QA keep the original pair; no runtime user file selection.
 candidateDoc=crossOriginRenderer({script:readFileSync(join(root,'vendor/isolated-child.js'),'utf8'),css:readFileSync(join(root,'vendor/pptxjs.css'),'utf8'),parentOrigin:origin,rendererOrigin,local:true,hashes:candidateNames.map(n=>candidateHashes[n])});
 await cdp('Page.navigate',{url:origin+'/candidate-reader.html'});
 await until(()=>ev("location.pathname==='/candidate-reader.html'&&!!document.querySelector('#open-wide')"));
 const beforeCandidates=rendererRequests.length;
 for(const [w,h,button,ratio] of [[1280,800,'#open-wide',16/9],[390,844,'#open-classic',4/3]]){
  await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:w<600});
  const activate=w<600?tapAt:clickAt;
  await activate(button);
  await until(async()=>{
   const result=await ev("({phase:document.querySelector('.synthetic-reader-stage')?.dataset.phase,fits:document.querySelector('.synthetic-reader-stage')?.dataset.fits})");
   if(result.phase==='error')throw Error('screened candidate failed: '+JSON.stringify({width:w,screened:candidateScreened,denied:candidateDenied,frames:rendererRequests.length-beforeCandidates}));
   return result.fits==='true';
  },15000,'screened candidate rendered');
  await reactGeometry(ratio,'candidate '+w);
  assert.equal(await ev("document.querySelector('.synthetic-reader-page').textContent"),'1 / 3');
  for(let page=1;page<=3;page++){
   await until(()=>ev("document.querySelector('.synthetic-reader-page')?.textContent==="+JSON.stringify(page+' / 3')+"&&document.querySelector('.synthetic-reader-stage')?.dataset.fits==='true'"),3000,'candidate page '+page);
   await reactGeometry(ratio,'candidate '+w+' page '+page);
   // Wait for two paint frames and give the local PNG decode a bounded settling window.
   await ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))');
   await new Promise(r=>setTimeout(r,200));
   const rect=await ev("(()=>{const r=document.querySelector('.synthetic-reader-stage iframe').getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height,devicePixelRatio:devicePixelRatio};})()");
   assert.equal(rect.devicePixelRatio,1);
   const label='candidate-reader-'+w+'-page'+page;
   writeFileSync(join(evidence,label+'.json'),JSON.stringify({left:rect.left,top:rect.top,iframeWidth:rect.width,height:rect.height,devicePixelRatio:rect.devicePixelRatio,page,viewportWidth:w}));
   await capture(label);
   if(page<3){
    await activate(dialog+' [aria-label="下一頁"]');
    await until(()=>ev("document.querySelector('.synthetic-reader-page')?.textContent==="+JSON.stringify((page+1)+' / 3')+"&&!document.querySelector('[aria-label=上一頁]').disabled"),3000,'candidate navigation');
   }
  }
  assert.equal(await ev("document.querySelector('[aria-label=下一頁]').disabled"),true,'candidate last page boundary');
  await activate(dialog+' [aria-label="上一頁"]');
  await until(()=>ev("document.querySelector('.synthetic-reader-page')?.textContent==='2 / 3'&&!document.querySelector('[aria-label=下一頁]').disabled"),3000,'candidate previous');
  await activate(dialog+' [aria-label="關閉簡報"]');await until(()=>ev("!document.querySelector('iframe')&&!document.querySelector('.synthetic-reader')"));
 }
 assert.equal(candidateScreened,2);assert.equal(rendererRequests.length,beforeCandidates+2);
 await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});
 await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
 candidateMode='hold';await clickAt('#open-wide');await until(()=>candidateHeld===1);
 await clickAt(dialog+' [aria-label="關閉簡報"]');await until(()=>candidateCancelled===1);
 assert.equal(await ev("document.querySelectorAll('iframe').length"),0);assert.equal(rendererRequests.length,beforeCandidates+2);
 candidateMode='reject';await clickAt('#open-wide');
 await until(()=>ev("document.querySelector('.synthetic-reader [role=alert]')?.textContent.includes('無法安全載入')"));
 assert.equal(candidateDenied,1);assert.equal(rendererRequests.length,beforeCandidates+2);
 assert.equal(await ev("document.querySelectorAll('iframe').length"),0);
 candidateMode='corrupt';await clickAt(dialog+' [role=alert] button');
 await until(()=>candidateScreened===3);
 await until(()=>ev("document.querySelector('.synthetic-reader [role=alert]')?.textContent.includes('無法安全載入')"));
 assert.equal(rendererRequests.length,beforeCandidates+2);assert.equal(await ev("document.querySelectorAll('iframe').length"),0);
 candidateMode='normal';await clickAt(dialog+' [role=alert] button');
 await until(()=>ev("document.querySelector('.synthetic-reader-stage')?.dataset.fits==='true'"),15000,'candidate retry');
 assert.equal(candidateScreened,4);assert.equal(await ev("document.querySelector('.synthetic-reader-page').textContent"),'1 / 3');
 await clickAt(dialog+' [aria-label="關閉簡報"]');await until(()=>ev("!document.querySelector('iframe')"));
 assert.equal(rendererRequests.length,beforeCandidates+3);
 console.log('CANDIDATE_READER_QA passed '+JSON.stringify({screenedResponses:candidateScreened,denied:candidateDenied,cancelled:candidateCancelled,frames:3,viewports:[1280,390],productionActivationAuthorized:false}));
 // Long QA is a separate loopback renderer bound to two exact 12-page hashes.
 candidateDoc=crossOriginRenderer({script:readFileSync(join(root,'vendor/isolated-child.js'),'utf8'),css:readFileSync(join(root,'vendor/pptxjs.css'),'utf8'),parentOrigin:origin,rendererOrigin,local:true,longSynthetic:true,hashes:longNames.map(n=>candidateHashes[n])});
 await cdp('Page.navigate',{url:origin+'/long-reader.html'});
 await until(()=>ev("location.pathname==='/long-reader.html'&&!!document.querySelector('#open-wide')"));
 const beforeLong=rendererRequests.length,screenBeforeLong=candidateScreened;
 for(const [w,h,button,ratio] of [[1280,800,'#open-wide',16/9],[390,844,'#open-classic',4/3]]){
  await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:w<600});
  const activate=w<600?tapAt:clickAt,start=performance.now(),samples=[];
  const pageReady=page=>ev("document.querySelector('.synthetic-reader-page')?.textContent==="+JSON.stringify(page+' / 12')+"&&document.querySelector('.synthetic-reader-stage')?.dataset.pending==='false'&&document.querySelector('.synthetic-reader-stage')?.dataset.fits==='true'");
  await activate(button);await until(()=>pageReady(1),15000,'long candidate load');
  const loadMs=Math.round(performance.now()-start);
  await reactGeometry(ratio,'long '+w+' first');
  assert.equal(await ev("document.querySelector('[aria-label=上一頁]').disabled"),true);
  const frameCount=rendererRequests.length;
  async function step(label,page){
   const t=performance.now();
   await activate(dialog+' [aria-label="'+label+'"]');
   await until(()=>pageReady(page),3000,'long candidate page '+page);
   samples.push(Math.round(performance.now()-t));
   assert.equal(rendererRequests.length,frameCount,'navigation must reuse the same frame');
  }
  for(let page=2;page<=12;page++)await step('下一頁',page);
  assert.equal(await ev("document.querySelector('[aria-label=下一頁]').disabled"),true);
  await reactGeometry(ratio,'long '+w+' last');
  await capture('long-reader-'+w+'-last');
  for(let page=11;page>=1;page--)await step('上一頁',page);
  assert.equal(await ev("document.querySelector('[aria-label=上一頁]').disabled"),true);
  assert.equal(samples.length,22);
  const sorted=[...samples].sort((a,b)=>a-b);
  console.log('LONG_READER_QA',JSON.stringify({width:w,pages:12,loadMs,transitions:samples.length,medianMs:Math.round((sorted[10]+sorted[11])/2),maxMs:sorted.at(-1),productionActivationAuthorized:false}));
  // The page counter opens a bounded numbered navigator; no extra frames, downloads,
  // thumbnail export, or raw slide DOM crosses the isolation boundary.
  const picker=dialog+' [role="group"][aria-label="選擇投影片頁面"]',trigger=dialog+' [aria-label="跳至指定頁面"]';
  const target=page=>picker+' [aria-label="跳至第 '+page+' 頁"]';
  const openPicker=async page=>{
   await activate(trigger);
   await until(()=>ev("document.querySelector('[aria-label=跳至指定頁面]')?.getAttribute('aria-expanded')==='true'"));
   assert.equal(await ev("document.querySelectorAll('.synthetic-reader-picker-grid button').length"),12);
   assert.equal(await ev("document.activeElement?.getAttribute('aria-label')"),'跳至第 '+page+' 頁');
   assert.equal(await ev("document.querySelector('.synthetic-reader-picker-grid [aria-current=page]')?.textContent"),String(page));
   assert.equal(await ev("(()=>{const d=document.querySelector('.synthetic-reader'),p=document.querySelector('.synthetic-reader-picker'),r=p.getBoundingClientRect(),b=d.getBoundingClientRect();return r.left>=b.left&&r.right<=b.right&&r.top>=b.top&&r.bottom<=b.bottom&&p.scrollWidth<=p.clientWidth+1&&p.scrollHeight<=p.clientHeight+1;})()"),true,'compact navigator fits');
  };
  await openPicker(1);await capture('page-navigator-'+w);
  await activate(target(12));await until(()=>pageReady(12),3000,'jump last');
  assert.equal(await ev("!document.querySelector('.synthetic-reader-picker')&&document.querySelector('[aria-label=下一頁]').disabled"),true);
  await openPicker(12);await activate(target(5));await until(()=>pageReady(5),3000,'jump middle');
  await openPicker(5);await activate(target(1));await until(()=>pageReady(1),3000,'jump first');
  await openPicker(1);await activate(picker+' [aria-label="關閉頁碼導覽"]');
  await until(()=>ev("!document.querySelector('.synthetic-reader-picker')&&!!document.querySelector('.synthetic-reader[open]')"));
  assert.equal(await ev("document.activeElement?.getAttribute('aria-label')"),'跳至指定頁面');
  if(w===1280){
   await openPicker(1);await pressKey('Escape','Escape',27);
   await until(()=>ev("!document.querySelector('.synthetic-reader-picker')&&!!document.querySelector('.synthetic-reader[open]')"));
   assert.equal(await ev("document.activeElement?.getAttribute('aria-label')"),'跳至指定頁面');
   await ev("document.querySelector('.synthetic-reader-stage').focus()");
   await pressKey('End','End',35);await until(()=>pageReady(12),3000,'parent End');
   await pressKey('Home','Home',36);await until(()=>pageReady(1),3000,'parent Home');
   await clickAt(stage+' iframe');await until(()=>ev("document.activeElement?.tagName==='IFRAME'"));
   await pressKey('End','End',35);await until(()=>pageReady(12),3000,'child End');
   await pressKey('Home','Home',36);await until(()=>pageReady(1),3000,'child Home');
   await clickAt(dialog+' [aria-label="全螢幕"]');await until(()=>ev("document.fullscreenElement?.className==='synthetic-reader-surface'"));
   await openPicker(1);await clickAt(target(8));await until(()=>pageReady(8),3000,'fullscreen jump');
   await reactGeometry(ratio,'long fullscreen jump');
   await clickAt(dialog+' [aria-label="退出全螢幕"]');await until(()=>ev('document.fullscreenElement===null'));
   await until(()=>pageReady(8),3000,'fullscreen restored page');
  }
  assert.equal(rendererRequests.length,frameCount,'all quick jumps reuse the original frame');
  console.log('PAGE_NAVIGATOR_QA passed '+JSON.stringify({width:w,pages:12,directJumps:3,keyboard:w===1280,fullscreen:w===1280,frameReuse:true,productionActivationAuthorized:false}));
  await activate(dialog+' [aria-label="關閉簡報"]');await until(()=>ev("!document.querySelector('iframe')&&!document.querySelector('.synthetic-reader')"));
 }
 assert.equal(rendererRequests.length,beforeLong+2);assert.equal(candidateScreened,screenBeforeLong+2);
 assert.equal(candidateDenied,1);assert.equal(candidateCancelled,1);
 assert.ok(rendererRequests.every(r=>r.path==='/renderer.html'&&!r.cookie&&!r.referer),'no cookies or referrer in clean synthetic browser profile');
 console.log('CROSS_ORIGIN_PPTX passed: separate localhost origins, bound parent, opaque sandbox, no network probes, two viewports');
 assert.equal(requests.some(u=>u.includes('synthetic-network-probe')),false,'blocked fetch never reaches server');
 console.log('ISOLATED_PPTX passed: opaque frame, blocked parent/storage/cookie/network, desktop/mobile navigation and repeated open/close');
 // Exercise the exact downloadable artifact, not just a second mock fixture server.
 const local=await import('./evidence/local-preview/start.mjs');preview=await local.startPreview();
 const parent=preview.parentOrigin,child=preview.rendererOrigin;
 for(const path of ['/manifest.json','/headers.json','/start.mjs','/fixtures/zh-teaching.pptx','/fixtures/candidate-long-wide.pptx?x=1','/api/session','/vendor/isolated-child.js'])assert.equal((await fetch(parent+path)).status,404);
 assert.equal((await fetch(parent+'/',{method:'POST',body:'synthetic'})).status,405);
 assert.equal((await fetch(child+'/')).status,404);
 const isolated=await fetch(child+'/renderer.html');assert.equal(isolated.status,200);assert.ok(isolated.headers.get('content-security-policy').includes('; frame-ancestors '+parent+'; sandbox allow-scripts'));assert.equal(isolated.headers.get('set-cookie'),null);await isolated.arrayBuffer();
 for(const [width,height,button] of [[1280,800,'#open-wide'],[390,844,'#open-classic']]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:width<600});
  await cdp('Page.navigate',{url:parent+'/'});
  await until(()=>ev("location.origin==="+JSON.stringify(parent)+"&&!!document.querySelector('#open-wide')"));
  const activate=width<600?tapAt:clickAt;
  const ready=page=>ev("document.querySelector('.synthetic-reader-page')?.textContent==="+JSON.stringify(page+' / 12')+"&&document.querySelector('.synthetic-reader-stage')?.dataset.pending==='false'&&document.querySelector('.synthetic-reader-stage')?.dataset.fits==='true'");
  await activate(button);await until(()=>ready(1),15000,'pack load');
  await activate('.synthetic-reader-page');await until(()=>ev("!!document.querySelector('[aria-label=\"跳至第 12 頁\"]')"));
  await activate('[aria-label="跳至第 12 頁"]');await until(()=>ready(12),3000,'pack last page');
  await capture('local-preview-'+width);
  await activate('[aria-label="關閉簡報"]');await until(()=>ev("!document.querySelector('iframe')&&!document.querySelector('.synthetic-reader')"));
 }
 console.log('LOCAL_PREVIEW_QA passed: exact packaged files, 1280/390, two fixed 12-slide decks, direct jump and close, forbidden routes/methods, synthetic only');
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
}finally{ws?.close();chrome.kill();server.close();renderer.close();untrusted.close();await preview?.stop();await new Promise(r=>setTimeout(r,300));rmSync(profile,{recursive:true,force:true});}
