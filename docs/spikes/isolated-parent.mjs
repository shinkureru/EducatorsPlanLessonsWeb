// Synthetic files only. Parent owns fetch; child receives only a bounded ArrayBuffer.
const $=id=>document.getElementById(id);
const host=$('frameHost'),status=$('result'),open=$('open'),close=$('close'),player=$('player'),prev=$('prev'),next=$('next'),full=$('full'),page=$('page');
let session=null;
function update(){
 const s=session,ready=s?.ready===true,waiting=s?.pending===true;
 prev.disabled=!ready||waiting||s.index===0;next.disabled=!ready||waiting||s.index===s.count-1;
 full.disabled=!ready;page.textContent=ready?(s.index+1)+' / '+s.count:'—';
 const fs=document.fullscreenElement===player;full.textContent=fs?'退出全螢幕':'全螢幕';full.setAttribute('aria-pressed',String(fs));
}
function dispose(){
 const old=session;session=null;
 if(old){clearTimeout(old.timer);clearTimeout(old.commandTimer);old.controller.abort();old.port?.close();old.frame.remove();}
 if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{});
 open.disabled=false;close.disabled=true;
 delete host.dataset.slideCount;delete host.dataset.probes;delete host.dataset.slideIndex;delete host.dataset.fits;delete host.dataset.geometry;
 update();
}
function fail(s){if(session===s){dispose();status.textContent='隔離播放器載入或操作失敗';}}
function setIndex(s,index){s.index=index;host.dataset.slideIndex=String(index);update();}
const dimensions=v=>v&&Number.isFinite(v.width)&&Number.isFinite(v.height)&&v.width>0&&v.height>0&&v.width<=16384&&v.height<=16384;
function navigate(delta){
 const s=session;if(!s?.ready||s.pending)return;
 const target=s.index+delta;if(target<0||target>=s.count)return;
 s.pending=true;update();s.commandTimer=setTimeout(()=>fail(s),3000);
 s.port.postMessage({type:'navigate',delta});
}
prev.onclick=()=>navigate(-1);next.onclick=()=>navigate(1);
full.onclick=async()=>{
 if(!session?.ready)return;
 try{if(document.fullscreenElement===player)await document.exitFullscreen();else if(player.requestFullscreen)await player.requestFullscreen();else throw Error('unsupported');}
 catch{status.textContent='此瀏覽器無法進入全螢幕，仍可在頁內播放。';}
};
document.addEventListener('fullscreenchange',update);
open.onclick=async()=>{
 dispose();open.disabled=true;close.disabled=false;status.textContent='準備隔離簡報…';
 const frame=document.createElement('iframe');frame.title='唯讀隔離簡報';frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('allow','fullscreen');frame.allowFullscreen=true;
 const s={frame,controller:new AbortController(),port:null,timer:null,commandTimer:null,ready:false,pending:false,index:0,count:0};session=s;
 s.timer=setTimeout(()=>fail(s),15000);
 try{
  const fixture=new URLSearchParams(location.search).get('fixture')==='zh-teaching-4x3'?'zh-teaching-4x3':'zh-teaching';
  const response=await fetch('./fixtures/'+fixture+'.pptx',{signal:s.controller.signal,redirect:'error',credentials:'omit'});
  if(!response.ok)throw Error('fixture');
  const data=await response.arrayBuffer();if(data.byteLength>1024*1024)throw Error('fixture limit');
  if(session!==s)return;
  frame.addEventListener('load',()=>{
   if(session!==s||s.port)return;
   const channel=new MessageChannel();s.port=channel.port1;
   channel.port1.onmessage=e=>{
    if(session!==s)return;
    const m=e.data;
    if(!s.ready&&m?.type==='loaded'&&m.count===3&&m.probes&&Object.keys(m.probes).length===4&&['parent','storage','cookie','network'].every(k=>m.probes[k]===true)){
     clearTimeout(s.timer);s.ready=true;s.count=m.count;host.dataset.slideCount=String(m.count);host.dataset.probes='blocked';status.textContent='已載入 3 頁';setIndex(s,0);
    }else if(s.ready&&m?.type==='state'&&Number.isInteger(m.index)&&m.index>=0&&m.index<s.count&&typeof m.fits==='boolean'&&dimensions(m.viewport)&&dimensions(m.slide)){
     host.dataset.fits=String(m.fits);host.dataset.geometry=JSON.stringify({viewport:{width:m.viewport.width,height:m.viewport.height},slide:{width:m.slide.width,height:m.slide.height}});setIndex(s,m.index);
    }else if(s.ready&&s.pending&&m?.type==='navigated'&&Number.isInteger(m.index)&&m.index>=0&&m.index<s.count){
     clearTimeout(s.commandTimer);s.pending=false;setIndex(s,m.index);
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
