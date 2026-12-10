// Plain saved labels; separators are newline, CR, comma, Chinese comma and enumeration comma.
// 主題統計最多取 30 個標籤。
export const topicLimit=30;
// 支援中英文分隔符號、去除空白及重複標籤。
export function splitTags(value){
 return [...new Set((value||'').split(/[\r\n,，、]/).map(t=>t.replace(/^[ \t　]+|[ \t　]+$/g,'')).filter(Boolean))];
}
// 精確篩選值須符合單一標籤格式及 UTF-8 位元組限制。
export function validExactTag(value){
 return typeof value==='string'&&value.length>0&&!value.includes('\u0000')&&new TextEncoder().encode(value).length<=2048&&splitTags(value)[0]===value;
}

// A presentation is a material with this exact label, not a duplicated record or new database kind.
export const PRESENTATION_TAG='簡報';
