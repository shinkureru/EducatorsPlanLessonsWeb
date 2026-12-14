import {readFileSync,readdirSync,rmSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {FIGURE_KEYS} from '../src/lib/demoFigureKey.mjs';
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
// The local-only synthetic PPTX reader must not ship with production/demo/staging.
for(const [key,chunk] of Object.entries(manifest)){
 if(/SyntheticPresentationReader|syntheticReaderSession|react-reader-entry|renderer-protocol|isolated-child/.test(key)||/SyntheticPresentationReader|synthetic-reader|react-reader-entry|isolated-child/.test(chunk.file))throw Error('Synthetic renderer leaked into application build');
}
if(dir!=='dist-demo'&&Object.keys(manifest).some(key=>key.includes('DemoPptxTopics')))throw Error('Demo PPTX analysis UI leaked into private build');
const assets=readdirSync(new URL('assets/',root));
const figures=assets.filter(n=>n.startsWith('demo-figure-')).sort(),expectedFigures=dir==='dist-demo'?FIGURE_KEYS.map(k=>'demo-figure-'+k+'.svg').sort():[];
if(JSON.stringify(figures)!==JSON.stringify(expectedFigures))throw Error('Demo figure asset isolation mismatch');
for(const file of assets.filter(n=>n.endsWith('.js'))){
 const source=readFileSync(new URL('assets/'+file,root),'utf8');
 if(dir!=='dist-demo'&&source.includes('data-demo-pptx-topics'))throw Error('Demo PPTX analysis executable in private build');
 if(source.includes('demo-presentation-v1')||source.includes('桌面投影片編輯'))throw Error('Retired native slide editor leaked into build');
 if(dir==='dist-demo'&&(source.includes('下載同名 PDF')||source.includes('原檔下載目前未開放')))throw Error('Private PPTX fallback leaked into Demo '+file);
 if(source.includes('合成教學簡報')||source.includes('reader_fixture')||source.includes('synthetic_fixture_only')||source.includes('render-candidate-v1')||source.includes('candidate-wide')||source.includes('candidate-long-')||source.includes('render-candidate-long-qa-v1'))throw Error('Synthetic renderer executable in application asset '+file);
}
const fonts=assets.filter(n=>/\.woff2?$/.test(n)).map(n=>'assets/'+n),fontCss=assets.filter(n=>n.startsWith('fonts-')&&n.endsWith('.css')).map(n=>'assets/'+n);const report={initialJS:sizes(js),initialCSS:sizes(css),fontFiles:fonts.length,woff2Bytes:sizes(fonts.filter(n=>n.endsWith('.woff2'))).raw,fontCSS:sizes(fontCss),initialFiles:[...js,...css]};
const lazyJS=assets.filter(n=>n.endsWith('.js')&&!js.has('assets/'+n)).map(n=>'assets/'+n),lazyCSS=assets.filter(n=>n.endsWith('.css')&&!n.startsWith('fonts-')&&!css.has('assets/'+n)).map(n=>'assets/'+n);
const lazyReport={lazyJS:sizes(lazyJS),lazyCSS:sizes(lazyCSS)};
if(fontCss.length!==1)throw Error('Expected one independently budgeted Huninn stylesheet');
// Font CSS and binaries remain independently budgeted, but cannot compete as eager entry assets.
if(css.has(fontCss[0])||/<link\b[^>]*\b(?:href="[^"]*(?:fonts-[^"]+\.(?:css|js)|\.woff2?)"|as="font")[^>]*>/i.test(html))throw Error('Startup HTML must not eagerly fetch Huninn assets');
console.log('LESSON_BUILD_METRICS '+JSON.stringify({...report,...lazyReport,fontPreload:{files:[],bytes:0}}));
// Rollup reports actual output files even when Vite assigns a different manifest alias.
const featureFiles=JSON.parse(readFileSync(new URL('.vite/feature-files.json',root),'utf8'));
const featureReport={};
for(const name of ['notes','lessons','resources','planner']){
 const files=featureFiles[name];if(!files?.js?.length)throw Error('Missing feature file report '+name);
 const extraJS=new Set(files.js.filter(f=>!js.has(f))),extraCSS=new Set(files.css.filter(f=>!css.has(f)));
 if(!extraJS.size)throw Error('Feature has no lazy JS '+name);
 featureReport[name]={js:sizes(extraJS),css:sizes(extraCSS),jsChunks:extraJS.size,cssChunks:extraCSS.size};
}
console.log('FEATURE_BUILD_METRICS '+JSON.stringify(featureReport));
// 同時核對總傳輸量與 lazy 預算，防止將程式搬至入口冒充節省。
const totalJS=sizes(new Set([...js,...lazyJS])),totalCSS=sizes(new Set([...css,...lazyCSS]));
const largestLazyJS=lazyJS.map(file=>({file,...sizes([file])})).sort((a,b)=>b.gzip-a.gzip||a.file.localeCompare(b.file)).slice(0,12);
// 模組長度只用於定位；gzip 必須以完整輸出 chunk 實測，不能將模組估計相加當作壓縮量。
const moduleGraph=JSON.parse(readFileSync(new URL('.vite/module-graph.json',root),'utf8'));
const packageChunks=new Map();
for(const chunk of moduleGraph){
 for(const g of chunk.groups){if(g.group.startsWith('src/')||g.group==='(virtual/other)')continue;const prior=packageChunks.get(g.group)||{package:g.group,renderedBytes:0,chunks:[]};prior.renderedBytes+=g.renderedBytes;prior.chunks.push(chunk.file);packageChunks.set(g.group,prior);}
}
const largestPackages=[...packageChunks.values()].sort((a,b)=>b.renderedBytes-a.renderedBytes||a.package.localeCompare(b.package)).slice(0,20);
console.log('BUNDLE_MODULE_GRAPH '+JSON.stringify({chunks:moduleGraph.map(c=>({...c,...sizes([c.file]),groups:c.groups.slice(0,8)})),largestPackages}));
const figureSizes=sizes(figures.map(n=>'assets/'+n));
if(figureSizes.raw>8192||figureSizes.gzip>4096)throw Error('Static demo figure budget exceeded');
console.log('DEMO_STATIC_ASSET_DETAIL '+JSON.stringify({figures:figureSizes,count:figures.length,totalJSAndFigures:{raw:totalJS.raw+figureSizes.raw,gzip:totalJS.gzip+figureSizes.gzip}}));
console.log('BUNDLE_CAPACITY_DETAIL '+JSON.stringify({totalJS,totalCSS,lazyJsHeadroom:110000-lazyReport.lazyJS.gzip,lazyCssHeadroom:4000-lazyReport.lazyCSS.gzip,largestLazyJS}));
if(lazyReport.lazyJS.raw>320000||lazyReport.lazyJS.gzip>110000||lazyReport.lazyCSS.raw>12000||lazyReport.lazyCSS.gzip>4000)throw Error('Lazy bundle budget exceeded');
if(report.initialJS.raw>400000||report.initialJS.gzip>125000||report.initialCSS.raw>57000||report.initialCSS.gzip>18000||report.fontFiles>250||report.woff2Bytes>4500000||report.fontCSS.raw>135000||report.fontCSS.gzip>55000)throw Error('Initial bundle budget exceeded');
rmSync(new URL('.vite/',root),{recursive:true,force:true});
