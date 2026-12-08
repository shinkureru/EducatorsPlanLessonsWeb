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
 }else screenJpegMarkers(b,dim);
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

// Baseline JPEG marker/segment/entropy framing; no inverse DCT or full Huffman decode.
function screenJpegMarkers(b,dim){
 if(b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)fail('jpeg_signature');
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 let pos=2,frame=false,scan=false,segments=0,components=new Set(),metadataBytes=0;
 while(pos<b.length){
  if(b[pos++]!==255)fail('jpeg_structure');
  while(pos<b.length&&b[pos]===255)pos++;
  const marker=b[pos++];
  if(marker===0xd9){if(!frame||!scan||pos!==b.length)fail('jpeg_structure');return;}
  if(++segments>512||scan||![0xe0,0xe1,0xe2,0xdb,0xc0,0xc4,0xdd,0xda].includes(marker)||pos+2>b.length)fail('jpeg_profile');
  const n=v.getUint16(pos),start=pos+2,end=pos+n;
  if(n<2||end>b.length)fail('jpeg_structure');
  if(marker===0xe0){
   if(n<16||String.fromCharCode(...b.subarray(start,start+5))!=='JFIF\0')fail('jpeg_profile');
  }
  if(marker===0xe1||marker===0xe2){
   const prefix=marker===0xe1?'Exif\0\0':'ICC_PROFILE\0';
   metadataBytes+=n;
   if(metadataBytes>64*1024||n<2+prefix.length||String.fromCharCode(...b.subarray(start,start+prefix.length))!==prefix)fail('jpeg_profile');
  }
  if(marker===0xc0){
   if(frame||n<11||b[start]!==8||v.getUint16(start+1)!==dim[1]||v.getUint16(start+3)!==dim[0])fail('jpeg_profile');
   const count=b[start+5];if(![1,3].includes(count)||n!==8+3*count)fail('jpeg_profile');
   for(let i=0;i<count;i++){
    const j=start+6+i*3,id=b[j],sampling=b[j+1];
    if(components.has(id)||!(sampling>>4)||(sampling>>4)>4||!(sampling&15)||(sampling&15)>4||b[j+2]>3)fail('jpeg_structure');components.add(id);
   }
   frame=true;
  }
  if(marker===0xdd&&n!==4)fail('jpeg_structure');
  if(marker===0xda){
   const count=b[start];if(!frame||count!==components.size||n!==6+2*count)fail('jpeg_profile');
   const used=new Set();for(let i=0;i<count;i++){const id=b[start+1+2*i],tables=b[start+2+2*i];if(!components.has(id)||used.has(id)||(tables>>4)>3||(tables&15)>3)fail('jpeg_structure');used.add(id);}
   if(b[end-3]!==0||b[end-2]!==63||b[end-1]!==0)fail('jpeg_profile');
   scan=true;pos=end;let entropy=0;
   while(pos<b.length){
    if(b[pos++]!==255){entropy++;continue;}
    while(pos<b.length&&b[pos]===255)pos++;
    const m=b[pos];
    if(m===0){pos++;entropy++;continue;}
    if(m>=0xd0&&m<=0xd7){pos++;continue;}
    if(m===0xd9&&entropy>0){pos--;break;}
    fail('jpeg_structure');
   }
   continue;
  }
  pos=end;
 }
 fail('jpeg_structure');
}
