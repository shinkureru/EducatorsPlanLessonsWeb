const fallback='"PingFang TC","Microsoft JhengHei",system-ui,sans-serif';
// Keep the main bundle ahead of font traffic. A late app should not start a new font request
// when too little of the existing navigation deadline remains to use it.
export async function prepareStartupFont(mount:HTMLElement){
 const html=document.documentElement,started=performance.now();
 const waitMs=Math.min(1400,Math.max(0,3200-started));
 const deadline=started+waitMs;
 let timer:ReturnType<typeof setTimeout>|undefined,settled=false;
 const useFallback=(reason:string)=>{html.style.fontFamily=fallback;html.dataset.fontStatus='fallback';html.dataset.fontReason=reason;};
 try{
  if(waitMs<250){useFallback('deadline');return;}
  const text=Array.from(new Set(Array.from(mount.textContent||'備課工作台'))).join('');
  const ready=(async()=>{await import('./fonts');if(settled||performance.now()>=deadline)return 'timeout';const faces=await document.fonts.load('400 16px Huninn',text);return faces.length>0&&faces.every(f=>f.status==='loaded')?'ready':'error';})().catch(()=>'error');
  const result=await Promise.race([ready,new Promise<string>(resolve=>{timer=setTimeout(()=>resolve('timeout'),waitMs);})]);
  if(result==='ready'){html.dataset.fontStatus='ready';html.dataset.fontReason='ready';}
  else useFallback(result);
 }catch{useFallback('error');}
 finally{settled=true;clearTimeout(timer);html.dataset.fontWaitMs=String(Math.round(performance.now()-started));mount.style.removeProperty('visibility');}
}
