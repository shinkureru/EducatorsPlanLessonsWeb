const fallback='"PingFang TC","Microsoft JhengHei",system-ui,sans-serif';
// Keep the existing independently budgeted Unicode subset CSS. Start immediately, not at idle.
export async function prepareStartupFont(mount:HTMLElement){
 const html=document.documentElement;
 const started=performance.now();
 // Keep the normal font window, but do not add the full wait to an already slow navigation.
 const waitMs=Math.min(1400,Math.max(0,3200-started));
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{
  const text=Array.from(new Set(Array.from(mount.textContent||'備課工作台'))).join('');
  const ready=(async()=>{await import('./fonts');const faces=await document.fonts.load('400 16px Huninn',text);return faces.length>0&&faces.every(f=>f.status==='loaded');})().catch(()=>false);
  const loaded=await Promise.race([ready,new Promise<boolean>(resolve=>{timer=setTimeout(()=>resolve(false),waitMs);})]);
  if(!loaded)html.style.fontFamily=fallback;
  html.dataset.fontStatus=loaded?'ready':'fallback';
 }catch{html.style.fontFamily=fallback;html.dataset.fontStatus='fallback';}
 finally{clearTimeout(timer);html.dataset.fontWaitMs=String(Math.round(performance.now()-started));mount.style.removeProperty('visibility');}
}
