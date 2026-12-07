import {useEffect,useRef,useState} from 'react';
import type {Dispatch,SetStateAction} from 'react';
import {invalidateLists} from '../apiClient';
// Each mounted collection owns its own state and cancellation signal.
export function useCollectionRead<T>(active:boolean,key:string,refresh:number,setRefresh:Dispatch<SetStateAction<number>>,load:(signal:AbortSignal)=>Promise<{items:T[];hasMore:boolean}>,describe:(e:unknown)=>string,keepOnError=false,initialLoading=false){
 const [rows,setRows]=useState<T[]>([]),[more,setMore]=useState(false),[loading,setLoading]=useState(initialLoading),[listError,setListError]=useState(''),[retaining,setRetaining]=useState(false);
 const loadedKey=useRef(''),refreshSeen=useRef(refresh);
 const [requestedKey,setRequestedKey]=useState('');
 useEffect(()=>{if(!active)return;const visible=()=>{if(!document.hidden)setRefresh(n=>n+1);};document.addEventListener('visibilitychange',visible);return()=>document.removeEventListener('visibilitychange',visible);},[active,setRefresh]);
 useEffect(()=>{
  if(!active)return;const ac=new AbortController();
  if(refreshSeen.current!==refresh){refreshSeen.current=refresh;invalidateLists();}
  setRequestedKey(key);setRetaining(loadedKey.current===key);setLoading(true);setListError('');
  void load(ac.signal).then(r=>{if(!ac.signal.aborted){loadedKey.current=key;setRows(r.items);setMore(r.hasMore);}}).catch(e=>{if(!ac.signal.aborted){if(!keepOnError){setRows([]);setMore(false);}setListError(describe(e));}}).finally(()=>{if(!ac.signal.aborted)setLoading(false);});
  return()=>ac.abort();
 },[active,key,refresh,load,describe,keepOnError]);
 const pendingKey=active&&requestedKey!==key;
 return {rows,more,loading:loading||pendingKey,listError:pendingKey?'':listError,retaining:!pendingKey&&retaining};
}
export function useDraftGuard(dirty:boolean){
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
}
export function useDebouncedQuery(active:boolean,input:string,query:string,setQuery:Dispatch<SetStateAction<string>>,setPage:Dispatch<SetStateAction<number>>){
 useEffect(()=>{if(!active||input.trim()===query)return;const t=setTimeout(()=>{setQuery(input.trim());setPage(1);},350);return()=>clearTimeout(t);},[active,input,query,setQuery,setPage]);
}
