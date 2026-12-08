// Bounded raster screening only: not a complete decoder or a malware scanner.
import {dimensions} from '../src/lib/imagePreview.mjs';
import {crc32} from '../src/lib/zip.mjs';
export const PPTX_MEDIA_LIMITS=Object.freeze({bytes:2*1024*1024,edge:4096,pixels:8000000,totalPixels:32000000,count:64});
const fail=code=>{throw Error('pptx_media_'+code);};
export function screenRaster(name,b){
 if(!(b instanceof Uint8Array)||!b.length||b.length>PPTX_MEDIA_LIMITS.bytes)fail('budget');
 const png=name.endsWith('.png'),type=png?'image/png':'image/jpeg',dim=dimensions(b,type);
 if(!dim||dim.some(n=>!Number.isInteger(n)||n<1||n>PPTX_MEDIA_LIMITS.edge)||dim[0]*dim[1]>PPTX_MEDIA_LIMITS.pixels)fail('dimensions');
 if(png){
  const v=new DataView(b.buffer,b.byteOffset,b.byteLength);let pos=8,header=false,data=false,end=false,count=0;
  const allowed=new Set(['IHDR','PLTE','IDAT','IEND','tRNS','pHYs','gAMA','sRGB','cHRM']);
  while(pos+12<=b.length){
   const n=v.getUint32(pos),tag=String.fromCharCode(...b.subarray(pos+4,pos+8)),next=pos+12+n;
   if(++count>4096||next>b.length||!allowed.has(tag)||crc32(b.subarray(pos+4,pos+8+n))!==v.getUint32(pos+8+n))fail('png_chunk');
   if(!header&&(tag!=='IHDR'||n!==13)||header&&tag==='IHDR')fail('png_chunk');
   header=true;if(tag==='IDAT')data=true;
   if(tag==='IEND'){if(n||!data||next!==b.length)fail('png_chunk');end=true;break;}
   pos=next;
  }
  if(!end)fail('png_chunk');
 }else if(b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)fail('jpeg_signature');
 return dim[0]*dim[1];
}
