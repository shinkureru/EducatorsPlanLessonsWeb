// Only list metadata, bounded to a single document. No persistent storage.
export function createReadCoordinator({ttl=10000,max=32,now=Date.now}={}){
 const values=new Map(),pending=new Map();let generation=0;
 function clear(){generation++;values.clear();pending.clear();}
 async function read(key,load){
  const cached=values.get(key);if(cached&&cached.until>now()){values.delete(key);values.set(key,cached);return structuredClone(cached.value);}
  values.delete(key);
  let task=pending.get(key);
  if(!task){const epoch=generation;task=Promise.resolve().then(load).then(value=>{if(epoch===generation){values.set(key,{value:structuredClone(value),until:now()+ttl});while(values.size>max)values.delete(values.keys().next().value);}return value;});pending.set(key,task);task.then(()=>{if(pending.get(key)===task)pending.delete(key);},()=>{if(pending.get(key)===task)pending.delete(key);});}
  return structuredClone(await task);
 }
 return {read,clear};
}
export function isListPath(path){return /^\/api\/(?:lessons|resources|planner|notes\/history)\?/.test(path);}
export async function retryRead(load,{sleep=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 try{return await load();}catch(e){if(!(e instanceof TypeError)&&![502,503,504].includes(e?.status))throw e;await sleep(250);return load();}
}
