import {createReadCoordinator,isListPath,retryRead} from './lib/readCoordinator.mjs';
export class ApiError extends Error{constructor(public status:number,public code:string){super(code);}}
const reads=createReadCoordinator();
export function invalidateLists(){reads.clear();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)invalidateLists();});
window.addEventListener('pagehide',invalidateLists);
window.addEventListener('pageshow',e=>{if(e.persisted)invalidateLists();});
export async function jsonRequest<T>(path:string,method='GET',body?:BodyInit,headers?:Record<string,string>,timeout=15000):Promise<T>{
 const load=async()=>{const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),timeout);
 try{const r=await fetch(path,{method,body,headers,signal:ac.signal,credentials:'same-origin',redirect:'error',cache:'no-store'});
 if(r.status===401||r.status===403)invalidateLists();
 if(!r.headers.get('content-type')?.includes('application/json'))throw new ApiError(r.status,'connection_unconfirmed');
 const data=await r.json();if(!r.ok)throw new ApiError(r.status,data.error||'request_failed');return data as T;
 }finally{clearTimeout(timer);}};
 if(method==='GET'){if(isListPath(path))return reads.read(path,()=>retryRead(load));return load();}
 invalidateLists();try{return await load();}finally{invalidateLists();}
}
