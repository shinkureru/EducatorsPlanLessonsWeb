import {useEffect,useRef,useState} from 'react';
import type {Dispatch,SetStateAction} from 'react';
import {invalidateLists} from '../apiClient';
// 各清單獨立管理狀態；依查詢鍵避免將舊結果顯示為新條件的資料。
export function useCollectionRead<T>(active:boolean,key:string,refresh:number,setRefresh:Dispatch<SetStateAction<number>>,load:(signal:AbortSignal)=>Promise<{items:T[];hasMore:boolean}>,describe:(e:unknown)=>string,keepOnError=false,initialLoading=false){
 const [rows,setRows]=useState<T[]>([]),[more,setMore]=useState(false),[loading,setLoading]=useState(initialLoading),[listError,setListError]=useState(''),[retaining,setRetaining]=useState(false);
 const loadedKey=useRef(''),refreshSeen=useRef(refresh);
 const [requestedKey,setRequestedKey]=useState('');
 // 回到可見頁籤才重新整理，隱藏頁面移除監聽。
 useEffect(()=>{if(!active)return;const visible=()=>{if(!document.hidden)setRefresh(n=>n+1);};document.addEventListener('visibilitychange',visible);return()=>document.removeEventListener('visibilitychange',visible);},[active,setRefresh]);
 useEffect(()=>{
  // 查詢或重新整理變動時取消舊請求；同條件可暫留既有資料。
  if(!active)return;const ac=new AbortController();
  if(refreshSeen.current!==refresh){refreshSeen.current=refresh;invalidateLists();}
  setRequestedKey(key);setRetaining(loadedKey.current===key);setLoading(true);setListError('');
  void load(ac.signal).then(r=>{if(!ac.signal.aborted){loadedKey.current=key;setRows(r.items);setMore(r.hasMore);}}).catch(e=>{if(!ac.signal.aborted){if(!keepOnError){setRows([]);setMore(false);}setListError(describe(e));}}).finally(()=>{if(!ac.signal.aborted)setLoading(false);});
  return()=>ac.abort();
 },[active,key,refresh,load,describe,keepOnError]);
 const pendingKey=active&&requestedKey!==key;
 return {rows,more,loading:loading||pendingKey,listError:pendingKey?'':listError,retaining:!pendingKey&&retaining};
}
// 僅有未儲存草稿時註冊瀏覽器離頁警告。
export function useDraftGuard(dirty:boolean){
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
}
// 搜尋停頓 350 毫秒後更新查詢，並回到第一頁。
export function useDebouncedQuery(active:boolean,input:string,query:string,setQuery:Dispatch<SetStateAction<string>>,setPage:Dispatch<SetStateAction<number>>){
 useEffect(()=>{if(!active||input.trim()===query)return;const t=setTimeout(()=>{setQuery(input.trim());setPage(1);},350);return()=>clearTimeout(t);},[active,input,query,setQuery,setPage]);
}

// 分析頁分類或標籤範圍改變時，同步重置各庫自己的搜尋條件，避免先以舊篩選送出查詢。
export function useScopeReset(scope:string|null,tagScope:boolean,reset:()=>void){const key=JSON.stringify([scope,tagScope]),[previous,setPrevious]=useState(key);if(key!==previous){setPrevious(key);reset();}}
