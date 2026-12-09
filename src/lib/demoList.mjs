// Public demo and local preview only: same literal search and exact category/tag rules as the old per-feature predicates.
import {splitTags} from './tags.mjs';
/** @param {{title_md:string,body_md:string,category_md:string,tags_md:string}} row @param {string} q @param {string|null} category @param {string|null} tag */
export function demoMatches(row,q,category,tag){
 return (category===null||row.category_md===category)&&(tag===null||splitTags(row.tags_md).includes(tag))&&[row.title_md,row.body_md,row.category_md,row.tags_md].join('\n').toLowerCase().includes(q.toLowerCase());
}
/** @template T @param {T[]} rows @param {number} page */
export function demoPage(rows,page){return {items:rows.slice((page-1)*30,page*30),hasMore:rows.length>page*30};}
