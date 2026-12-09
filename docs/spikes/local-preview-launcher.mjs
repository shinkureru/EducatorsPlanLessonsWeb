// Standalone synthetic preview only. Node 22+, no npm install, no cloud or file upload.
import {createServer} from 'node:http';
import {readFileSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const parentOrigin='http://127.0.0.1:8765',rendererOrigin='http://127.0.0.1:8766';
const names=['candidate-long-wide','candidate-long-classic'];
const routes=new Map([['/','index.html'],['/vendor/react-reader.js','vendor/react-reader.js'],['/vendor/react-reader.css','vendor/react-reader.css'],...names.map(n=>['/fixtures/'+n+'.pptx','fixtures/'+n+'.pptx'])]);
const files=[...routes.values(),'renderer.html','headers.json'];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation'};
const hash=b=>createHash('sha256').update(b).digest('hex');
function read(root,name,max=2*1024*1024){const path=new URL(name,root),st=lstatSync(path);if(!st.isFile()||st.size<1||st.size>max)throw Error('invalid packaged asset: '+name);return readFileSync(path);}
export async function startPreview(root=new URL('.',import.meta.url)){
 const m=JSON.parse(read(root,'manifest.json',8192));
 if(m.syntheticOnly!==true||m.productionActivationAuthorized!==false||m.parentOrigin!==parentOrigin||m.rendererOrigin!==rendererOrigin||Object.keys(m.files||{}).length!==files.length)throw Error('invalid preview manifest');
 const assets=new Map(files.map(name=>{const b=read(root,name);if(hash(b)!==m.files[name])throw Error('packaged asset hash mismatch: '+name);return [name,b];}));
 const headers=JSON.parse(assets.get('headers.json'));
 if(headers['Content-Security-Policy']?.includes('; frame-ancestors '+parentOrigin+'; sandbox allow-scripts')!==true||!headers['Content-Security-Policy'].includes("connect-src 'none'")||headers['Referrer-Policy']!=='no-referrer'||headers['Cache-Control']!=='no-store')throw Error('invalid renderer policy');
 const common={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
 const policy="default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-src "+rendererOrigin+"; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
 function handler(origin,map,child){return (req,res)=>{
  if(req.headers.host!==new URL(origin).host){res.writeHead(421,common);return res.end();}
  if(req.method!=='GET'){res.writeHead(405,common);return res.end();}
  const name=map.get(req.url);if(!name){res.writeHead(404,common);return res.end();}
  const body=assets.get(name),ext=name.slice(name.lastIndexOf('.'));
  res.writeHead(200,{...common,'Content-Type':mime[ext],...(child?headers:{'Content-Security-Policy':policy}),'Content-Length':body.length});res.end(body);
 };}
 const parent=createServer(handler(parentOrigin,routes,false)),renderer=createServer(handler(rendererOrigin,new Map([['/renderer.html','renderer.html']]),true));
 const stop=()=>Promise.all([parent,renderer].map(s=>new Promise(resolve=>{s.close(()=>resolve());s.closeAllConnections();})));
 const listen=(s,port)=>new Promise((resolve,reject)=>{s.once('error',reject);s.listen(port,'127.0.0.1',()=>{s.removeListener('error',reject);resolve();});});
 try{await listen(renderer,8766);await listen(parent,8765);}catch(e){await stop();throw e;}
 return {parentOrigin,rendererOrigin,stop};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{if(process.argv.length!==2)throw Error('No arguments or custom files are supported.');
  const preview=await startPreview();console.log('合成簡報試用（僅本機）: '+preview.parentOrigin+'/\nCtrl+C 結束。沒有私人檔案上傳、編輯或雲端連線。');
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{void preview.stop();});
 }catch(e){console.error('無法啟動試用包：'+e.message);process.exitCode=1;}
}
