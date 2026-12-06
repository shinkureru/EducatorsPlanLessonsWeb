// Only built, same-origin, content-hashed assets. No user data or runtime text in the hints.
const shell='工作總覽今日備課與課程靈感教案規劃整理教學目標與課堂流程課程行事曆規劃每週與單元進度教材資源庫收藏教材參考資料與附件影片與作文短片主題引導提問與作文題目學習單與活動靈感與提示詞教案範本建立可重複使用的教學結構教學反思筆記庫集中隨手記快速筆記與備課想法工作台設定外觀資料安全設定明亮模式深色模式公開測試站把靈感變成一堂好課快速開始Workspace Collection Overview Lesson Studio';
const maxFonts=2,maxBytes=48000;
const parseRange=value=>value.split(',').map(s=>{
 const m=s.trim().match(/^u\+([0-9a-f?]{1,6})(?:-([0-9a-f]{1,6}))?$/i);if(!m)return null;
 const start=parseInt(m[1].replace(/\?/g,'0'),16),end=parseInt(m[2]||m[1].replace(/\?/g,'f'),16);
 return [start,end];
}).filter(Boolean);
export function fontHints({base,cssFile,cssText,fontSizes}){
 if(!['/','/EducatorsPlanLessonsWeb/'].includes(base)||!/^assets\/fonts-[\w-]+\.css$/.test(cssFile))throw Error('Invalid startup font CSS asset');
 const origin='https://build.invalid',cssURL=new URL(base+cssFile,origin),candidates=new Map();
 for(const block of cssText.matchAll(/@font-face\s*\{([^}]+)\}/gi)){
  const src=block[1].match(/url\(\s*["']?([^"')\s]+\.woff2)["']?\s*\)/i)?.[1],ranges=block[1].match(/unicode-range\s*:\s*([^;}]+)/i)?.[1];
  if(!src||!ranges)continue;
  const url=new URL(src,cssURL);
  if(url.origin!==origin||!url.pathname.startsWith(base+'assets/')||url.search||url.hash)continue;
  const file=url.pathname.slice(base.length);
  if(!/^assets\/[\w-]+\.woff2$/.test(file)||!Object.hasOwn(fontSizes,file))continue;
  const intervals=parseRange(ranges),codes=new Set(Array.from(shell,ch=>ch.codePointAt(0)).filter(c=>intervals.some(([lo,hi])=>c>=lo&&c<=hi)));
  if(codes.size)candidates.set(file,{file,codes,bytes:fontSizes[file]});
 }
 const covered=new Set(),selected=[];let bytes=0;
 while(selected.length<maxFonts){
  const ranked=[...candidates.values()].filter(c=>!selected.includes(c.file)&&Number.isSafeInteger(c.bytes)&&c.bytes>0&&bytes+c.bytes<=maxBytes).map(c=>({...c,score:[...c.codes].filter(x=>!covered.has(x)).length})).filter(c=>c.score>0).sort((a,b)=>b.score-a.score||a.bytes-b.bytes||a.file.localeCompare(b.file));
  const best=ranked[0];if(!best)break;
  selected.push(best.file);bytes+=best.bytes;for(const c of best.codes)covered.add(c);
 }
 if(!selected.length)throw Error('No matching Huninn startup subset in build');
 const markup=['<link rel="preload" as="style" href="'+base+cssFile+'" crossorigin="anonymous" data-font-preload="css">',...selected.map(file=>'<link rel="preload" as="font" type="font/woff2" href="'+base+file+'" crossorigin="anonymous" fetchpriority="low" data-font-preload="subset">')].join('\n');
 return {markup,files:selected,bytes,covered:covered.size};
}
