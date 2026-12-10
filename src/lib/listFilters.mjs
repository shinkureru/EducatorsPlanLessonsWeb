/** 正規化後篩選相同時保留物件識別；明確搜尋時重設頁碼。
 * @param {{q:string,category:string,tag:string,page:number}} current
 * @param {string} q
 * @param {string} category
 * @param {string} tag
 * @param {boolean} resetPage
 */
export function applyLessonFilters(current,q,category,tag,resetPage=false){
 q=q.trim();category=category.trim();tag=tag.trim();
 if(current.q===q&&current.category===category&&current.tag===tag&&(!resetPage||current.page===1))return current;
 return {q,category,tag,page:1};
}
