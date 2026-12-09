// CI-only synthetic adapter. No private attachment API, arbitrary file, or deployment URL.
import {message,validReport,MAX_BYTES,SLIDES,LONG_QA_SLIDES} from '../../../docs/spikes/renderer-protocol.mjs';
const mime='application/vnd.openxmlformats-officedocument.presentationml.presentation';
const allowed=['zh-teaching','zh-teaching-4x3','candidate-wide','candidate-classic','candidate-long-wide','candidate-long-classic'];
export function checkSyntheticReaderConfig(config,origin){
 const parent=new URL(origin),renderer=new URL(config?.rendererUrl);
 if(parent.origin!==origin||parent.protocol!=='http:'||parent.hostname!=='127.0.0.1'||!parent.port||renderer.protocol!=='http:'||renderer.hostname!=='127.0.0.1'||!renderer.port||renderer.origin===origin||renderer.pathname!=='/renderer.html'||renderer.search||renderer.hash||renderer.username||renderer.password)throw Error('reader_origin');
 if(!allowed.includes(config.fixture)||typeof config.sha256!=='string'||!/^[0-9a-f]{64}$/.test(config.sha256))throw Error('reader_fixture');
 return {rendererUrl:renderer.href,fixture:config.fixture,sha256:config.sha256};
}
export async function readSyntheticBytes(response,sha256,signal){
 const reject=async code=>{await response.body?.cancel().catch(()=>{});throw Error(code);};
 if(signal?.aborted){await response.body?.cancel().catch(()=>{});signal.throwIfAborted();}
 if(!response.ok||response.redirected||response.headers.get('content-type')!==mime||!response.body)return reject('reader_fixture');
 const declared=response.headers.get('content-length');
 if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)<1||Number(declared)>MAX_BYTES))return reject('reader_size');
 const reader=response.body.getReader(),parts=[];let size=0,complete=false;
 const cancel=()=>{void reader.cancel().catch(()=>{});};
 signal?.addEventListener('abort',cancel,{once:true});
 try{
  signal?.throwIfAborted();
  for(;;){const {done,value}=await reader.read();signal?.throwIfAborted();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw Error('reader_size');parts.push(value);}
  if(!size||declared!==null&&size!==Number(declared))throw Error('reader_size');complete=true;
 }finally{signal?.removeEventListener('abort',cancel);if(!complete)await reader.cancel().catch(()=>{});reader.releaseLock();}
 const data=new Uint8Array(size);let offset=0;for(const part of parts){data.set(part,offset);offset+=part.length;}
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
 signal?.throwIfAborted();
 if(hash!==sha256)throw Error('reader_hash');
 return data.buffer;
}
/** @param {HTMLElement} host @param {{rendererUrl:string,fixture:string,sha256:string}} config
 * @param {(state:{phase:'loading'|'ready'|'error',index:number,count:number,pending:boolean,fits:boolean,geometry:{viewport:{width:number,height:number},slide:{width:number,height:number}}|null})=>void} publish */
export function startSyntheticReader(host,config,publish){
 let live=true,frame=null,port=null,ready=false,index=0,count=0,seq=0,pending=null,fits=false,geometry=null,timer=null,commandTimer=null,phase='config';
 const abort=new AbortController();
 const emit=phase=>{if(live)publish({phase,index,count,pending:!!pending,fits,geometry});};
 const dispose=()=>{if(!live)return;live=false;clearTimeout(timer);clearTimeout(commandTimer);abort.abort();port?.close();frame?.remove();window.removeEventListener('pagehide',dispose);};
 const fail=()=>{if(!live)return;console.warn('SYNTHETIC_READER_FAILURE',phase);index=0;count=0;pending=null;fits=false;geometry=null;emit('error');dispose();};
 const navigate=target=>{
  if(!live||!ready||pending||!Number.isInteger(target)||target<0||target>=count||target===index)return;
  pending={seq:++seq,index:target};emit('ready');commandTimer=setTimeout(fail,3000);
  try{port.postMessage(message('navigate',pending));}catch{fail();}
 };
 window.addEventListener('pagehide',dispose);
 emit('loading');timer=setTimeout(fail,15000);
 void(async()=>{
  try{
   const c=checkSyntheticReaderConfig(config,location.origin);
   phase='fetch';const response=await fetch('/fixtures/'+c.fixture+'.pptx',{credentials:'omit',redirect:'error',cache:'no-store',signal:abort.signal});
   phase='bytes';const data=await readSyntheticBytes(response,c.sha256,abort.signal);if(!live)return;
   phase='frame';
   frame=document.createElement('iframe');frame.title='唯讀隔離簡報';frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
   frame.addEventListener('load',()=>{
    if(!live||port)return;
    phase='child';const channel=new MessageChannel();port=channel.port1;port.onmessageerror=fail;
    port.onmessage=e=>{
     if(!live)return;const m=e.data;
     if(!validReport(m,c.fixture.startsWith('candidate-long-')?LONG_QA_SLIDES:SLIDES)){fail();return;}
     if(!ready&&m.type==='loaded'){phase='ready';ready=true;count=m.count;clearTimeout(timer);emit('ready');}
     else if(ready&&m.type==='state'){index=m.index;fits=m.fits;geometry={viewport:m.viewport,slide:m.slide};emit('ready');}
     else if(ready&&pending&&m.type==='navigated'&&m.seq===pending.seq&&m.index===pending.index){clearTimeout(commandTimer);pending=null;index=m.index;emit('ready');}
     else fail();
    };
    try{frame.contentWindow.postMessage(message('load-synthetic',{data}),'*',[channel.port2,data]);}catch{channel.port2.close();fail();}
   },{once:true});
   frame.src=c.rendererUrl;host.append(frame);
  }catch{fail();}
 })();
 return {dispose,navigate};
}
