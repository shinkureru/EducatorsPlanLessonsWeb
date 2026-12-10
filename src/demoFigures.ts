// 僅允許本站固定 SVG 圖資，不接受使用者路徑、SVG 或遠端網址。
import {figureKey} from './lib/demoFigureKey.mjs';
export function demoFigure(url:string){
 const key=figureKey(url);
 return key?import.meta.env.BASE_URL+'assets/demo-figure-'+key+'.svg':'';
}
