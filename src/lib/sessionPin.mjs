// Document-local account pin. Never persist identifiers or treat them as credentials.
export function createSessionPin(){
 let pinned=null,blocked=false;
 return {get key(){return pinned;},get blocked(){return blocked;},accept(key){if(blocked)return false;if(typeof key!=='string'||! /^[a-f0-9]{64}$/.test(key))return false;if(pinned!==null&&pinned!==key){blocked=true;return false;}pinned=key;return true;},block(){blocked=true;}};
}
export function sessionFailure(response){if(response.type==='opaqueredirect'||response.status===401)return 'expired';if(response.status===403)return 'denied';return 'unavailable';}
