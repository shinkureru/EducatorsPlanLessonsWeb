import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {crc32} from '../src/lib/zip.mjs';
import {inspectPptxEnvelope,verifyPptxEnvelope,PPTX_LIMITS} from '../docs/spikes/pptx-envelope.mjs';
const base=['[Content_Types].xml','_rels/.rels','ppt/presentation.xml','ppt/_rels/presentation.xml.rels','ppt/slides/slide1.xml'];
function zip(names=base,{method=8,payload='<test/>',flags=0,declared=null}={}){
 const local=[],central=[];let offset=0,cs=0;
 for(const name of names){
  const n=Buffer.from(name),raw=Buffer.from(payload),b=method===8?deflateRawSync(raw):raw,crc=crc32(raw),expanded=declared??raw.length;
  const l=Buffer.alloc(30+n.length),c=Buffer.alloc(46+n.length);
  l.writeUInt32LE(0x04034b50);l.writeUInt16LE(20,4);l.writeUInt16LE(flags,6);l.writeUInt16LE(method,8);l.writeUInt32LE(crc,14);l.writeUInt32LE(b.length,18);l.writeUInt32LE(expanded,22);l.writeUInt16LE(n.length,26);n.copy(l,30);
  c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(flags,8);c.writeUInt16LE(method,10);c.writeUInt32LE(crc,16);c.writeUInt32LE(b.length,20);c.writeUInt32LE(expanded,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);n.copy(c,46);
  local.push(l,b);central.push(c);offset+=l.length+b.length;cs+=c.length;
 }
 const e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50);e.writeUInt16LE(names.length,8);e.writeUInt16LE(names.length,10);e.writeUInt32LE(cs,12);e.writeUInt32LE(offset,16);
 return Buffer.concat([...local,...central,e]);
}
test('experimental ZIP envelope accepts stored and deflated parts, not proof of valid XML',async()=>{
 for(const method of [0,8])assert.deepEqual(await verifyPptxEnvelope(zip(base,{method})),{entries:5,expandedBytes:35});
});
test('rejects missing parts, duplicate case-folded paths, traversal, absolute paths, encryption and descriptors',()=>{
 for(const names of [base.slice(1),[...base,'PPT/PRESENTATION.XML'],[...base,'../x'],[...base,'/x'],[...base,'ppt\\x'],[...base,'ppt//x']])assert.throws(()=>inspectPptxEnvelope(zip(names)));
 for(const flags of [1,8,64])assert.throws(()=>inspectPptxEnvelope(zip(base,{flags})));
});
test('rejects oversize, expansion ratio and inconsistent metadata before inflate',()=>{
 assert.throws(()=>inspectPptxEnvelope(new Uint8Array(PPTX_LIMITS.file+1)));
 assert.throws(()=>inspectPptxEnvelope(zip(base,{declared:PPTX_LIMITS.part+1})));
 assert.throws(()=>inspectPptxEnvelope(zip(base,{payload:'x'.repeat(30000)})));
 const b=zip();b.writeUInt32LE(1,18);assert.throws(()=>inspectPptxEnvelope(b));
 assert.throws(()=>inspectPptxEnvelope(Buffer.concat([zip(),Buffer.from('tail')])));
});
test('checks decompressed length and CRC instead of trusting headers',async()=>{
 await assert.rejects(verifyPptxEnvelope(zip(base,{declared:6})));
 const b=zip(base,{method:0});b[30+Buffer.byteLength(base[0])]^=1;
 await assert.rejects(verifyPptxEnvelope(b));
});
