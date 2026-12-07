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
export function demoCourseLinks(rows,range){
 const ids=kind=>new Set(rows.filter(r=>r.kind===kind).map(r=>kind==='lesson'?r.id:r.lesson_id).filter(Boolean));
 const lessons=ids('lesson'),materials=ids('material'),worksheets=ids('worksheet');
 return rows.filter(r=>r.kind==='calendar'&&r.status==='planned'&&r.scheduled_date&&r.scheduled_date>=range.from&&r.scheduled_date<=range.to).map(r=>{
  const linked=!!r.lesson_id&&lessons.has(r.lesson_id);
  return {id:r.id,total:true,unlinked:!linked,material:linked&&!materials.has(r.lesson_id),worksheet:linked&&!worksheets.has(r.lesson_id)};
 });
}
/** @param {{kind:string,id?:string,lesson_id?:string|null,scheduled_date?:string|null,status?:string}[]} rows @param {{from:string,to:string}} range */
export function demoCoverage(rows,range){
 const links=demoCourseLinks(rows,range);
 return {...range,total:links.length,linked:links.filter(r=>!r.unlinked).length,missingMaterial:links.filter(r=>r.material).length,missingWorksheet:links.filter(r=>r.worksheet).length};
}
