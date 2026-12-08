// Synthetic files only. Parent owns fetch; child receives only a bounded ArrayBuffer.
const host=document.querySelector('#frameHost'),status=document.querySelector('#result'),open=document.querySelector('#open'),close=document.querySelector('#close');
let session=null;
function dispose(){
 const old=session;session=null;
 if(old){clearTimeout(old.timer);old.controller.abort();old.port?.close();old.frame.remove();}
 open.disabled=false;close.disabled=true;
 delete host.dataset.slideCount;delete host.dataset.probes;
}
function fail(s){if(session===s){dispose();status.textContent='隔離播放器載入失敗';}}
open.onclick=async()=>{
 dispose();open.disabled=true;close.disabled=false;status.textContent='準備隔離簡報…';
 const frame=document.createElement('iframe');frame.title='唯讀隔離簡報';frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('allow','fullscreen');frame.allowFullscreen=true;
 const s={frame,controller:new AbortController(),port:null,timer:null};session=s;
 s.timer=setTimeout(()=>fail(s),15000);
 try{
  const response=await fetch('./fixtures/zh-teaching.pptx',{signal:s.controller.signal,redirect:'error',credentials:'omit'});
  if(!response.ok)throw Error('fixture');
  const data=await response.arrayBuffer();if(data.byteLength>1024*1024)throw Error('fixture limit');
  if(session!==s)return;
  frame.addEventListener('load',()=>{
   if(session!==s||s.port)return;
   const channel=new MessageChannel();s.port=channel.port1;
   channel.port1.onmessage=e=>{
    if(session!==s)return;
    const m=e.data;
    if(m?.type==='loaded'&&m.count===3&&m.probes&&Object.keys(m.probes).length===4&&['parent','storage','cookie','network'].every(k=>m.probes[k]===true)){
     clearTimeout(s.timer);host.dataset.slideCount=String(m.count);host.dataset.probes='blocked';status.textContent='已載入 3 頁';
    }else fail(s);
   };
   // Opaque sandbox origins require "*"; target is this iframe only, no credentials or other data.
   frame.contentWindow.postMessage({type:'load-synthetic',data},'*',[channel.port2,data]);
  },{once:true});
  frame.src='./vendor/isolated-child.html';host.append(frame);
 }catch{fail(s);}
};
close.onclick=()=>{dispose();status.textContent='已關閉';};
window.addEventListener('pagehide',dispose);
