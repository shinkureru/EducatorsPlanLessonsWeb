import {useEffect,useRef} from 'react';
import type {ReactNode,RefObject} from 'react';
import {MoreHorizontal} from 'lucide-react';
// Native disclosure semantics; outside listeners exist only while the menu is open.
export default function MoreActions({variant,busy=false,active=true,children,detailsRef}:{variant:'reader'|'editor';busy?:boolean;active?:boolean;children:ReactNode;detailsRef?:RefObject<HTMLDetailsElement|null>}){
 const localRef=useRef<HTMLDetailsElement>(null),ref=detailsRef||localRef;
 useEffect(()=>{
  const d=ref.current;if(!d)return;if(!active){d.open=false;return;}
  const outside=(e:globalThis.PointerEvent)=>{if(d.open&&e.target instanceof Node&&!d.contains(e.target))d.open=false;};
  const sync=()=>{document.removeEventListener('pointerdown',outside,true);if(d.open)document.addEventListener('pointerdown',outside,true);};
  d.addEventListener('toggle',sync);sync();
  return()=>{d.removeEventListener('toggle',sync);document.removeEventListener('pointerdown',outside,true);};
 },[ref,active]);
 const close=(focus:boolean)=>{const d=ref.current;if(!d?.open)return;d.open=false;if(focus)d.querySelector('summary')?.focus({preventScroll:true});};
 return <details ref={ref} className={variant+'-more'} onKeyDown={e=>{if(e.key==='Escape'&&ref.current?.open&&e.target instanceof Node&&ref.current.contains(e.target)){e.preventDefault();e.stopPropagation();close(true);}}}><summary className="secondary" aria-disabled={busy} onClick={e=>{e.preventDefault();const d=ref.current;if(d&&(d.open||!busy))d.open=!d.open;}}><MoreHorizontal size={variant==='editor'?16:18}/>{variant==='editor'?'更多':'更多操作'}</summary><div className={variant==='editor'?'editor-more-items':'reader-more-actions'} onClick={e=>{const b=e.target instanceof Element?e.target.closest('button'):null,d=ref.current;if(b&&!b.disabled&&d?.open&&d.contains(b)){const focused=document.activeElement;close(focused===document.body||!!focused&&d.contains(focused));}}}>{children}</div></details>;
}
