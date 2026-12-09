// Fixed, app-authored SVG URLs only; never user-provided paths, SVG or remote URLs.
import {figureKey} from './lib/demoFigureKey.mjs';
export function demoFigure(url:string){
 const key=figureKey(url);
 return key?import.meta.env.BASE_URL+'assets/demo-figure-'+key+'.svg':'';
}
