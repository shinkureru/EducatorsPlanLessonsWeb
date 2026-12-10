import type {RefObject} from 'react';
import {explainOperation} from '../apiClient';
// 單一操作鎖阻止重複提交；失敗顯示原因，無論結果都解除鎖定。
export async function lockedOperation(lock:RefObject<boolean>,setBusy:(v:boolean)=>void,setError:(v:string)=>void,describe:(e:unknown)=>string,fn:()=>Promise<void>){
 if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await fn();}catch(e){setError(explainOperation(e,describe(e)));}finally{lock.current=false;setBusy(false);}
}
