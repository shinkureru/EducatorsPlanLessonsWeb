const fallback='"PingFang TC","Microsoft JhengHei",system-ui,sans-serif';
// Keep the existing independently budgeted Unicode subset CSS. Start immediately, not at idle.
export async function prepareStartupFont(mount:HTMLElement){
 const html=document.documentElement;
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{
  const text=Array.from(new Set(Array.from(mount.textContent||'備課工作台'))).join('');
  const ready=(async()=>{await import('./fonts');const faces=await document.fonts.load('400 16px Huninn',text);return faces.length>0&&faces.every(f=>f.status==='loaded');})().catch(()=>false);
  const loaded=await Promise.race([ready,new Promise<boolean>(resolve=>{timer=setTimeout(()=>resolve(false),1400);})]);
  if(!loaded)html.style.fontFamily=fallback;
  html.dataset.fontStatus=loaded?'ready':'fallback';
 }catch{html.style.fontFamily=fallback;html.dataset.fontStatus='fallback';}
 finally{clearTimeout(timer);mount.style.removeProperty('visibility');}
}
