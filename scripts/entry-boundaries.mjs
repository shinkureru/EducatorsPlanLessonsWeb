// Walk the actual Rollup output's static entry dependency graph, not source import text.
export function entryModules(bundle){
 const seen=new Set(),modules=new Set();
 function visit(file){if(seen.has(file))return;seen.add(file);const chunk=bundle[file];if(!chunk||chunk.type!=='chunk')return;for(const [id,meta] of Object.entries(chunk.modules||{}))if(meta.renderedLength>0)modules.add(id.replaceAll('\\','/').split('?')[0]);for(const imported of chunk.imports||[])visit(imported);}
 for(const [file,chunk] of Object.entries(bundle))if(chunk.type==='chunk'&&chunk.isEntry)visit(file);
 return [...modules].sort();
}
export function assertEntryBoundaries(bundle){
 const forbidden=/\/src\/(?:plannerApi|lessonApi|resourceApi|workspaceApi|demoSamples|Planner|LessonLibrary|ResourceLibrary|CloudNote)\.(?:ts|tsx)$/;
 const violations=entryModules(bundle).filter(id=>forbidden.test(id));
 if(violations.length)throw Error('Feature implementation leaked into static entry: '+violations.map(x=>x.split('/src/').at(-1)).join(', '));
}
