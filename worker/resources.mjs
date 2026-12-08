import {PPTX_MEDIA_TYPE} from '../src/lib/attachmentPolicy.mjs';
import {ATTACHMENT_LIMITS,activeAttachmentExtension,validAttachmentName} from '../src/lib/attachmentPolicy.mjs';
import {validExactTag} from '../src/lib/tags.mjs';
import {exactTagSQL} from './tags.mjs';
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_FILE=ATTACHMENT_LIMITS.fileBytes, QUOTA=ATTACHMENT_LIMITS.ownerBytes, enc=new TextEncoder();
const limits={title_md:512,body_md:262144,category_md:512,tags_md:2048};
const columns='id,kind,title_md,body_md,category_md,tags_md,url,favorite,lesson_id,revision,created_at,updated_at';
const fileCols='id,filename,media_type,size_bytes,state,created_at';
const json=(x,s=200)=>Response.json(x,{status:s}),err=(s,error)=>json({error},s);
const first=(db,q,...v)=>db.prepare(q).bind(...v).first();
const all=async(db,q,...v)=>(await db.prepare(q).bind(...v).all()).results;
export async function read(req,max){
 if(Number(req.headers.get('content-length'))>max||!req.body)return null;
 const reader=req.body.getReader();let n=0;const parts=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>max){await reader.cancel();return null;}parts.push(value);}const out=new Uint8Array(n);let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length;}return out;}catch{return null;}finally{reader.releaseLock();}
}
async function readJSON(req){if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return null;const b=await read(req,1600000);try{return b?JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b)):null;}catch{return null;}}
const rev=v=>Number.isSafeInteger(v)&&v>=1&&v<2147483647;
export function safeURL(v){if(v==='')return true;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&v.length<=2048;}catch{return false;}}
export function validResource(v,create){
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const keys=[...Object.keys(limits),'kind','url','favorite','lesson_id',create?'id':'revision'];
 return Object.keys(v).length===keys.length&&Object.keys(v).every(k=>keys.includes(k))&&(create?typeof v.id==='string'&&ID.test(v.id):rev(v.revision))&&['material','film'].includes(v.kind)&&typeof v.url==='string'&&safeURL(v.url)&&[0,1].includes(v.favorite)&&(v.lesson_id===null||typeof v.lesson_id==='string'&&ID.test(v.lesson_id))&&Object.entries(limits).every(([k,m])=>typeof v[k]==='string'&&!v[k].includes('\u0000')&&enc.encode(v[k]).length<=m)&&!!v.title_md.trim();
}
const owned=(db,id,owner)=>first(db,'SELECT '+columns+' FROM resources WHERE id=? AND owner_id=?',id,owner);
export async function handleResources(req,db,owner){
 const u=new URL(req.url),match=u.pathname.match(/^\/api\/resources\/([^/]+)$/),id=match?.[1];
 if(u.pathname!=='/api/resources'&&(!id||!ID.test(id)))return err(404,'not_found');
 if(req.method==='GET'){
  if(id){const r=await owned(db,id,owner);if(!r)return err(404,'not_found');return json({resource:r,files:await all(db,'SELECT '+fileCols+' FROM attachments WHERE resource_id=? AND owner_id=? ORDER BY created_at DESC',id,owner)});}
  const kind=u.searchParams.get('kind')||'material',q=u.searchParams.get('q')||'',fav=u.searchParams.get('favorite')||'0',page=Number(u.searchParams.get('page')||'1'),exactCategory=u.searchParams.get('exactCategory'),exactTag=u.searchParams.get('exactTag');
  if(exactTag!==null&&!validExactTag(exactTag)||exactCategory!==null&&(enc.encode(exactCategory).length>512||exactCategory.includes('\u0000'))||!['material','film'].includes(kind)||!['0','1'].includes(fav)||enc.encode(q).length>256||!Number.isInteger(page)||page<1||page>17)return err(400,'invalid_query');
  const rows=await all(db,'SELECT id,kind,title_md,category_md,tags_md,favorite,revision,updated_at FROM resources WHERE owner_id=? AND kind=? AND (?=0 OR favorite=1) AND (? IS NULL OR category_md=?) AND '+exactTagSQL+' AND instr(lower(title_md||char(10)||body_md||char(10)||category_md||char(10)||tags_md),lower(?))>0 ORDER BY updated_at DESC,id DESC LIMIT 31 OFFSET ?',owner,kind,Number(fav),exactCategory,exactCategory,exactTag,exactTag,q,(page-1)*30);
  return json({items:rows.slice(0,30),hasMore:rows.length>30});
 }
 if(req.method==='POST'&&!id||req.method==='PUT'&&id){
  const create=req.method==='POST',v=await readJSON(req);if(!validResource(v,create))return err(400,'invalid_resource');
  if(v.lesson_id&&!await first(db,'SELECT id FROM lessons WHERE id=? AND owner_id=?',v.lesson_id,owner))return err(404,'lesson_not_found');
  if(create){
   const old=await owned(db,v.id,owner);
   if(old)return [...Object.keys(limits),'kind','url','favorite','lesson_id'].every(k=>old[k]===v[k])?json({resource:old}):err(409,'revision_conflict');
   const r=await first(db,'INSERT OR IGNORE INTO resources(id,owner_id,kind,title_md,body_md,category_md,tags_md,url,favorite,lesson_id) SELECT ?,?,?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM resources WHERE owner_id=?)<500 AND (? IS NULL OR EXISTS(SELECT 1 FROM lessons WHERE id=? AND owner_id=?)) RETURNING '+columns,v.id,owner,v.kind,v.title_md,v.body_md,v.category_md,v.tags_md,v.url,v.favorite,v.lesson_id,owner,v.lesson_id,v.lesson_id,owner);
   return r?json({resource:r},201):err(409,'create_conflict_or_limit');
  }
  const r=await first(db,'UPDATE resources SET title_md=?,body_md=?,category_md=?,tags_md=?,url=?,favorite=?,lesson_id=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND owner_id=? AND kind=? AND revision=? AND (? IS NULL OR EXISTS(SELECT 1 FROM lessons WHERE id=? AND owner_id=?)) RETURNING '+columns,v.title_md,v.body_md,v.category_md,v.tags_md,v.url,v.favorite,v.lesson_id,id,owner,v.kind,v.revision,v.lesson_id,v.lesson_id,owner);
  return r?json({resource:r}):await owned(db,id,owner)?err(409,'revision_conflict'):err(404,'not_found');
 }
 if(req.method==='DELETE'&&id){
  const v=await readJSON(req);if(!v||Object.keys(v).length!==1||!rev(v.revision))return err(400,'invalid_revision');
  const r=await first(db,'DELETE FROM resources WHERE id=? AND owner_id=? AND revision=? AND NOT EXISTS(SELECT 1 FROM attachments WHERE resource_id=?) RETURNING id',id,owner,v.revision,id);
  return r?json({deleted:true}):await owned(db,id,owner)?err(409,'attachments_or_revision_conflict'):err(404,'not_found');
 }
 return err(405,'method_not_allowed');
}
export function detectType(b){
 const starts=(a)=>a.every((x,i)=>b[i]===x);
 if(b.length>=8&&starts([137,80,78,71,13,10,26,10]))return 'image/png';
 if(b.length>=4&&starts([255,216,255])&&b[b.length-2]===255&&b[b.length-1]===217)return 'image/jpeg';
 if(b.length>=16&&starts([82,73,70,70])&&[87,69,66,80].every((x,i)=>b[i+8]===x))return 'image/webp';
 if(b.length>=8&&starts([37,80,68,70,45]))return 'application/pdf';
 return '';
}
function filename(raw,extension){let name;try{name=decodeURIComponent(raw||'');}catch{return null;}if(!validAttachmentName(name))return null;const stem=name.replace(/\.[^.]*$/,'').trim();const normalized=(stem||'attachment')+'.'+extension;return validAttachmentName(normalized)?normalized:null;}
export async function handleFiles(req,db,bucket,owner,policy=null){return fileHandler(req,db,bucket,owner,policy);}
// Explicit test harness dependency; never passed by worker/index.mjs or a request parameter.
export function createSyntheticPptxFileHandler(verifyFixture){
 if(typeof verifyFixture!=='function')throw Error('fixture_verifier_required');
 return (req,db,bucket,owner)=>fileHandler(req,db,bucket,owner,{pptxUpload:true,pptxDownload:true,verify:verifyFixture});
}
async function fileHandler(req,db,bucket,owner,policy){
 const extension=(type,upload=false)=>type===PPTX_MEDIA_TYPE?(upload?policy?.pptxUpload&&typeof policy.verify==='function':policy?.pptxDownload)?'pptx':null:activeAttachmentExtension(type);
 const path=new URL(req.url).pathname,match=path.match(/^\/api\/files\/([^/]+)$/);
 if(!match||!ID.test(match[1]))return err(404,'not_found');
 const id=match[1];
 if(req.method==='POST'){
  if(!await owned(db,id,owner))return err(404,'not_found');
  const type=req.headers.get('content-type')||'';if(!extension(type,true))return err(415,'unsupported_file');
  const name=filename(req.headers.get('x-file-name'),extension(type,true));if(!name)return err(400,'invalid_filename');
  const b=await read(req,MAX_FILE);if(!b)return err(413,'file_too_large');if(type===PPTX_MEDIA_TYPE){
   let raw;try{raw=decodeURIComponent(req.headers.get('x-file-name')||'');}catch{return err(400,'invalid_filename');}
   if(!raw.toLowerCase().endsWith('.pptx'))return err(415,'unsupported_file');
   try{if(!await policy.verify(b))return err(415,'pptx_unsupported');}catch{return err(415,'pptx_unsupported');}
  }else if(detectType(b)!==type)return err(415,'file_signature_mismatch');
  const fileId=crypto.randomUUID(),key='attachments/'+fileId;
  const reserved=await first(db,"INSERT INTO attachments(id,owner_id,object_key,filename,media_type,size_bytes,resource_id,state) SELECT ?,?,?,?,?,?,?,'pending' WHERE EXISTS(SELECT 1 FROM resources WHERE id=? AND owner_id=?) AND (SELECT COUNT(*) FROM attachments WHERE owner_id=?)<? AND (SELECT COALESCE(SUM(size_bytes),0) FROM attachments WHERE owner_id=?)+?<=? RETURNING id",fileId,owner,key,name,type,b.byteLength,id,id,owner,owner,ATTACHMENT_LIMITS.ownerFiles,owner,b.byteLength,QUOTA);
  if(!reserved)return err(409,'quota_or_resource_conflict');
  try{const result=await bucket.put(key,b,{httpMetadata:{contentType:type},onlyIf:{etagDoesNotMatch:'*'}});if(!result)throw Error('exists');}
  catch{await first(db,"UPDATE attachments SET state='failed' WHERE id=? AND owner_id=? AND state='pending' RETURNING id",fileId,owner);return err(503,'upload_failed');}
  const ready=await first(db,"UPDATE attachments SET state='ready' WHERE id=? AND owner_id=? AND state='pending' RETURNING "+fileCols,fileId,owner);
  return ready?json({file:ready},201):err(503,'upload_unconfirmed');
 }
 const row=await first(db,'SELECT id,object_key,filename,media_type,size_bytes,state,created_at FROM attachments WHERE id=? AND owner_id=?',id,owner);
 if(!row)return err(404,'not_found');
 if(req.method==='GET'){
  if(row.state!=='ready')return err(409,'file_not_ready');
  if(!extension(row.media_type))return err(415,'unsupported_file');
  const object=await bucket.get(row.object_key);if(!object)return err(404,'file_missing');
  return new Response(object.body,{headers:{'Content-Type':row.media_type,'Content-Length':String(row.size_bytes),'Content-Disposition':"attachment; filename=attachment."+extension(row.media_type)+"; filename*=UTF-8''"+encodeURIComponent(row.filename).replace(/['()*]/g,c=>'%'+c.charCodeAt(0).toString(16))}});
 }
 if(req.method==='DELETE'){
  const claim=await first(db,"UPDATE attachments SET state='deleting' WHERE id=? AND owner_id=? AND (state IN ('ready','failed','deleting') OR (state='pending' AND created_at<datetime('now','-1 hour'))) RETURNING id",id,owner);
  if(!claim)return err(409,'upload_in_progress');
  await bucket.delete(row.object_key);
  await first(db,"DELETE FROM attachments WHERE id=? AND owner_id=? AND state='deleting' RETURNING id",id,owner);
  return json({deleted:true});
 }
 return err(405,'method_not_allowed');
}
