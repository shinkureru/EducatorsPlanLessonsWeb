// Deliberately limited ZIP32 STORE format. No decompression, encryption, paths from filenames,
 // data descriptors, extra fields, ZIP64, comments, duplicate names or hidden trailing bytes.
export const ZIP_LIMIT=320*1024*1024, MANIFEST_LIMIT=48*1024*1024;
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const table=Uint32Array.from({length:256},(_,i)=>{let x=i;for(let j=0;j<8;j++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x>>>0;});
export function crc32(b){let c=0xffffffff;for(const x of b)c=table[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
const nameOK=n=>n==='manifest.json'||/^files\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(n);
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const u16=(v,o,n)=>v.setUint16(o,n,true),u32=(v,o,n)=>v.setUint32(o,n,true);
const g16=(v,o)=>v.getUint16(o,true),g32=(v,o)=>v.getUint32(o,true);
const fail=()=>{throw Error('invalid_or_unsupported_zip');};
const cap=n=>n==='manifest.json'?MANIFEST_LIMIT:10*1024*1024;
export async function makeZip(entries){
 if(entries.length<1||entries.length>501)fail();
 const parts=[],central=[],names=new Set();let offset=0,cs=0;
 for(const {name,blob} of entries){
  if(!nameOK(name)||names.has(name)||blob.size>cap(name))fail();names.add(name);
  const n=enc.encode(name),b=new Uint8Array(await blob.arrayBuffer()),crc=crc32(b);
  const l=new Uint8Array(30+n.length),v=view(l);u32(v,0,0x04034b50);u16(v,4,20);u16(v,6,0x800);u16(v,12,33);u32(v,14,crc);u32(v,18,b.length);u32(v,22,b.length);u16(v,26,n.length);l.set(n,30);
  const c=new Uint8Array(46+n.length),w=view(c);u32(w,0,0x02014b50);u16(w,4,20);u16(w,6,20);u16(w,8,0x800);u16(w,14,33);u32(w,16,crc);u32(w,20,b.length);u32(w,24,b.length);u16(w,28,n.length);u32(w,42,offset);c.set(n,46);
  parts.push(l,blob);central.push(c);offset+=l.length+b.length;cs+=c.length;if(offset+cs+22>ZIP_LIMIT)fail();
 }
 if(!names.has('manifest.json'))fail();
 const e=new Uint8Array(22),v=view(e);u32(v,0,0x06054b50);u16(v,8,entries.length);u16(v,10,entries.length);u32(v,12,cs);u32(v,16,offset);
 return new Blob([...parts,...central,e],{type:'application/zip'});
}
async function read(blob,a,b){if(a<0||b<a||b>blob.size)fail();return new Uint8Array(await blob.slice(a,b).arrayBuffer());}
export async function openZip(blob){
 if(blob.size<22||blob.size>ZIP_LIMIT)fail();
 const end=view(await read(blob,blob.size-22,blob.size));
 if(g32(end,0)!==0x06054b50||g16(end,4)||g16(end,6)||g16(end,20))fail();
 const count=g16(end,10),cs=g32(end,12),start=g32(end,16);
 if(!count||count>501||g16(end,8)!==count||cs>100000||start+cs!==blob.size-22)fail();
 const bytes=await read(blob,start,start+cs),v=view(bytes),entries=new Map();let p=0,expected=0;
 for(let i=0;i<count;i++){
  if(p+46>cs||g32(v,p)!==0x02014b50||g16(v,p+8)!==0x800||g16(v,p+10)||g16(v,p+30)||g16(v,p+32)||g16(v,p+34))fail();
  const len=g16(v,p+28),size=g32(v,p+24),crc=g32(v,p+16),off=g32(v,p+42);
  if(!len||len>80||p+46+len>cs||size!==g32(v,p+20)||off!==expected)fail();
  const name=dec.decode(bytes.slice(p+46,p+46+len));if(!nameOK(name)||entries.has(name)||size>cap(name))fail();
  const h=view(await read(blob,off,off+30));if(g32(h,0)!==0x04034b50||g16(h,6)!==0x800||g16(h,8)||g32(h,14)!==crc||g32(h,18)!==size||g32(h,22)!==size||g16(h,26)!==len||g16(h,28))fail();
  if(dec.decode(await read(blob,off+30,off+30+len))!==name)fail();
  const begin=off+30+len;expected=begin+size;if(expected>start)fail();
  entries.set(name,{size,async read(){const b=await read(blob,begin,begin+size);if(crc32(b)!==crc)fail();return b;}});
  p+=46+len;
 }
 if(p!==cs||expected!==start||!entries.has('manifest.json'))fail();
 return entries;
}
