const enc=new TextEncoder(),json=(v,s=200)=>Response.json(v,{status:s}),err=(s,error)=>json({error},s);
const first=(db,q,...a)=>db.prepare(q).bind(...a).first();
async function read(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||'')||!req.body||Number(req.headers.get('content-length'))>1600000)return null;
 const r=req.body.getReader(),parts=[];let n=0;
 try{while(true){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>1600000){await r.cancel();return null;}parts.push(value);}const b=new Uint8Array(n);let i=0;for(const p of parts){b.set(p,i);i+=p.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));}catch{return null;}finally{r.releaseLock();}
}
const idPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const stamp=()=>new Date().toISOString();
const validDate=v=>v===null||typeof v==='string'&&v.length<=32&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(v)&&Number.isFinite(Date.parse(v));
const validBody=v=>typeof v==='string'&&v.trim().length>0&&!v.includes('\u0000')&&enc.encode(v).length<=262144;
const validRevision=v=>Number.isSafeInteger(v)&&v>=1&&v<2147483647;
const cols='id,slot,body_md,revision,created_at,updated_at';
async function handleHistory(req,db,owner,path){
 const url=new URL(req.url);
 if(path==='/api/notes/history'){
  if(req.method==='GET'){
   const slot=url.searchParams.get('slot')||'',q=url.searchParams.get('q')||'',page=Number(url.searchParams.get('page')||1);
   if(!['','home','focus'].includes(slot)||q.length>80||!Number.isSafeInteger(page)||page<1||page>25)return err(400,'invalid_filters');
   const rows=await db.prepare("SELECT id,slot,substr(body_md,1,200) AS excerpt,revision,created_at,updated_at FROM note_history WHERE owner_id=? AND (?='' OR slot=?) AND (?='' OR instr(lower(body_md),lower(?))>0) ORDER BY updated_at DESC,id DESC LIMIT 21 OFFSET ?").bind(owner,slot,slot,q,q,(page-1)*20).all();
   return json({items:rows.results.slice(0,20),hasMore:rows.results.length>20});
  }
  if(req.method!=='POST')return err(405,'method_not_allowed');
  const v=await read(req);
  if(!v||typeof v!=='object'||Array.isArray(v)||!Object.keys(v).every(k=>['id','slot','body_md','created_at'].includes(k))||!idPattern.test(v.id||'')||typeof v.id!=='string'||!['home','focus'].includes(v.slot)||!validBody(v.body_md)||Object.hasOwn(v,'created_at')&&!validDate(v.created_at))return err(400,'invalid_note');
  const id=v.id.toLowerCase(),created=Object.hasOwn(v,'created_at')?v.created_at:stamp(),updated=stamp();
  const row=await first(db,'INSERT OR IGNORE INTO note_history(owner_id,id,slot,body_md,created_at,updated_at) SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM note_history WHERE owner_id=?)<500 RETURNING '+cols,owner,id,v.slot,v.body_md,created,updated,owner);
  if(row)return json({note:row},201);
  const prior=await first(db,'SELECT '+cols+' FROM note_history WHERE owner_id=? AND id=?',owner,id);
  return prior&&prior.slot===v.slot&&prior.body_md===v.body_md?json({note:prior}):err(409,'note_conflict_or_quota');
 }
 const id=path.slice('/api/notes/history/'.length);
 if(!idPattern.test(id))return err(404,'not_found');
 if(req.method==='GET'){const row=await first(db,'SELECT '+cols+' FROM note_history WHERE owner_id=? AND id=?',owner,id.toLowerCase());return row?json({note:row}):err(404,'not_found');}
 if(!['PUT','DELETE'].includes(req.method))return err(405,'method_not_allowed');
 const v=await read(req);
 if(!v||typeof v!=='object'||!validRevision(v.revision)||Object.keys(v).length!==(req.method==='PUT'?2:1)||(req.method==='PUT'&&!validBody(v.body_md)))return err(400,'invalid_note');
 const row=req.method==='PUT'?await first(db,'UPDATE note_history SET body_md=?,updated_at=?,revision=revision+1 WHERE owner_id=? AND id=? AND revision=? RETURNING '+cols,v.body_md,stamp(),owner,id.toLowerCase(),v.revision):await first(db,'DELETE FROM note_history WHERE owner_id=? AND id=? AND revision=? RETURNING id',owner,id.toLowerCase(),v.revision);
 return row?json(req.method==='PUT'?{note:row}:{deleted:true}):err(409,'revision_conflict');
}
export async function handleWorkspace(req,db,owner){
 const path=new URL(req.url).pathname;
 if(path==='/api/inventory'){
  if(req.method!=='GET')return err(405,'method_not_allowed');
  const queries=[
   'SELECT id,revision FROM lessons WHERE owner_id=? ORDER BY id',
   'SELECT id,revision,kind,lesson_id FROM resources WHERE owner_id=? ORDER BY id',
   'SELECT id,revision,kind,lesson_id FROM planner_entries WHERE owner_id=? ORDER BY id',
   'SELECT id,resource_id,filename,media_type,size_bytes,state FROM attachments WHERE owner_id=? ORDER BY id',
   'SELECT slot,revision FROM workspace_notes WHERE owner_id=? ORDER BY slot',
   'SELECT id,revision FROM note_history WHERE owner_id=? ORDER BY id'
  ];
  const [lessons,resources,planner,files,notes,history]=await db.batch(queries.map(q=>db.prepare(q).bind(owner)));
  return json({lessons:lessons.results,resources:resources.results,planner:planner.results,files:files.results,notes:notes.results,history:history.results});
 }
 if(path==='/api/notes/history'||path.startsWith('/api/notes/history/'))return handleHistory(req,db,owner,path);
 const slot=path.match(/^\/api\/notes\/(home|focus)$/)?.[1];if(!slot)return err(404,'not_found');
 if(req.method==='GET'){const row=await first(db,'SELECT body_md,revision FROM workspace_notes WHERE owner_id=? AND slot=?',owner,slot);return json({note:row||{body_md:'',revision:0}});}
 if(req.method!=='PUT')return err(405,'method_not_allowed');
 const v=await read(req);
 if(!v||typeof v!=='object'||Object.keys(v).length!==2||typeof v.body_md!=='string'||v.body_md.includes('\u0000')||enc.encode(v.body_md).length>262144||!Number.isSafeInteger(v.revision)||v.revision<0||v.revision>=2147483647)return err(400,'invalid_note');
 const row=v.revision===0?await first(db,'INSERT OR IGNORE INTO workspace_notes(owner_id,slot,body_md) VALUES(?,?,?) RETURNING body_md,revision',owner,slot,v.body_md):await first(db,'UPDATE workspace_notes SET body_md=?,revision=revision+1 WHERE owner_id=? AND slot=? AND revision=? RETURNING body_md,revision',v.body_md,owner,slot,v.revision);
 return row?json({note:row}):err(409,'revision_conflict');
}
