// Plain saved labels; separators are newline, CR, comma, Chinese comma and enumeration comma.
export const topicLimit=30;
export function splitTags(value){
 return [...new Set((value||'').split(/[\r\n,，、]/).map(t=>t.replace(/^[ \t　]+|[ \t　]+$/g,'')).filter(Boolean))];
}
export function validExactTag(value){
 return typeof value==='string'&&value.length>0&&!value.includes('\u0000')&&new TextEncoder().encode(value).length<=2048&&splitTags(value)[0]===value;
}

// A presentation is a material with this exact label, not a duplicated record or new database kind.
export const PRESENTATION_TAG='簡報';
