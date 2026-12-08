import {verifyPptxEnvelope} from './pptx-envelope.mjs';
const status=document.getElementById('status'),host=document.getElementById('slides'),load=document.getElementById('load'),reset=document.getElementById('reset');let viewer=null,busy=false,layoutFrame=0;
// Fullscreen change can precede the browser restoring viewport geometry.
// Reapply the public contain option after layout, scoped to the current viewer.
function refreshLayout(){
 cancelAnimationFrame(layoutFrame);const instance=viewer;if(!instance)return;
 layoutFrame=requestAnimationFrame(()=>{layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;if(viewer===instance)instance.setOptions({scale:'contain'});});});
}
document.addEventListener('fullscreenchange',refreshLayout);
window.addEventListener('resize',refreshLayout);
function clear(){cancelAnimationFrame(layoutFrame);layoutFrame=0;delete host.dataset.slideIndex;delete host.dataset.slideCount;viewer?.destroy();viewer=null;host.replaceChildren();reset.disabled=true;}
reset.onclick=()=>{if(!busy){clear();status.textContent='已清除。';}};
load.onclick=async()=>{if(busy)return;busy=true;load.disabled=true;reset.disabled=true;clear();status.textContent='準備合成簡報…';try{const {PptxViewer}=await import('./vendor/pptxjs.js');const response=await fetch(new URLSearchParams(location.search).get('fixture')==='zh-teaching-4x3'?'./fixtures/zh-teaching-4x3.pptx':'./fixtures/zh-teaching.pptx',{redirect:'error'});if(!response.ok)throw Error('fixture');const data=await response.arrayBuffer();if(data.byteLength>1024*1024)throw Error('fixture limit');const checked=await verifyPptxEnvelope(new Uint8Array(data));console.log('PPTX_ENVELOPE',checked);viewer=new PptxViewer(host,{mode:'slideshow',scale:'contain',keyboard:false,mediaProcess:false,externalMedia:false,limits:{maxUncompressedSize:16*1024*1024,maxEntries:256},slideshow:{autoplay:false,loop:false,transition:'none',nav:true}});let warnings=0;viewer.on('warning',()=>{warnings++;});viewer.on('slidechange',()=>{host.dataset.slideIndex=String(viewer.currentIndex);});await viewer.load(data);refreshLayout();host.dataset.slideCount=String(viewer.slideCount);host.dataset.slideIndex=String(viewer.currentIndex);status.textContent='已載入 '+viewer.slideCount+' 頁；警告 '+warnings+'。請逐頁比對 PowerPoint。';reset.disabled=false;host.focus();}catch(e){clear();status.textContent='載入失敗：請確認已依驗證指南準備固定版本引擎與合成檔案。';console.error(e);}finally{busy=false;load.disabled=false;}};
// Own the keyboard contract at the focusable host rather than depending on
// the engine's internal focusable element or global shortcuts.
host.addEventListener('keydown',event=>{
 if(!viewer||busy||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
 if(event.target.closest('button,input,textarea,select,a,[contenteditable=true]'))return;
 const delta=['ArrowRight','ArrowDown','PageDown',' '].includes(event.key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(event.key)?-1:0;
 if(!delta)return;
 event.preventDefault();
 const index=Math.max(0,Math.min(viewer.slideCount-1,viewer.currentIndex+delta));
 viewer.goTo(index);
 host.dataset.slideIndex=String(viewer.currentIndex);
});
window.addEventListener('pagehide',clear);
