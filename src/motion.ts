import {useEffect,useRef} from 'react';
import type {PointerEvent,RefObject} from 'react';
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function useNavSpotlight(){
 const frame=useRef(0),pending=useRef<{element:HTMLElement;x:number;y:number}|null>(null),active=useRef<HTMLElement|null>(null);
 const clear=()=>{if(frame.current)cancelAnimationFrame(frame.current);frame.current=0;pending.current=null;active.current?.removeAttribute('data-spotlight');active.current=null;};
 useEffect(()=>clear,[]);
 function move(e:PointerEvent<HTMLElement>){
  if(e.pointerType!=='mouse'||reduced())return clear();
  const element=e.target instanceof Element?e.target.closest<HTMLElement>('.sidebar a,.sidebar .theme-btn'):null;
  if(!element||!e.currentTarget.contains(element))return clear();
  pending.current={element,x:e.clientX,y:e.clientY};
  if(frame.current)return;
  frame.current=requestAnimationFrame(()=>{frame.current=0;const p=pending.current;if(!p||!p.element.isConnected)return;const rect=p.element.getBoundingClientRect();if(active.current!==p.element){active.current?.removeAttribute('data-spotlight');active.current=p.element;p.element.dataset.spotlight='true';}p.element.style.setProperty('--spot-x',Math.round(p.x-rect.left)+'px');p.element.style.setProperty('--spot-y',Math.round(p.y-rect.top)+'px');});
 }
 return {move,leave:clear};
}
export function animatePage(content:HTMLElement){
 if(reduced()||typeof content.animate!=='function')return;
 const animations:Animation[]=[];
 const heading=content.querySelector<HTMLElement>('.page-heading');
 if(heading)animations.push(heading.animate([{opacity:.6,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'}));
 // Only animate the current view's opacity, not the entire scrolling document or persistent navigation.
 for(const el of content.children){if(!(el instanceof HTMLElement)||el.hidden||el.classList.contains('page-heading')||el.classList.contains('demo-banner')||!(el.matches('.hero,.quick-grid,.section-heading,.settings,div:not([class])')))continue;animations.push(el.animate([{opacity:.72},{opacity:1}],{duration:240,easing:'ease-out'}));}
 return ()=>animations.forEach(a=>a.cancel());
}
export function revealTheme(button:HTMLButtonElement,active:RefObject<ViewTransition|null>,apply:()=>void){
 const root=document.documentElement;
 if(active.current){active.current.skipTransition();apply();return;}
 if(reduced()){apply();return;}
 if(typeof document.startViewTransition!=='function'||innerWidth*innerHeight*devicePixelRatio**2>8500000){
  apply();document.querySelector<HTMLElement>('.main')?.animate?.([{opacity:.85},{opacity:1}],{duration:180,easing:'ease-out'});return;
 }
 const r=button.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth,r.left+r.width/2)),y=Math.max(0,Math.min(innerHeight,r.top+r.height/2));
 root.style.setProperty('--reveal-x',x+'px');root.style.setProperty('--reveal-y',y+'px');root.style.setProperty('--reveal-r',Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+'px');
 root.dataset.themeReveal='true';
 const clear=()=>{delete root.dataset.themeReveal;for(const key of ['--reveal-x','--reveal-y','--reveal-r'])root.style.removeProperty(key);};
 try{
  const t=document.startViewTransition(apply);active.current=t;
  void t.ready.catch(()=>{});void t.finished.catch(()=>{}).finally(()=>{if(active.current===t){active.current=null;clear();}});
 }catch{clear();apply();}
}
