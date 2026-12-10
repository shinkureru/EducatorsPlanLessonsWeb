// Document-local account pin. Never persist identifiers or treat them as credentials.
// 首次驗證成功後固定帳號；帳號變更時本文件永久阻止後續雲端操作。
export function createSessionPin(){
 let pinned=null,blocked=false;
 return {get key(){return pinned;},get blocked(){return blocked;},accept(key){if(blocked)return false;if(typeof key!=='string'||! /^[a-f0-9]{64}$/.test(key))return false;if(pinned!==null&&pinned!==key){blocked=true;return false;}pinned=key;return true;},block(){blocked=true;}};
}
// 統一映射登入逾期、授權拒絕與其他未確認連線。
export function sessionFailure(response){if(response.type==='opaqueredirect'||response.status===401)return 'expired';if(response.status===403)return 'denied';return 'unavailable';}
