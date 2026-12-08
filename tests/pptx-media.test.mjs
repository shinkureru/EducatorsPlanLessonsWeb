import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateSync} from 'node:zlib';
import {crc32} from '../src/lib/zip.mjs';
import {screenRaster} from '../worker/pptx-media.mjs';
function chunk(type,data){
 const body=Buffer.concat([Buffer.from(type),Buffer.from(data)]),out=Buffer.alloc(body.length+8);
 out.writeUInt32BE(data.length);body.copy(out,4);out.writeUInt32BE(crc32(body),4+body.length);return out;
}
function png(rows,{interlace=0,split=false}={}){
 const header=Buffer.alloc(13);header.writeUInt32BE(2);header.writeUInt32BE(2,4);header[8]=8;header[9]=2;header[12]=interlace;
 const data=deflateSync(Buffer.from(rows));
 const idat=split?[chunk('IDAT',data.subarray(0,3)),chunk('IDAT',data.subarray(3))]:[chunk('IDAT',data)];
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),...idat,chunk('IEND',Buffer.alloc(0))]);
}
test('PNG scanline screening validates native zlib stream and split IDAT',async()=>{
 const rows=Buffer.from([0,1,2,3,4,5,6,4,7,8,9,10,11,12]);
 assert.equal(await screenRaster('image.png',png(rows,{split:true})),4);
 for(const b of [rows.subarray(0,13),Buffer.concat([rows,Buffer.from([0])]),Buffer.from([5,...rows.subarray(1)])]){
  await assert.rejects(screenRaster('image.png',png(b)),/pptx_media_png_pixels/);
 }
 await assert.rejects(screenRaster('image.png',png(rows,{interlace:1})),/pptx_media_png_profile/);
});
