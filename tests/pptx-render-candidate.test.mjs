import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {crc32} from '../src/lib/zip.mjs';
import {screenRenderCandidate,RENDER_CANDIDATE_LIMITS} from '../docs/spikes/render-candidate.mjs';
import {preflightPptxOpc} from '../worker/pptx-opc.mjs';
const P='http://schemas.openxmlformats.org/presentationml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',REL='http://schemas.openxmlformats.org/package/2006/relationships',CT='http://schemas.openxmlformats.org/package/2006/content-types';
function zip(entries){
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

function parts(n=1){
 return [
 ['[Content_Types].xml','<Types xmlns="'+CT+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>'+Array.from({length:n},(_,i)=>'<Override PartName="/ppt/slides/slide'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>').join('')+'</Types>'],
 ['_rels/.rels','<Relationships xmlns="'+REL+'"><Relationship Id="root" Type="'+R+'/officeDocument" Target="ppt/presentation.xml"/></Relationships>'],
 ['ppt/presentation.xml','<p:presentation xmlns:p="'+P+'" xmlns:r="'+R+'"><p:sldIdLst>'+Array.from({length:n},(_,i)=>'<p:sldId id="'+(256+i)+'" r:id="r'+(i+1)+'"/>').join('')+'</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/></p:presentation>'],
 ['ppt/_rels/presentation.xml.rels','<Relationships xmlns="'+REL+'">'+Array.from({length:n},(_,i)=>'<Relationship Id="r'+(i+1)+'" Type="'+R+'/slide" Target="slides/slide'+(i+1)+'.xml"/>').join('')+'</Relationships>'],
 ...Array.from({length:n},(_,i)=>['ppt/slides/slide'+(i+1)+'.xml','<p:sld xmlns:p="'+P+'"/>'])
 ];
}
test('candidate checks slide ordering/count, geometry and digest without granting rendering',async()=>{
 const bytes=zip(parts(3)),r=await screenRenderCandidate(bytes);
 assert.equal(r.slides,3);assert.equal(r.aspect,'16:9');assert.equal(r.sha256,createHash('sha256').update(bytes).digest('hex'));assert.equal(r.renderingAuthorized,false);assert.equal(r.productionActivationAuthorized,false);
 const a=parts();a[2][1]=a[2][1].replace('12192000','9144000');
 assert.equal((await screenRenderCandidate(zip(a))).aspect,'4:3');
});
test('original-only admission is broader than candidate slide count, size and mapping',async()=>{
 const bytes=zip(parts(4));assert.equal((await preflightPptxOpc(bytes)).stage,'opc-screened');
 await assert.rejects(screenRenderCandidate(bytes),/slide_count/);
 for(const [from,to,reason] of [
 ['12192000','6858000','aspect'],['12192000','0','slide_size'],['12192000','99999999','slide_size'],
 ['r:id="r1"','r:id="missing"','slide_mapping'],['id="256"','id="1"','slide_id'],
 ['<p:sldIdLst>','<p:sldIdLst><p:sldId id="256" r:id="r1"/>','slide_id'],
 ['<p:sldSz cx="12192000" cy="6858000"/>','', 'presentation']
 ]){
  const a=parts();a[2][1]=a[2][1].replace(from,to);await assert.rejects(screenRenderCandidate(zip(a)),new RegExp(reason));
 }
});
test('reject unsupported parts, active slide elements and oversized input',async()=>{
 for(const name of ['ppt/printerSettings/printerSettings1.bin','ppt/embeddings/chart.xlsx','ppt/media/a.jpeg','ppt/charts/chart1.xml']){
  const a=parts();a.push([name,'inert']);await assert.rejects(screenRenderCandidate(zip(a)),/unsupported_part/);
 }
 const a=parts();a[4][1]=a[4][1].replace('/>','><p:timing/></p:sld>');
 await assert.rejects(screenRenderCandidate(zip(a)),/slide_feature/);
 await assert.rejects(screenRenderCandidate(new Uint8Array(RENDER_CANDIDATE_LIMITS.file+1)),/file_size/);
});
test('abort before work or during asynchronous screening and snapshot mutable caller bytes',async()=>{
 const a=new AbortController();a.abort();await assert.rejects(screenRenderCandidate(zip(parts()),{signal:a.signal}),e=>e.name==='AbortError');
 const bytes=zip(parts()),hash=createHash('sha256').update(bytes).digest('hex'),pending=screenRenderCandidate(bytes);bytes.fill(0);assert.equal((await pending).sha256,hash);
 const c=new AbortController(),work=screenRenderCandidate(zip(parts()),{signal:c.signal});c.abort();await assert.rejects(work,e=>e.name==='AbortError');
});

test('12-page profile is explicitly selected, exact count and never grants rendering',async()=>{
 const twelve=zip(parts(12));
 await assert.rejects(screenRenderCandidate(twelve),/slide_count/);
 const r=await screenRenderCandidate(twelve,{longSynthetic:true});
 assert.equal(r.slides,12);assert.equal(r.profile,'render-candidate-long-qa-v1');assert.equal(r.renderingAuthorized,false);
 for(const n of [3,11,13])await assert.rejects(screenRenderCandidate(zip(parts(n)),{longSynthetic:true}),/slide_count/);
 await assert.rejects(screenRenderCandidate(twelve,{longSynthetic:'true'}),/profile/);
});
