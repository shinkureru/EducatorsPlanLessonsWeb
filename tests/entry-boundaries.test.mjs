import test from 'node:test';
import assert from 'node:assert/strict';
import {entryModules,assertEntryBoundaries} from '../scripts/entry-boundaries.mjs';
const module=(id,renderedLength=1)=>({[id]:{renderedLength}});
const chunk=(modules,imports=[],isEntry=false,dynamicImports=[])=>({type:'chunk',modules,imports,isEntry,dynamicImports});
test('feature route metadata can be static while implementations remain lazy',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),['shared.js'],true,['planner.js']),'shared.js':chunk(module('/repo/src/features/planner/pages.ts'),['main.js']),'planner.js':chunk(module('/repo/src/plannerApi.ts'))};
 assert.deepEqual(entryModules(bundle),['/repo/src/App.tsx','/repo/src/features/planner/pages.ts']);assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
});
test('transitive static feature implementation fails; empty tree-shaken module does not',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),['common.js'],true),'common.js':chunk(module('C:\\repo\\src\\plannerApi.ts?x'))};
 assert.throws(()=>assertEntryBoundaries(bundle),/plannerApi/);
 bundle['common.js'].modules=module('/repo/src/plannerApi.ts',0);assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
});

test('note list has a separate static graph from editor and reader',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['note.js']),'note.js':chunk(module('/repo/src/CloudNote.tsx'),['shared.js'],false,['editor.js']),'shared.js':chunk(module('/repo/src/workspaceApi.ts')),'editor.js':chunk(module('/repo/src/features/notes/NoteEditor.tsx'),['edit.js']),'edit.js':chunk(module('/repo/src/MarkdownEditor.tsx'))};
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
 bundle['shared.js'].imports=['edit.js'];assert.throws(()=>assertEntryBoundaries(bundle),/note list/);
});

test('lesson list and reader do not statically import the editor',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['lessons.js']),'lessons.js':chunk(module('/repo/src/LessonLibrary.tsx'),['reader.js'],false,['editor.js']),'reader.js':chunk(module('/repo/src/ReadDocument.tsx'),[],false,['preview.js']),'preview.js':chunk(module('/repo/src/MarkdownPreview.tsx')),'editor.js':chunk(module('/repo/src/features/lessons/LessonEditor.tsx'),['edit.js']),'edit.js':chunk(module('/repo/src/EditDialog.tsx'))};
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
 bundle['reader.js'].imports=['edit.js'];assert.throws(()=>assertEntryBoundaries(bundle),/lesson list/);
});

test('resource and film collection excludes the shared editor from its static graph',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['resources.js']),'resources.js':chunk(module('/repo/src/ResourceLibrary.tsx'),['reader.js'],false,['editor.js']),'reader.js':chunk(module('/repo/src/ReadDocument.tsx'),[],false,['preview.js']),'preview.js':chunk(module('/repo/src/MarkdownPreview.tsx')),'editor.js':chunk(module('/repo/src/features/resources/ResourceEditor.tsx'),['edit.js']),'edit.js':chunk(module('/repo/src/EditDialog.tsx'))};
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
 bundle['reader.js'].imports=['editor.js'];assert.throws(()=>assertEntryBoundaries(bundle),/resource list/);
 bundle['reader.js'].imports=[];bundle['main.js'].imports=['editor.js'];assert.throws(()=>assertEntryBoundaries(bundle),/static entry/);
});

test('all planner routes keep their common editor out of the static collection graph',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['planner.js']),'planner.js':chunk(module('/repo/src/Planner.tsx'),['reader.js'],false,['editor.js']),'reader.js':chunk(module('/repo/src/ReadDocument.tsx'),[],false,['preview.js']),'preview.js':chunk(module('/repo/src/MarkdownPreview.tsx')),'editor.js':chunk(module('/repo/src/features/planner/PlannerEditor.tsx'),['edit.js']),'edit.js':chunk(module('/repo/src/EditDialog.tsx'))};
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
 bundle['reader.js'].imports=['editor.js'];assert.throws(()=>assertEntryBoundaries(bundle),/planner list/);
 bundle['reader.js'].imports=[];bundle['main.js'].imports=['editor.js'];assert.throws(()=>assertEntryBoundaries(bundle),/static entry/);
});

test('analytics loads demo records only through a dynamic boundary',()=>{const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['analytics.js']),'analytics.js':chunk(module('/repo/src/features/analytics/AnalyticsHome.tsx'),[],false,['demo.js']),'demo.js':chunk(module('/repo/src/features/analytics/demoAnalytics.ts'),['records.js']),'records.js':chunk(module('/repo/src/lessonApi.ts'))};assert.doesNotThrow(()=>assertEntryBoundaries(bundle));bundle['analytics.js'].imports=['demo.js'];assert.throws(()=>assertEntryBoundaries(bundle),/analytics static graph/);});


test('notes cannot acquire document-only reader frames through shared collection components',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['note.js','lesson.js']),'note.js':chunk(module('/repo/src/CloudNote.tsx'),['shared.js']),'lesson.js':chunk(module('/repo/src/LessonLibrary.tsx'),['shared.js','reader.js']),'shared.js':chunk(module('/repo/src/LoadingFeedback.tsx')),'reader.js':chunk(module('/repo/src/DocumentActions.tsx'),['doc.js']),'doc.js':chunk(module('/repo/src/ReadDocument.tsx'))};
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
 bundle['shared.js'].imports=['reader.js'];assert.throws(()=>assertEntryBoundaries(bundle),/note list/);
});


