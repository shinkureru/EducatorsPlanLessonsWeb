import {useEffect,useLayoutEffect,useRef,useState,useId} from 'react';
import {ChevronLeft,ChevronRight,Maximize,Minimize,Presentation,X,RefreshCw} from 'lucide-react';
import {startSyntheticReader} from './syntheticReaderSession.mjs';
import './synthetic-reader.css';
type Config={rendererUrl:string;fixture:'zh-teaching'|'zh-teaching-4x3'|'candidate-wide'|'candidate-classic'|'candidate-long-wide'|'candidate-long-classic';sha256:string};
type View={phase:'loading'|'ready'|'error';index:number;count:number;pending:boolean;fits:boolean;geometry:{viewport:{width:number;height:number};slide:{width:number;height:number}}|null};
const initial:View={phase:'loading',index:0,count:0,pending:false,fits:false,geometry:null};
// Deliberately not imported by the production application. Only the local synthetic QA entry uses it.
export default function SyntheticPresentationReader({config,onClose}:{config:Config;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),surface=useRef<HTMLElement>(null),host=useRef<HTMLDivElement>(null),session=useRef<ReturnType<typeof startSyntheticReader>|null>(null),title=useId();
 const [view,setView]=useState<View>(initial),[attempt,setAttempt]=useState(0),[full,setFull]=useState(false),[hint,setHint]=useState('');
 useLayoutEffect(()=>{const d=dialog.current;if(!d)return;d.showModal();return()=>{if(d.open)d.close();};},[]);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  setHint('');const s=startSyntheticReader(el,config,setView);session.current=s;
  return()=>{session.current=null;s.dispose();};
 },[config.rendererUrl,config.fixture,config.sha256,attempt]);
 useEffect(()=>{
  const el=surface.current;const change=()=>setFull(document.fullscreenElement===el);
  document.addEventListener('fullscreenchange',change);return()=>{document.removeEventListener('fullscreenchange',change);if(el&&document.fullscreenElement===el)void document.exitFullscreen().catch(()=>{});};
 },[]);
 const navigate=(index:number)=>session.current?.navigate(index);
 const toggle=async()=>{const el=surface.current;if(!el)return;try{if(document.fullscreenElement===el)await document.exitFullscreen();else if(el.requestFullscreen)await el.requestFullscreen();else throw Error('unsupported');}catch{setHint('此瀏覽器不支援全螢幕，仍可在視窗內播放。');}};
 const ready=view.phase==='ready';
 return <dialog className="synthetic-reader" data-ratio={['zh-teaching','candidate-wide','candidate-long-wide'].includes(config.fixture)?'wide':'classic'} ref={dialog} aria-labelledby={title} onCancel={e=>{e.preventDefault();e.stopPropagation();onClose();}} onKeyDown={e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(full)void toggle();else onClose();}else if(!((e.target as HTMLElement).closest('button,input,select,textarea,a,[contenteditable]'))&&['ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key)){e.preventDefault();navigate(view.index+(['ArrowRight','PageDown'].includes(e.key)?1:-1));}}}>
 <section ref={surface} className="synthetic-reader-surface" aria-label="簡報播放區">
 <header className="synthetic-reader-head"><Presentation size={20}/><div><h2 id={title}>合成教學簡報</h2><small>唯讀預覽 · 安全驗收</small></div><button type="button" autoFocus aria-label="關閉簡報" onClick={onClose}><X size={20}/></button></header>
 <div className="synthetic-reader-stage" data-phase={view.phase} data-pending={String(view.pending)} data-fits={String(view.fits)} data-geometry={view.geometry?JSON.stringify(view.geometry):undefined} ref={host} tabIndex={0} aria-busy={view.phase==='loading'}/>
 {view.phase==='loading'&&<p className="synthetic-reader-notice" role="status">準備簡報中…</p>}
 {view.phase==='error'&&<div className="synthetic-reader-notice" role="alert"><p>無法安全載入簡報。可關閉閱讀器，或重試合成樣本。</p><button type="button" onClick={()=>setAttempt(n=>n+1)}><RefreshCw size={16}/>重試</button></div>}
 <footer className="synthetic-reader-controls"><button type="button" aria-label="上一頁" disabled={!ready||view.pending||view.index===0} onClick={()=>navigate(view.index-1)}><ChevronLeft size={20}/><span>上一頁</span></button><span className="synthetic-reader-page" aria-live="polite">{ready?(view.index+1)+' / '+view.count:'—'}</span><button type="button" aria-label="下一頁" disabled={!ready||view.pending||view.index===view.count-1} onClick={()=>navigate(view.index+1)}><span>下一頁</span><ChevronRight size={20}/></button><button type="button" aria-label={full?'退出全螢幕':'全螢幕'} aria-pressed={full} disabled={!ready} onClick={()=>void toggle()}>{full?<Minimize size={19}/>:<Maximize size={19}/>}</button></footer>
 {hint&&<p className="synthetic-reader-hint" role="status">{hint}</p>}
 </section></dialog>;
}
