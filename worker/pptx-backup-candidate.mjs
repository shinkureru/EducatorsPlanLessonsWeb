// Offline integration rehearsal only. Never used by production export/restore or HTTP routes.
import {validateBackupV4Candidate} from '../src/lib/backupValidation.mjs';
import {preflightPptxOpc} from './pptx-opc.mjs';
export async function inspectPptxBackupCandidate(manifest,zip){
 return validateBackupV4Candidate(manifest,zip,async bytes=>{
  const report=await preflightPptxOpc(bytes);
  if(report.stage!=='opc-screened'||report.eligibleForStorage!==false)throw Error('pptx_backup_candidate_unexpected');
 });
}
