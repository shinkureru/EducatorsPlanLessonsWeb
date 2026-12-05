import {useLayoutEffect,useRef,useId} from 'react';
import type {ReactNode} from 'react';
import {X} from 'lucide-react';
export default function EditDialog({active,title,busy=false,onCancel,children}:{active:boolean;title:string;busy?:boolean;onCancel:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null),id=useId();
 useLayoutEffect(()=>{const d=ref.current;if(!d||!active)return;if(!d.open)d.showModal();return()=>{if(d.open)d.close();};},[active]);
 return <dialog ref={ref} className="edit-dialog" aria-labelledby={id} onCancel={e=>{e.preventDefault();if(!busy)onCancel();}}>
 <header className="edit-dialog-head"><div><span className="eyebrow">LESSON STUDIO / EDITOR</span><h2 id={id}>{title}</h2></div><button type="button" autoFocus className="icon" disabled={busy} onClick={onCancel} aria-label="關閉編輯視窗"><X size={21}/></button></header>
 <div className="edit-dialog-scroll">{children}</div></dialog>;
}
