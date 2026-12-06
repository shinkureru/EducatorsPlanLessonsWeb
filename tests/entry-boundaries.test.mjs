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
