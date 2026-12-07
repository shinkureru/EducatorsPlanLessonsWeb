import test from 'node:test';
import assert from 'node:assert/strict';
import {featureFiles} from '../scripts/feature-build.mjs';
const chunk=(modules={},imports=[],css=[],extra={})=>({type:'chunk',modules,imports,viteMetadata:{importedCss:new Set(css)},...extra});
const mod=id=>({[id]:{renderedLength:10}});
function fixture(){
 return {'entry.js':chunk(mod('/repo/src/App.tsx'),[],['entry.css']),
 'shared.js':chunk(mod('/repo/src/shared.ts'),['entry.js'],['shared.css']),
 'notes.js':chunk(mod('/repo/src/CloudNote.tsx'),['shared.js'],[],{dynamicImports:['editor.js']}),
 'lessons.js':chunk(mod('/repo/src/LessonLibrary.tsx'),['shared.js']),
 'merged.js':chunk({...mod('C:\\repo\\src\\ResourceLibrary.tsx?compiled'),...mod('/repo/src/other.ts')},['shared.js'],['shared.css']),
 'resource-facade.js':chunk({},['merged.js'],[],{facadeModuleId:'/repo/src/ResourceLibrary.tsx'}),
 'planner.js':chunk(mod('/repo/src/Planner.tsx'),['shared.js']),
 'editor.js':chunk(mod('/repo/src/MarkdownEditor.tsx'),[],['editor.css'])};
}
test('finds rendered feature in shared or renamed chunk and includes facade, not dynamic editor',()=>{
 const f=featureFiles(fixture());
 assert.deepEqual(f.resources,{js:['entry.js','merged.js','resource-facade.js','shared.js'],css:['entry.css','shared.css']});
 assert.deepEqual(f.notes,{js:['entry.js','notes.js','shared.js'],css:['entry.css','shared.css']});
 assert.deepEqual(Object.keys(f),['notes','lessons','resources','planner']);
});
test('missing or tree-shaken feature cannot silently report zero bytes',()=>{
 const b=fixture();delete b['resource-facade.js'];b['merged.js'].modules={'/repo/src/ResourceLibrary.tsx':{renderedLength:0}};
 assert.throws(()=>featureFiles(b),/Missing rendered feature ResourceLibrary/);
});
test('missing static dependency fails, cycles and duplicate css are safe',()=>{
 const b=fixture();b['shared.js'].imports.push('notes.js');assert.deepEqual(featureFiles(b).notes.js,['entry.js','notes.js','shared.js']);
 b['shared.js'].imports.push('absent.js');assert.throws(()=>featureFiles(b),/Missing static feature dependency absent.js/);
});
