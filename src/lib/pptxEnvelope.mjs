// Conservative ZIP32 envelope preflight, not an OOXML sanitizer or malware scanner.
// Runtime-neutral; shared by the Worker preflight and synthetic renderer. Never trust client validation.
export const PPTX_LIMITS=Object.freeze({file:10*1024*1024,entries:2048,total:64*1024*1024,part:16*1024*1024,ratio:200});
const fail=()=>{throw Error('pptx_invalid_or_unsupported_envelope');};
const table=Uint32Array.from({length:256},(_,i)=>{let x=i;for(let j=0;j<8;j++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x>>>0;});
const decoder=new TextDecoder('utf-8',{fatal:true});
const nameOK=n=>n.length<=240&&/^[A-Za-z0-9_.\[\]/-]+$/.test(n)&&n.split('/').every(s=>s&&s!=='.'&&s!=='..');
export function inspectPptxEnvelope(input,{kind='pptx'}={}){
 if(!['pptx','xlsx'].includes(kind))fail();
 if(!(input instanceof Uint8Array)||input.length<22||input.length>PPTX_LIMITS.file)fail();
 const v=new DataView(input.buffer,input.byteOffset,input.byteLength),g16=o=>v.getUint16(o,true),g32=o=>v.getUint32(o,true);
 const e=input.length-22;
 if(g32(e)!==0x06054b50||g16(e+4)||g16(e+6)||g16(e+20))fail();
 const count=g16(e+10),size=g32(e+12),start=g32(e+16);
 if(!count||count>PPTX_LIMITS.entries||g16(e+8)!==count||start+size!==e)fail();
 const parts=[],names=new Set();let p=start,total=0;
 for(let i=0;i<count;i++){
  if(p+46>e||g32(p)!==0x02014b50)fail();
  const flags=g16(p+8),method=g16(p+10),crc=g32(p+16),compressed=g32(p+20),expanded=g32(p+24),n=g16(p+28),off=g32(p+42);
  // No encryption, descriptors, ZIP64, extras, comments, split disks or unsupported codecs in this initial profile.
  if((flags&~0x806)||![0,8].includes(method)||!n||n>240||g16(p+30)||g16(p+32)||g16(p+34)||p+46+n>e||expanded>PPTX_LIMITS.part||compressed>PPTX_LIMITS.file||(method===0&&compressed!==expanded)||(expanded>0&&compressed===0)||expanded>Math.max(1,compressed)*PPTX_LIMITS.ratio)fail();
  let name;try{name=decoder.decode(input.subarray(p+46,p+46+n));}catch{fail();}
  const lower=name.toLowerCase();
  if(!nameOK(name)||names.has(lower))fail();
  names.add(lower);total+=expanded;if(total>PPTX_LIMITS.total)fail();
  if(off+30>start||g32(off)!==0x04034b50||g16(off+6)!==flags||g16(off+8)!==method||g32(off+14)!==crc||g32(off+18)!==compressed||g32(off+22)!==expanded||g16(off+26)!==n||g16(off+28))fail();
  const begin=off+30+n,end=begin+compressed;
  if(end>start||!input.subarray(off+30,begin).every((x,j)=>x===input[p+46+j]))fail();
  parts.push({name,off,begin,end,method,crc,expanded});p+=46+n;
 }
 if(p!==e)fail();
 parts.sort((a,b)=>a.off-b.off);let expected=0;
 for(const part of parts){if(part.off!==expected)fail();expected=part.end;}
 const required=kind==='pptx'?['[Content_Types].xml','_rels/.rels','ppt/presentation.xml','ppt/_rels/presentation.xml.rels']:['[Content_Types].xml','_rels/.rels','xl/workbook.xml','xl/_rels/workbook.xml.rels'];
 const page=kind==='pptx'?/^ppt\/slides\/slide[1-9][0-9]*\.xml$/:/^xl\/worksheets\/sheet[1-9][0-9]*\.xml$/;
 if(expected!==start||!required.every(n=>parts.some(p=>p.name===n))||!parts.some(p=>page.test(p.name)))fail();
 return {parts,total};
}
export async function verifyPptxEnvelope(input,{onPart,kind='pptx',capturePart}={}){
 const {parts,total}=inspectPptxEnvelope(input,{kind});
 for(const part of parts){
  const data=input.subarray(part.begin,part.end);
  let crc=0xffffffff,n=0;
  const capture=onPart&&(/\.(xml|rels)$/i.test(part.name)||capturePart?.(part.name));
  if(capture&&part.expanded>2*1024*1024)fail();
  const bytes=capture?new Uint8Array(part.expanded):null;
  const consume=b=>{n+=b.length;if(n>part.expanded)fail();if(bytes)bytes.set(b,n-b.length);for(const x of b)crc=table[(crc^x)&255]^(crc>>>8);};
  if(part.method===0)consume(data);
  else {
   const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
   try{for(;;){const {done,value}=await reader.read();if(done)break;consume(value);}}
   catch{await reader.cancel().catch(()=>{});fail();}finally{reader.releaseLock();}
  }
  if(n!==part.expanded||((crc^0xffffffff)>>>0)!==part.crc)fail();
  if(onPart)await onPart(part.name,bytes);
 }
 return {entries:parts.length,expandedBytes:total};
}
