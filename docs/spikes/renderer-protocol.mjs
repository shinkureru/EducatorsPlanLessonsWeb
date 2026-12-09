// Synthetic renderer only. Never treat a message as authorization for private content.
export const VERSION=1,MAX_BYTES=1024*1024,SLIDES=3,LONG_QA_SLIDES=12;
const exact=(m,keys)=>!!m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length===keys.length&&keys.every(k=>Object.hasOwn(m,k));
const countOK=n=>n===SLIDES||n===LONG_QA_SLIDES;
const index=(n,count)=>countOK(count)&&Number.isInteger(n)&&n>=0&&n<count;
const sequence=n=>Number.isSafeInteger(n)&&n>0;
const dimensions=d=>exact(d,['width','height'])&&[d.width,d.height].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=16384);
export const message=(type,fields={})=>({v:VERSION,type,...fields});
export const validLoad=m=>exact(m,['v','type','data'])&&m.v===VERSION&&m.type==='load-synthetic'&&m.data instanceof ArrayBuffer&&m.data.byteLength>0&&m.data.byteLength<=MAX_BYTES;
export const validCommand=(m,last,count=SLIDES)=>exact(m,['v','type','seq','index'])&&m.v===VERSION&&m.type==='navigate'&&sequence(m.seq)&&m.seq===last+1&&index(m.index,count);
export function validReport(m,count=SLIDES){
 if(m?.v!==VERSION||!countOK(count))return false;
 if(m.type==='loaded')return exact(m,['v','type','count','probes'])&&m.count===count&&exact(m.probes,['parent','storage','cookie','network'])&&Object.values(m.probes).every(x=>x===true);
 if(m.type==='state')return exact(m,['v','type','index','fits','viewport','slide'])&&index(m.index,count)&&typeof m.fits==='boolean'&&dimensions(m.viewport)&&dimensions(m.slide);
 if(m.type==='navigated')return exact(m,['v','type','seq','index'])&&sequence(m.seq)&&index(m.index,count);
 return m.type==='error'&&exact(m,['v','type']);
}
