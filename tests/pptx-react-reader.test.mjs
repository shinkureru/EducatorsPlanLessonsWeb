import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {checkSyntheticReaderConfig,readSyntheticBytes} from '../src/features/presentation/syntheticReaderSession.mjs';
const parent='http://127.0.0.1:1234',config={rendererUrl:'http://127.0.0.1:1235/renderer.html',fixture:'zh-teaching',sha256:'a'.repeat(64)};
test('synthetic React reader rejects nonlocal origins and arbitrary fixture names',()=>{
 assert.deepEqual(checkSyntheticReaderConfig(config,parent),config);
 for(const rendererUrl of ['https://renderer.example/renderer.html','http://127.0.0.1:1234/renderer.html','http://localhost:1235/renderer.html','http://127.0.0.1:1235/renderer.html?q=1','http://127.0.0.1:1235/private'])assert.throws(()=>checkSyntheticReaderConfig({...config,rendererUrl},parent));
 assert.throws(()=>checkSyntheticReaderConfig({...config,fixture:'private'},parent));assert.throws(()=>checkSyntheticReaderConfig(config,'https://lesson.example'));
});
test('bounded synthetic bytes must have exact mime, length and hash',async()=>{
 const bytes=Uint8Array.of(80,75,3,4),hash=createHash('sha256').update(bytes).digest('hex'),mime='application/vnd.openxmlformats-officedocument.presentationml.presentation';
 const resp=(body=bytes,headers={})=>new Response(body,{headers:{'content-type':mime,...headers}});
 assert.deepEqual(new Uint8Array(await readSyntheticBytes(resp(),hash)),bytes);
 await assert.rejects(readSyntheticBytes(resp(),config.sha256),/reader_hash/);
 await assert.rejects(readSyntheticBytes(resp(bytes,{'content-length':'3'}),hash),/reader_size/);
 await assert.rejects(readSyntheticBytes(resp(bytes,{'content-type':'application/zip'}),hash),/reader_fixture/);
 await assert.rejects(readSyntheticBytes(resp(new Uint8Array(1024*1024+1)),hash),/reader_size/);
});
