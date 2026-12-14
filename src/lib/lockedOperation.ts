import {useRef,useState} from 'react';
import type {RefObject} from 'react';
import {useConfirm,discard} from '../Confirmation';
import {ApiError,explainOperation} from '../apiClient';
// 單一操作鎖阻止重複提交；失敗顯示原因，無論結果都解除鎖定。
export async function lockedOperation(lock:RefObject<boolean>,setBusy:(v:boolean)=>void,setError:(v:string)=>void,describe:(e:unknown)=>string,fn:()=>Promise<void>){
 if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await fn();}catch(e){setError(explainOperation(e,describe(e)));}finally{lock.current=false;setBusy(false);}
}

// 教案與規劃文件共用錯誤提示；權限、離線與帳號變更仍由 explainOperation 優先處理。
export function describeDocumentError(e:unknown){if(e instanceof ApiError){if(e.status===409)return '版本衝突或容量限制，原稿仍保留；請重新讀取或另存副本。';if(e.status===401||e.status===403)return '登入或授權失效，請先匯出草稿。';if(e.status===404)return '文件可能已刪除或不存在。';if(e.status===400||e.status===413)return '內容不符合格式或容量限制。';}return '連線或服務未確認，請勿視為已儲存；可重試或匯出。';}

// 三個文件庫共享草稿交易的生命週期；各庫仍負責驗證、實際讀寫及附件/排課的附加狀態。
// 不跨庫共用資料；確認後再次檢查操作鎖，成功才接受讀取或儲存結果。
export function useDocumentDraft<T extends object>(describe:(e:unknown)=>string){
 const ask=useConfirm(),lock=useRef(false),original=useRef<T|null>(null);
 const [draft,setDraft]=useState<T|null>(null),[editing,setEditing]=useState(false),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[opening,setOpening]=useState(false),[error,setError]=useState('');
 const leave=async()=>!dirty||await ask(discard());
 const run=(fn:()=>Promise<void>)=>lockedOperation(lock,setBusy,setError,describe,fn);
 function accept(next:T|null){setDraft(next);setDirty(false);original.current=null;setEditing(false);}
 function start(next:T){original.current=editing?original.current:draft?{...draft}:null;setEditing(true);setDraft(next);setDirty(true);setError('');}
 function edit(extra?:()=>void){if(!draft||lock.current)return;extra?.();original.current={...draft};setEditing(true);setError('');}
 async function cancel(extra?:(prior:T|null)=>void){if(lock.current||(dirty&&!await ask(discard()))||lock.current)return;extra?.(original.current);accept(original.current);setError('');}
 async function read(id:string,remember:(id:string)=>void,load:()=>Promise<void>){if(lock.current||!await leave()||lock.current)return;remember(id);setOpening(true);try{await run(load);}finally{setOpening(false);}}
 function clearReader(){setDraft(null);original.current=null;setError('');}
 return {ask,lock,original,draft,setDraft,editing,dirty,setDirty,busy,opening,error,setError,leave,run,accept,start,edit,cancel,read,clearReader};
}
