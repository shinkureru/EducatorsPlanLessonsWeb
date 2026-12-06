import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const script=readFileSync(new URL('../public/theme-init.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function startup(getItem){
 const root={dataset:{},style:{}},keys=[];
 runInNewContext(script,{document:{documentElement:root},localStorage:{getItem(k){keys.push(k);return getItem(k);}}});
 assert.deepEqual(keys,['lesson-theme']);
 return root;
}
test('theme bootstrap is a same-origin classic script in head, not inline executable code',()=>{
 assert.match(html,/<head>.*<script src="%BASE_URL%theme-init\.js"><\/script><\/head>/s);
 assert.ok(html.indexOf('theme-init.js')<html.indexOf('src/main.tsx'));
 assert.ok(Buffer.byteLength(script)<1024);
});
test('stored dark/light, absent/invalid values and denied storage settle safely before React',()=>{
 for(const [input,want] of [['dark','dark'],['light','light'],[null,'light'],['invalid','light']]){
  const root=startup(()=>input);
  assert.deepEqual(root.dataset,{theme:want,themeBoot:'true'});
  assert.equal(root.style.colorScheme,want);
  assert.equal(root.style.backgroundColor,want==='dark'?'#151d1d':'#dce3e1');
 }
 assert.equal(startup(()=>{throw Error('storage denied');}).dataset.theme,'light');
});
