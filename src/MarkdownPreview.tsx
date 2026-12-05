import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {safeLink} from './lib/policy.mjs';
export default function MarkdownPreview({value}:{value:string}){
 return <div className="markdown"><ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} urlTransform={safeLink} components={{
 a:({href,children})=>href?<a href={href} target="_blank" rel="noopener noreferrer nofollow">{children}</a>:<span>{children}</span>,
 img:({alt})=><span>[圖片：{alt||'附件'}；外部圖片不自動載入]</span>,
 input:({checked})=><input type="checkbox" checked={!!checked} disabled aria-label="清單狀態"/>
 }}>{value}</ReactMarkdown></div>;
}
