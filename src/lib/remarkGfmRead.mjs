import {gfm} from 'micromark-extension-gfm';
import {gfmFromMarkdown} from 'mdast-util-gfm';

// ReactMarkdown only parses Markdown and renders HTML/React. Register the same
// GFM syntax and MDAST extensions as remark-gfm, without registering its
// Markdown serializer (gfmToMarkdown). Source import/export remains raw text.
/** @this {import('unified').Processor} */
export default function remarkGfmRead(){
 const data=this.data();
 (data.micromarkExtensions??=[]).push(gfm());
 (data.fromMarkdownExtensions??=[]).push(gfmFromMarkdown());
}
