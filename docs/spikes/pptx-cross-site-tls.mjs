// Local synthetic QA only. Distinct reserved .test sites, pinned temporary TLS key,
// no cloud host, no real login data, no arbitrary input or deployment.
import assert from 'node:assert/strict';
import {createServer,request} from 'node:https';
import {spawn,execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,X509Certificate} from 'node:crypto';
import {crossOriginRenderer} from './cross-origin-renderer.mjs';
import {verifyRendererResponse} from './renderer-release-check.mjs';
const read=name=>readFileSync(new URL(name,import.meta.url));
const dir=mkdtempSync(join(tmpdir(),'pptx-cross-site-'));
const profile=join(dir,'chrome'),keyPath=join(dir,'key.pem'),certPath=join(dir,'cert.pem');
const parentHost='lesson.test',rendererHost='renderer.test',foreignHost='other.test';
const hosts=[parentHost,rendererHost,foreignHost],cookieName='qa_parent_session',domainCookie='qa_parent_domain';
const mime='application/vnd.openxmlformats-officedocument.presentationml.presentation';
const fixtureNames=['zh-teaching','zh-teaching-4x3'];
const fixtures=new Map(fixtureNames.map(n=>[n,read('./fixtures/'+n+'.pptx')]));
const hashes=fixtureNames.map(n=>createHash('sha256').update(fixtures.get(n)).digest('hex'));
const html=read('./isolated-player.html').toString('utf8');
const records=[],external=[],security=[],errors=[];
let server,chrome,ws,port,rendererDoc,seq=0;const pending=new Map();
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label,ms=15000){const end=Date.now()+ms;while(Date.now()<end){if(await fn())return;await pause(80);}throw Error('cross-site QA timeout: '+label);}
const origin=host=>'https://'+host+':'+port;
const send=(res,status,headers,body='')=>{res.writeHead(status,headers);res.end(body);};
try{
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',keyPath,'-out',certPath,'-days','1','-subj','/CN='+parentHost,'-addext','subjectAltName='+hosts.map(h=>'DNS:'+h).join(',')],{stdio:'ignore'});
 const cert=readFileSync(certPath),key=readFileSync(keyPath);
 const pin=createHash('sha256').update(new X509Certificate(cert).publicKey.export({type:'spki',format:'der'})).digest('base64');
 server=createServer({key,cert},(req,res)=>{
  const host=hosts.find(h=>req.headers.host===h+':'+port),path=req.url;
  const cookie=req.headers.cookie||'';
  records.push({host,path,method:req.method,cookie:!!cookie,parentCookie:cookie.includes(cookieName+'=synthetic'),domainCookie:cookie.includes(domainCookie+'=synthetic'),referrer:!!req.headers.referer,auth:!!req.headers.authorization,site:req.headers['sec-fetch-site']||null});
  if(req.method!=='GET'||!host)return send(res,404,{'Cache-Control':'no-store'});
  if(host===rendererHost){
   if(path!=='/renderer.html')return send(res,404,{'Cache-Control':'no-store'});
   return send(res,200,rendererDoc.headers,rendererDoc.html);
  }
  if(host===foreignHost){
   if(path!=='/wrong-parent.html')return send(res,404,{'Cache-Control':'no-store'});
   return send(res,200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'},'<!doctype html><html><head><title>Foreign synthetic parent</title><link rel="icon" href="data:,"></head><body></body></html>');
  }
  if(path==='/player.html'){
   const page=html.replace("frame-src 'self'","frame-src "+origin(rendererHost)).replace('id="frameHost"','id="frameHost" data-renderer-url="'+origin(rendererHost)+'/renderer.html"').replace('<title>','<link rel="icon" href="data:,"><title>');
   return send(res,200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Set-Cookie':[cookieName+'=synthetic; Secure; HttpOnly; SameSite=None; Path=/',domainCookie+'=synthetic; Secure; SameSite=None; Domain='+parentHost+'; Path=/']},page);
  }
  if(path==='/cookie-check')return send(res,200,{'Content-Type':'application/json','Cache-Control':'no-store'},JSON.stringify({hostCookie:cookie.includes(cookieName+'=synthetic'),domainCookie:cookie.includes(domainCookie+'=synthetic')}));
  if(['/isolated-parent.mjs','/renderer-protocol.mjs'].includes(path))return send(res,200,{'Content-Type':'text/javascript','Cache-Control':'no-store'},read('.'+path));
  const fixture=fixtureNames.find(n=>path==='/fixtures/'+n+'.pptx');
  if(fixture)return send(res,200,{'Content-Type':mime,'Cache-Control':'no-store'},fixtures.get(fixture));
  return send(res,404,{'Cache-Control':'no-store'});
 });
 await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r);});port=server.address().port;
 rendererDoc=crossOriginRenderer({script:read('./vendor/isolated-child.js').toString('utf8'),css:read('./vendor/pptxjs.css').toString('utf8'),parentOrigin:origin(parentHost),rendererOrigin:origin(rendererHost),hashes});
 // Real TLS socket, with the specific temporary cert trusted by Node and hostname checked.
 // No Cookie or auth headers. No redirects are followed. Response size is checked in streaming code.
 const response=await new Promise((resolve,reject)=>{
  const req=request({hostname:rendererHost,port,path:'/renderer.html',method:'GET',ca:cert,lookup:(_host,options,done)=>options.all?done(null,[{address:'127.0.0.1',family:4}]):done(null,'127.0.0.1',4)},res=>{
   const stream=new ReadableStream({start(controller){res.on('data',b=>controller.enqueue(b));res.on('end',()=>controller.close());res.on('error',e=>controller.error(e));},cancel(){res.destroy();}});
   resolve(new Response(stream,{status:res.statusCode,headers:res.headers}));
  });req.setTimeout(10000,()=>req.destroy(Error('TLS response timeout')));req.on('error',reject);req.end();
 });
 const wire=await verifyRendererResponse(response,rendererDoc);
 assert.equal(wire.httpContractVerified,true);assert.equal(wire.productionActivationAuthorized,false);
 const rules=hosts.map(h=>'MAP '+h+' 127.0.0.1').join(',')+', MAP * ~NOTFOUND, EXCLUDE localhost';
 chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-proxy-server','--host-resolver-rules='+rules,'--ignore-certificate-errors-spki-list='+pin,'--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 const portFile=join(profile,'DevToolsActivePort');await until(()=>existsSync(portFile),'Chrome port');
 const debugPort=readFileSync(portFile,'utf8').split('\n')[0];
 const pages=await (await fetch('http://127.0.0.1:'+debugPort+'/json/list')).json();
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{
  const m=JSON.parse(e.data);
  if(m.method==='Log.entryAdded'&&m.params.entry.source==='security')security.push(m.params.entry.text);
  if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
  if(m.method==='Network.requestWillBeSent'){
   const url=m.params.request.url;
   if(/^https?:/.test(url)&&!hosts.some(h=>url.startsWith(origin(h)+'/')))external.push(url);
  }
  if(m.id&&pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(JSON.stringify(m.error))):r(m.result);}
 };
 const cdp=(method,params={})=>new Promise((r,j)=>{const id=++seq;pending.set(id,[r,j]);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('cross-site browser evaluation failed: '+JSON.stringify(r.exceptionDetails));return r.result.value;};
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Runtime.enable');await cdp('Log.enable');
 await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
 await cdp('Page.navigate',{url:origin(parentHost)+'/player.html'});
 await until(()=>ev('location.origin==='+JSON.stringify(origin(parentHost))+'&&document.readyState==="complete"&&!!document.querySelector("#open")'),'parent loaded');
 assert.equal(await ev('window.isSecureContext'),true);
 // Positive cookie control: both a host-only HttpOnly cookie and a Domain cookie exist
 // and are sent back to the parent. Do not rely on an empty browser profile for isolation evidence.
 const parentCookies=await ev('(async()=>await (await fetch("/cookie-check",{credentials:"same-origin",cache:"no-store"})).json())()');
 assert.deepEqual(parentCookies,{hostCookie:true,domainCookie:true});
 await ev('document.querySelector("#open").click()');
 await until(()=>ev('document.querySelector("#frameHost").dataset.probes==="blocked"&&document.querySelector("#frameHost").dataset.fits==="true"'),'cross-site renderer loaded');
 assert.equal(await ev('document.querySelector("iframe").contentDocument===null'),true);
 assert.equal(await ev('document.querySelector("#page").textContent'),'1 / 3');
 await ev('document.querySelector("#next").click()');
 await until(()=>ev('document.querySelector("#page").textContent==="2 / 3"&&!document.querySelector("#next").disabled'),'cross-site navigation');
 await ev('document.querySelector("#close").click()');assert.equal(await ev('document.querySelectorAll("iframe").length'),0);
 // Same trusted origin on mobile; keep the original two fixture hashes and check 4:3 separately.
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 // The existing isolated-parent fixture selector uses location.search. Serve the exact second allowed route.
 // Use history.replaceState on this synthetic parent, not an extra server route.
 await ev('history.replaceState(null,"","/player.html?fixture=zh-teaching-4x3");document.querySelector("#open").click()');
 await until(()=>ev('document.querySelector("#frameHost").dataset.probes==="blocked"&&document.querySelector("#frameHost").dataset.fits==="true"'),'mobile cross-site playback');
 const g=await ev('JSON.parse(document.querySelector("#frameHost").dataset.geometry)');
 assert.ok(Math.abs(g.slide.width/g.slide.height-4/3)<.02);
 assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth+1'),true);
 await ev('document.querySelector("#close").click()');
 await cdp('Page.navigate',{url:origin(foreignHost)+'/wrong-parent.html'});
 await until(()=>ev('location.origin==='+JSON.stringify(origin(foreignHost))+'&&document.readyState==="complete"'),'foreign parent loaded');
 const bytes=fixtures.get('zh-teaching').toString('base64');
 await ev('(()=>{window.__foreignReports=[];const f=document.createElement("iframe");f.sandbox="allow-scripts";f.referrerPolicy="no-referrer";f.src='+JSON.stringify(origin(rendererHost)+'/renderer.html')+';f.addEventListener("load",()=>{const c=new MessageChannel();window.__foreignPort=c.port1;c.port1.onmessage=e=>window.__foreignReports.push(e.data);const data=Uint8Array.from(atob('+JSON.stringify(bytes)+'),x=>x.charCodeAt(0)).buffer;f.contentWindow.postMessage({v:1,type:"load-synthetic",data},"*",[c.port2,data]);},{once:true});document.body.append(f);return true;})()');
 await until(()=>security.some(t=>t.includes('frame-ancestors')&&t.includes(origin(parentHost))&&/violat|block|refus/i.test(t)),'foreign CSP denial');
 await pause(300);assert.equal(await ev('window.__foreignReports.length'),0);
 await ev('window.__foreignPort?.close();document.querySelector("iframe").remove()');
 const rendererRequests=records.filter(r=>r.host===rendererHost);
 // 1 Node TLS fetch + 2 allowed browser frames + 1 CSP-rejected foreign frame.
 assert.equal(rendererRequests.length,4);
 assert.ok(rendererRequests.every(r=>r.path==='/renderer.html'&&r.method==='GET'&&!r.cookie&&!r.referrer&&!r.auth));
 assert.equal(rendererRequests.filter(r=>r.site==='cross-site').length,3);
 assert.ok(records.some(r=>r.host===parentHost&&r.path==='/cookie-check'&&r.parentCookie&&r.domainCookie));
 assert.ok(!records.some(r=>r.path?.includes('synthetic-network-probe')));
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 console.log('CROSS_SITE_TLS_QA passed '+JSON.stringify({wireBytes:wire.bytes,syntheticHosts:3,parentCookieControl:true,rendererRequests:4,crossSiteFrames:3,rendererCookieRequests:0,foreignParentDenied:true,viewports:[1280,390],productionActivationAuthorized:false}));
}finally{
 ws?.close();chrome?.kill();server?.closeAllConnections();server?.close();await pause(300);rmSync(dir,{recursive:true,force:true});
}
