import {useRef,useState} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {Bold,Italic,Heading2,List,ListOrdered,Quote,Code,Link2,Table,Upload,Download,Eye,Pencil,CheckSquare} from 'lucide-react';
import {MAX_MARKDOWN_BYTES,isMarkdownFile,safeLink} from './lib/policy.mjs';

export function MarkdownPreview({value}:{value:string}){
 return <div className="markdown"><ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} urlTransform={safeLink} components={{
 a:({href,children})=>href?<a href={href} target="_blank" rel="noopener noreferrer nofollow">{children}</a>:<span>{children}</span>,
 img:({alt})=><span>[圖片：{alt||'附件'}；外部圖片不自動載入]</span>,
 input:({checked})=><input type="checkbox" checked={!!checked} disabled aria-label="清單狀態"/>
 }}>{value}</ReactMarkdown></div>;
}
const actions=[{name:'標題',Icon:Heading2,a:'\n## ',b:'',hint:'小標題'},{name:'粗體',Icon:Bold,a:'**',b:'**',hint:'文字'},{name:'斜體',Icon:Italic,a:'*',b:'*',hint:'文字'},{name:'清單',Icon:List,a:'\n- ',b:'',hint:'項目'},{name:'編號',Icon:ListOrdered,a:'\n1. ',b:'',hint:'項目'},{name:'待辦',Icon:CheckSquare,a:'\n- [ ] ',b:'',hint:'待辦'},{name:'引用',Icon:Quote,a:'\n> ',b:'',hint:'引文'},{name:'程式碼',Icon:Code,a:'`',b:'`',hint:'code'},{name:'連結',Icon:Link2,a:'[',b:'](https://example.com)',hint:'連結'},{name:'表格',Icon:Table,a:'\n| 欄位 | 內容 |\n| --- | --- |\n| ',b:' |  |\n',hint:'文字'}];
export default function MarkdownEditor({value,onChange,notify,label,maxBytes=MAX_MARKDOWN_BYTES,storageLabel='本次工作階段暫存'}:{value:string;onChange:(v:string)=>void;notify:(v:string)=>void;label:string;maxBytes?:number;storageLabel?:string}){
 const editor=useRef<HTMLTextAreaElement>(null), file=useRef<HTMLInputElement>(null);
 const [preview,setPreview]=useState(false),[loading,setLoading]=useState(false);
 const apply=(next:string)=>{if(new TextEncoder().encode(next).length>maxBytes){notify('內容超過 '+maxBytes.toLocaleString()+' bytes 上限');return false;}onChange(next);return true;};
 function insert(a:string,b:string,hint:string){const e=editor.current;if(!e)return;const start=e.selectionStart,end=e.selectionEnd;const selected=value.slice(start,end)||hint;if(apply(value.slice(0,start)+a+selected+b+value.slice(end)))requestAnimationFrame(()=>{e.focus();e.setSelectionRange(start+a.length,start+a.length+selected.length);});}
 async function importFile(f:File){if(!isMarkdownFile(f.name,f.size)||f.size>maxBytes){notify('檔案格式或大小超出本區塊限制');return;}setLoading(true);try{const bytes=await f.arrayBuffer();const content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);if(content.includes('\u0000'))throw new Error('binary');if(value&&!window.confirm('匯入會取代本區塊文字，確定繼續？'))return;if(apply(content)){setPreview(false);notify('已匯入 Markdown');}}catch{notify('無法讀取 UTF-8 文字檔');}finally{setLoading(false);}}
 function download(){const url=URL.createObjectURL(new Blob([value],{type:'text/markdown;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='lesson-notes.md';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('已提出下載');}
 return <section className="editor" aria-label={label}><div className="toolbar" role="group" aria-label="Markdown 工具列">{actions.map(({name,Icon,a,b,hint})=><button key={name} type="button" title={name} aria-label={name} disabled={preview||loading} onClick={()=>insert(a,b,hint)}><Icon size={16}/></button>)}<span className="toolbar-spacer"/><button title="匯入" aria-label="匯入 Markdown" disabled={loading} onClick={()=>file.current?.click()}><Upload size={16}/></button><button title="匯出" aria-label="匯出 Markdown" onClick={download}><Download size={16}/></button><button title={preview?'編輯':'預覽'} aria-label={preview?'切換編輯':'切換預覽'} aria-pressed={preview} onClick={()=>setPreview(!preview)}>{preview?<Pencil size={16}/>:<Eye size={16}/>}</button><input ref={file} type="file" accept=".md,.markdown,.txt" hidden onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void importFile(f);}}/></div>{preview?<MarkdownPreview value={value}/>:<textarea ref={editor} aria-label={label} value={value} onChange={e=>apply(e.target.value)} placeholder="在此輸入或匯入 Markdown…"/>}<div className="editor-footer"><span>{new TextEncoder().encode(value).length.toLocaleString()} bytes · Markdown</span><span>{loading?'讀取中…':storageLabel}</span></div>{loading&&<div className="loading" role="status"><div className="loading-card"><span className="spinner"/>讀取教材中</div></div>}</section>;
}
