import {jsonRequest} from '../../apiClient';
import {validAnalytics} from './model.mjs';
export type Analytics={pptxAnalysis?:boolean;dayBasis:'Asia/Taipei';asOf:string;groups:{kind:string;category:string|null;total:number;last7:number;last30:number;month:number;unknown:number}[];days:{kind:string;day:string;total:number}[];registeredCategories:string[]|null;topics:{tag:string;kind:string;total:number;last30:number}[];coverage:{from:string;to:string;total:number;linked:number;missingMaterial:number;missingWorksheet:number}};
export async function getAnalytics(signal:AbortSignal):Promise<Analytics>{
 signal.throwIfAborted();
 const data=(import.meta.env.DEV||import.meta.env.MODE==='demo')?await (await import('./demoAnalytics')).demoAnalytics(signal):await jsonRequest<Analytics>('/api/analytics','GET',undefined,undefined,15000,signal);
 signal.throwIfAborted();if(!validAnalytics(data))throw Error('invalid_analytics_response');return data as Analytics;
}
