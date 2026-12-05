import {createContext,useContext,useLayoutEffect,useEffect,useId,useRef,useState,useCallback} from 'react';
import type {ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {AlertTriangle,HelpCircle} from 'lucide-react';
type Options={title:string;message:string;confirmLabel:string;danger?:boolean};
type Ask=(options:Options)=>Promise<boolean>;
const Context=createContext<Ask|null>(null);
export function useConfirm(){const ask=useContext(Context);if(!ask)throw Error('ConfirmationProvider required');return ask;}
export const discard=(message='尚未儲存的修改將會遺失。')=>({title:'放棄修改？',message,confirmLabel:'放棄修改',danger:true});
export const deletion=(message:string)=>({title:'確認刪除？',message,confirmLabel:'確認刪除',danger:true});
export function ConfirmationProvider({children}:{children:ReactNode}){
 const [options,setOptions]=useState<Options|null>(null),pending=useRef<((v:boolean)=>void)|null>(null),dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null),origin=useRef<HTMLElement|null>(null);
 const titleId=useId(),descriptionId=useId();
 const ask=useCallback<Ask>(o=>{if(pending.current)return Promise.resolve(false);origin.current=document.activeElement instanceof HTMLElement?document.activeElement:null;return new Promise(resolve=>{pending.current=resolve;setOptions(o);});},[]);
 const finish=useCallback((value:boolean)=>{const resolve=pending.current;if(!resolve)return;pending.current=null;if(dialog.current?.open)dialog.current.close();setOptions(null);const target=origin.current;origin.current=null;if(target?.isConnected)target.focus({preventScroll:true});resolve(value);},[]);
 useLayoutEffect(()=>{if(options&&dialog.current&&!dialog.current.open){dialog.current.showModal();cancel.current?.focus({preventScroll:true});}},[options]);
 useEffect(()=>()=>{if(pending.current){pending.current(false);pending.current=null;}},[]);
 return <Context.Provider value={ask}>{children}{options&&createPortal(<dialog ref={dialog} className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish(false);}}} onCancel={e=>{e.preventDefault();e.stopPropagation();finish(false);}} onClose={e=>{if(e.currentTarget===dialog.current&&!e.currentTarget.open&&pending.current)finish(false);}}><div className="confirm-body"><span className={'confirm-symbol '+(options.danger?'is-danger':'')}>{options.danger?<AlertTriangle size={23}/>:<HelpCircle size={23}/>}</span><h2 id={titleId}>{options.title}</h2><p id={descriptionId}>{options.message}</p><div className="confirm-actions"><button ref={cancel} className="secondary" type="button" onClick={()=>finish(false)}>取消</button><button className={'primary '+(options.danger?'confirm-danger':'')} type="button" onClick={()=>finish(true)}>{options.confirmLabel}</button></div></div></dialog>,document.body)}</Context.Provider>;
}
