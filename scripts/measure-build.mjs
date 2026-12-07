import {readFileSync,readdirSync,rmSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const dir=process.argv[2]||'dist';if(!['dist','dist-demo'].includes(dir))throw Error('invalid build directory');
const root=new URL('../'+dir+'/',import.meta.url),manifestUrl=new URL('.vite/manifest.json',root);
const manifest=JSON.parse(readFileSync(manifestUrl,'utf8')),visited=new Set(),js=new Set(),css=new Set();
function walk(key){if(visited.has(key))return;visited.add(key);const c=manifest[key];if(!c)throw Error('missing chunk '+key);if(c.file.endsWith('.js'))js.add(c.file);if(c.file.endsWith('.css'))css.add(c.file);for(const f of c.css||[])css.add(f);for(const k of c.imports||[])walk(k);}
for(const [key,c] of Object.entries(manifest))if(c.isEntry)walk(key);
const html=readFileSync(new URL('index.html',root),'utf8');
const bootSrc=dir==='dist-demo'?'/EducatorsPlanLessonsWeb/theme-init.js':'/theme-init.js';
if(!html.includes('<script src="'+bootSrc+'"></script>'))throw Error('Early theme bootstrap missing or incorrect base');
js.add('theme-init.js'); // Include the extra blocking script in the existing initial JS budget.
const sizes=xs=>[...xs].reduce((a,f)=>{const b=readFileSync(new URL(f,root));return {raw:a.raw+b.length,gzip:a.gzip+gzipSync(b).length};},{raw:0,gzip:0});
const assets=readdirSync(new URL('assets/',root)),fonts=assets.filter(n=>/\.woff2?$/.test(n)).map(n=>'assets/'+n),fontCss=assets.filter(n=>n.startsWith('fonts-')&&n.endsWith('.css')).map(n=>'assets/'+n);const report={initialJS:sizes(js),initialCSS:sizes(css),fontFiles:fonts.length,woff2Bytes:sizes(fonts.filter(n=>n.endsWith('.woff2'))).raw,fontCSS:sizes(fontCss),initialFiles:[...js,...css]};
const lazyJS=assets.filter(n=>n.endsWith('.js')&&!js.has('assets/'+n)).map(n=>'assets/'+n),lazyCSS=assets.filter(n=>n.endsWith('.css')&&!n.startsWith('fonts-')&&!css.has('assets/'+n)).map(n=>'assets/'+n);
const lazyReport={lazyJS:sizes(lazyJS),lazyCSS:sizes(lazyCSS)};
if(fontCss.length!==1)throw Error('Expected one independently budgeted Huninn stylesheet');
// Font CSS and binaries remain independently budgeted, but cannot compete as eager entry assets.
if(css.has(fontCss[0])||/<link\b[^>]*\b(?:href="[^"]*(?:fonts-[^"]+\.(?:css|js)|\.woff2?)"|as="font")[^>]*>/i.test(html))throw Error('Startup HTML must not eagerly fetch Huninn assets');
console.log('LESSON_BUILD_METRICS '+JSON.stringify({...report,...lazyReport,fontPreload:{files:[],bytes:0}}));
// Per-feature static dependency closure beyond the initial entry. Dynamic children are not eagerly counted.
function featureCost(source){
 const key=manifest[source]?source:Object.keys(manifest).find(k=>manifest[k].src===source);
 if(!key)throw Error('Missing feature manifest entry '+source);
 const seen=new Set(),extraJS=new Set(),extraCSS=new Set();
 function visit(k){if(seen.has(k))return;seen.add(k);const c=manifest[k];if(!c)throw Error('missing feature chunk '+k);if(c.file.endsWith('.js')&&!js.has(c.file))extraJS.add(c.file);if(c.file.endsWith('.css')&&!css.has(c.file))extraCSS.add(c.file);for(const file of c.css||[])if(!css.has(file))extraCSS.add(file);for(const imported of c.imports||[])visit(imported);}
 visit(key);return {js:sizes(extraJS),css:sizes(extraCSS),jsChunks:extraJS.size,cssChunks:extraCSS.size};
}
console.log('FEATURE_BUILD_METRICS '+JSON.stringify(Object.fromEntries(Object.entries({notes:'src/CloudNote.tsx',lessons:'src/LessonLibrary.tsx',resources:'src/ResourceLibrary.tsx',planner:'src/Planner.tsx'}).map(([name,source])=>[name,featureCost(source)]))));
if(lazyReport.lazyJS.raw>320000||lazyReport.lazyJS.gzip>110000||lazyReport.lazyCSS.raw>12000||lazyReport.lazyCSS.gzip>4000)throw Error('Lazy bundle budget exceeded');
if(report.initialJS.raw>400000||report.initialJS.gzip>125000||report.initialCSS.raw>57000||report.initialCSS.gzip>18000||report.fontFiles>250||report.woff2Bytes>4500000||report.fontCSS.raw>135000||report.fontCSS.gzip>55000)throw Error('Initial bundle budget exceeded');
rmSync(new URL('.vite/',root),{recursive:true,force:true});
