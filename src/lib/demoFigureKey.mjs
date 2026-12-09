export const FIGURE_KEYS=Object.freeze(['space','evidence','story','timeline','reflection']);
/** @param {string} url */
export function figureKey(url){
 if(typeof url!=='string'||!url.startsWith('demo-figure:'))return '';
 const key=url.slice(12);return FIGURE_KEYS.includes(key)?key:'';
}
