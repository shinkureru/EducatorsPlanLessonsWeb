import {splitTags,validExactTag,topicLimit} from '../../lib/tags.mjs';
import {validCoverage} from '../../lib/courseCoverage.mjs';
import {taiwanDay} from '../../lib/calendar.mjs';
// The same Taiwan creation-date buckets and document/category definitions apply to Demo and cloud.
export const types=[
 ['lesson','教案','/lessons'],['material','教材','/resources'],['film','影片／作文','/films'],
 ['worksheet','學習單／活動','/worksheets'],['idea','靈感／提示詞','/ideas'],['template','範本','/templates'],
 ['reflection','教學反思','/reflection'],['calendar','排課','/calendar'],['note','筆記','/notes']
];
const known=new Set(types.map(t=>t[0]));
export const core=kind=>kind!=='calendar'&&kind!=='note';
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
export function offset(day,n){const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
const integer=n=>Number.isSafeInteger(n)&&n>=0;
export function validAnalytics(v){
 if(!v||!validCoverage(v.coverage)||v.dayBasis!=='Asia/Taipei'||!validDay(v.asOf)||v.coverage.from!==v.asOf||!Array.isArray(v.topics)||v.topics.length>topicLimit*7||!Array.isArray(v.groups)||!Array.isArray(v.days)||!(v.registeredCategories===null||Array.isArray(v.registeredCategories)&&v.registeredCategories.every(c=>typeof c==='string')))return false;
 return v.topics.every(t=>t&&known.has(t.kind)&&core(t.kind)&&validExactTag(t.tag)&&integer(t.total)&&t.total>0&&integer(t.last30)&&t.last30<=t.total)&&v.groups.every(g=>g&&known.has(g.kind)&&(g.category===null||typeof g.category==='string')&&['total','last7','last30','month','unknown'].every(k=>integer(g[k]))&&g.last7<=g.last30&&g.last30+g.unknown<=g.total&&g.month<=g.total-g.unknown)
 &&v.days.every(d=>d&&known.has(d.kind)&&validDay(d.day)&&d.day>=offset(v.asOf,-29)&&d.day<=v.asOf&&integer(d.total));
}
/** @param {{kind:string,category:string|null,created_at:string|null,tags?:string}[]} rows @param {string[]} registeredCategories @param {string} asOf @param {{from:string,to:string,total:number,linked:number,missingMaterial:number,missingWorksheet:number}} coverage */
export function aggregateDemo(rows,registeredCategories,asOf,coverage){
 const groups=new Map(),days=new Map(),tagGroups=new Map(),first=offset(asOf,-29),week=offset(asOf,-6);
 for(const r of rows){
  const key=JSON.stringify([r.kind,r.category]);let g=groups.get(key);
  if(!g){g={kind:r.kind,category:r.category,total:0,last7:0,last30:0,month:0,unknown:0};groups.set(key,g);}
  g.total++;
  const ms=r.created_at===null?NaN:Date.parse(r.created_at),date=Number.isFinite(ms)?taiwanDay(new Date(ms)):null;
  if(core(r.kind))for(const tag of splitTags(r.tags)){const k=JSON.stringify([tag,r.kind]),t=tagGroups.get(k)||{tag,kind:r.kind,total:0,last30:0};t.total++;if(date&&date>=first&&date<=asOf)t.last30++;tagGroups.set(k,t);}
  if(!Number.isFinite(ms)){g.unknown++;continue;}
  const day=date;
  if(day>asOf)continue;
  if(day.slice(0,7)===asOf.slice(0,7))g.month++;
  if(day>=week)g.last7++;
  if(day>=first){g.last30++;const k=JSON.stringify([r.kind,day]);const d=days.get(k)||{kind:r.kind,day,total:0};d.total++;days.set(k,d);}
 }
 const ranked=summarizeTopics([...tagGroups.values()]).slice(0,topicLimit),selected=new Set(ranked.map(t=>t.tag));
 return {dayBasis:'Asia/Taipei',asOf,topics:[...tagGroups.values()].filter(t=>selected.has(t.tag)),groups:[...groups.values()],days:[...days.values()],registeredCategories:[...registeredCategories],coverage};
}
/** @param {{asOf:string,groups:{kind:string,category:string|null,total:number,last7:number,last30:number,month:number,unknown:number}[],days:{kind:string,day:string,total:number}[],registeredCategories:string[]|null}} data */
export function summarize(data){
 const sum=(key)=>data.groups.reduce((n,g)=>n+g[key],0);
 const counts=types.map(([kind,label,path])=>({kind,label,path,total:data.groups.filter(g=>g.kind===kind).reduce((n,g)=>n+g.total,0)}));
 const documents=counts.filter(c=>core(c.kind)),documentTotal=documents.reduce((n,c)=>n+c.total,0);
 const registered=new Set(data.registeredCategories||[]),categories=new Map();
 for(const c of registered)categories.set(c,0);
 for(const g of data.groups)if(core(g.kind)){const key=g.category||'';categories.set(key,(categories.get(key)||0)+g.total);}
 const categoryRows=[...categories].map(([name,total])=>({name,total,state:!name?'unclassified':data.registeredCategories===null?'unregistered':registered.has(name)?'registered':'legacy'})).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'zh-TW'));
 const daily=new Map();for(const d of data.days)daily.set(d.day,(daily.get(d.day)||0)+d.total);
 return {counts,documents,documentTotal,total:sum('total'),last7:sum('last7'),last30:sum('last30'),month:sum('month'),unknown:sum('unknown'),categories:categoryRows,days:Array.from({length:30},(_,i)=>{const day=offset(data.asOf,i-29);return {day,total:daily.get(day)||0};})};
}

/** @param {{tag:string,kind:string,total:number,last30:number}[]} rows */
export function summarizeTopics(rows){
 const map=new Map();for(const r of rows){const t=map.get(r.tag)||{tag:r.tag,total:0,last30:0,byKind:[]};t.total+=r.total;t.last30+=r.last30;t.byKind.push(r);map.set(r.tag,t);}
 // Unicode codepoint order agrees with SQLite BINARY for valid UTF-8 labels.
 const compare=(a,b)=>{const aa=Array.from(a,c=>c.codePointAt(0)),bb=Array.from(b,c=>c.codePointAt(0));for(let i=0;i<Math.min(aa.length,bb.length);i++)if(aa[i]!==bb[i])return aa[i]-bb[i];return aa.length-bb.length;};
 return [...map.values()].sort((a,b)=>b.total-a.total||compare(a.tag,b.tag));
}
