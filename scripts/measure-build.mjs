import {readFileSync,readdirSync,rmSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const dir=process.argv[2]||'dist';if(!['dist','dist-demo'].includes(dir))throw Error('invalid build directory');
const root=new URL('../'+dir+'/',import.meta.url),manifestUrl=new URL('.vite/manifest.json',root);
const manifest=JSON.parse(readFileSync(manifestUrl,'utf8')),visited=new Set(),js=new Set(),css=new Set();
function walk(key){if(visited.has(key))return;visited.add(key);const c=manifest[key];if(!c)throw Error('missing chunk '+key);if(c.file.endsWith('.js'))js.add(c.file);if(c.file.endsWith('.css'))css.add(c.file);for(const f of c.css||[])css.add(f);for(const k of c.imports||[])walk(k);}
for(const [key,c] of Object.entries(manifest))if(c.isEntry)walk(key);
const sizes=xs=>[...xs].reduce((a,f)=>{const b=readFileSync(new URL(f,root));return {raw:a.raw+b.length,gzip:a.gzip+gzipSync(b).length};},{raw:0,gzip:0});
const report={initialJS:sizes(js),initialCSS:sizes(css),fontFiles:readdirSync(new URL('assets/',root)).filter(n=>/\.woff2?$/.test(n)).length,initialFiles:[...js,...css]};
console.log('LESSON_BUILD_METRICS '+JSON.stringify(report));
if(report.initialJS.raw>400000||report.initialJS.gzip>125000||report.initialCSS.raw>54000||report.initialCSS.gzip>18000||report.fontFiles>250)throw Error('Initial bundle budget exceeded');
rmSync(new URL('.vite/',root),{recursive:true,force:true});
