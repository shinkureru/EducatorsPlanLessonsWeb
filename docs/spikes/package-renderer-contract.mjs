// CI artifact only. Example origins intentionally cannot authorize the real site.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {crossOriginRenderer} from './cross-origin-renderer.mjs';
const read=name=>readFileSync(new URL(name,import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
const parentOrigin='https://lesson.example',rendererOrigin='https://renderer.example';
const hashes=['zh-teaching','zh-teaching-4x3'].map(n=>hash(read('./fixtures/'+n+'.pptx')));
const doc=crossOriginRenderer({script:read('./vendor/isolated-child.js').toString('utf8'),css:read('./vendor/pptxjs.css').toString('utf8'),parentOrigin,rendererOrigin,hashes});
const dir=new URL('./evidence/renderer-contract/',import.meta.url);mkdirSync(dir,{recursive:true});
const headers=JSON.stringify(doc.headers,null,2)+'\n';
writeFileSync(new URL('renderer.html',dir),doc.html);
writeFileSync(new URL('headers.json',dir),headers);
writeFileSync(new URL('manifest.json',dir),JSON.stringify({syntheticOnly:true,protocolVersion:1,parentOrigin,rendererOrigin,fixtureHashes:hashes,files:{'renderer.html':hash(doc.html),'headers.json':hash(headers)},dependencyLockSha256:hash(read('./deps/package-lock.json'))},null,2)+'\n');
writeFileSync(new URL('README.txt',dir),'SYNTHETIC CONTRACT ONLY — example origins are intentionally not deployed. Serve the HTML with every header in headers.json; headers are not optional. Do not mount this package on a real workspace, add private PPTX, or treat this as an authorized production renderer. No cloud deploy step.\n');
console.log('RENDERER_CONTRACT_PACK',hash(doc.html));
