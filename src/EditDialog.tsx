import {useLayoutEffect,useRef,useId,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import ConnectionBanner from './ConnectionBanner';
import {X,MoreHorizontal} from 'lucide-react';
import './editor-layout.css';
import {morphDialog,toggleDisclosure,cancelInteractionMotion} from './motion';
export function EditorMore({children,busy=false}:{children:ReactNode;busy?:boolean}){
 const ref=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{const outside=(e:globalThis.PointerEvent)=>{const d=ref.current;if(d?.open&&e.target instanceof Node&&!d.contains(e.target))d.open=false;};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[]);
 return <details ref={ref} className="editor-more" onKeyDown={e=>{if(e.key==='Escape'&&ref.current?.open){e.preventDefault();e.stopPropagation();cancelInteractionMotion(ref.current);ref.current.open=false;ref.current.querySelector('summary')?.focus({preventScroll:true});}}}><summary className="secondary" aria-disabled={busy} onClick={e=>{e.preventDefault();if(!busy&&ref.current)ref.current.open=!ref.current.open;}}><MoreHorizontal size={16}/>更多</summary><div className="editor-more-items" onClick={e=>{const b=e.target instanceof Element?e.target.closest('button'):null;if(b&&!b.disabled&&ref.current){cancelInteractionMotion(ref.current);ref.current.open=false;if(document.activeElement===b)ref.current.querySelector('summary')?.focus({preventScroll:true});}}}>{children}</div></details>;
}
export function EditorMeta({children}:{children:ReactNode}){
 return <details className="editor-meta"><summary onClick={e=>{e.preventDefault();toggleDisclosure(e.currentTarget.parentElement as HTMLDetailsElement);}}>分類、標籤與其他設定</summary><div className="editor-meta-fields">{children}</div></details>;
}
export default function EditDialog({active,title,busy=false,onCancel,children,actions}:{active:boolean;title:string;busy?:boolean;onCancel:()=>void;children:ReactNode;actions:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null),id=useId();const [notice,setNotice]=useState('');const [noticeKind,setNoticeKind]=useState<'success'|'error'|'info'>('success');
 useEffect(()=>{let timer:ReturnType<typeof setTimeout>;const f=(e:Event)=>{if(!ref.current?.open)return;const d=(e as CustomEvent<{msg:string;kind:'success'|'error'|'info'}>).detail;setNotice(d.msg);setNoticeKind(d.kind);clearTimeout(timer);timer=setTimeout(()=>setNotice(''),3200);};window.addEventListener('lesson:notice',f);return()=>{clearTimeout(timer);window.removeEventListener('lesson:notice',f);};},[]);
 useLayoutEffect(()=>{const el=ref.current,v=window.visualViewport;if(!active||!el||!v)return;let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(v.scale>1.05){el.style.removeProperty('--editor-vv-height');el.style.removeProperty('--editor-vv-top');return;}el.style.setProperty('--editor-vv-height',Math.round(v.height)+'px');el.style.setProperty('--editor-vv-top',Math.round(v.offsetTop)+'px');});};update();v.addEventListener('resize',update);v.addEventListener('scroll',update);return()=>{cancelAnimationFrame(frame);v.removeEventListener('resize',update);v.removeEventListener('scroll',update);el.style.removeProperty('--editor-vv-height');el.style.removeProperty('--editor-vv-top');};},[active]);
 useLayoutEffect(()=>{const d=ref.current;if(!d||!active)return;if(d.open)return;const opener=document.activeElement instanceof HTMLElement?document.activeElement.getBoundingClientRect():null;d.showModal();const stop=morphDialog(d,opener);return()=>{stop?.();cancelInteractionMotion(d);if(d.open)d.close();};},[active]);
 return <dialog ref={ref} className="edit-dialog" aria-labelledby={id} onCancel={e=>{e.preventDefault();if(!busy)onCancel();}}>
 <header className="edit-dialog-head"><div><span className="eyebrow">LESSON STUDIO / EDITOR</span><h2 id={id}>{title}</h2></div><button type="button" autoFocus className="icon" disabled={busy} onClick={onCancel} aria-label="關閉編輯視窗"><X size={21}/></button></header>
 {notice&&<div className={"edit-dialog-notice notice-"+noticeKind} role={noticeKind==='error'?'alert':'status'}>{notice}</div>}<div className="edit-dialog-actions">{actions}</div><div className="edit-dialog-scroll"><ConnectionBanner compact/>{children}</div></dialog>;
}
