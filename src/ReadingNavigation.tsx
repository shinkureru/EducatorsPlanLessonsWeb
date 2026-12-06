import {useLayoutEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {ArrowLeft,ArrowUp,MoreHorizontal} from 'lucide-react';
/** Restore the selected row's focus and the collection's document scroll position. */
export function useReadingNavigation(active:boolean,reading:boolean){
 const previous=useRef(false),listY=useRef(0),lastRow=useRef<HTMLElement|null>(null);
 const rememberList=(id?:string)=>{if(!reading){listY.current=window.scrollY;lastRow.current=id?Array.from(document.querySelectorAll<HTMLElement>('main .collection-list .lesson-row[data-record-id]')).find(e=>e.dataset.recordId===id&&e.getClientRects().length)||null:null;}};
 useLayoutEffect(()=>{if(!active){previous.current=false;listY.current=0;lastRow.current=null;return;}if(reading!==previous.current){if(!reading){const row=lastRow.current;if(row?.isConnected&&row.getClientRects().length&&!row.hasAttribute('disabled'))row.focus({preventScroll:true});else{const button=Array.from(document.querySelectorAll<HTMLButtonElement>('main .collection-list .primary')).find(e=>e.getClientRects().length&&!e.disabled);button?.focus({preventScroll:true});}}window.scrollTo({top:reading?0:listY.current,behavior:'instant'});previous.current=reading;}},[active,reading]);
 return rememberList;
}
export function BackToCollection({onClick,disabled=false,label='返回清單'}:{onClick:()=>void;disabled?:boolean;label?:string}){
 return <button type="button" className="secondary reader-back" onClick={onClick} disabled={disabled}><ArrowLeft size={17}/>{label}</button>;
}
export function ReaderToolbar({onBack,backLabel,busy=false,children,more}:{onBack:()=>void;backLabel?:string;busy?:boolean;children:ReactNode;more:ReactNode}){
 const details=useRef<HTMLDetailsElement>(null),[projection,setProjection]=useState(false);
 useLayoutEffect(()=>{const reader=details.current?.closest<HTMLElement>('.reader-panel,.note-reader');if(!reader)return;if(projection)reader.dataset.projection='true';return()=>{delete reader.dataset.projection;};},[projection]);
 useLayoutEffect(()=>{const root=details.current?.closest('.reader-toolbar');if(root?.getClientRects().length&&document.activeElement===document.body)root.querySelector<HTMLButtonElement>('.reader-back')?.focus({preventScroll:true});},[]);
 return <div className="reader-toolbar" aria-busy={busy}><BackToCollection onClick={onBack} label={backLabel} disabled={busy}/><div className="reader-main-actions">{children}<details ref={details} className="reader-more" onKeyDown={e=>{if(e.key==='Escape'&&details.current?.open){e.preventDefault();e.stopPropagation();details.current.open=false;details.current.querySelector('summary')?.focus();}}}><summary className="secondary"><MoreHorizontal size={18}/>更多操作</summary><div className="reader-more-actions" onClick={e=>{const el=e.target instanceof Element?e.target.closest('button'):null;if(el&&!el.hasAttribute('disabled')&&details.current?.open&&details.current.contains(el)){details.current.open=false;details.current.querySelector('summary')?.focus({preventScroll:true});}}}><button type="button" className="secondary" disabled={busy} aria-pressed={projection} onClick={()=>setProjection(v=>!v)}>投影大字</button>{more}</div></details></div></div>;
}
export function ReaderEnd({onBack,backLabel,busy=false}:{onBack:()=>void;backLabel?:string;busy?:boolean}){
 return <footer className="reader-end"><BackToCollection onClick={onBack} label={backLabel} disabled={busy}/><button className="secondary" type="button" onClick={()=>{window.scrollTo({top:0,behavior:'instant'});const back=Array.from(document.querySelectorAll<HTMLButtonElement>('main .reader-toolbar .reader-back')).find(e=>e.getClientRects().length);back?.focus({preventScroll:true});}}><ArrowUp size={16}/>回到頂部</button></footer>;
}
