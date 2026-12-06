import {useCallback,useEffect,useRef} from 'react';
import type {PointerEvent,RefObject} from 'react';
const preference=()=>window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>preference().matches;
export function useNavSpotlight(){
 const frame=useRef(0),pending=useRef<{element:HTMLElement;x:number;y:number}|null>(null),active=useRef<HTMLElement|null>(null);
 const clear=useCallback(()=>{if(frame.current)cancelAnimationFrame(frame.current);frame.current=0;pending.current=null;active.current?.removeAttribute('data-spotlight');active.current=null;},[]);
 useEffect(()=>{
  const media=preference();
  const visibility=()=>{if(document.hidden)clear();};
  window.addEventListener('blur',clear);window.addEventListener('resize',clear);window.addEventListener('scroll',clear,{capture:true,passive:true});
  document.addEventListener('visibilitychange',visibility);media.addEventListener('change',clear);
  return ()=>{clear();window.removeEventListener('blur',clear);window.removeEventListener('resize',clear);window.removeEventListener('scroll',clear,true);document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',clear);};
 },[clear]);
 function move(e:PointerEvent<HTMLElement>){
  if(e.pointerType!=='mouse'||reduced()||document.hidden)return clear();
  const element=e.target instanceof Element?e.target.closest<HTMLElement>('.sidebar a,.sidebar .theme-btn'):null;
  if(!element||!e.currentTarget.contains(element))return clear();
  pending.current={element,x:e.clientX,y:e.clientY};
  if(frame.current)return;
  frame.current=requestAnimationFrame(()=>{
   frame.current=0;const p=pending.current;pending.current=null;
   if(!p||!p.element.isConnected||reduced()||document.hidden)return clear();
   // The layout or pointer target may have changed since the queued event.
   const hit=document.elementFromPoint(p.x,p.y);
   if(!hit||!p.element.contains(hit))return clear();
   const rect=p.element.getBoundingClientRect();
   if(active.current!==p.element){active.current?.removeAttribute('data-spotlight');active.current=p.element;p.element.dataset.spotlight='true';}
   p.element.style.setProperty('--spot-x',Math.round(p.x-rect.left)+'px');p.element.style.setProperty('--spot-y',Math.round(p.y-rect.top)+'px');
  });
 }
 return {move,leave:clear};
}
const running=new WeakMap<HTMLElement,Animation>();
function play(element:HTMLElement,frames:Keyframe[],options:KeyframeAnimationOptions){
 running.get(element)?.cancel();
 if(reduced()||typeof element.animate!=='function')return;
 const media=preference(),animation=element.animate(frames,options);
 running.set(element,animation);
 const stop=()=>{if(media.matches)animation.cancel();};
 media.addEventListener('change',stop);
 const cleanup=()=>{media.removeEventListener('change',stop);if(running.get(element)===animation)running.delete(element);};
 void animation.finished.then(cleanup,cleanup);
 return animation;
}
export function animatePage(content:HTMLElement){
 if(reduced()||typeof content.animate!=='function')return;
 const animations:Animation[]=[];
 const heading=content.querySelector<HTMLElement>('.page-heading');
 if(heading){const a=play(heading,[{opacity:.6,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});if(a)animations.push(a);}
 // Avoid promoting long reading documents or offscreen content to large animated layers.
 for(const el of content.children){
  if(!(el instanceof HTMLElement)||el.hidden||el.classList.contains('page-heading')||el.classList.contains('demo-banner')||!el.matches('.hero,.quick-grid,.section-heading,.settings,div:not([class])'))continue;
  const rect=el.getBoundingClientRect();
  if(rect.height>innerHeight*2||rect.top>=innerHeight||rect.bottom<=0)continue;
  const a=play(el,[{opacity:.72},{opacity:1}],{duration:240,easing:'ease-out'});if(a)animations.push(a);
 }
 return ()=>animations.forEach(a=>a.cancel());
}
export function revealTheme(active:RefObject<ViewTransition|null>,apply:()=>void){
 const root=document.documentElement;
 if(active.current){active.current.skipTransition();apply();return;}
 if(reduced()||document.hidden){apply();return;}
 if(typeof document.startViewTransition!=='function'||!CSS.supports('mask-image','linear-gradient(black,transparent)')||innerWidth*innerHeight*devicePixelRatio**2>8500000){
  apply();const heading=document.querySelector<HTMLElement>('.main .page-heading');
  if(heading)play(heading,[{opacity:.85},{opacity:1}],{duration:180,easing:'ease-out'});return;
 }
 // One diagonal sweep across the two viewport snapshots; no full-page blur or overlay DOM.
 root.dataset.themeReveal='sweep';
 const media=preference();
 const stop=()=>{if(media.matches)active.current?.skipTransition();};
 const interrupt=()=>active.current?.skipTransition();
 const visibility=()=>{if(document.hidden)interrupt();};
 // The snapshot must yield to live content as soon as the user interacts.
 const action=(e:Event)=>{if(!(e.target instanceof Element&&e.target.closest('[data-theme-toggle]')))interrupt();};
 const key=(e:globalThis.KeyboardEvent)=>{if(e.key==='Shift'||e.key==='Control'||e.key==='Alt'||e.key==='Meta')return;if((e.key==='Enter'||e.key===' ')&&e.target instanceof Element&&e.target.closest('[data-theme-toggle]'))return;interrupt();};
 const clear=()=>{
  media.removeEventListener('change',stop);window.removeEventListener('resize',interrupt);document.removeEventListener('visibilitychange',visibility);
  document.removeEventListener('pointerdown',action,true);document.removeEventListener('click',action,true);document.removeEventListener('keydown',key,true);
  window.removeEventListener('wheel',interrupt,true);window.removeEventListener('touchmove',interrupt,true);window.removeEventListener('scroll',interrupt,true);
  delete root.dataset.themeReveal;
 };
 try{
  const t=document.startViewTransition(apply);active.current=t;media.addEventListener('change',stop);window.addEventListener('resize',interrupt);document.addEventListener('visibilitychange',visibility);
  document.addEventListener('pointerdown',action,true);document.addEventListener('click',action,true);document.addEventListener('keydown',key,true);
  for(const type of ['wheel','touchmove','scroll'])window.addEventListener(type,interrupt,{capture:true,passive:true});
  void t.ready.catch(()=>{});void t.updateCallbackDone.catch(()=>{});void t.finished.catch(()=>{}).finally(()=>{if(active.current===t){active.current=null;clear();}});
 }catch{clear();apply();}
}
