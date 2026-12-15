// ZIP v5 共用驗證：只保留教師決策，來源雜湊不代表目前已確認。
import {ID} from './documentValidation.mjs';
import {validateBackupV4Candidate} from './backupValidation.mjs';
const TOPIC_RULE_VERSION='zh-teaching-topics-v1';
const TOPIC_RULES=['classical','modern-poetry','reading','writing','activities','reflection'].map(id=>({id}));
const validIds=new Set(TOPIC_RULES.map(t=>t.id));
const fail=()=>{throw Error('invalid_review_backup');};
const keys=(v,ks)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
export function validDecision(v){
 if(!keys(v,['resourceId','ruleVersion','sourceKey','topics','revision'])||typeof v.resourceId!=='string'||!ID.test(v.resourceId)||v.ruleVersion!==TOPIC_RULE_VERSION||typeof v.sourceKey!=='string'||!/^[a-f0-9]{64}(,[a-f0-9]{64}){0,499}$/.test(v.sourceKey)||!Number.isSafeInteger(v.revision)||v.revision<1||v.revision>=2147483647||!Array.isArray(v.topics)||v.topics.length>6||v.topics.some(t=>!validIds.has(t))||new Set(v.topics).size!==v.topics.length)return false;
 const hashes=v.sourceKey.split(',');return [...new Set(hashes)].sort().join(',')===v.sourceKey;
}
export async function inspectReviewBackup(m,zip,verify){
 if(m?.version!==5||!Array.isArray(m.topicReviews)||m.topicReviews.length>500)fail();
 const {topicReviews,...base}=m;
 await validateBackupV4Candidate({...base,version:4},zip,verify);
 const ids=new Set(base.resources.map(r=>r.id.toLowerCase())),seen=new Set();
 for(const v of topicReviews){if(!validDecision(v)||!ids.has(v.resourceId.toLowerCase())||seen.has(v.resourceId.toLowerCase()))fail();seen.add(v.resourceId.toLowerCase());}
 return {manifest:m,restoreAllowed:false};
}
