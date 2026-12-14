import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {crc32} from '../src/lib/zip.mjs';
import {preflightPptxArchive,PPTX_MEDIA_TYPE,STORAGE_PREFLIGHT_LIMITS} from '../worker/pptx-preflight.mjs';
import {preflightPptxOpc} from '../worker/pptx-opc.mjs';
import {makeServerXmlParser,XML_LIMITS} from '../worker/pptx-xml.mjs';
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

const REL='http://schemas.openxmlformats.org/package/2006/relationships',CT='http://schemas.openxmlformats.org/package/2006/content-types',OFFICE='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',P='http://schemas.openxmlformats.org/presentationml/2006/main';
const valid=()=>[
 ['[Content_Types].xml','<Types xmlns="'+CT+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/></Types>'],
 ['_rels/.rels','<Relationships xmlns="'+REL+'"><Relationship Id="r1" Type="'+OFFICE+'officeDocument" Target="ppt/presentation.xml"/></Relationships>'],
 ['ppt/presentation.xml','<p:presentation xmlns:p="'+P+'"/>'],
 ['ppt/_rels/presentation.xml.rels','<Relationships xmlns="'+REL+'"><Relationship Id="r1" Type="'+OFFICE+'slide" Target="slides/slide1.xml"/></Relationships>'],
 ['ppt/slides/slide1.xml','<p:sld xmlns:p="'+P+'"/>']
];
test('server OPC checks namespaces and relationships without authorizing storage',async()=>{
 const r=await preflightPptxOpc(zip(valid()));assert.equal(r.stage,'opc-screened');assert.equal(r.relationships,2);assert.equal(r.eligibleForStorage,false);
 for(const [i,from,to,reason] of [
  [1,'Target="ppt/presentation.xml"','Target="https://example.invalid/" TargetMode="External"','relationship_policy'],
  [1,'ppt/presentation.xml','ppt/missing.xml','missing_target'],
  [0,'presentationml.presentation.main+xml','presentation.macroEnabled.main+xml','active_type'],
  [2,P,'urn:wrong','presentation'],
  [3,'</Relationships>','<Relationship Id="r1" Type="'+OFFICE+'slide" Target="slides/slide1.xml"/></Relationships>','relationship_policy']
 ]){
  const e=valid();e[i][1]=e[i][1].replace(from,to);await assert.rejects(preflightPptxOpc(zip(e)),new RegExp('pptx_opc_'+reason));
 }
});
test('SAX parser rejects malformed, DTD, undeclared entities, namespace errors and depth limits',()=>{
 const parse=xml=>makeServerXmlParser()(new TextEncoder().encode(xml));
 const doc=parse('<?xml version="1.0" encoding="UTF-8"?><a xmlns="urn:root"><b id="x&amp;y" xmlns:q="urn:q" q:id="other"/></a>');
 assert.equal(doc.documentElement.namespaceURI,'urn:root');assert.equal(doc.documentElement.children[0].getAttribute('id'),'x&y');
 for(const xml of ['<a><b></a>','<p:a/>','<a>&unknown;</a>','<a a="1" a="2"/>','<a/><b/>','<!DOCTYPE a><a/>','<?other x?><a/>','<a>'.repeat(XML_LIMITS.depth+1)+'</a>'.repeat(XML_LIMITS.depth+1)])assert.throws(()=>parse(xml));
});

test('strict OPC manifest rejects unsupported XML, wrong type/root, and orphaned slide',async()=>{
 const cases=[
  [e=>e.push(['ppt/unknown.xml','<x/>']),'unsupported_part'],
  [e=>{e[0][1]=e[0][1].replace('presentationml.slide+xml','presentationml.slideLayout+xml');},'manifest_type'],
  [e=>{e[4][1]=e[4][1].replace('p:sld','p:notes');},'part_root'],
  [e=>{e[3][1]=e[3][1].replace(OFFICE+'slide',OFFICE+'theme');},'relationship_type'],
  [e=>{e[3][1]='<Relationships xmlns="'+REL+'"/>';},'unreachable_part'],
  [e=>{e[0][1]=e[0][1].replace(/<Override PartName="\/ppt\/slides\/slide1\.xml"[^>]*\/>/,'');},'manifest_coverage']
 ];
 for(const [mutate,reason] of cases){const e=valid();mutate(e);await assert.rejects(preflightPptxOpc(zip(e)),new RegExp('pptx_opc_'+reason));}
});


// 合成文字擷取：投影片順序採實際關聯，不依ZIP或檔名順序；備忘稿與頁碼分離。
import {extractPptxText,PPTX_TEXT_LIMITS} from '../worker/pptx-text.mjs';
const DRAW='http://schemas.openxmlformats.org/drawingml/2006/main';
function textDeck(){
 const e=valid();
 const add=(part,type)=>{e[0][1]=e[0][1].replace('</Types>','<Override PartName="/'+part+'" ContentType="application/vnd.openxmlformats-officedocument.presentationml.'+type+'+xml"/></Types>');};
 add('ppt/slides/slide2.xml','slide');add('ppt/notesSlides/notesSlide1.xml','notesSlide');
 e[2][1]='<p:presentation xmlns:p="'+P+'" xmlns:r="'+OFFICE.slice(0,-1)+'"><p:sldIdLst><p:sldId id="256" r:id="r2"/><p:sldId id="257" r:id="r1"/></p:sldIdLst></p:presentation>';
 e[3][1]=e[3][1].replace('</Relationships>','<Relationship Id="r2" Type="'+OFFICE+'slide" Target="slides/slide2.xml"/></Relationships>');
 e[4][1]='<p:sld xmlns:p="'+P+'" xmlns:a="'+DRAW+'"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>赤壁</a:t></a:r><a:r><a:t>賦 &amp; 蘇軾</a:t></a:r></a:p><a:p><a:r><a:t>北宋</a:t></a:r><a:br/><a:r><a:t>文學</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>';
 e.push(['ppt/slides/slide2.xml','<p:sld xmlns:p="'+P+'"/>']);
 e.push(['ppt/slides/_rels/slide1.xml.rels','<Relationships xmlns="'+REL+'"><Relationship Id="rN" Type="'+OFFICE+'notesSlide" Target="../notesSlides/notesSlide1.xml"/></Relationships>']);
 e.push(['ppt/notesSlides/notesSlide1.xml','<p:notes xmlns:p="'+P+'" xmlns:a="'+DRAW+'"><p:cSld><p:spTree><p:sp><p:nvSpPr><p:nvPr><p:ph type="body"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>課堂比較前後赤壁意象</a:t></a:r></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:nvPr><p:ph type="sldNum"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>2</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:notes>']);
 return e;
}
test('PPTX text candidate preserves source bytes, actual slide order, Chinese text runs and notes body',async()=>{
 const bytes=zip(textDeck()),before=Buffer.from(bytes);
 const result=await extractPptxText(bytes);
 assert.deepEqual(result,{profile:'pptx-text-v1',slideCount:2,slides:[{number:1,text:'',notes:''},{number:2,text:'赤壁賦 & 蘇軾\n北宋\n文學',notes:'課堂比較前後赤壁意象'}],limitations:['text-only','no-ocr','no-rendering'],externalApi:false});
 assert.deepEqual(bytes,before);
});
test('PPTX text candidate rejects invalid slide mapping and malformed or active XML before returning content',async()=>{
 for(const change of [
  e=>{e[2][1]=e[2][1].replace('r:id="r2"','r:id="r1"');},
  e=>{e[2][1]=e[2][1].replace('r:id="r2"','r:id="missing"');},
  e=>{e[4][1]='<!DOCTYPE p:sld>'+e[4][1];},
  e=>{e.push(['ppt/vbaProject.bin','not allowed']);}
 ]){const e=textDeck();change(e);await assert.rejects(extractPptxText(zip(e)));}
});
test('PPTX text candidate fails closed on extracted character budget',async()=>{
 const e=textDeck();
 // deterministic varied characters avoid exceeding the existing archive compression ratio before text budget.
 let state=123;const payload=Array.from({length:PPTX_TEXT_LIMITS.characters+1},()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return String.fromCharCode(0x4e00+state%18000);}).join('');
 e[4][1]=e[4][1].replace('赤壁',payload);
 await assert.rejects(extractPptxText(zip(e)),/pptx_text_budget/);
});

