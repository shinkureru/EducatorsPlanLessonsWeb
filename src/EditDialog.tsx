import {useLayoutEffect,useRef,useId,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {X} from 'lucide-react';
export default function EditDialog({active,title,busy=false,onCancel,children}:{active:boolean;title:string;busy?:boolean;onCancel:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null),id=useId();const [notice,setNotice]=useState('');
 useEffect(()=>{let timer:ReturnType<typeof setTimeout>;const f=(e:Event)=>{if(!ref.current?.open)return;setNotice(String((e as CustomEvent).detail));clearTimeout(timer);timer=setTimeout(()=>setNotice(''),3200);};window.addEventListener('lesson:notice',f);return()=>{clearTimeout(timer);window.removeEventListener('lesson:notice',f);};},[]);
 useLayoutEffect(()=>{const d=ref.current;if(!d||!active)return;if(!d.open)d.showModal();return()=>{if(d.open)d.close();};},[active]);
 return <dialog ref={ref} className="edit-dialog" aria-labelledby={id} onCancel={e=>{e.preventDefault();if(!busy)onCancel();}}>
 <header className="edit-dialog-head"><div><span className="eyebrow">LESSON STUDIO / EDITOR</span><h2 id={id}>{title}</h2></div><button type="button" autoFocus className="icon" disabled={busy} onClick={onCancel} aria-label="關閉編輯視窗"><X size={21}/></button></header>
 {notice&&<div className="edit-dialog-notice" role="status">{notice}</div>}<div className="edit-dialog-scroll">{children}</div></dialog>;
}
