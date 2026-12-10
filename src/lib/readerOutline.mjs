/** 比對已渲染標題，不改變原本文件順序或 DOM 識別。 */
export const OUTLINE_PAGE_SIZE=20;
/**
 * @template {{title:string}} T
 * @param {T[]} headings
 * @param {string} query
 * @param {number} page 從 0 開始的頁碼
 */
export function outlinePage(headings,query,page){
 const needle=query.trim().normalize('NFKC').toLowerCase();
 const matches=needle?headings.filter(h=>h.title.normalize('NFKC').toLowerCase().includes(needle)):headings;
 const pages=Math.max(1,Math.ceil(matches.length/OUTLINE_PAGE_SIZE));
 const index=Math.max(0,Math.min(pages-1,Number.isInteger(page)?page:0));
 return {items:matches.slice(index*OUTLINE_PAGE_SIZE,(index+1)*OUTLINE_PAGE_SIZE),total:matches.length,pages,index};
}
