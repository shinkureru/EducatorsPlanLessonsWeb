// Local-only evidence checker. No network, credentials, uploads, deployment or app imports.
import {createHash} from 'node:crypto';
import {openSync,closeSync,fstatSync,readSync,constants} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const MAX_FILE=10*1024*1024,MAX_JSON=16*1024;
export const fixtures=Object.freeze({
 'zh-teaching':'accepted','zh-teaching-4x3':'accepted','stress-raster':'accepted',
 'reject-nested-formula':'rejected','reject-png-filter':'rejected'
});
const keys=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x));
const fail=label=>{throw Error('Invalid or missing evidence: '+label);};
const sha=b=>createHash('sha256').update(b).digest('hex');
const bytesOK=n=>Number.isSafeInteger(n)&&n>=1&&n<=MAX_FILE;
const dateOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
function json(read,path){
 const bytes=read(path,MAX_JSON);
 if(bytes.length<1||bytes.length>MAX_JSON)fail(path);
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail(path);}
}
function binary(read,path,row){
 const bytes=read(path,MAX_FILE);
 if(bytes.length!==row.bytes||sha(bytes)!==row.sha256)fail(path);
}
// Only fixed paths and expected SHA/size from a known synthetic CI artifact. Its provenance is a manual check.
export function verifyFixturePack(read){
 const manifest=json(read,'manifest.json');
 if(!keys(manifest,['synthetic','fixtures'])||manifest.synthetic!==true||!Array.isArray(manifest.fixtures)||manifest.fixtures.length!==Object.keys(fixtures).length)fail('manifest.json');
 const byName=new Map();
 for(const row of manifest.fixtures){
  if(!keys(row,['filename','expected','bytes','sha256'])||typeof row.filename!=='string'||!row.filename.endsWith('.pptx'))fail('manifest row');
  const name=row.filename.slice(0,-5);
  if(!Object.hasOwn(fixtures,name)||byName.has(name)||row.expected!==fixtures[name]||!bytesOK(row.bytes)||typeof row.sha256!=='string'||!/^[a-f0-9]{64}$/.test(row.sha256))fail('manifest row');
  binary(read,name+'.pptx',row);byName.set(name,row);
 }
 return byName;
}
function report(read,path,row,version,mode,seen){
 const r=json(read,path),p=r?.result;
 if(!keys(r,['version','recordedAt','result'])||r.version!==version||!dateOK(r.recordedAt)||seen.has(r.recordedAt)||!keys(p,['bytes','elapsedMs','mode','outcome','httpStatus'])||p.bytes!==row.bytes||!Number.isSafeInteger(p.elapsedMs)||p.elapsedMs<0||p.elapsedMs>45000||p.mode!==mode||p.outcome!==row.expected||p.httpStatus!==(row.expected==='accepted'?200:415))fail(path);
 seen.add(r.recordedAt);return p.elapsedMs;
}
const median=a=>[...a].sort((x,y)=>x-y)[1];
export function verifyStagingEvidence(readFixtures,readEvidence,version){
 if(typeof version!=='string'||!/^\d+\.\d+\.\d+$/.test(version))fail('expected version');
 const rows=verifyFixturePack(readFixtures),seen=new Set(),summary=[];
 for(const name of Object.keys(fixtures)){
  const row=rows.get(name),times=[];
  for(let i=1;i<=3;i++)times.push(report(readEvidence,name+'/enabled-'+i+'.json',row,version,'enabled',seen));
  const result={fixture:name,expected:row.expected,bytes:row.bytes,enabledMedianMs:median(times)};
  if(row.expected==='accepted'){
   for(const stage of ['downloaded','restored','read-only'])binary(readEvidence,name+'/'+stage+'.pptx',row);
   result.readOnlyMs=report(readEvidence,name+'/read-only.json',row,version,'read-only',seen);
   result.originalCopiesVerified=3;
  }
  summary.push(result);
 }
 return {version,fixtureCount:rows.size,reportCount:seen.size,fixtures:summary,manualReviewRequired:true,productionActivationAuthorized:false};
}
// Read bounded fixed paths only; refuse symlink final components, non-regular files, oversized or changing inputs.
export function directoryReader(root){
 return (path,max)=>{
  let fd;
  try{
   fd=openSync(join(root,path),constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
   const s=fstatSync(fd);
   if(!s.isFile()||s.size<1||s.size>max)fail(path);
   const b=Buffer.alloc(s.size+1);let n=0;
   while(n<b.length){const k=readSync(fd,b,n,b.length-n,null);if(!k)break;n+=k;}
   if(n!==s.size)fail(path);
   return b.subarray(0,n);
  }catch{fail(path);}finally{if(fd!==undefined)closeSync(fd);}
 };
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const args=process.argv.slice(2);
  if(args.length===2&&args[0]==='--fixtures-only'){
   console.log(JSON.stringify({syntheticFixtureCount:verifyFixturePack(directoryReader(args[1])).size,manualReviewRequired:true}));
  }else if(args.length===3){
   console.log(JSON.stringify(verifyStagingEvidence(directoryReader(args[0]),directoryReader(args[1]),args[2]),null,2));
  }else throw Error('Usage: node scripts/pptx-staging-evidence.mjs <fixture-dir> <evidence-dir> <deployed-version> OR --fixtures-only <fixture-dir>');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
