// Resolve feature ownership using Rollup's rendered module IDs, not manifest source aliases.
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
