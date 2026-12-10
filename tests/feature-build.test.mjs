import test from 'node:test';
import assert from 'node:assert/strict';
import {featureFiles,bundleModuleGraph} from '../scripts/feature-build.mjs';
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


// 只統計實際渲染的模組，支援 scoped 套件及巢狀依賴，保留靜態/動態邊，不洩漏絕對路徑。
test('bundle graph groups rendered modules and keeps dependency edges without host paths',()=>{
 const b={'entry.js':chunk({'/private/repo/src/App.tsx':{renderedLength:10},'/private/repo/node_modules/@scope/pkg/a.js':{renderedLength:30},'/private/repo/node_modules/@scope/pkg/b.js':{renderedLength:20},'/private/repo/node_modules/unused/index.js':{renderedLength:0}},[],[],{isEntry:true,dynamicImports:['preview.js']}),'preview.js':chunk({'C:\\private\\repo\\node_modules\\outer\\node_modules\\inner\\index.js?compiled':{renderedLength:40}},['entry.js'])};
 const report=bundleModuleGraph(b);
 assert.deepEqual(report[0],{file:'entry.js',entry:true,imports:[],dynamicImports:['preview.js'],groups:[{group:'@scope/pkg',renderedBytes:50,modules:2},{group:'src/App.tsx',renderedBytes:10,modules:1}]});
 assert.deepEqual(report[1].groups,[{group:'inner',renderedBytes:40,modules:1}]);
 assert.deepEqual(report[1].imports,['entry.js']);assert.ok(!JSON.stringify(report).includes('/private/'));assert.ok(!JSON.stringify(report).includes('unused'));
});
