import {useLayoutEffect,useRef,useState} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {safeLink} from './lib/policy.mjs';
export default function MarkdownPreview({value,outline=false}:{value:string;outline?:boolean}){
 const content=useRef<HTMLDivElement>(null),[headings,setHeadings]=useState<{element:HTMLElement;title:string;depth:number}[]>([]);
 useLayoutEffect(()=>{if(!outline||!content.current)return;const elements=Array.from(content.current.querySelectorAll<HTMLElement>('h1,h2,h3,h4,h5,h6')).filter(e=>!!e.textContent?.trim());setHeadings(elements.slice(0,60).map(element=>({element,title:element.textContent!.trim(),depth:Number(element.tagName.slice(1))})));},[value,outline]);
 return <>{outline&&headings.length>=2&&<details className="reader-outline"><summary>本篇目錄 <small>{headings.length} 個段落{headings.length===60?'（最多顯示 60 個）':''}</small></summary><nav aria-label="本篇目錄">{headings.map((h,i)=><button type="button" key={i} style={{paddingInlineStart:8+Math.min(3,h.depth-1)*12}} onClick={()=>{h.element.tabIndex=-1;h.element.focus({preventScroll:true});h.element.scrollIntoView({block:'start',behavior:'instant'});}}>{h.title}</button>)}</nav></details>}<div ref={content} className="markdown"><ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} urlTransform={safeLink} components={{
 a:({href,children})=>href?<a href={href} target="_blank" rel="noopener noreferrer nofollow">{children}</a>:<span>{children}</span>,
 img:({alt})=><span className="markdown-image-placeholder">圖片：{alt||'附件'}（外部圖片不自動載入）</span>,
 table:({children})=><div className="markdown-table-scroll" tabIndex={0} role="region" aria-label="表格內容"><table>{children}</table></div>,
 input:({checked})=><input type="checkbox" checked={!!checked} disabled aria-label="清單狀態"/>
 }}>{value}</ReactMarkdown></div></>;
}
