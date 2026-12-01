const enc=new TextEncoder(),json=(v,s=200)=>Response.json(v,{status:s}),err=(s,error)=>json({error},s);
const first=(db,q,...a)=>db.prepare(q).bind(...a).first();
async function read(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||'')||!req.body||Number(req.headers.get('content-length'))>1600000)return null;
 const r=req.body.getReader(),parts=[];let n=0;
 try{while(true){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>1600000){await r.cancel();return null;}parts.push(value);}const b=new Uint8Array(n);let i=0;for(const p of parts){b.set(p,i);i+=p.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));}catch{return null;}finally{r.releaseLock();}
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
   'SELECT slot,revision FROM workspace_notes WHERE owner_id=? ORDER BY slot'
  ];
  const [lessons,resources,planner,files,notes]=await db.batch(queries.map(q=>db.prepare(q).bind(owner)));
  return json({lessons:lessons.results,resources:resources.results,planner:planner.results,files:files.results,notes:notes.results});
 }
 const slot=path.match(/^\/api\/notes\/(home|focus)$/)?.[1];if(!slot)return err(404,'not_found');
 if(req.method==='GET'){const row=await first(db,'SELECT body_md,revision FROM workspace_notes WHERE owner_id=? AND slot=?',owner,slot);return json({note:row||{body_md:'',revision:0}});}
 if(req.method!=='PUT')return err(405,'method_not_allowed');
 const v=await read(req);
 if(!v||typeof v!=='object'||Object.keys(v).length!==2||typeof v.body_md!=='string'||v.body_md.includes('\u0000')||enc.encode(v.body_md).length>262144||!Number.isSafeInteger(v.revision)||v.revision<0||v.revision>=2147483647)return err(400,'invalid_note');
 const row=v.revision===0?await first(db,'INSERT OR IGNORE INTO workspace_notes(owner_id,slot,body_md) VALUES(?,?,?) RETURNING body_md,revision',owner,slot,v.body_md):await first(db,'UPDATE workspace_notes SET body_md=?,revision=revision+1 WHERE owner_id=? AND slot=? AND revision=? RETURNING body_md,revision',v.body_md,owner,slot,v.revision);
 return row?json({note:row}):err(409,'revision_conflict');
}
