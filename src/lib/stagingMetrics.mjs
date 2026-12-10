// 固定五個讀取端點；不允許使用者指定任意網址。
export const targets=Object.freeze([['session','/api/session'],['health','/api/health'],['lessons','/api/lessons?q=&category=&tag=&page=1'],['resources','/api/resources?kind=material&q=&favorite=0&page=1'],['notes','/api/notes/history?slot=&q=&page=1']].map(Object.freeze));
/** @param {number[]} samples */
// 每組固定三次樣本，保留原始樣本並計算中位數、最小及最大值。
export function summarize(samples){if(!Array.isArray(samples)||samples.length!==3||samples.some(x=>!Number.isFinite(x)||x<0))throw Error('invalid_samples');const sorted=[...samples].sort((a,b)=>a-b);return {median:Math.round(sorted[1]),min:Math.round(sorted[0]),max:Math.round(sorted[2]),samples:samples.map(Math.round)};}
/** @param {(path:string, signal?:AbortSignal)=>Promise<unknown>} read
 * @param {{signal?:AbortSignal,onProgress?:(done:number,total:number)=>void,now?:()=>number}} [options] */
// 依序量測首次及重複請求，每次前後確認取消狀態。
export async function measurePairs(read,{signal,onProgress=()=>{},now=()=>performance.now()}={}){
 const rows=[];let done=0;const total=targets.length*6;
 for(const [name,path] of targets){const first=[],repeat=[];for(let i=0;i<3;i++){for(const group of [first,repeat]){signal?.throwIfAborted();const t=now();await read(path,signal);signal?.throwIfAborted();group.push(now()-t);onProgress(++done,total);}}rows.push({name,first:summarize(first),repeat:summarize(repeat)});}
 return rows;
}