// 驗證每個 ZIP 成員僅解壓一次，並量測合成近文字上限樣本（非 Workers 實機門檻）。
test('PPTX text shares the original admission inflate and rejects late CRC corruption',async()=>{
 const entries=textDeck(),bytes=zip(entries),Original=globalThis.DecompressionStream;
 let count=0;
 globalThis.DecompressionStream=class extends Original{constructor(...args){super(...args);count++;}};
 try{
  await extractPptxText(bytes);assert.equal(count,entries.length);
  const broken=Buffer.from(bytes);const central=broken.readUInt32LE(broken.length-6);const last=entries.at(-1)[0];const pos=broken.indexOf(Buffer.from(last));
  assert.ok(pos>=30&&pos<central);broken[pos+Buffer.byteLength(last)]^=255;
  await assert.rejects(extractPptxText(broken));
 }finally{globalThis.DecompressionStream=Original;}
});
test('PPTX near character limit reports local CPU and memory without claiming remote limits',async()=>{
 const e=textDeck();let state=123;
 const payload=Array.from({length:190000},()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return String.fromCharCode(0x4e00+state%18000);}).join('');
 e[4][1]=e[4][1].replace('赤壁',payload);const bytes=zip(e),cpu=process.cpuUsage(),start=performance.now(),mem=process.memoryUsage();
 const result=await extractPptxText(bytes),used=process.cpuUsage(cpu),after=process.memoryUsage();
 assert.ok(result.slides[1].text.startsWith(payload));
 console.log('PPTX_TEXT_RESOURCE '+JSON.stringify({compressedBytes:bytes.length,characters:payload.length,wallMs:Math.round(performance.now()-start),cpuMicros:used.user+used.system,rssDelta:after.rss-mem.rss,heapDelta:after.heapUsed-mem.heapUsed}));
});

