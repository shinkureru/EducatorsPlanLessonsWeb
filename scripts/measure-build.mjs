import {readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {fontHints} from './font-preload.mjs';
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
const hints=fontHints({base:dir==='dist-demo'?'/EducatorsPlanLessonsWeb/':'/',cssFile:fontCss[0],cssText:readFileSync(new URL(fontCss[0],root),'utf8'),fontSizes:Object.fromEntries(fonts.filter(n=>n.endsWith('.woff2')).map(n=>[n,readFileSync(new URL(n,root)).length]))});
console.log('LESSON_BUILD_METRICS '+JSON.stringify({...report,...lazyReport,fontPreload:{files:hints.files,bytes:hints.bytes,covered:hints.covered}}));
if(lazyReport.lazyJS.raw>320000||lazyReport.lazyJS.gzip>110000||lazyReport.lazyCSS.raw>12000||lazyReport.lazyCSS.gzip>4000)throw Error('Lazy bundle budget exceeded');
if(report.initialJS.raw>400000||report.initialJS.gzip>125000||report.initialCSS.raw>57000||report.initialCSS.gzip>18000||report.fontFiles>250||report.woff2Bytes>4500000||report.fontCSS.raw>135000||report.fontCSS.gzip>55000)throw Error('Initial bundle budget exceeded');
// Inject only after existing asset and font budgets pass. No external URLs or inline code.
if(!html.includes('</head>')||html.includes('data-font-preload='))throw Error('Unexpected startup HTML');
writeFileSync(new URL('index.html',root),html.replace('</head>',hints.markup+'\n</head>'));
rmSync(new URL('.vite/',root),{recursive:true,force:true});
