import {memo,useLayoutEffect,useRef,useState} from 'react';
import type {RefObject} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfmRead from './lib/remarkGfmRead.mjs';
import {demoFigure} from './demoFigures';
import {safeLink} from './lib/policy.mjs';
import {outlinePage,OUTLINE_PAGE_SIZE} from './lib/readerOutline.mjs';
type Heading={element:HTMLElement;title:string;depth:number;index:number};
// 目錄搜尋及分頁不可重新解析 Markdown 或重掛載表格、圖片元件。
const MarkdownBody=memo(function MarkdownBody({value,content}:{value:string;content:RefObject<HTMLDivElement|null>}){
 return <div ref={content} className="markdown"><ReactMarkdown skipHtml remarkPlugins={[remarkGfmRead]} urlTransform={(url,key)=>key==='src'&&import.meta.env.MODE==='demo'&&demoFigure(url)?url:safeLink(url)} components={{
 a:({href,children})=>href?<a href={href} target="_blank" rel="noopener noreferrer nofollow">{children}</a>:<span>{children}</span>,
 // 僅公開 Demo 可解析固定圖資；其他建置只顯示提示，不請求外部圖片。
 img:({alt,src})=>{const local=import.meta.env.MODE==='demo'&&typeof src==='string'?demoFigure(src):'';return local?<img className="demo-figure" src={local} alt={alt||'教學示意'} width={800} height={450} loading="lazy" decoding="async"/>:<span className="markdown-image-placeholder">圖片：{alt||'附件'}（外部圖片不自動載入）</span>;},
 table:({children})=><div className="markdown-table-scroll" tabIndex={0} role="region" aria-label="表格內容"><table>{children}</table></div>,
 input:({checked})=><input type="checkbox" checked={!!checked} disabled aria-label="清單狀態"/>
 }}>{value}</ReactMarkdown></div>;
});
export default memo(function MarkdownPreview({value,outline=false}:{value:string;outline?:boolean}){
 const content=useRef<HTMLDivElement>(null),details=useRef<HTMLDetailsElement>(null);
 const [headings,setHeadings]=useState<Heading[]>([]),[query,setQuery]=useState(''),[page,setPage]=useState(0);
 // 正文改變才重建標題索引，保留目錄操作時原本的正文 DOM。
 useLayoutEffect(()=>{
  setQuery('');setPage(0);
  if(details.current)details.current.open=false;
  if(!outline||!content.current){setHeadings([]);return;}
  const elements=Array.from(content.current.querySelectorAll<HTMLElement>('h1,h2,h3,h4,h5,h6')).filter(e=>!!e.textContent?.trim());
  setHeadings(elements.map((element,index)=>({element,index,title:element.textContent!.trim(),depth:Number(element.tagName.slice(1))})));
 },[value,outline]);
 const result=outlinePage(headings,query,page),hasOutline=outline&&headings.length>=2,longOutline=headings.length>OUTLINE_PAGE_SIZE;
 function jump(h:Heading){if(!h.element.isConnected||!content.current?.contains(h.element))return;h.element.tabIndex=-1;h.element.focus({preventScroll:true});h.element.scrollIntoView({block:'start',behavior:'instant'});}
 function backToOutline(){const d=details.current;if(!d)return;d.open=true;const summary=d.querySelector('summary');summary?.focus({preventScroll:true});d.scrollIntoView({block:'start',behavior:'instant'});}
 return <>{hasOutline&&<details ref={details} className="reader-outline"><summary>本篇目錄 <small>{headings.length} 個標題</small></summary>{longOutline&&<div className="lesson-filters"><input type="search" aria-label="搜尋本篇目錄" placeholder="搜尋段落標題" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/></div>}<nav aria-label="本篇目錄">{result.items.map(h=><button type="button" key={h.index} style={{paddingInlineStart:8+Math.min(3,h.depth-1)*12}} onClick={()=>jump(h)}>{h.title}</button>)}</nav>{longOutline&&<div className="lesson-pagination"><button type="button" className="secondary" disabled={result.index===0} onClick={()=>setPage(result.index-1)}>上一頁</button><span role="status">{result.total===0?'沒有符合的標題':`第 ${result.index+1} / ${result.pages} 頁 · ${result.total} 個標題`}</span><button type="button" className="secondary" disabled={result.index+1===result.pages} onClick={()=>setPage(result.index+1)}>下一頁</button></div>}</details>}<MarkdownBody value={value} content={content}/>{hasOutline&&<div className="reader-outline-return"><button type="button" className="secondary" onClick={backToOutline}>回到本篇目錄</button></div>}</>;
});
