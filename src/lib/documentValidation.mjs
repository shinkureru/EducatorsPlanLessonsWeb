// Pure document validation shared by Worker API and offline ZIP admission.
// No request handling, database queries, authentication or storage dependencies.
import {validDate} from './calendar.mjs';
export const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const TEXT_LIMITS=Object.freeze({title_md:512,body_md:262144,category_md:512,tags_md:2048});
export const RESOURCE_FIELDS=Object.freeze([...Object.keys(TEXT_LIMITS),'kind','url','favorite','lesson_id']);
export const PLANNER_FIELDS=Object.freeze([...Object.keys(TEXT_LIMITS),'kind','scheduled_date','start_time','end_time','status','lesson_id']);
export const PLANNER_KINDS=Object.freeze(['calendar','template','worksheet','idea','reflection']);
const enc=new TextEncoder();
export function validRevision(v){return Number.isSafeInteger(v)&&v>=1&&v<2147483647;}
export function validText(v,max){return typeof v==='string'&&!v.includes('\u0000')&&enc.encode(v).length<=max;}
function validCore(v,create,fields){
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const keys=[...fields,create?'id':'revision'];
 if(Object.keys(v).length!==keys.length||Object.keys(v).some(k=>!keys.includes(k)))return false;
 if(create?(typeof v.id!=='string'||!ID.test(v.id)):!validRevision(v.revision))return false;
 return Object.entries(TEXT_LIMITS).every(([k,max])=>validText(v[k],max))&&!!v.title_md.trim();
}
const linked=v=>v===null||typeof v==='string'&&ID.test(v);
export function validPayload(v,mode){return validCore(v,mode==='create',Object.keys(TEXT_LIMITS));}
export function safeURL(v){if(v==='')return true;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&v.length<=2048;}catch{return false;}}
export function validResource(v,create){
 return validCore(v,create,RESOURCE_FIELDS)&&['material','film'].includes(v.kind)&&typeof v.url==='string'&&safeURL(v.url)&&[0,1].includes(v.favorite)&&linked(v.lesson_id);
}
const validTime=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
export function validEntry(v,create){
 if(!validCore(v,create,PLANNER_FIELDS)||!PLANNER_KINDS.includes(v.kind)||!['planned','done'].includes(v.status)||!linked(v.lesson_id))return false;
 if(v.kind!=='calendar')return v.scheduled_date===null&&v.start_time===null&&v.end_time===null;
 return validDate(v.scheduled_date)&&((v.start_time===null&&v.end_time===null)||(validTime(v.start_time)&&validTime(v.end_time)&&v.start_time<v.end_time));
}
