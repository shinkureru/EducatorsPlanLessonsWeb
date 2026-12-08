// Bounded raster screening only: not a complete decoder or a malware scanner.
import {dimensions} from '../src/lib/imagePreview.mjs';
import {crc32} from '../src/lib/zip.mjs';
export const PPTX_MEDIA_LIMITS=Object.freeze({bytes:2*1024*1024,edge:4096,pixels:8000000,totalPixels:32000000,count:64});
const fail=code=>{throw Error('pptx_media_'+code);};
export async function screenRaster(name,b){
 if(!(b instanceof Uint8Array)||!b.length||b.length>PPTX_MEDIA_LIMITS.bytes)fail('budget');
 const png=name.endsWith('.png'),type=png?'image/png':'image/jpeg',dim=dimensions(b,type);
 if(!dim||dim.some(n=>!Number.isInteger(n)||n<1||n>PPTX_MEDIA_LIMITS.edge)||dim[0]*dim[1]>PPTX_MEDIA_LIMITS.pixels)fail('dimensions');
 if(png){
  const v=new DataView(b.buffer,b.byteOffset,b.byteLength);let pos=8,header=false,data=false,end=false,count=0,afterData=false,channels=0,color=0,palette=false;
  const compressed=[];
  const allowed=new Set(['IHDR','PLTE','IDAT','IEND','tRNS','pHYs','gAMA','sRGB','cHRM']);
  while(pos+12<=b.length){
   const n=v.getUint32(pos),tag=String.fromCharCode(...b.subarray(pos+4,pos+8)),next=pos+12+n;
   if(++count>4096||next>b.length||!allowed.has(tag)||crc32(b.subarray(pos+4,pos+8+n))!==v.getUint32(pos+8+n))fail('png_chunk');
   if(!header&&(tag!=='IHDR'||n!==13)||header&&tag==='IHDR')fail('png_chunk');
   if(tag==='IHDR'){
    const bits=b[pos+16];color=b[pos+17];
    channels=({0:1,2:3,3:1,4:2,6:4})[color]||0;
    // Intentionally conservative: 8-bit non-interlaced raster profile.
    if(bits!==8||!channels||b[pos+18]!==0||b[pos+19]!==0||b[pos+20]!==0)fail('png_profile');
   }
   if(tag==='PLTE'){
    if(palette||data||n<3||n>768||n%3||color===0||color===4)fail('png_chunk');
    palette=true;
   }
   if(tag==='IDAT'){
    if(afterData||color===3&&!palette)fail('png_chunk');
    data=true;compressed.push(b.subarray(pos+8,pos+8+n));
   }else if(data)afterData=true;
   header=true;
   if(tag==='IEND'){if(n||!data||next!==b.length)fail('png_chunk');end=true;break;}
   pos=next;
  }
  if(!end)fail('png_chunk');
  await verifyPngRows(compressed,dim[0]*channels+1,dim[1]);
 }else if(b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)fail('jpeg_signature');
 return dim[0]*dim[1];
}

async function verifyPngRows(parts,stride,height){
 const expected=stride*height;let seen=0,nextRow=0;
 const reader=new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   if(seen+value.length>expected)fail('png_pixels');
   while(nextRow<seen+value.length){
    if(value[nextRow-seen]>4)fail('png_pixels');
    nextRow+=stride;
   }
   seen+=value.length;
  }
  if(seen!==expected)fail('png_pixels');
 }catch{await reader.cancel().catch(()=>{});fail('png_pixels');}
 finally{reader.releaseLock();}
}
