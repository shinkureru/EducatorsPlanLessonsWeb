// v5 candidate: v4 originals plus independent teacher decisions; no derived text/index or owner.
import {validDecision} from '../src/lib/reviewBackupValidation.mjs';
export {validDecision,inspectReviewBackup} from '../src/lib/reviewBackupValidation.mjs';
import {ID} from '../src/lib/documentValidation.mjs';
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const fail=()=>{throw Error('invalid_review_backup');};
export async function exportReviewDecisions(db,owner){
 const rows=(await q(db,`SELECT v.resource_id AS resourceId,v.rule_version AS ruleVersion,v.source_key AS sourceKey,v.selected_json,v.revision FROM pptx_topic_reviews_candidate v JOIN resources r ON r.id=v.resource_id AND r.owner_id=v.owner_id WHERE v.owner_id=? ORDER BY v.resource_id LIMIT 501`,owner).all()).results;
 if(rows.length>500)fail();
 return rows.map(({selected_json,...r})=>{const v={...r,topics:JSON.parse(selected_json)};if(!validDecision(v))fail();return v;});
}
// Full legacy v4 validation before any write. Historical hashes may refer to deleted files;
// preserve decisions as historical, never create analysis or count them as confirmed until rebuilt.
// Called only by the local restore rehearsal AFTER all v5 validation, new IDs and original uploads.
// Never upsert over a teacher decision; reimport/duplicate ID must fail atomically.
export async function restoreReviewDecisions(db,owner,decisions,resourceIds){
 if(!Array.isArray(decisions)||decisions.length>500)fail();
 const seen=new Set(),statements=[];
 for(const v of decisions){
  if(!validDecision(v))fail();
  const id=resourceIds.get(v.resourceId.toLowerCase());
  if(typeof id!=='string'||!ID.test(id)||id.toLowerCase()===v.resourceId.toLowerCase()||seen.has(id.toLowerCase()))fail();seen.add(id.toLowerCase());
  const r=await q(db,'SELECT id FROM resources WHERE id=? AND owner_id=?',id,owner).first();if(!r)fail();
  // NOT NULL constraint on resource_id aborts batch if ownership vanished after precheck.
  statements.push(q(db,`INSERT INTO pptx_topic_reviews_candidate(resource_id,owner_id,rule_version,source_key,selected_json,revision) VALUES((SELECT id FROM resources WHERE id=? AND owner_id=?),?,?,?,?,1)`,id,owner,owner,v.ruleVersion,v.sourceKey,JSON.stringify([...v.topics].sort())));
 }
 if(statements.length)await db.batch(statements);
 return statements.length;
}
