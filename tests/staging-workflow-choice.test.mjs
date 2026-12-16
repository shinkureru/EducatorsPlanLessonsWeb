import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStagingConfig} from '../scripts/staging-config.mjs';
// GitHub 工作流程的 off 必須明確為字串，避免 YAML 1.1 將選項轉為 false。
test('Staging PPTX dispatch choices preserve string off and deployment confirmation',()=>{
 const yaml=readFileSync(new URL('../.github/workflows/staging.yml',import.meta.url),'utf8');
 const block=yaml.split('      pptx_originals:\n')[1]?.split('      pptx_off_confirmed:')[0];
 assert.ok(block,'PPTX choice exists');
 assert.match(block,/options: \['off', 'read-only', 'enabled'\]/);
 assert.match(block,/default: 'off'/);
 assert.ok(yaml.includes("inputs.operation == 'deploy' && inputs.pptx_originals == 'off'"));
 assert.ok(yaml.includes('PPTX_OFF_CONFIRMED: ${{ inputs.pptx_off_confirmed }}'));
});
// 不容許以 false 或其他模式繞過 bootstrap 的原有安全檢查。
test('Staging bootstrap rejects false and non-off PPTX choices',()=>{
 for(const choice of ['false','read-only','enabled'])assert.throws(()=>makeStagingConfig({STAGING_MODE:'bootstrap',STAGING_PPTX_ORIGINALS:choice}),/Invalid staging PPTX originals mode/);
});
