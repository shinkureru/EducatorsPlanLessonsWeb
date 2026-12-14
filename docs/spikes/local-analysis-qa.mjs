// LOCAL CI ONLY: synthetic 500 x 200 page index rows, not actual stored private PPTX.
// Measure existing bounded literal query and probe FTS5/trigram availability without adopting it.
import {searchLocalPptxAnalysis} from '../../worker/pptx-analysis-lifecycle.mjs';
import {PPTX_MEDIA_TYPE} from '../../src/lib/attachmentPolicy.mjs';
const owner='analysis-bench';
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const seq='WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM seq WHERE n<500) ';
export async function runAnalysisBenchmark(db){
 const makeSlides=rare=>JSON.stringify(Array.from({length:200},(_,i)=>{
  const text='赤壁 意象 閱讀理解 '+(rare&&i===199?'稀有主題':'課堂練習');
  return {number:i+1,text,notes:'教學反思',searchText:text,searchNotes:'教學反思'};
 }));
 const normal=makeSlides(false),last=makeSlides(true);
 const clean=async()=>db.batch([q(db,'DELETE FROM attachments WHERE owner_id=?',owner),q(db,'DELETE FROM resources WHERE owner_id=?',owner)]);
 await clean();
 try{
  await db.batch([
   q(db,seq+"INSERT INTO resources(id,owner_id,kind,title_md) SELECT printf('qa-bench-r-%04d',n),?,'material','合成教材' FROM seq",owner),
   q(db,seq+"INSERT INTO attachments(id,owner_id,resource_id,object_key,filename,media_type,size_bytes,state) SELECT printf('qa-bench-a-%04d',n),?,printf('qa-bench-r-%04d',n),printf('qa-bench-key-%04d',n),'qa.pptx',?,1,'ready' FROM seq",owner,PPTX_MEDIA_TYPE),
   q(db,seq+"INSERT INTO pptx_analysis_candidate(attachment_id,owner_id,resource_id,source_sha256,profile,slides_json) SELECT printf('qa-bench-a-%04d',n),?,printf('qa-bench-r-%04d',n),?,'pptx-text-v1',CASE WHEN n=500 THEN ? ELSE ? END FROM seq",owner,'a'.repeat(64),last,normal),
   q(db,seq+"INSERT INTO pptx_analysis_jobs_candidate(attachment_id,owner_id,resource_id,state,attempts,token) SELECT printf('qa-bench-a-%04d',n),?,printf('qa-bench-r-%04d',n),'ready',1,'bench' FROM seq",owner)
  ]);
  const count=await q(db,"SELECT count(*) AS decks,sum(json_array_length(slides_json)) AS pages FROM pptx_analysis_candidate WHERE owner_id=?",owner).first();
  const timings={};
  const measure=async(name,fn)=>{const start=performance.now(),result=await fn();timings[name]=performance.now()-start;return result;};
  const first=await measure('commonFirstMs',()=>searchLocalPptxAnalysis(db,owner,'赤壁',50,0));
  const tail=await measure('commonLastMs',()=>searchLocalPptxAnalysis(db,owner,'赤壁',50,99950));
  const rare=await measure('rareMs',()=>searchLocalPptxAnalysis(db,owner,'稀有主題',25,0));
  const absent=await measure('absentMs',()=>searchLocalPptxAnalysis(db,owner,'不存在的主題',25,0));
  const other=await measure('otherOwnerMs',()=>searchLocalPptxAnalysis(db,'b','稀有主題',25,0));
  // Local feasibility probe only; no application index or dependency on FTS.
  let fts={available:false,reason:'unsupported_or_failed'};
  try{
   await q(db,"CREATE VIRTUAL TABLE qa_analysis_fts USING fts5(body, tokenize='trigram')").run();
   try{
    await q(db,'INSERT INTO qa_analysis_fts(body) VALUES (?),(?)','赤壁 意象 稀有主題','現代詩 閱讀').run();
    const short=await q(db,'SELECT count(*) AS n FROM qa_analysis_fts WHERE qa_analysis_fts MATCH ?','赤壁').first();
    const long=await q(db,'SELECT count(*) AS n FROM qa_analysis_fts WHERE qa_analysis_fts MATCH ?','稀有主題').first();
    fts={available:true,twoCharacterMatches:short.n,fourCharacterMatches:long.n};
   }finally{await q(db,'DROP TABLE qa_analysis_fts').run();}
  }catch{/* Probe failure is evidence, not an application requirement. */}
  return {count,timings,first:{count:first.length,id:first[0]?.attachment_id,page:first[0]?.slide_number},last:{count:tail.length,id:tail.at(-1)?.attachment_id,page:tail.at(-1)?.slide_number},rare:rare.map(x=>({id:x.attachment_id,page:x.slide_number})),absent:absent.length,other:other.length,fts};
 }finally{await clean();}
}
