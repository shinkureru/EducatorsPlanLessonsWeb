import {useLayoutEffect,useRef} from 'react';
import {ArrowLeft} from 'lucide-react';
/** One document scroll; preserve list position on returning, no persistent private state. */
export function useReadingNavigation(active:boolean,reading:boolean){
 const previous=useRef(false),listY=useRef(0);
 const rememberList=()=>{if(!reading)listY.current=window.scrollY;};
 useLayoutEffect(()=>{if(!active)return;if(reading!==previous.current){window.scrollTo({top:reading?0:listY.current,behavior:'instant'});previous.current=reading;}},[active,reading]);
 return rememberList;
}
export function BackToCollection({onClick,disabled=false,label='返回清單'}:{onClick:()=>void;disabled?:boolean;label?:string}){
 return <button type="button" className="secondary reader-back" onClick={onClick} disabled={disabled}><ArrowLeft size={17}/>{label}</button>;
}
