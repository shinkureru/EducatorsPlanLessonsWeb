import {validExactTag} from '../src/lib/tags.mjs';
import {exactTagSQL} from './tags.mjs';
const LIMITS={title_md:512,body_md:262144,category_md:512,tags_md:2048};
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fields='id,title_md,body_md,category_md,tags_md,revision,created_at,updated_at';
const summaries='id,title_md,category_md,tags_md,revision,created_at,updated_at';
const json=(data,status=200)=>Response.json(data,{status});
const error=(status,code)=>json({error:code},status);
const bytes=new TextEncoder();
async function readJson(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return {error:415};
 const limit=1600000;
 if(Number(req.headers.get('content-length'))>limit)return {error:413};
 if(!req.body)return {error:400};
 const reader=req.body.getReader();let length=0;const chunks=[];
 try{
  while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>limit){await reader.cancel();return {error:413};}chunks.push(value);}
  const b=new Uint8Array(length);let offset=0;for(const c of chunks){b.set(c,offset);offset+=c.length;}
  return {value:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b))};
 }catch{return {error:400};}finally{reader.releaseLock();}
}
function validRevision(v){return Number.isSafeInteger(v)&&v>=1&&v<2147483647;}
export function validPayload(v,mode){
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const keys=[...Object.keys(LIMITS),mode==='create'?'id':'revision'];
 if(Object.keys(v).length!==keys.length||Object.keys(v).some(k=>!keys.includes(k)))return false;
 if(mode==='create'?(typeof v.id!=='string'||!ID.test(v.id)):!validRevision(v.revision))return false;
 for(const [k,max] of Object.entries(LIMITS)){if(typeof v[k]!=='string'||v[k].includes('\u0000')||bytes.encode(v[k]).length>max)return false;}
 return !!v.title_md.trim();
}
export async function handleLessons(req,db,owner){
 const url=new URL(req.url),path=url.pathname;
 const item=path.match(/^\/api\/lessons\/([^/]+)$/);
 if(path!=='/api/lessons'&&(!item||!ID.test(item[1])))return error(404,'not_found');
 const id=item?.[1];
 if(req.method==='GET'){
  if(id){const row=await db.prepare('SELECT '+fields+' FROM lessons WHERE id=? AND owner_id=?').bind(id,owner).first();return row?json({lesson:row}):error(404,'not_found');}
  const q=url.searchParams.get('q')||'',category=url.searchParams.get('category')||'',tag=url.searchParams.get('tag')||'',exactCategory=url.searchParams.get('exactCategory'),exactTag=url.searchParams.get('exactTag');
  const raw=url.searchParams.get('page')||'1';const page=Number(raw);
  if(exactTag!==null&&!validExactTag(exactTag)||exactCategory!==null&&(bytes.encode(exactCategory).length>512||exactCategory.includes('\u0000'))||!/^\d{1,2}$/.test(raw)||!Number.isInteger(page)||page<1||page>17||[q,category,tag].some(v=>bytes.encode(v).length>256||v.includes('\u0000')))return error(400,'invalid_query');
  const rows=await db.prepare('SELECT '+summaries+' FROM lessons WHERE owner_id=? AND (?=\'\' OR instr(lower(title_md||char(10)||body_md||char(10)||category_md||char(10)||tags_md),lower(?))>0) AND (? IS NULL OR category_md=?) AND '+exactTagSQL+' AND (?=\'\' OR category_md=?) AND (?=\'\' OR instr(lower(tags_md),lower(?))>0) ORDER BY updated_at DESC,id DESC LIMIT 31 OFFSET ?').bind(owner,q,q,exactCategory,exactCategory,exactTag,exactTag,category,category,tag,tag,(page-1)*30).all();
  return json({items:rows.results.slice(0,30),hasMore:rows.results.length>30});
 }
 if(req.method==='POST'&&!id){
  const p=await readJson(req);if(p.error)return error(p.error,'invalid_body');const v=p.value;
  if(!validPayload(v,'create'))return error(400,'invalid_lesson');
  const existing=await db.prepare('SELECT '+fields+' FROM lessons WHERE id=? AND owner_id=?').bind(v.id,owner).first();
  if(existing)return Object.keys(LIMITS).every(k=>existing[k]===v[k])?json({lesson:existing}):error(409,'revision_conflict');
  const result=await db.prepare('INSERT OR IGNORE INTO lessons(id,owner_id,title_md,body_md,category_md,tags_md) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM lessons WHERE owner_id=?)<500 RETURNING '+fields).bind(v.id,owner,v.title_md,v.body_md,v.category_md,v.tags_md,owner).first();
  return result?json({lesson:result},201):error(409,'create_conflict_or_limit');
 }
 if(req.method==='PUT'&&id){
  const p=await readJson(req);if(p.error)return error(p.error,'invalid_body');const v=p.value;if(!validPayload(v,'update'))return error(400,'invalid_lesson');
  const row=await db.prepare('UPDATE lessons SET title_md=?,body_md=?,category_md=?,tags_md=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND owner_id=? AND revision=? RETURNING '+fields).bind(v.title_md,v.body_md,v.category_md,v.tags_md,id,owner,v.revision).first();
  if(row)return json({lesson:row});
  const owned=await db.prepare('SELECT revision FROM lessons WHERE id=? AND owner_id=?').bind(id,owner).first();
  return owned?error(409,'revision_conflict'):error(404,'not_found');
 }
 if(req.method==='DELETE'&&id){
  const p=await readJson(req);if(p.error)return error(p.error,'invalid_body');const v=p.value;
  if(!v||typeof v!=='object'||Object.keys(v).length!==1||!validRevision(v.revision))return error(400,'invalid_revision');
  const row=await db.prepare('DELETE FROM lessons WHERE id=? AND owner_id=? AND revision=? RETURNING id').bind(id,owner,v.revision).first();
  if(row)return json({deleted:true});
  const owned=await db.prepare('SELECT revision FROM lessons WHERE id=? AND owner_id=?').bind(id,owner).first();return owned?error(409,'revision_conflict'):error(404,'not_found');
 }
 return error(405,'method_not_allowed');
}
