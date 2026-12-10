import {createSessionPin,sessionFailure} from './lib/sessionPin.mjs';
import {demo,publicDemo} from './demoMode';
export type ConnectionKind='checking'|'ready'|'demo'|'offline'|'expired'|'denied'|'unavailable'|'changed';
type Status={kind:ConnectionKind;label:string;detail:string};
// 將連線狀態映射為介面提示，提醒使用者保留草稿。
const labels:Record<ConnectionKind,[string,string]>={checking:['連線確認中','正在確認工作台身分'],ready:['已驗證登入','可以使用雲端儲存'],demo:[publicDemo?'公開測試站':'本機預覽','僅使用虛構資料，重新整理即重置'],offline:['網路已中斷','尚未儲存的內容保留於目前頁面，請勿關閉或重新整理。'],expired:['需要重新登入','請先匯出未儲存草稿，再於新分頁開啟工作台重新登入。'],denied:['無法確認授權','請確認登入帳號及存取權限；先保留或匯出草稿。'],unavailable:['連線未確認','請檢查網路，重試確認；未確認的儲存不代表已完成。'],changed:['登入帳號已變更','為避免將原帳號草稿寫入另一帳號，本頁已停止雲端讀寫。請先安全匯出草稿，再重新開啟工作台。']};
// 固定帳號識別僅存在目前文件；訂閱者在狀態改變時重新整理介面。
const pin=createSessionPin(),listeners=new Set<()=>void>();
const status=(kind:ConnectionKind):Status=>({kind,label:labels[kind][0],detail:labels[kind][1]});
let current=status(demo?'demo':'checking'),pending:Promise<boolean>|null=null;
export function getConnection(){return current;}
export function subscribeConnection(f:()=>void){listeners.add(f);return()=>{listeners.delete(f);};}
function set(kind:ConnectionKind){if(pin.blocked)kind='changed';if(current.kind===kind)return;current=status(kind);for(const f of listeners)f();}
// 伺服器回應帳號切換或授權失敗時更新狀態，禁止誤寫。
export function noteResponse(r:Response){if(r.status===409&&r.headers.get('X-Lesson-Account-Changed')==='1'){pin.block();set('changed');}else if(r.type==='opaqueredirect'||r.status===401||r.status===403)set(sessionFailure(r) as ConnectionKind);}
export function noteNetwork(){if(!navigator.onLine)set('offline');else if(current.kind==='ready'||current.kind==='checking')set('unavailable');}
// 共用進行中的登入確認，使用逾時與固定帳號檢查，避免重複請求。
export async function checkConnection():Promise<boolean>{
 if(demo)return true;if(pin.blocked)return false;if(!navigator.onLine){set('offline');return false;}if(pending)return pending;
 pending=(async()=>{const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),8000);try{
 const r=await fetch('/api/session',{credentials:'same-origin',cache:'no-store',signal:ac.signal,redirect:'manual'});
 if(!r.ok||!r.headers.get('content-type')?.includes('application/json')){set(sessionFailure(r) as ConnectionKind);return false;}
 const data=await r.json();if(data.authenticated!==true||typeof data.accountKey!=='string'||! /^[a-f0-9]{64}$/.test(data.accountKey)){set('unavailable');return false;}
 if(!navigator.onLine){set('offline');return false;}if(!pin.accept(data.accountKey)){set('changed');return false;}set('ready');return true;
 }catch{set(navigator.onLine?'unavailable':'offline');return false;}finally{clearTimeout(timer);}})();
 try{return await pending;}finally{pending=null;}
}
// 每次私人請求先確認目前帳號；Demo 不允許取得傳輸識別。
export async function sessionKey(){if(demo)throw Error('demo_network_disabled');if(current.kind!=='ready'||!pin.key){if(!await checkConnection())return null;}return pin.blocked?null:pin.key;}
if(!demo){window.addEventListener('offline',()=>set('offline'));window.addEventListener('online',()=>{void checkConnection();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)void checkConnection();});window.addEventListener('pageshow',e=>{if(e.persisted)void checkConnection();});}
