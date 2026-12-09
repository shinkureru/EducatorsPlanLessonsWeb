import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,symlinkSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fixtures,verifyFixturePack,verifyStagingEvidence,directoryReader} from '../scripts/pptx-staging-evidence.mjs';
const version='0.10.21',enc=x=>Buffer.from(JSON.stringify(x));
function scenario(){
 const pack=new Map(),evidence=new Map(),rows=[];let clock=0;
 for(const [name,expected] of Object.entries(fixtures)){
  const b=Buffer.from('synthetic-'+name),row={filename:name+'.pptx',expected,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')};
  pack.set(row.filename,b);rows.push(row);
  const make=(mode,elapsedMs)=>enc({version,recordedAt:new Date(1760000000000+clock++).toISOString(),result:{bytes:row.bytes,elapsedMs,mode,outcome:expected,httpStatus:expected==='accepted'?200:415}});
  for(let i=1;i<=3;i++)evidence.set(name+'/enabled-'+i+'.json',make('enabled',i*11));
  if(expected==='accepted'){
   for(const stage of ['downloaded','restored','read-only'])evidence.set(name+'/'+stage+'.pptx',b);
   evidence.set(name+'/read-only.json',make('read-only',12));
  }
 }
 pack.set('manifest.json',enc({synthetic:true,fixtures:rows}));
 const read=map=>(path,max)=>{const b=map.get(path);if(!b||b.length>max)throw Error('missing or oversized');return b;};
 return {pack,evidence,rows,read,verify:()=>verifyStagingEvidence(read(pack),read(evidence),version)};
}
test('all five expected fixtures, 18 reports and nine byte-identical positive copies; never authorizes production',()=>{
 const s=scenario(),r=s.verify();
 assert.equal(r.fixtureCount,5);assert.equal(r.reportCount,18);assert.equal(r.fixtures.filter(x=>x.originalCopiesVerified===3).length,3);
 assert.ok(r.fixtures.every(x=>x.enabledMedianMs===22));
 assert.equal(r.manualReviewRequired,true);assert.equal(r.productionActivationAuthorized,false);
 assert.equal(JSON.stringify(r).includes('recordedAt'),false);
});
test('reject manifest path injection, duplicate fixture, changed original, wrong classification and private fields',()=>{
 for(const mutate of [
  s=>{s.rows[0].filename='../private.pptx';},
  s=>{s.rows[0]={...s.rows[1]};},
  s=>{s.rows[0].expected='rejected';},
  s=>{s.rows[0].sha256='f'.repeat(64);},
  s=>{s.rows[0].account='secret';}
 ]){
  const s=scenario();mutate(s);s.pack.set('manifest.json',enc({synthetic:true,fixtures:s.rows}));assert.throws(s.verify);
 }
 const s=scenario();s.pack.set('zh-teaching.pptx',Buffer.from('modified'));assert.throws(()=>verifyFixturePack(s.read(s.pack)));
});
test('reject missing or altered downloads, reused reports, mismatched version/mode/status/bytes, extra fields and bad time',()=>{
 const path='zh-teaching/enabled-1.json';
 for(const mutate of [
  r=>r.version='0.0.0',r=>r.result.mode='read-only',r=>r.result.bytes++,r=>r.result.httpStatus=415,
  r=>r.result.outcome='too_large',r=>r.result.elapsedMs=-1,r=>r.result.elapsedMs=45001,
  r=>r.result.filename='private.pptx',r=>r.token='secret',r=>r.recordedAt='invalid',
  r=>r.recordedAt='2026-02-30T00:00:00.000Z'
 ]){
  const s=scenario(),r=JSON.parse(s.evidence.get(path));mutate(r);s.evidence.set(path,enc(r));assert.throws(s.verify);
 }
 for(const stage of ['downloaded','restored','read-only']){
  const s=scenario();s.evidence.set('zh-teaching/'+stage+'.pptx',Buffer.from('modified'));assert.throws(s.verify);
 }
 const a=scenario();a.evidence.delete('reject-png-filter/enabled-3.json');assert.throws(a.verify);
 const b=scenario();b.evidence.set('zh-teaching/enabled-2.json',b.evidence.get(path));assert.throws(b.verify);
 const c=scenario();c.evidence.set('zh-teaching/read-only.json',c.evidence.get(path));assert.throws(c.verify);
 const d=scenario();d.evidence.set(path,Buffer.alloc(16385));assert.throws(d.verify);
});
test('bounded local directory reader refuses final symlink, directory and over-limit file',()=>{
 const dir=mkdtempSync(join(tmpdir(),'pptx-evidence-'));
 try{
  writeFileSync(join(dir,'ok'),Buffer.from('123'));mkdirSync(join(dir,'folder'));symlinkSync(join(dir,'ok'),join(dir,'link'));
  const read=directoryReader(dir);assert.equal(read('ok',3).toString(),'123');
  for(const path of ['link','folder','missing'])assert.throws(()=>read(path,10));
  assert.throws(()=>read('ok',2));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
