import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkGfmRead from '../src/lib/remarkGfmRead.mjs';
import {safeLink} from '../src/lib/policy.mjs';

const samples=[
 '# 教學目標\n\n**重點**、*斜體*、~~刪除~~、~單刪除~\n\n- [x] 已完成\n- [ ] 未完成',
 '| 欄位 | 內容 | 數量 |\n| :--- | :---: | ---: |\n| a\\|b | `x` | 3 |',
 'https://example.com/a_(b) www.example.com teacher@example.com\n\n[安全連結](https://example.com) [不安全連結](javascript:alert%281%29)',
 '正文[^a] 與另一個[^b]。\n\n[^a]: 第一則註腳\n[^b]: 第二則註腳\n\n    多段說明。',
 '<script>alert(1)</script>\n\n<img src="https://example.com/a.png">\n\n![外部圖片](https://example.com/b.png)\n\n[帳密網址](https://user:pass@example.com)',
 '> 引文\n\n```js\nconst x = 1;\n```\n\n1. 清單\n2. 續項\n\n---\n\n一般文字'
];
const render=(plugin,source,restricted=false)=>renderToStaticMarkup(createElement(ReactMarkdown,{skipHtml:true,remarkPlugins:[plugin],...(restricted?{urlTransform:safeLink}:{})},source));
test('read-only GFM matches full remark-gfm HTML across syntax and URL policy',()=>{
 for(const source of samples)for(const restricted of [false,true])assert.equal(render(remarkGfmRead,source,restricted),render(remarkGfm,source,restricted),source);
 const html=render(remarkGfmRead,samples.join('\n\n'));
 for(const expected of ['<del>','type="checkbox"','<table>','<th','href="https://example.com','data-footnotes','<pre>'])assert.ok(html.includes(expected),expected);
 assert.ok(!html.includes('<script>'));
 const restricted=render(remarkGfmRead,samples[4],true);
 assert.ok(!restricted.includes('user:pass')&&!restricted.includes('<script>'));
});
test('registers parsing extensions only, without replacing existing extension arrays',()=>{
 const micromarkExtensions=[],fromMarkdownExtensions=[],toMarkdownExtensions=[];
 const data={micromarkExtensions,fromMarkdownExtensions,toMarkdownExtensions};
 remarkGfmRead.call({data:()=>data});
 assert.equal(data.micromarkExtensions,micromarkExtensions);
 assert.equal(data.fromMarkdownExtensions,fromMarkdownExtensions);
 assert.equal(micromarkExtensions.length,1);
 assert.equal(fromMarkdownExtensions.length,1);
 assert.equal(toMarkdownExtensions.length,0);
});
