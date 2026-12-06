import {useCallback,useEffect,useRef,useLayoutEffect} from 'react';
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

/** Bounded, interruptible interaction motion. No per-frame JS or React renders. */
function canMove(){return !reduced()&&!document.hidden&&!document.documentElement.dataset.themeReveal&&innerWidth*innerHeight*devicePixelRatio**2<=8500000;}
const interactions=new WeakMap<HTMLElement,()=>void>();
function transient(el:HTMLElement,kind:string,frames:Keyframe[],duration:number,done:()=>void=()=>{}){
 interactions.get(el)?.();
 if(!canMove()||typeof el.animate!=='function'){done();return;}
 const media=preference(),animation=el.animate(frames,{duration,easing:'cubic-bezier(.22,.82,.25,1)'});
 let live=true;
 const cancel=()=>{animation.cancel();cleanup();};
 const cleanup=()=>{if(!live)return;live=false;for(const event of ['pointerdown','keydown','wheel','touchmove'])document.removeEventListener(event,cancel,true);window.removeEventListener('resize',cancel);document.removeEventListener('visibilitychange',cancel);media.removeEventListener('change',cancel);if(interactions.get(el)===cancel){interactions.delete(el);delete el.dataset.interactionMotion;}done();};
 interactions.set(el,cancel);el.dataset.interactionMotion=kind;
 for(const event of ['pointerdown','keydown','wheel','touchmove'])document.addEventListener(event,cancel,{capture:true,passive:true});
 window.addEventListener('resize',cancel);document.addEventListener('visibilitychange',cancel);media.addEventListener('change',cancel);
 void animation.finished.then(cleanup,cleanup);return cancel;
}
export function useNavSelection(ref:RefObject<HTMLElement|null>,route:string,mobile:boolean,collapsed:boolean){
 const previous=useRef<HTMLElement|null>(null);
 useLayoutEffect(()=>{
  const host=ref.current,next=host?.querySelector<HTMLElement>('a.active')||null,old=previous.current;previous.current=next;
  if(!host||!next||!old||next===old||mobile||!canMove()||typeof next.animate!=='function')return;
  const a=old.getBoundingClientRect(),b=next.getBoundingClientRect(),h=host.getBoundingClientRect();
  if(!a.width||!b.width||!a.height||!b.height||a.top<h.top||b.bottom>h.bottom||a.bottom>h.bottom||b.top<h.top)return;
  const look=getComputedStyle(next),ghost=document.createElement('span');ghost.setAttribute('aria-hidden','true');
  Object.assign(ghost.style,{position:'absolute',pointerEvents:'none',zIndex:'0',left:(b.left-h.left-host.clientLeft+host.scrollLeft)+'px',top:(b.top-h.top-host.clientTop+host.scrollTop)+'px',width:b.width+'px',height:b.height+'px',background:look.backgroundColor,borderRadius:look.borderRadius,boxShadow:look.boxShadow,outline:look.outline,transformOrigin:'top left'});
  const saved={background:next.style.background,boxShadow:next.style.boxShadow,outline:next.style.outline};
  next.style.background='transparent';next.style.boxShadow='none';next.style.outline='none';host.prepend(ghost);
  const stop=transient(ghost,'nav-shared',[{transform:'translate('+ (a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+(a.width/b.width)+','+(a.height/b.height)+')'},{transform:'none'}],270,()=>{ghost.remove();Object.assign(next.style,saved);host.removeEventListener('scroll',onScroll);});
  function onScroll(){stop?.();}
  if(stop)host.addEventListener('scroll',onScroll,{passive:true});return stop;
 },[ref,route,mobile,collapsed]);
}
export function morphDialog(dialog:HTMLDialogElement,source:DOMRect|null){
 if(!canMove())return;
 const target=dialog.getBoundingClientRect();
 if(!target.width||!target.height)return;
 if(innerWidth<=900||innerHeight<600)return transient(dialog,'dialog-fade',[{opacity:.8,transform:'translateY(6px)'},{opacity:1,transform:'none'}],140);
 const valid=source&&source.width>0&&source.height>0;
 const sx=valid?Math.max(.55,Math.min(1,source.width/target.width)):.96,sy=valid?Math.max(.55,Math.min(1,source.height/target.height)):.96;
 const x=valid?source.x+source.width/2-target.x-target.width/2:0,y=valid?source.y+source.height/2-target.y-target.height/2:8;
 return transient(dialog,'dialog-morph',[{opacity:.45,transform:'translate('+x+'px,'+y+'px) scale('+sx+','+sy+')'},{opacity:1,transform:'none'}],260);
}
export function toggleDisclosure(details:HTMLDetailsElement){
 // Semantics change immediately, even when motion is skipped or interrupted.
 interactions.get(details)?.();
 if(!canMove()||innerWidth<=900||innerHeight<600||typeof details.animate!=='function'){details.open=!details.open;return;}
 const before=details.getBoundingClientRect().height;
 details.open=!details.open;
 const after=details.getBoundingClientRect().height;
 if(Math.abs(after-before)<2||Math.abs(after-before)>360)return;
 const overflow=details.style.overflow;details.style.overflow='hidden';
 transient(details,'disclosure',[{height:before+'px'},{height:after+'px'}],190,()=>{details.style.overflow=overflow;});
}
