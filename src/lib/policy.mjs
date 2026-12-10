// 共用文件大小、數值範圍及外部網址安全規則。
export const MAX_MARKDOWN_BYTES = 256 * 1024;
// 將數值限制在指定範圍。
export function clamp(value,min,max){return Math.min(max,Math.max(min,value));}
// 匯入只接受指定文字副檔名與有限大小，不信任檔名作為內容驗證。
export function isMarkdownFile(name,size){return /\.(md|markdown|txt)$/i.test(name)&&Number.isFinite(size)&&size>=0&&size<=MAX_MARKDOWN_BYTES;}
// 外部連結只允許不含帳密的 HTTPS；無效值回傳空字串。
export function safeLink(value){try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';}catch{return '';}}
