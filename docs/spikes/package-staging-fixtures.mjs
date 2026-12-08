// Explicit synthetic names only. Never glob private files or include real documents.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const dir=new URL('./evidence/staging-fixtures/',import.meta.url);mkdirSync(dir,{recursive:true});
const fixtures=[['zh-teaching','accepted'],['zh-teaching-4x3','accepted'],['stress-raster','accepted'],['reject-nested-formula','rejected'],['reject-png-filter','rejected']];
const manifest=fixtures.map(([name,expected])=>{
 const filename=name+'.pptx',bytes=readFileSync(new URL('./fixtures/'+filename,import.meta.url));
 writeFileSync(new URL(filename,dir),bytes);
 return {filename,expected,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
});
writeFileSync(new URL('manifest.json',dir),JSON.stringify({synthetic:true,fixtures:manifest},null,2)+'\n');
writeFileSync(new URL('README.txt',dir),'Synthetic staging-only fixtures. Positive files: preflight/upload/download/backup. Negative files: preflight rejection only; never render or open in Office. Compare SHA-256 after original download. Do not use production or real student material.\n');
