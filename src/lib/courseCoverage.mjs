import {addDays,validDate} from './calendar.mjs';
export function courseRange(now=new Date()){
 const from=new Date(now.getTime()+8*3600000).toISOString().slice(0,10);
 return {from,to:addDays(from,6)};
}
export function validCoverage(c){
 return !!c&&validDate(c.from)&&validDate(c.to)&&c.to===addDays(c.from,6)
 &&['total','linked','missingMaterial','missingWorksheet'].every(k=>Number.isSafeInteger(c[k])&&c[k]>=0)
 &&c.linked<=c.total&&c.missingMaterial<=c.linked&&c.missingWorksheet<=c.linked;
}
/** @param {{kind:string,id?:string,lesson_id?:string|null,scheduled_date?:string|null,status?:string}[]} rows @param {{from:string,to:string}} range */
export function demoCoverage(rows,range){
 const ids=kind=>new Set(rows.filter(r=>r.kind===kind).map(r=>kind==='lesson'?r.id:r.lesson_id).filter(Boolean));
 const lessons=ids('lesson'),materials=ids('material'),worksheets=ids('worksheet');
 const c={...range,total:0,linked:0,missingMaterial:0,missingWorksheet:0};
 for(const r of rows){
  if(r.kind!=='calendar'||r.status!=='planned'||!r.scheduled_date||r.scheduled_date<range.from||r.scheduled_date>range.to)continue;
  c.total++;
  if(!r.lesson_id||!lessons.has(r.lesson_id))continue;
  c.linked++;
  if(!materials.has(r.lesson_id))c.missingMaterial++;
  if(!worksheets.has(r.lesson_id))c.missingWorksheet++;
 }
 return c;
}
