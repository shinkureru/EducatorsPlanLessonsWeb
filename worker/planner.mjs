import {validExactTag} from '../src/lib/tags.mjs';
import {exactTagSQL} from './tags.mjs';
import {coverageCTE,coursePredicate} from './courseCoverage.mjs';
import {validDate,addDays} from '../src/lib/calendar.mjs';
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const kinds=['calendar','template','worksheet','idea','reflection'];
const limits={title_md:512,body_md:262144,category_md:512,tags_md:2048};
const enc=new TextEncoder(),rev=n=>Number.isSafeInteger(n)&&n>=1&&n<2147483647;
const fields=[...Object.keys(limits),'kind','scheduled_date','start_time','end_time','status','lesson_id'];
const columns='id,'+fields.join(',')+',revision,created_at,updated_at';
const summary='id,title_md,category_md,tags_md,kind,scheduled_date,start_time,end_time,status,lesson_id,revision,updated_at';
const json=(v,s=200)=>Response.json(v,{status:s}),err=(s,error)=>json({error},s);
const first=(db,q,...a)=>db.prepare(q).bind(...a).first();
const all=async(db,q,...a)=>(await db.prepare(q).bind(...a).all()).results;
const owned=(db,id,owner)=>first(db,'SELECT '+columns+' FROM planner_entries WHERE id=? AND owner_id=?',id,owner);
async function body(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||'')||!req.body||Number(req.headers.get('content-length'))>1600000)return null;
 const r=req.body.getReader(),chunks=[];let n=0;
 try{while(true){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>1600000){await r.cancel();return null;}chunks.push(value);}const b=new Uint8Array(n);let i=0;for(const c of chunks){b.set(c,i);i+=c.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));}catch{return null;}finally{r.releaseLock();}
}
const validTime=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
export function validEntry(v,create){
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const keys=[...fields,create?'id':'revision'];
 if(Object.keys(v).length!==keys.length||Object.keys(v).some(k=>!keys.includes(k))||!(create?typeof v.id==='string'&&ID.test(v.id):rev(v.revision)))return false;
 if(!kinds.includes(v.kind)||!['planned','done'].includes(v.status)||!(v.lesson_id===null||typeof v.lesson_id==='string'&&ID.test(v.lesson_id)))return false;
 if(!Object.entries(limits).every(([k,m])=>typeof v[k]==='string'&&!v[k].includes('\u0000')&&enc.encode(v[k]).length<=m)||!v.title_md.trim())return false;
 if(v.kind!=='calendar')return v.scheduled_date===null&&v.start_time===null&&v.end_time===null;
 return validDate(v.scheduled_date)&&((v.start_time===null&&v.end_time===null)||(validTime(v.start_time)&&validTime(v.end_time)&&v.start_time<v.end_time));
}
export async function handlePlanner(req,db,owner){
 const u=new URL(req.url),id=u.pathname.match(/^\/api\/planner\/([^/]+)$/)?.[1];
 if(u.pathname!=='/api/planner'&&(!id||!ID.test(id)))return err(404,'not_found');
 if(req.method==='GET'){
  if(id){const e=await owned(db,id,owner);return e?json({entry:e}):err(404,'not_found');}
  const kind=u.searchParams.get('kind'),q=u.searchParams.get('q')||'',page=Number(u.searchParams.get('page')||'1'),exactCategory=u.searchParams.get('exactCategory'),exactTag=u.searchParams.get('exactTag');
  if(exactTag!==null&&(kind==='calendar'||!validExactTag(exactTag))||exactCategory!==null&&(enc.encode(exactCategory).length>512||exactCategory.includes('\u0000'))||!kinds.includes(kind)||enc.encode(q).length>256||q.includes('\u0000')||!Number.isInteger(page)||page<1||page>17)return err(400,'invalid_query');
  const from=u.searchParams.get('from'),to=u.searchParams.get('to');
  const coverage=u.searchParams.get('coverage');
  if(coverage!==null){
   if(kind!=='calendar'||exactCategory!==null||exactTag!==null||q||page!==1||!Object.hasOwn(coursePredicate,coverage)||!validDate(from)||!validDate(to)||to!==addDays(from,6))return err(400,'invalid_coverage');
   const items=await all(db,coverageCTE+' SELECT '+summary.split(',').map(c=>'p.'+c).join(',')+' FROM course_links JOIN planner_entries p ON p.id=course_links.course_id AND p.owner_id=? WHERE '+coursePredicate[coverage]+' ORDER BY p.scheduled_date,p.start_time IS NULL,p.start_time,p.id LIMIT 500',owner,from,to,owner,owner,owner);
   return json({items,hasMore:false});
  }
  if(from!==null||to!==null){
   if(exactCategory!==null||exactTag!==null||kind!=='calendar'||!validDate(from)||!validDate(to)||to<from||to>addDays(from,41))return err(400,'invalid_range');
   const items=await all(db,'SELECT '+summary+' FROM planner_entries WHERE owner_id=? AND kind=? AND scheduled_date BETWEEN ? AND ? ORDER BY scheduled_date,start_time,id LIMIT 500',owner,kind,from,to);
   return json({items,hasMore:false});
  }
  const rows=await all(db,'SELECT '+summary+' FROM planner_entries WHERE owner_id=? AND kind=? AND (? IS NULL OR category_md=?) AND '+exactTagSQL+' AND instr(lower(title_md||char(10)||body_md||char(10)||category_md||char(10)||tags_md),lower(?))>0 ORDER BY updated_at DESC,id DESC LIMIT 31 OFFSET ?',owner,kind,exactCategory,exactCategory,exactTag,exactTag,q,(page-1)*30);
  return json({items:rows.slice(0,30),hasMore:rows.length>30});
 }
 if((req.method==='POST'&&!id)||(req.method==='PUT'&&id)){
  const create=req.method==='POST',v=await body(req);if(!validEntry(v,create))return err(400,'invalid_entry');
  if(v.lesson_id&&!await first(db,'SELECT id FROM lessons WHERE id=? AND owner_id=?',v.lesson_id,owner))return err(404,'lesson_not_found');
  if(create){
   const old=await owned(db,v.id,owner);if(old)return fields.every(k=>old[k]===v[k])?json({entry:old}):err(409,'revision_conflict');
   const row=await first(db,'INSERT OR IGNORE INTO planner_entries(id,owner_id,'+fields.join(',')+') SELECT '+Array(fields.length+2).fill('?').join(',')+' WHERE (SELECT COUNT(*) FROM planner_entries WHERE owner_id=? AND kind=?)<500 AND (? IS NULL OR EXISTS(SELECT 1 FROM lessons WHERE id=? AND owner_id=?)) RETURNING '+columns,v.id,owner,...fields.map(k=>v[k]),owner,v.kind,v.lesson_id,v.lesson_id,owner);
   return row?json({entry:row},201):err(409,'create_conflict_or_limit');
  }
  const update=fields.filter(k=>k!=='kind');
  const row=await first(db,'UPDATE planner_entries SET '+update.map(k=>k+'=?').join(',')+',revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND owner_id=? AND kind=? AND revision=? AND (? IS NULL OR EXISTS(SELECT 1 FROM lessons WHERE id=? AND owner_id=?)) RETURNING '+columns,...update.map(k=>v[k]),id,owner,v.kind,v.revision,v.lesson_id,v.lesson_id,owner);
  return row?json({entry:row}):await owned(db,id,owner)?err(409,'revision_conflict'):err(404,'not_found');
 }
 if(req.method==='DELETE'&&id){
  const v=await body(req);if(!v||Object.keys(v).length!==1||!rev(v.revision))return err(400,'invalid_revision');
  const row=await first(db,'DELETE FROM planner_entries WHERE id=? AND owner_id=? AND revision=? RETURNING id',id,owner,v.revision);
  return row?json({deleted:true}):await owned(db,id,owner)?err(409,'revision_conflict'):err(404,'not_found');
 }
 return err(405,'method_not_allowed');
}
