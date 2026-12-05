export const PREVIEW_LIMIT=2*1024*1024;
const imageTypes=new Set(['image/jpeg','image/png','image/webp']);
export function canPreview(file){return file.state==='ready'&&imageTypes.has(file.media_type)&&Number.isSafeInteger(file.size_bytes)&&file.size_bytes>0&&file.size_bytes<=PREVIEW_LIMIT;}
export async function boundedImage(response,file){
 if(!canPreview(file)||!response.ok||response.headers.get('content-type')!==file.media_type||!response.body)throw Error('preview_unavailable');
 const declared=response.headers.get('content-length');if(declared!==null&&Number(declared)!==file.size_bytes)throw Error('preview_length');
 const reader=response.body.getReader(),parts=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>file.size_bytes||size>PREVIEW_LIMIT){await reader.cancel();throw Error('preview_length');}parts.push(value);}if(size!==file.size_bytes)throw Error('preview_length');return new Blob(parts,{type:file.media_type});}finally{reader.releaseLock();}
}
// Read raster dimensions before decode to bound decompression. No SVG or PDF embedding.
export function dimensions(b,type){
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength),ascii=(i,n)=>String.fromCharCode(...b.slice(i,i+n));
 if(type==='image/png'&&b.length>=24&&d.getUint32(0)===0x89504e47&&d.getUint32(4)===0x0d0a1a0a&&ascii(12,4)==='IHDR')return [d.getUint32(16),d.getUint32(20)];
 if(type==='image/jpeg'&&b.length>=4&&b[0]===255&&b[1]===216){let i=2;while(i+4<=b.length){if(b[i++]!==255)return null;while(b[i]===255)i++;const m=b[i++];if(m===0xda||m===0xd9)break;if(i+2>b.length)break;const n=d.getUint16(i);if(n<2||i+n>b.length)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m)&&n>=7)return [d.getUint16(i+5),d.getUint16(i+3)];i+=n;}}
 if(type==='image/webp'&&b.length>=30&&ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP'){const tag=ascii(12,4);if(tag==='VP8X')return [1+b[24]+256*b[25]+65536*b[26],1+b[27]+256*b[28]+65536*b[29]];if(tag==='VP8L'&&b[20]===0x2f){const x=d.getUint32(21,true);return [(x&0x3fff)+1,((x>>>14)&0x3fff)+1];}if(tag==='VP8 '&&b[23]===0x9d&&b[24]===1&&b[25]===0x2a)return [d.getUint16(26,true)&0x3fff,d.getUint16(28,true)&0x3fff];}
 return null;
}
/** @param {Blob} blob @returns {Promise<Blob>} */
export async function makeThumbnail(blob){
 const dim=dimensions(new Uint8Array(await blob.arrayBuffer()),blob.type);
 if(!dim||dim.some(x=>!Number.isInteger(x)||x<1||x>8192)||dim[0]*dim[1]>16000000)throw Error('image_dimensions');
 const scale=Math.min(1,480/Math.max(...dim));const w=Math.max(1,Math.round(dim[0]*scale)),h=Math.max(1,Math.round(dim[1]*scale));
 const image=await createImageBitmap(blob,{resizeWidth:w,resizeHeight:h,resizeQuality:'medium'});try{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');ctx.drawImage(image,0,0,w,h);return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('thumbnail')),'image/webp',.8));}finally{image.close();}
}
