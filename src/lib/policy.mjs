export const MAX_MARKDOWN_BYTES = 256 * 1024;
export function clamp(value,min,max){return Math.min(max,Math.max(min,value));}
export function isMarkdownFile(name,size){return /\.(md|markdown|txt)$/i.test(name)&&Number.isFinite(size)&&size>=0&&size<=MAX_MARKDOWN_BYTES;}
export function safeLink(value){try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';}catch{return '';}}