test('backup may import pure shared validators but never Worker route implementations',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['backup.js']),'backup.js':chunk(module('/repo/src/BackupPanel.tsx'),['validate.js']),'validate.js':chunk(module('/repo/src/lib/documentValidation.mjs'))};
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
 for(const name of ['lessons','resources','planner']){bundle['validate.js'].modules=module('/repo/worker/'+name+'.mjs');assert.throws(()=>assertEntryBoundaries(bundle),/Worker route module leaked/);}
});


test('public Demo cannot emit private API cache/retry coordinator, even in a lazy chunk',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['api.js']),'api.js':chunk(module('/repo/src/lib/readCoordinator.mjs'))};
 assert.throws(()=>assertEntryBoundaries(bundle,'demo'),/Private API read coordinator/);
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle,'production'));assert.doesNotThrow(()=>assertEntryBoundaries(bundle,'staging'));
 bundle['api.js'].modules=module('/repo/src/lib/readCoordinator.mjs',0);assert.doesNotThrow(()=>assertEntryBoundaries(bundle,'demo'));
});


test('retired native slide editor must not appear in any application chunk',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['slide.js']),'slide.js':chunk(module('/repo/src/features/presentation/DemoPresentation.tsx'))};
 for(const mode of ['demo','production','staging'])assert.throws(()=>assertEntryBoundaries(bundle,mode),/Retired native slide editor/);
});


// 診斷只允許 Staging 的延遲 chunk；正式或公開 Demo 即使未開啟設定也不得含診斷實作。
test('staging diagnostics are excluded from production and demo chunks',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['metrics.js']),'metrics.js':chunk(module('/repo/src/StagingMetrics.tsx'))};
 for(const mode of ['production','demo'])assert.throws(()=>assertEntryBoundaries(bundle,mode),/Staging-only diagnostics/);
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle,'staging'));
 for(const path of ['StagingPptxProbe.tsx','lib/useStagingMeasurement.ts','lib/stagingMetrics.mjs','lib/stagingPptxProbe.mjs']){
  bundle['metrics.js'].modules=module('/repo/src/'+path);
  assert.throws(()=>assertEntryBoundaries(bundle,'demo'),/Staging-only diagnostics/);
  assert.doesNotThrow(()=>assertEntryBoundaries(bundle,'staging'));
 }
 bundle['metrics.js'].modules=module('/repo/src/StagingMetrics.tsx',0);
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle,'production'));
});

// 五個小型文件圖示的壓縮合併不得帶入其他程式或提前載入。
test('document icons stay in a pure lazy chunk outside entry and analytics',()=>{
 const icon='/repo/node_modules/lucide-react/dist/esm/icons/download.js',file='assets/document-icons-test.js';
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['analytics.js','lessons.js']),'analytics.js':chunk(module('/repo/src/features/analytics/AnalyticsHome.tsx')),'lessons.js':chunk(module('/repo/src/LessonLibrary.tsx'),[file]),[file]:chunk(module(icon))};
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
 bundle['main.js'].imports=[file];assert.throws(()=>assertEntryBoundaries(bundle),/Lazy document icons/);bundle['main.js'].imports=[];
 bundle['analytics.js'].imports=[file];assert.throws(()=>assertEntryBoundaries(bundle),/Lazy document icons/);bundle['analytics.js'].imports=[];
 bundle[file].modules={...module(icon),...module('/repo/src/EditDialog.tsx')};assert.throws(()=>assertEntryBoundaries(bundle),/only selected lazy icons/);
 bundle[file].modules=module(icon);bundle['assets/other.js']=bundle[file];delete bundle[file];bundle['lessons.js'].imports=['assets/other.js'];assert.throws(()=>assertEntryBoundaries(bundle),/only selected lazy icons/);
});

// 素材搜尋的靜態依賴只含摘要查詢，不提前載入閱讀器；三庫共用 chunk 也不得進入筆記與首頁。
test('library search and notes stay outside shared document reader graph',()=>{
 const bundle={'main.js':chunk(module('/repo/src/App.tsx'),[],true,['search.js','note.js','doc.js']),'search.js':chunk(module('/repo/src/LibrarySearch.tsx'),['api.js']),'note.js':chunk(module('/repo/src/CloudNote.tsx')),'api.js':chunk(module('/repo/src/resourceApi.ts')),'doc.js':chunk({...module('/repo/src/ReadDocument.tsx'),...module('/repo/src/LessonLibrary.tsx'),...module('/repo/src/ResourceLibrary.tsx'),...module('/repo/src/Planner.tsx')})};
 assert.doesNotThrow(()=>assertEntryBoundaries(bundle));
 bundle['search.js'].imports.push('doc.js');assert.throws(()=>assertEntryBoundaries(bundle),/library search list/);bundle['search.js'].imports.pop();
 bundle['note.js'].imports.push('doc.js');assert.throws(()=>assertEntryBoundaries(bundle),/note list/);bundle['note.js'].imports.pop();
 bundle['main.js'].imports.push('search.js');assert.throws(()=>assertEntryBoundaries(bundle),/static entry/);
});
