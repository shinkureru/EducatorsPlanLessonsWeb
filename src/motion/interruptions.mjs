// A single set of global listeners for all live WAAPI interaction animations.
const input=['pointerdown','keydown','wheel','touchmove'];
const geometry=['resize','blur'];
/**
 * @param {{document:EventTarget,window:EventTarget,media:EventTarget}} targets
 * @param {()=>void} cancel
 */
export function createInterruptionScope(targets,cancel){
 let active=false;
 const interrupt=()=>cancel();
 return {
  start(){
   if(active)return;active=true;
   for(const event of input)targets.document.addEventListener(event,interrupt,{capture:true,passive:true});
   for(const event of geometry)targets.window.addEventListener(event,interrupt);
   targets.document.addEventListener('visibilitychange',interrupt);
   targets.media.addEventListener('change',interrupt);
  },
  stop(){
   if(!active)return;active=false;
   for(const event of input)targets.document.removeEventListener(event,interrupt,true);
   for(const event of geometry)targets.window.removeEventListener(event,interrupt);
   targets.document.removeEventListener('visibilitychange',interrupt);
   targets.media.removeEventListener('change',interrupt);
  }
 };
}
