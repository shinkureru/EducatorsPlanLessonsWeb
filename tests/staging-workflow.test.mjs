import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
test('staging workflow defaults to read-only check, every remote write requires explicit deploy',()=>{
 const wf=readFileSync(new URL('../.github/workflows/staging.yml',import.meta.url),'utf8');
 assert.match(wf,/operation:\s*\n\s*description:[^\n]+\n\s*type: choice\n\s*options: \[check, deploy\]\n\s*default: check/);
 assert.match(wf,/github\.ref == 'refs\/heads\/main'/);
 assert.match(wf,/environment: lesson-studio-staging/);
 assert.match(wf,/cancel-in-progress: false/);
 const steps=wf.split(/\n      - /).slice(1);
 const remote=steps.filter(s=>/wrangler (?:d1 migrations apply|deploy)\b/.test(s));
 assert.equal(remote.length,2);
 for(const step of remote)assert.match(step,/if: inputs\.operation == 'deploy'/);
 const preflight=steps.find(s=>s.includes('node scripts/staging-preflight.mjs'));
 assert.ok(preflight);assert.doesNotMatch(preflight,/wrangler|inputs\.operation/);
 const smoke=steps.find(s=>s.includes('scripts/staging-smoke.mjs'));
 assert.ok(smoke);assert.match(smoke,/if: inputs\.operation == 'deploy'/);
 assert.ok(steps.indexOf(preflight)<steps.indexOf(remote[0]));
});

test('staging original mode defaults off and stays outside production workflow',()=>{const staging=readFileSync(new URL('../.github/workflows/staging.yml',import.meta.url),'utf8'),production=readFileSync(new URL('../.github/workflows/deploy.yml',import.meta.url),'utf8');assert.match(staging,/pptx_originals:[\s\S]*?options: \['off', 'read-only', 'enabled'\][\s\S]*?default: 'off'/);assert.doesNotMatch(production,/PPTX_ORIGINALS|pptx_originals/);});

test('off deployment needs explicit empty-PPTX confirmation before remote operations',()=>{
 const wf=readFileSync(new URL('../.github/workflows/staging.yml',import.meta.url),'utf8');
 assert.match(wf,/pptx_off_confirmed:[\s\S]*?type: boolean[\s\S]*?default: false/);
 const steps=wf.split(/\n      - /).slice(1),guard=steps.find(s=>s.includes('Guard PPTX off deployment'));
 assert.ok(guard);assert.match(guard,/inputs\.operation == 'deploy' && inputs\.pptx_originals == 'off'/);assert.match(guard,/inputs\.pptx_off_confirmed/);assert.match(guard,/exit 1/);
 assert.ok(steps.indexOf(guard)<steps.findIndex(s=>s.includes('wrangler d1 migrations apply')));
});
