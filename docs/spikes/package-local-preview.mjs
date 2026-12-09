// Build only from the trusted CI checkout and generated fixed synthetic candidates.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {crossOriginRenderer} from './cross-origin-renderer.mjs';
import {screenRenderCandidate} from './render-candidate.mjs';
import {parentOrigin,rendererOrigin} from './local-preview-launcher.mjs';
const root=new URL('.',import.meta.url),out=new URL('evidence/local-preview/',root);
const read=name=>readFileSync(new URL(name,root));
const hash=b=>createHash('sha256').update(b).digest('hex');
const names=['candidate-long-wide','candidate-long-classic'],hashes={},assets=new Map();
for(const name of names){
 const path='fixtures/'+name+'.pptx',b=read(path),report=await screenRenderCandidate(new Uint8Array(b),{longSynthetic:true});
 if(report.sha256!==hash(b)||report.slides!==12||report.aspect!==(name.endsWith('-wide')?'16:9':'4:3')||report.productionActivationAuthorized!==false)throw Error('preview fixture contract');
 hashes[name]=report.sha256;assets.set(path,b);
}
const doc=crossOriginRenderer({script:read('vendor/isolated-child.js').toString('utf8'),css:read('vendor/pptxjs.css').toString('utf8'),parentOrigin,rendererOrigin,local:true,longSynthetic:true,hashes:names.map(n=>hashes[n])});
assets.set('renderer.html',Buffer.from(doc.html));assets.set('headers.json',Buffer.from(JSON.stringify(doc.headers,null,2)+'\n'));
for(const name of ['vendor/react-reader.js','vendor/react-reader.css'])assets.set(name,read(name));
assets.set('index.html',Buffer.from('<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>簡報閱讀器本機試用</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/vendor/react-reader.css"></head><body><p>僅限固定合成教材，非正式網站；無私人檔案上傳或編輯。</p><div id="root" data-renderer="'+rendererOrigin+'/renderer.html" data-long="true" data-fixtures=\''+JSON.stringify(hashes)+'\'></div><script type="module" src="/vendor/react-reader.js"></script></body></html>'));
for(const [name,bytes] of assets){const target=new URL(name,out);mkdirSync(new URL('.',target),{recursive:true});writeFileSync(target,bytes);}
writeFileSync(new URL('manifest.json',out),JSON.stringify({syntheticOnly:true,productionActivationAuthorized:false,parentOrigin,rendererOrigin,files:Object.fromEntries([...assets].map(([name,b])=>[name,hash(b)]))},null,2)+'\n');
copyFileSync(new URL('local-preview-launcher.mjs',root),new URL('start.mjs',out));
writeFileSync(new URL('README.txt',out),'備課系統：本機合成簡報試用\n\n1. 從可信 GitHub Actions 下載完整 ZIP 並解壓縮。\n2. 安裝 Node.js 22 或更新版本（不需要 npm install）。\n3. 在解壓資料夾開啟終端機，執行 node start.mjs。\n4. 瀏覽器開啟 '+parentOrigin+'/，選擇 16:9 或 4:3。\n5. 可試十二頁播放、快速跳頁、全螢幕；Ctrl+C 停止。\n\n只綁定 127.0.0.1 的 8765/8766 連接埠；若被使用，先關閉占用程式或放棄試用，不修改網域。無帳號、資料庫、外網資源、上傳或編輯。不要把私人教材放進此包，不要公開部署或轉發連接埠。manifest 雜湊僅核對資產一致性，不是簽章；僅使用可信 CI 產物。中文顯示取決於本機字型。手機操作可用桌面瀏覽器裝置模擬，不開放區網連線。\n');
console.log('LOCAL_PREVIEW_PACK',JSON.stringify({syntheticOnly:true,productionActivationAuthorized:false,assets:assets.size,bytes:[...assets.values()].reduce((n,b)=>n+b.length,0),pages:12,fixtures:names}));
