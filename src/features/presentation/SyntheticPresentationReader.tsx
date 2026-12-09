import {useEffect,useLayoutEffect,useRef,useState,useId} from 'react';
import {ChevronLeft,ChevronRight,Maximize,Minimize,Presentation,X,RefreshCw} from 'lucide-react';
import {startSyntheticReader} from './syntheticReaderSession.mjs';
import './synthetic-reader.css';
type Config={rendererUrl:string;fixture:'zh-teaching'|'zh-teaching-4x3'|'candidate-wide'|'candidate-classic'|'candidate-long-wide'|'candidate-long-classic';sha256:string};
type View={phase:'loading'|'ready'|'error';index:number;count:number;pending:boolean;fits:boolean;geometry:{viewport:{width:number;height:number};slide:{width:number;height:number}}|null};
const initial:View={phase:'loading',index:0,count:0,pending:false,fits:false,geometry:null};
// Deliberately not imported by the production application. Only the local synthetic QA entry uses it.
export default function SyntheticPresentationReader({config,onClose}:{config:Config;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),surface=useRef<HTMLElement>(null),host=useRef<HTMLDivElement>(null),session=useRef<ReturnType<typeof startSyntheticReader>|null>(null),title=useId(),pickerId=useId(),pageButton=useRef<HTMLButtonElement>(null),pageMenu=useRef<HTMLDivElement>(null);
 const [view,setView]=useState<View>(initial),[attempt,setAttempt]=useState(0),[full,setFull]=useState(false),[hint,setHint]=useState(''),[picker,setPicker]=useState(false);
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
 const closePicker=(restore=true)=>{setPicker(false);if(restore)pageButton.current?.focus({preventScroll:true});};
 useLayoutEffect(()=>{if(picker)pageMenu.current?.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus({preventScroll:true});},[picker]);
 useEffect(()=>{if(view.phase!=='ready')setPicker(false);},[view.phase]);
 const choosePage=(index:number)=>{if(view.phase!=='ready'||view.pending)return;closePicker();navigate(index);};
 const toggle=async()=>{const el=surface.current;if(!el)return;try{if(document.fullscreenElement===el)await document.exitFullscreen();else if(el.requestFullscreen)await el.requestFullscreen();else throw Error('unsupported');}catch{setHint('此瀏覽器不支援全螢幕，仍可在視窗內播放。');}};
 const ready=view.phase==='ready';
 return <dialog className="synthetic-reader" data-ratio={['zh-teaching','candidate-wide','candidate-long-wide'].includes(config.fixture)?'wide':'classic'} ref={dialog} aria-labelledby={title} onCancel={e=>{e.preventDefault();e.stopPropagation();if(picker)closePicker();else onClose();}} onKeyDown={e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(picker)closePicker();else if(full)void toggle();else onClose();}else if(!picker&&!((e.target as HTMLElement).closest('button,input,select,textarea,a,[contenteditable]'))&&['ArrowRight','ArrowLeft','PageDown','PageUp','Home','End'].includes(e.key)){e.preventDefault();navigate(e.key==='Home'?0:e.key==='End'?view.count-1:view.index+(['ArrowRight','PageDown'].includes(e.key)?1:-1));}}}>
 <section ref={surface} className="synthetic-reader-surface" aria-label="簡報播放區">
 <header className="synthetic-reader-head"><Presentation size={20}/><div><h2 id={title}>合成教學簡報</h2><small>唯讀預覽 · 安全驗收</small></div><button type="button" autoFocus aria-label="關閉簡報" onClick={onClose}><X size={20}/></button></header>
 <div className="synthetic-reader-stage" data-phase={view.phase} data-pending={String(view.pending)} data-fits={String(view.fits)} data-geometry={view.geometry?JSON.stringify(view.geometry):undefined} ref={host} tabIndex={0} aria-busy={view.phase==='loading'}/>
 {view.phase==='loading'&&<p className="synthetic-reader-notice" role="status">準備簡報中…</p>}
 {view.phase==='error'&&<div className="synthetic-reader-notice" role="alert"><p>無法安全載入簡報。可關閉閱讀器，或重試合成樣本。</p><button type="button" onClick={()=>setAttempt(n=>n+1)}><RefreshCw size={16}/>重試</button></div>}
 <footer className="synthetic-reader-controls"><button type="button" aria-label="上一頁" disabled={!ready||view.pending||view.index===0} onClick={()=>navigate(view.index-1)}><ChevronLeft size={20}/><span>上一頁</span></button><button type="button" className="synthetic-reader-page" ref={pageButton} aria-label="跳至指定頁面" aria-expanded={picker} aria-controls={picker?pickerId:undefined} disabled={!ready} aria-disabled={view.pending||undefined} onClick={()=>{if(!view.pending){if(picker)closePicker();else setPicker(true);}}}><span aria-live="polite">{ready?(view.index+1)+' / '+view.count:'—'}</span></button><button type="button" aria-label="下一頁" disabled={!ready||view.pending||view.index===view.count-1} onClick={()=>navigate(view.index+1)}><span>下一頁</span><ChevronRight size={20}/></button><button type="button" aria-label={full?'退出全螢幕':'全螢幕'} aria-pressed={full} disabled={!ready} onClick={()=>void toggle()}>{full?<Minimize size={19}/>:<Maximize size={19}/>}</button></footer>
 {picker&&ready&&<div className="synthetic-reader-picker-shade" onPointerDown={e=>{if(e.target===e.currentTarget)closePicker();}}><div ref={pageMenu} id={pickerId} className="synthetic-reader-picker" role="group" aria-label="選擇投影片頁面" onBlur={e=>{const next=e.relatedTarget as Node|null;if(next&&!e.currentTarget.contains(next)&&next!==pageButton.current)closePicker(false);}}><div className="synthetic-reader-picker-head"><strong>跳至頁面</strong><button type="button" aria-label="關閉頁碼導覽" onClick={()=>closePicker()}><X size={18}/></button></div><div className="synthetic-reader-picker-grid">{Array.from({length:view.count},(_,index)=><button key={index} type="button" aria-label={'跳至第 '+(index+1)+' 頁'} aria-current={index===view.index?'page':undefined} disabled={view.pending} onClick={()=>choosePage(index)}>{index+1}</button>)}</div></div></div>}
 {hint&&<p className="synthetic-reader-hint" role="status">{hint}</p>}
 </section></dialog>;
}
