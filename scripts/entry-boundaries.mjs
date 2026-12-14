// 走訪 Rollup 實際產物的靜態依賴圖，不依賴原始碼 import 字串。
export function entryModules(bundle,roots=Object.entries(bundle).filter(([,c])=>c.type==='chunk'&&c.isEntry).map(([file])=>file)){
 const seen=new Set(),modules=new Set();
 function visit(file){if(seen.has(file))return;seen.add(file);const chunk=bundle[file];if(!chunk||chunk.type!=='chunk')return;for(const [id,meta] of Object.entries(chunk.modules||{}))if(meta.renderedLength>0)modules.add(id.replaceAll('\\','/').split('?')[0]);for(const imported of chunk.imports||[])visit(imported);}
 for(const file of roots)visit(file);
 return [...modules].sort();
}
export function assertEntryBoundaries(bundle,mode='production'){
 // 所有瀏覽器 chunk（包含備份）都不得含有 Worker 路由或 SQL 實作。
 const browserRoots=Object.entries(bundle).filter(([,c])=>c.type==='chunk').map(([file])=>file);
 const browserModules=entryModules(bundle,browserRoots);
 // 環境專用模組必須在建置時裁除，不能只依靠執行期條件隱藏。
 if(mode==='demo'&&browserModules.some(id=>id.endsWith('/src/lib/readCoordinator.mjs')))throw Error('Private API read coordinator leaked into public Demo');
 if(mode!=='demo'&&browserModules.some(id=>id.endsWith('/src/demoFigures.ts')))throw Error('Demo figure resolver leaked into private build');
 if(mode!=='staging'&&browserModules.some(id=>/\/src\/(?:StagingMetrics\.tsx|StagingPptxProbe\.tsx|lib\/(?:useStagingMeasurement\.ts|stagingMetrics\.mjs|stagingPptxProbe\.mjs))$/.test(id)))throw Error('Staging-only diagnostics leaked into non-staging build');
 if(browserModules.some(id=>/\/src\/features\/presentation\/(?:DemoPresentation\.tsx|demoDeck\.mjs)$/.test(id)))throw Error('Retired native slide editor leaked into application build');
 const workerLeaks=browserModules.filter(id=>/\/worker\/(?:lessons|resources|planner)\.mjs$/.test(id));
 if(workerLeaks.length)throw Error('Worker route module leaked into browser bundle: '+workerLeaks.join(', '));
 const forbidden=/\/src\/(?:plannerApi|lessonApi|resourceApi|workspaceApi|demoSamples|Planner|LessonLibrary|ResourceLibrary|CloudNote|LibrarySearch)\.(?:ts|tsx)$/;
 const violations=entryModules(bundle).filter(id=>forbidden.test(id));
 if(violations.length)throw Error('Feature implementation leaked into static entry: '+violations.map(x=>x.split('/src/').at(-1)).join(', '));
 const analyticsRoots=Object.entries(bundle).filter(([,c])=>c.type==='chunk'&&Object.entries(c.modules||{}).some(([id,m])=>m.renderedLength>0&&id.replaceAll('\\','/').split('?')[0].endsWith('/src/features/analytics/AnalyticsHome.tsx'))).map(([file])=>file);
 // 文件圖示合併僅限延遲載入；禁止將合併 chunk 搬至初始入口或分析頁。
 const documentIcons=/\/lucide-react\/dist\/esm\/icons\/(?:download|link-2|pencil|trash-2|upload)\.js$/;
 if([...entryModules(bundle),...entryModules(bundle,analyticsRoots)].some(id=>documentIcons.test(id)))throw Error('Lazy document icons leaked into entry or analytics');
 const iconChunk=Object.entries(bundle).filter(([file,c])=>c.type==='chunk'&&/\/document-icons-[^/]+\.js$/.test(file));
 if(browserModules.some(id=>documentIcons.test(id))&&(iconChunk.length!==1||Object.entries(iconChunk[0][1].modules||{}).some(([id,m])=>m.renderedLength>0&&!documentIcons.test(id.replaceAll('\\','/').split('?')[0]))))throw Error('Document icons chunk must contain only selected lazy icons');
 const analyticsLeaks=entryModules(bundle,analyticsRoots).filter(id=>forbidden.test(id)||id.endsWith('/src/features/analytics/demoAnalytics.ts'));
 if(analyticsLeaks.length)throw Error('Feature implementation leaked into analytics static graph: '+analyticsLeaks.map(x=>x.split('/src/').at(-1)).join(', '));
 const heavy=/\/src\/(?:features\/(?:notes\/NoteEditor|lessons\/LessonEditor|resources\/ResourceEditor|planner\/PlannerEditor)|components\/EditorFields|EditDialog|MarkdownEditor|MarkdownPreview)\.tsx$/;
 const entryHeavy=entryModules(bundle).filter(id=>heavy.test(id)||/\/src\/features\/presentation\/(?:DemoPresentation\.tsx|demoDeck\.mjs)$/.test(id));if(entryHeavy.length)throw Error('Editor or preview leaked into static entry: '+entryHeavy.map(x=>x.split('/src/').at(-1)).join(', '));
 // 搜尋只需分頁摘要；筆記及搜尋皆不得提前載入三文件庫的閱讀介面。
 for(const [component,label] of [['CloudNote','note'],['LibrarySearch','library search'],['LessonLibrary','lesson'],['ResourceLibrary','resource'],['Planner','planner']]){
  const roots=Object.entries(bundle).filter(([,c])=>c.type==='chunk'&&Object.entries(c.modules||{}).some(([id,m])=>m.renderedLength>0&&id.replaceAll('\\','/').split('?')[0].endsWith('/src/'+component+'.tsx'))).map(([file])=>file);
  const violations=entryModules(bundle,roots).filter(id=>heavy.test(id)||/\/src\/features\/presentation\/(?:DemoPresentation\.tsx|demoDeck\.mjs)$/.test(id)||(component==='CloudNote'||component==='LibrarySearch')&&/\/src\/(?:ReadDocument|LessonLibrary|ResourceLibrary|Planner)\.tsx$/.test(id));if(violations.length)throw Error('Editor or preview leaked into '+label+' list: '+violations.map(x=>x.split('/src/').at(-1)).join(', '));
 }
}
