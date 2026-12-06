// Walk the actual Rollup output's static entry dependency graph, not source import text.
export function entryModules(bundle,roots=Object.entries(bundle).filter(([,c])=>c.type==='chunk'&&c.isEntry).map(([file])=>file)){
 const seen=new Set(),modules=new Set();
 function visit(file){if(seen.has(file))return;seen.add(file);const chunk=bundle[file];if(!chunk||chunk.type!=='chunk')return;for(const [id,meta] of Object.entries(chunk.modules||{}))if(meta.renderedLength>0)modules.add(id.replaceAll('\\','/').split('?')[0]);for(const imported of chunk.imports||[])visit(imported);}
 for(const file of roots)visit(file);
 return [...modules].sort();
}
export function assertEntryBoundaries(bundle){
 const forbidden=/\/src\/(?:plannerApi|lessonApi|resourceApi|workspaceApi|demoSamples|Planner|LessonLibrary|ResourceLibrary|CloudNote)\.(?:ts|tsx)$/;
 const violations=entryModules(bundle).filter(id=>forbidden.test(id));
 if(violations.length)throw Error('Feature implementation leaked into static entry: '+violations.map(x=>x.split('/src/').at(-1)).join(', '));
 const notes=Object.entries(bundle).filter(([,c])=>c.type==='chunk'&&Object.entries(c.modules||{}).some(([id,m])=>m.renderedLength>0&&/\/src\/CloudNote\.tsx$/.test(id.replaceAll('\\','/').split('?')[0]))).map(([file])=>file);
 if(notes.length){const heavy=entryModules(bundle,notes).filter(id=>/\/src\/(?:features\/(?:notes\/NoteEditor|lessons\/LessonEditor)|EditDialog|MarkdownEditor|MarkdownPreview)\.tsx$/.test(id));if(heavy.length)throw Error('Editor or preview leaked into note list: '+heavy.map(x=>x.split('/src/').at(-1)).join(', '));}
 const lessons=Object.entries(bundle).filter(([,c])=>c.type==='chunk'&&Object.entries(c.modules||{}).some(([id,m])=>m.renderedLength>0&&/\/src\/LessonLibrary\.tsx$/.test(id.replaceAll('\\','/').split('?')[0]))).map(([file])=>file);
 if(lessons.length){const heavy=entryModules(bundle,lessons).filter(id=>/\/src\/(?:features\/(?:notes\/NoteEditor|lessons\/LessonEditor)|EditDialog|MarkdownEditor|MarkdownPreview)\.tsx$/.test(id));if(heavy.length)throw Error('Editor or preview leaked into lesson list: '+heavy.map(x=>x.split('/src/').at(-1)).join(', '));}
}
