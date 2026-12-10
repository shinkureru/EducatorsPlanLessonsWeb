// 只快取清單摘要，限目前文件，不持久儲存。
// 共用請求屬於所有仍在等待的呼叫端，不由單一元件獨占。
export function createReadCoordinator({ttl=10000,max=32,now=Date.now}={}){
 const values=new Map(),pending=new Map();let generation=0;
 // 世代編號阻止清除前的舊請求重新填入快取。
 function clear(){generation++;values.clear();pending.clear();}
 /**
  * @param {string} key
  * @param {(signal:AbortSignal)=>any} load
  * @param {AbortSignal} [signal]
  */
 async function read(key,load,signal){
  signal?.throwIfAborted();
  const cached=values.get(key);if(cached&&cached.until>now()){values.delete(key);values.set(key,cached);return structuredClone(cached.value);}
  values.delete(key);
  let task=pending.get(key);
  if(!task){
   const epoch=generation,controller=new AbortController();
   task={controller,users:0,settled:false,promise:null};
   const entry=task;
   entry.promise=Promise.resolve().then(()=>{controller.signal.throwIfAborted();return load(controller.signal);}).then(value=>{
    if(!controller.signal.aborted&&epoch===generation){values.set(key,{value:structuredClone(value),until:now()+ttl});while(values.size>max)values.delete(values.keys().next().value);}return value;
   });
   pending.set(key,entry);
   const settle=()=>{entry.settled=true;if(pending.get(key)===entry)pending.delete(key);};
   entry.promise.then(settle,settle);
  }
  const entry=task;entry.users++;
  return new Promise((resolve,reject)=>{
   let done=false;
   // 最後一個等待者離開才取消底層請求，避免影響其他元件。
   const release=()=>{if(done)return false;done=true;signal?.removeEventListener('abort',abort);entry.users--;if(!entry.users&&!entry.settled){if(pending.get(key)===entry)pending.delete(key);entry.controller.abort();}return true;};
   const abort=()=>{if(release())reject(signal.reason);};
   entry.promise.then(value=>{if(release()){try{resolve(structuredClone(value));}catch(e){reject(e);}}},error=>{if(release())reject(error);});
   signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  });
 }
 return {read,clear};
}
export function isListPath(path){return /^\/api\/(?:lessons|resources|planner|notes\/history)\?/.test(path);}
/** @param {number} ms @param {AbortSignal} [signal] */
function abortableDelay(ms,signal){
 return new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(signal.reason);return;}
  const finish=()=>{signal?.removeEventListener('abort',abort);resolve();};
  const timer=setTimeout(finish,ms);
  const abort=()=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);reject(signal.reason);};
  signal?.addEventListener('abort',abort,{once:true});
 });
}
/** @param {()=>Promise<any>} load @param {{sleep?:(ms:number,signal?:AbortSignal)=>Promise<any>,signal?:AbortSignal}} [options] */
// 只對暫時性讀取錯誤重試一次；取消與其他錯誤直接傳回。
export async function retryRead(load,{sleep=abortableDelay,signal}={}){
 signal?.throwIfAborted();
 try{return await load();}catch(e){signal?.throwIfAborted();if(!(e instanceof TypeError)&&![502,503,504].includes(e?.status))throw e;await sleep(250,signal);signal?.throwIfAborted();return load();}
}
