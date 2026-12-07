import {jsonRequest,ApiError} from '../../apiClient';
import {demo,publicDemo} from '../../demoMode';
import {validCategoryUpdate} from '../../lib/categories.mjs';
export type Catalog={names:string[];revision:number};
export const categoryEvent='lesson:categories-changed';
let memory:Catalog={names:publicDemo?['高三國語文']:[],revision:0};
const copy=(v:Catalog):Catalog=>({names:[...v.names],revision:v.revision});
export async function getCategories(signal?:AbortSignal):Promise<Catalog>{signal?.throwIfAborted();const v=demo?copy(memory):await jsonRequest<Catalog>('/api/categories','GET',undefined,undefined,15000,signal);if(!validCategoryUpdate(v))throw new ApiError(503,'invalid_category_response');return v;}
export async function saveCategories(v:Catalog):Promise<Catalog>{
 if(!validCategoryUpdate(v))throw new ApiError(400,'invalid_categories');
 let next:Catalog;
 if(demo){if(v.revision!==memory.revision)throw new ApiError(409,'revision_conflict');memory={names:[...v.names],revision:v.revision+1};next=copy(memory);}
 else next=await jsonRequest<Catalog>('/api/categories','PUT',JSON.stringify(v),{'Content-Type':'application/json'});
 if(!validCategoryUpdate(next)||next.revision!==v.revision+1||JSON.stringify(next.names)!==JSON.stringify(v.names))throw new ApiError(503,'invalid_category_response');
 window.dispatchEvent(new Event(categoryEvent));return next;
}
