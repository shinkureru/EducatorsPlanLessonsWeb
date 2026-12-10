// 以 Rollup 實際渲染模組辨識功能歸屬，而非 manifest 的來源別名。
const features={notes:'CloudNote',lessons:'LessonLibrary',resources:'ResourceLibrary',planner:'Planner'};
const normalize=id=>id.replaceAll('\\','/').split('?')[0];
export function featureFiles(bundle){
 const chunks=Object.entries(bundle).filter(([,c])=>c.type==='chunk');
 const report={};
 for(const [name,component] of Object.entries(features)){
  const suffix='/src/'+component+'.tsx';
  const matches=id=>typeof id==='string'&&normalize(id).endsWith(suffix);
  const roots=chunks.filter(([,c])=>matches(c.facadeModuleId)||Object.entries(c.modules||{}).some(([id,m])=>m.renderedLength>0&&matches(id))).map(([file])=>file);
  if(!roots.length)throw Error('Missing rendered feature '+component+'; chunks: '+chunks.map(([file])=>file).join(', '));
  const seen=new Set(),js=new Set(),css=new Set();
  function visit(file){
   if(seen.has(file))return;seen.add(file);
   const c=bundle[file];if(!c||c.type!=='chunk')throw Error('Missing static feature dependency '+file);
   js.add(file);for(const asset of c.viteMetadata?.importedCss||[])css.add(asset);
   for(const imported of c.imports||[])visit(imported);
  }
  for(const root of roots)visit(root);
  report[name]={js:[...js].sort(),css:[...css].sort()};
 }
 return report;
}


// 僅紀錄已渲染模組的長度估計與依賴邊；不是逐模組 gzip 大小。
// 路徑轉為 repository 相對路徑或套件名稱，避免輸出 runner 絕對路徑。
function moduleGroup(id){
 const path=normalize(id),marker='/node_modules/',i=path.lastIndexOf(marker);
 if(i>=0){const parts=path.slice(i+marker.length).split('/');return parts[0].startsWith('@')?parts.slice(0,2).join('/'):parts[0];}
 const src=path.lastIndexOf('/src/');return src>=0?path.slice(src+1):'(virtual/other)';
}
export function bundleModuleGraph(bundle){
 return Object.entries(bundle).filter(([,c])=>c.type==='chunk').map(([file,c])=>{
  const groups=new Map();
  for(const [id,meta] of Object.entries(c.modules||{})){if(!(meta.renderedLength>0))continue;const group=moduleGroup(id),prior=groups.get(group)||{group,renderedBytes:0,modules:0};prior.renderedBytes+=meta.renderedLength;prior.modules++;groups.set(group,prior);}
  return {file,entry:!!c.isEntry,imports:[...(c.imports||[])].sort(),dynamicImports:[...(c.dynamicImports||[])].sort(),groups:[...groups.values()].sort((a,b)=>b.renderedBytes-a.renderedBytes||a.group.localeCompare(b.group))};
 }).sort((a,b)=>a.file.localeCompare(b.file));
}
