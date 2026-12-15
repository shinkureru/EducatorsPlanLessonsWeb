// Worker API 與離線 ZIP 共用純文件驗證；不含請求、資料庫、授權或儲存依賴。
import {validDate} from './calendar.mjs';
export const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
import {TEXT_LIMITS,TEXT_FIELDS,RESOURCE_FIELDS,PLANNER_FIELDS} from './documentFields.mjs';
export {TEXT_LIMITS,RESOURCE_FIELDS,PLANNER_FIELDS};
export const PLANNER_KINDS=Object.freeze(['calendar','template','worksheet','idea','reflection']);
const enc=new TextEncoder();
export function validRevision(v){return Number.isSafeInteger(v)&&v>=1&&v<2147483647;}
export function validText(v,max){return typeof v==='string'&&!v.includes('\u0000')&&enc.encode(v).length<=max;}
// 文件與備份共用精確欄位檢查，拒絕額外或缺少欄位。
export const exactKeys=(v,ks)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
// 建立與更新必須符合精確欄位數及版本/ID 契約，拒絕額外欄位。
function validCore(v,create,fields){
 if(!exactKeys(v,[...fields,create?'id':'revision']))return false;
 if(create?(typeof v.id!=='string'||!ID.test(v.id)):!validRevision(v.revision))return false;
 return Object.entries(TEXT_LIMITS).every(([k,max])=>validText(v[k],max))&&!!v.title_md.trim();
}
const linked=v=>v===null||typeof v==='string'&&ID.test(v);
export function validPayload(v,mode){return validCore(v,mode==='create',TEXT_FIELDS);}
export function safeURL(v){if(v==='')return true;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&v.length<=2048;}catch{return false;}}
export function validResource(v,create){
 return validCore(v,create,RESOURCE_FIELDS)&&['material','film'].includes(v.kind)&&typeof v.url==='string'&&safeURL(v.url)&&[0,1].includes(v.favorite)&&linked(v.lesson_id);
}
const validTime=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
// 非課程文件不得帶有日期；課程開始與結束時間須同時存在且順序正確。
export function validEntry(v,create){
 if(!validCore(v,create,PLANNER_FIELDS)||!PLANNER_KINDS.includes(v.kind)||!['planned','done'].includes(v.status)||!linked(v.lesson_id))return false;
 if(v.kind!=='calendar')return v.scheduled_date===null&&v.start_time===null&&v.end_time===null;
 return validDate(v.scheduled_date)&&((v.start_time===null&&v.end_time===null)||(validTime(v.start_time)&&validTime(v.end_time)&&v.start_time<v.end_time));
}
