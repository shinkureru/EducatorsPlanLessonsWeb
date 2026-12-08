import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const names=['zh-teaching','zh-teaching-4x3','stress-raster'];
const hashes=names.map(n=>createHash('sha256').update(readFileSync(new URL('./fixtures/'+n+'.pptx',import.meta.url))).digest('hex'));
writeFileSync(new URL('./vendor/qa-fixture-hashes.mjs',import.meta.url),'export const fixtureHashes='+JSON.stringify(hashes)+';\n');
