import {message,validLoad,validCommand,SLIDES,LONG_QA_SLIDES} from './renderer-protocol.mjs';
import {PptxViewer} from '@meshesha/pptxjs';
import {verifySyntheticOpc} from './pptx-opc.mjs';
const host=document.querySelector('#stage'),status=document.querySelector('#status');
let started=false,viewer;
const parentOrigin='__PPTX_TRUSTED_PARENT_ORIGIN__';
const fixtureHashes='__PPTX_SYNTHETIC_HASHES__';
const denied=fn=>{try{fn();return false;}catch(e){return e.name==='SecurityError';}};
window.addEventListener('message',async e=>{
 if(started||e.source!==window.parent||e.origin!==(parentOrigin.startsWith('__')?new URL(location.href).origin:parentOrigin)||e.ports.length!==1||!validLoad(e.data))return;
 started=true;const port=e.ports[0];let phase='hash',expectedCount=SLIDES;
 try{
  if(!fixtureHashes.startsWith('__')){
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',e.data.data)),b=>b.toString(16).padStart(2,'0')).join('');
   const bound=fixtureHashes.split(',');
   if(bound.includes(hash))expectedCount=SLIDES;
   else if(bound.includes(hash+':12'))expectedCount=LONG_QA_SLIDES;
   else throw Error('synthetic_fixture_only');
  }
  phase='isolation';
  const probes={parent:denied(()=>window.parent.document.body),storage:denied(()=>localStorage.getItem('synthetic-probe')),cookie:denied(()=>document.cookie),network:false};
  try{await fetch(new URL('../synthetic-network-probe',location.href),{credentials:'omit'});}catch{probes.network=true;}
  if(!Object.values(probes).every(Boolean))throw Error('isolation');
  phase='opc';await verifySyntheticOpc(new Uint8Array(e.data.data));
  phase='viewer';
  viewer=new PptxViewer(host,{mode:'slideshow',scale:'contain',keyboard:false,mediaProcess:false,externalMedia:false,limits:{maxUncompressedSize:16*1024*1024,maxEntries:256},slideshow:{autoplay:false,loop:false,transition:'none',nav:false}});
  await viewer.load(e.data.data);phase='slide_count';if(viewer.slideCount!==expectedCount)throw Error('synthetic_slide_count');
  phase='ready';
  const report=()=>{const slide=viewer?.getSlideElement(viewer.currentIndex);if(!slide)return;const r=slide.getBoundingClientRect(),h=host.getBoundingClientRect();const fits=r.width>0&&r.height>0&&r.left>=h.left-2&&r.right<=h.right+2&&r.top>=h.top-2&&r.bottom<=h.bottom+2;port.postMessage(message('state',{index:viewer.currentIndex,fits,viewport:{width:innerWidth,height:innerHeight},slide:{width:r.width,height:r.height}}));};
  host.focus();status.textContent='唯讀簡報';
  host.addEventListener('pointerdown',event=>{if(!event.target.closest('button,input,textarea,select,a,[contenteditable]'))host.focus({preventScroll:true});});
  host.addEventListener('keydown',event=>{
   if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target.closest('button,input,textarea,select,a,[contenteditable]'))return;
   const d=['ArrowRight','ArrowDown','PageDown',' '].includes(event.key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(event.key)?-1:0;
   if(d||event.key==='Home'||event.key==='End'){event.preventDefault();const target=event.key==='Home'?0:event.key==='End'?viewer.slideCount-1:Math.max(0,Math.min(viewer.slideCount-1,viewer.currentIndex+d));viewer.goTo(target);report();}
  });
  let frame=0;const resize=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{viewer?.setOptions({scale:'contain'});report();});});};
  viewer.on('slidechange',report);
  let last=0;
  const stop=()=>{cancelAnimationFrame(frame);viewer?.destroy();viewer=null;port.postMessage(message('error'));port.close();};
  port.onmessageerror=stop;
  port.onmessage=event=>{const m=event.data;if(!viewer||!validCommand(m,last,expectedCount)){stop();return;}last=m.seq;viewer.goTo(m.index);report();port.postMessage(message('navigated',{seq:m.seq,index:viewer.currentIndex}));};
  document.addEventListener('fullscreenchange',resize);window.addEventListener('resize',resize);
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);viewer?.destroy();viewer=null;port.close();},{once:true});
  port.postMessage(message('loaded',{count:viewer.slideCount,probes}));resize();
 }catch{console.warn('SYNTHETIC_CHILD_FAILURE',phase);viewer?.destroy();status.textContent='無法安全載入合成簡報';port.postMessage(message('error'));port.close();}
});
