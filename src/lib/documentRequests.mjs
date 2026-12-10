// Only construct the existing document API requests; authentication, caching,
 // account pinning, timeouts and single-attempt writes remain in the caller.
/** @template T @param {(path:string,method:string,body:object)=>Promise<T>} call @param {string} id @param {number} revision @param {object} fields @returns {Promise<T>} */
// revision 為 0 時建立新資料，其餘以指定版本更新。
export function revisionedSave(call,id,revision,fields){
 return call(revision?'/'+id:'',revision?'PUT':'POST',revision?{...fields,revision}:{...fields,id});
}
/** @template T @param {(path:string,method:string,body:object)=>Promise<T>} call @param {string} id @param {number} revision @returns {Promise<T>} */
// 刪除帶入目前版本，讓伺服器拒絕過期操作。
export function revisionedRemove(call,id,revision){
 return call('/'+id,'DELETE',{revision});
}
/** @param {Record<string,string>} fields @param {string|null} exactCategory @param {string|null} exactTag @param {Record<string,string>} extra */
// null 表示不篩選，空字串仍是有效的精確分類條件。
export function exactListQuery(fields,exactCategory,exactTag,extra={}){
 return '?'+new URLSearchParams({...fields,...(exactCategory===null?{}:{exactCategory}),...(exactTag===null?{}:{exactTag}),...extra});
}
