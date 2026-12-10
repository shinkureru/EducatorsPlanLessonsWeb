import {gfm} from 'micromark-extension-gfm';
import {gfmFromMarkdown} from 'mdast-util-gfm';

// 只註冊與 remark-gfm 相同的 GFM 解析語法與 MDAST 擴充；不載入 Markdown 序列化器。
// 來源匯入/匯出保留原始文字，不改動表格、待辦、刪除線等解析能力。
/** @this {import('unified').Processor} */
export default function remarkGfmRead(){
 const data=this.data();
 (data.micromarkExtensions??=[]).push(gfm());
 (data.fromMarkdownExtensions??=[]).push(gfmFromMarkdown());
}
