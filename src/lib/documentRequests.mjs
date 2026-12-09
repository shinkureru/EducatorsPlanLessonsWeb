// Only construct the existing document API requests; authentication, caching,
 // account pinning, timeouts and single-attempt writes remain in the caller.
/** @template T @param {(path:string,method:string,body:object)=>Promise<T>} call @param {string} id @param {number} revision @param {object} fields @returns {Promise<T>} */
export function revisionedSave(call,id,revision,fields){
 return call(revision?'/'+id:'',revision?'PUT':'POST',revision?{...fields,revision}:{...fields,id});
}
/** @template T @param {(path:string,method:string,body:object)=>Promise<T>} call @param {string} id @param {number} revision @returns {Promise<T>} */
export function revisionedRemove(call,id,revision){
 return call('/'+id,'DELETE',{revision});
}
/** @param {Record<string,string>} fields @param {string|null} exactCategory @param {string|null} exactTag @param {Record<string,string>} extra */
export function exactListQuery(fields,exactCategory,exactTag,extra={}){
 return '?'+new URLSearchParams({...fields,...(exactCategory===null?{}:{exactCategory}),...(exactTag===null?{}:{exactTag}),...extra});
}
