import type {RefObject} from 'react';
import {ApiError,explainOperation} from '../apiClient';
// 單一操作鎖阻止重複提交；失敗顯示原因，無論結果都解除鎖定。
export async function lockedOperation(lock:RefObject<boolean>,setBusy:(v:boolean)=>void,setError:(v:string)=>void,describe:(e:unknown)=>string,fn:()=>Promise<void>){
 if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await fn();}catch(e){setError(explainOperation(e,describe(e)));}finally{lock.current=false;setBusy(false);}
}

// 教案與規劃文件共用錯誤提示；權限、離線與帳號變更仍由 explainOperation 優先處理。
export function describeDocumentError(e:unknown){if(e instanceof ApiError){if(e.status===409)return '版本衝突或容量限制，原稿仍保留；請重新讀取或另存副本。';if(e.status===401||e.status===403)return '登入或授權失效，請先匯出草稿。';if(e.status===404)return '文件可能已刪除或不存在。';if(e.status===400||e.status===413)return '內容不符合格式或容量限制。';}return '連線或服務未確認，請勿視為已儲存；可重試或匯出。';}
