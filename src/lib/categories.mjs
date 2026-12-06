const enc=new TextEncoder();
export const CATEGORY_LIMIT=100;
export function validCategoryName(v){return typeof v==='string'&&v.length>0&&v===v.trim()&&!/[\u0000-\u001f\u007f]/.test(v)&&enc.encode(v).length<=512;}
export function validCategoryList(v){return Array.isArray(v)&&v.length<=CATEGORY_LIMIT&&v.every(validCategoryName)&&new Set(v).size===v.length;}
export function validCategoryUpdate(v){return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&validCategoryList(v.names)&&Number.isSafeInteger(v.revision)&&v.revision>=0&&v.revision<2147483647;}
