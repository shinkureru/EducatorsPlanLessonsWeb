import {validCategoryName,validCategoryUpdate} from '../src/lib/categories.mjs';
const json=(v,s=200)=>Response.json(v,{status:s}),err=(s,error)=>json({error},s);
async function read(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||'')||!req.body||Number(req.headers.get('content-length'))>65536)return null;
 const r=req.body.getReader(),parts=[];let n=0;
 try{while(true){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>65536){await r.cancel();return null;}parts.push(value);}const b=new Uint8Array(n);let i=0;for(const p of parts){b.set(p,i);i+=p.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));}catch{return null;}finally{r.releaseLock();}
}
export async function handleCategories(req,db,owner){
 if(req.method==='GET'){
  const row=await db.prepare('SELECT names_json,revision FROM workspace_categories WHERE owner_id=?').bind(owner).first();
  if(row)return json({names:JSON.parse(row.names_json),revision:row.revision});
  // First use offers existing labels without rewriting old documents.
  const rows=await db.prepare("SELECT category_md AS name FROM lessons WHERE owner_id=? AND category_md<>'' UNION SELECT category_md FROM resources WHERE owner_id=? AND category_md<>'' UNION SELECT category_md FROM planner_entries WHERE owner_id=? AND category_md<>'' ORDER BY name LIMIT 100").bind(owner,owner,owner).all();
  return json({names:rows.results.map(r=>r.name).filter(validCategoryName),revision:0});
 }
 if(req.method!=='PUT')return err(405,'method_not_allowed');
 const v=await read(req);if(!validCategoryUpdate(v))return err(400,'invalid_categories');
 const names=JSON.stringify(v.names);
 const row=v.revision===0?await db.prepare('INSERT OR IGNORE INTO workspace_categories(owner_id,names_json) VALUES (?,?) RETURNING names_json,revision').bind(owner,names).first():await db.prepare('UPDATE workspace_categories SET names_json=?,revision=revision+1 WHERE owner_id=? AND revision=? RETURNING names_json,revision').bind(names,owner,v.revision).first();
 return row?json({names:JSON.parse(row.names_json),revision:row.revision}):err(409,'revision_conflict');
}
