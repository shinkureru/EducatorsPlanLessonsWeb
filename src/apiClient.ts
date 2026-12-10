import {createReadCoordinator,isListPath,retryRead} from './lib/readCoordinator.mjs';
import {sessionKey,getConnection,noteResponse,noteNetwork,subscribeConnection} from './connection';
// 集中傳輸錯誤代碼，方便介面區分帳號變更、離線與伺服器失敗。
export class ApiError extends Error{constructor(public status:number,public code:string){super(code);}}
// Public Pages never has a private transport or cached API responses.
const reads=import.meta.env.MODE==='demo'?null:createReadCoordinator();
export function invalidateLists(){reads?.clear();}
if(import.meta.env.MODE!=='demo'){
 subscribeConnection(()=>{if(getConnection().kind!=='ready')invalidateLists();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)invalidateLists();});
 window.addEventListener('pagehide',invalidateLists);
 window.addEventListener('pageshow',e=>{if(e.persisted)invalidateLists();});
}
function connectionError(){const kind=getConnection().kind;return new ApiError(kind==='expired'?401:kind==='denied'?403:kind==='changed'?409:0,kind==='changed'?'account_changed':kind==='offline'?'offline':'connection_unconfirmed');}
// 私人傳輸只允許同源 API；固定帳號識別、禁止重導及瀏覽器快取。
export async function authenticatedFetch(path:string,init:RequestInit={}):Promise<Response>{
 if(!path.startsWith('/api/')||path.startsWith('//'))throw Error('invalid_api_path');
 if(import.meta.env.MODE==='demo')throw Error('demo_network_disabled');
 const key=await sessionKey();if(!key)throw connectionError();
 if(init.signal?.aborted)throw new DOMException('Aborted','AbortError');
 const headers=new Headers(init.headers);headers.set('X-Lesson-Account',key);
 let r:Response;try{r=await fetch(path,{...init,headers,credentials:'same-origin',redirect:'manual',cache:'no-store'});}catch(e){if(!init.signal?.aborted)noteNetwork();throw e;}
 noteResponse(r);
 if(r.type==='opaqueredirect'||[401,403].includes(r.status)||r.status===409&&r.headers.get('X-Lesson-Account-Changed')==='1'||getConnection().kind==='changed')throw connectionError();
 return r;
}
// 合併呼叫端取消與請求逾時；finally 必須清理計時器及監聽。
async function requestJson<T>(path:string,method:string,body:BodyInit|undefined,headers:Record<string,string>|undefined,timeout:number,signal?:AbortSignal):Promise<T>{signal?.throwIfAborted();const ac=new AbortController(),abort=()=>ac.abort(),timer=setTimeout(abort,timeout);signal?.addEventListener('abort',abort,{once:true});
 try{const r=await authenticatedFetch(path,{method,body,headers,signal:ac.signal});
 if(!r.headers.get('content-type')?.includes('application/json'))throw new ApiError(r.status,'connection_unconfirmed');
 const data=await r.json();signal?.throwIfAborted();if(getConnection().kind==='changed')throw connectionError();if(!r.ok)throw new ApiError(r.status,data.error||'request_failed');return data as T;
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}}
// Read a fresh response exactly once, without touching the shared list coordinator.
export async function readUncachedJson(path:string,signal?:AbortSignal){signal?.throwIfAborted();if(import.meta.env.MODE==='demo')throw Error('demo_network_disabled');return requestJson<unknown>(path,'GET',undefined,undefined,15000,signal);}
// 清單讀取可合併與有限重試；非清單讀取及寫入不使用此快取。
export async function jsonRequest<T>(path:string,method='GET',body?:BodyInit,headers?:Record<string,string>,timeout=15000,consumerSignal?:AbortSignal):Promise<T>{
 // Verify account before serving cached data. All writes still have exactly one attempt.
 consumerSignal?.throwIfAborted();if(import.meta.env.MODE==='demo')throw Error('demo_network_disabled');if(!await sessionKey())throw connectionError();consumerSignal?.throwIfAborted();
 const load=(signal?:AbortSignal)=>requestJson<T>(path,method,body,headers,timeout,signal);
 if(method==='GET'){if(isListPath(path)){const data=await reads!.read(path,signal=>retryRead(()=>load(signal),{signal}),consumerSignal);if(getConnection().kind==='changed')throw connectionError();return data;}return load(consumerSignal);}
 invalidateLists();try{return await load();}finally{invalidateLists();}
}
// 將已知錯誤轉為保留草稿、核對結果的提示，不假設寫入已成功。
export function explainOperation(e:unknown,fallback:string){if(e instanceof ApiError){if(e.code==='account_changed')return '登入帳號已變更，本頁停止雲端讀寫。請先匯出草稿，再重新開啟工作台。';if(e.status===401||e.status===403)return '登入或授權需要確認。請先保留或匯出草稿。';if(e.code==='offline')return '網路已中斷，原稿保留。恢復連線後請核對儲存結果。';if(e.status===0||[502,503,504].includes(e.status))return '連線或儲存服務暫時無法確認，原稿保留。請先核對資料，再重試。';}return fallback;}

// Shared JSON-body adapter; preserve each feature's timeout and consumer cancellation.
export function jsonBodyRequest<T>(path:string,method:string,body:unknown,timeout=15000,signal?:AbortSignal):Promise<T>{
 return jsonRequest<T>(path,method,body===undefined?undefined:JSON.stringify(body),body===undefined?undefined:{'Content-Type':'application/json'},timeout,signal);
}
