import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {crc32} from '../src/lib/zip.mjs';
import {preflightPptxArchive,PPTX_MEDIA_TYPE,STORAGE_PREFLIGHT_LIMITS} from '../worker/pptx-preflight.mjs';
import {detectType} from '../worker/resources.mjs';
const base=['[Content_Types].xml','_rels/.rels','ppt/presentation.xml','ppt/_rels/presentation.xml.rels','ppt/slides/slide1.xml'];
function zip(entries=base.map(name=>[name,'<test/>'])){
 const local=[],central=[];let offset=0,cs=0;
 for(const [name,payload] of entries){
  const n=Buffer.from(name),raw=Buffer.from(payload),b=deflateRawSync(raw),crc=crc32(raw);
  const l=Buffer.alloc(30+n.length),c=Buffer.alloc(46+n.length);
  l.writeUInt32LE(0x04034b50);l.writeUInt16LE(20,4);l.writeUInt16LE(8,8);l.writeUInt32LE(crc,14);l.writeUInt32LE(b.length,18);l.writeUInt32LE(raw.length,22);l.writeUInt16LE(n.length,26);n.copy(l,30);
  c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(8,10);c.writeUInt32LE(crc,16);c.writeUInt32LE(b.length,20);c.writeUInt32LE(raw.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);n.copy(c,46);
  local.push(l,b);central.push(c);offset+=l.length+b.length;cs+=c.length;
 }
 const e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50);e.writeUInt16LE(entries.length,8);e.writeUInt16LE(entries.length,10);e.writeUInt32LE(cs,12);e.writeUInt32LE(offset,16);
 return Buffer.concat([...local,...central,e]);
}
const entries=()=>base.map(name=>[name,'<test/>']);
test('archive preflight is runtime-neutral and explicitly not storage authorization',async()=>{
 const bytes=zip();assert.deepEqual(await preflightPptxArchive(bytes),{entries:5,expandedBytes:35,opaqueParts:0,stage:'archive-only',eligibleForStorage:false});
 assert.notEqual(detectType(bytes),PPTX_MEDIA_TYPE,'existing attachment signature remains disabled');
});
test('rejects DTD, invalid UTF-8, arbitrary binary and active parts',async()=>{
 for(const payload of ['<!DOCTYPE test><test/>','<?xml-stylesheet href="test"?><test/>',Buffer.from([0xff]),'not xml']){
  const e=entries();e[0][1]=payload;await assert.rejects(preflightPptxArchive(zip(e)));
 }
 for(const name of ['ppt/vbaProject.bin','ppt/activeX/control.xml','ppt/embeddings/object.bin','ppt/media/vector.svg','ppt/unrelated.bin'])await assert.rejects(preflightPptxArchive(zip([...entries(),[name,'test']])));
});
test('bounded opaque parts are reported but cannot authorize storage',async()=>{
 const r=await preflightPptxArchive(zip([...entries(),['ppt/printerSettings/printerSettings1.bin','test'],['ppt/embeddings/chart.xlsx','test']]));
 assert.equal(r.opaqueParts,2);assert.equal(r.eligibleForStorage,false);
 await assert.rejects(preflightPptxArchive(zip([...entries(),['ppt/printerSettings/printerSettings1.bin','']])));
});
test('server applies tighter entry count before inflate',async()=>{
 const extras=Array.from({length:STORAGE_PREFLIGHT_LIMITS.entries},(_,i)=>['ppt/extra'+i+'.xml','<x/>']);
 await assert.rejects(preflightPptxArchive(zip([...entries(),...extras])));
});