import {preparePptxAnalysis} from '../worker/pptx-analysis.mjs';
import {createHash} from 'node:crypto';
test('analysis preparation hashes the exact admitted file and preserves original text',async()=>{
 const bytes=zip(textDeck()),before=Buffer.from(bytes);
 const result=await preparePptxAnalysis(bytes);
 assert.equal(result.sourceSha256,createHash('sha256').update(before).digest('hex'));
 assert.equal(result.profile,'pptx-text-v1');
 const slides=JSON.parse(result.slidesJson);
 assert.equal(slides[1].text,'赤壁賦 & 蘇軾\n北宋\n文學');
 assert.equal(slides[1].searchText,slides[1].text);
 assert.deepEqual(bytes,before);
});
test('near original file limit synthetic OPC measures single-pass CPU and process memory',async()=>{
 // 合法 XML 註解填充，不需要私人教材、圖片或外部依賴；不是 PowerPoint 實檔相容性證據。
 const e=textDeck();let state=123;
 for(let n=3;n<=9;n++){
  const part='ppt/slides/slide'+n+'.xml',id='r'+n;
  const filler=Buffer.alloc(Math.floor(1.35*1024*1024));
  for(let i=0;i<filler.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;filler[i]=state>>>24;}
  e[0][1]=e[0][1].replace('</Types>','<Override PartName="/'+part+'" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>');
  e[2][1]=e[2][1].replace('</p:sldIdLst>','<p:sldId id="'+(256+n)+'" r:id="'+id+'"/></p:sldIdLst>');
  e[3][1]=e[3][1].replace('</Relationships>','<Relationship Id="'+id+'" Type="'+OFFICE+'slide" Target="slides/slide'+n+'.xml"/></Relationships>');
  e.push([part,'<p:sld xmlns:p="'+P+'"><!--'+filler.toString('base64')+'--></p:sld>']);
 }
 const bytes=zip(e);assert.ok(bytes.length>=9*1024*1024&&bytes.length<=STORAGE_PREFLIGHT_LIMITS.file);
 const start=performance.now(),cpu=process.cpuUsage(),memory=process.memoryUsage();
 const result=await extractPptxText(bytes),usage=process.cpuUsage(cpu),after=process.memoryUsage();
 assert.equal(result.slideCount,9);assert.equal(result.slides[1].text,'赤壁賦 & 蘇軾\n北宋\n文學');
 console.log('PPTX_NEAR_FILE_LIMIT '+JSON.stringify({compressedBytes:bytes.length,wallMs:Math.round(performance.now()-start),cpuMicros:usage.user+usage.system,rssDelta:after.rss-memory.rss,heapDelta:after.heapUsed-memory.heapUsed,processPeakRssKiB:process.resourceUsage().maxRSS}));
});
