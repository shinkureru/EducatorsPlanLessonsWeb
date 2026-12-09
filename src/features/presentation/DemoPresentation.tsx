import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {useConfirm,deletion} from '../../Confirmation';
import {createDemoDeck,changeDemoDeck,MAX_SLIDES,TITLE_LIMIT,POINT_LIMIT} from './demoDeck.mjs';
type Deck=ReturnType<typeof createDemoDeck>;
type Slide=Deck['slides'][number];
type Command=Parameters<typeof changeDemoDeck>[1];
// Wide keyboard-only desktops may report pointer:none. Coarse/touch-only tablets remain read-only.
const desktopQuery='(min-width: 901px) and (pointer: fine), (min-width: 901px) and (pointer: none)';
const isDesktop=()=>matchMedia(desktopQuery).matches&&(!matchMedia('(pointer: none)').matches||navigator.maxTouchPoints===0);
// SVG is a fixed data renderer: text nodes only, never HTML or imported OOXML.
function SlideCanvas({slide,index,full=false}:{slide:Slide;index:number;full?:boolean}){
 const center=slide.layout==='center';
 return <svg role="img" aria-label={'投影片 '+(index+1)+'：'+slide.title} data-layout={slide.layout} viewBox="0 0 1280 720" width="100%" height={full?'100%':undefined} preserveAspectRatio="xMidYMid meet" style={{display:'block'}}><rect width="1280" height="720" rx="8" fill="#f9f8f4"/><rect width="20" height="720" fill="#316c70"/><rect x={center?585:64} y="80" width="110" height="9" rx="4" fill="#316c70"/><g textAnchor={center?'middle':'start'}><text x={center?640:64} y="157" fontSize="46" fontWeight="600" fill="#203641">{slide.title||'未命名投影片'}</text>{slide.points.map((p,i)=>p&&<g key={i}>{!center&&<circle cx="83" cy={252+i*105} r="8" fill="#316c70"/>}<text x={center?640:108} y={266+i*105} fontSize="36" fill="#364957">{p}</text></g>)}</g><path d="M64 640 H1216" stroke="#b7c8c6"/><text x="64" y="680" fontSize="23" fill="#316c70">教學示範 · 16:9</text><text x="1216" y="680" textAnchor="end" fontSize="23" fill="#316c70">{index+1}</text></svg>;
}
function Player({deck,onClose}:{deck:Deck;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null),[index,setIndex]=useState(()=>deck.slides.findIndex(s=>s.id===deck.selected)),[hint,setHint]=useState('');
 const go=(n:number)=>setIndex(Math.max(0,Math.min(deck.slides.length-1,n)));
 useLayoutEffect(()=>{const d=dialog.current;if(!d)return;const origin=document.activeElement instanceof HTMLElement?document.activeElement:null;d.showModal();return()=>{if(d.open)d.close();origin?.focus({preventScroll:true});};},[]);
 useEffect(()=>{const el=stage.current;return()=>{if(el&&document.fullscreenElement===el)void document.exitFullscreen().catch(()=>{});};},[]);
 async function fullscreen(){try{const el=stage.current;if(!el?.requestFullscreen)throw Error('unsupported');await el.requestFullscreen();el.focus({preventScroll:true});setHint('');}catch{setHint('此瀏覽器不支援全螢幕，可繼續視窗內播放。');}}
 return <dialog ref={dialog} className="image-viewer" aria-label="簡報投影" onCancel={e=>{e.preventDefault();e.stopPropagation();if(document.fullscreenElement===stage.current)void document.exitFullscreen().catch(()=>{});else onClose();}} onKeyDown={e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(e.key)||e.target instanceof HTMLSelectElement)return;e.preventDefault();go(e.key==='Home'?0:e.key==='End'?deck.slides.length-1:index+(['ArrowRight','PageDown'].includes(e.key)?1:-1));}}>
 <header className="image-viewer-head"><h2>簡報投影 · 示範資料</h2><button type="button" className="secondary" autoFocus onClick={onClose}>關閉投影</button></header>
 <div className="image-viewer-body" ref={stage} tabIndex={0} data-presentation-stage><SlideCanvas slide={deck.slides[index]} index={index} full/></div>
 <footer className="image-viewer-footer"><div className="lesson-filters"><button type="button" className="secondary" disabled={index===0} onClick={()=>go(index-1)}>上一頁</button><label className="resource-control">頁碼<select aria-label="投影頁碼" value={index} onChange={e=>go(Number(e.target.value))}>{deck.slides.map((s,i)=><option key={s.id} value={i}>{i+1} / {deck.slides.length}</option>)}</select></label><button type="button" className="secondary" disabled={index===deck.slides.length-1} onClick={()=>go(index+1)}>下一頁</button><button type="button" className="secondary" onClick={()=>void fullscreen()}>全螢幕</button></div></footer>{hint&&<p role="status">{hint}</p>}</dialog>;
}
export default function DemoPresentation({active}:{active:boolean}){
 const [deck,setDeck]=useState(createDemoDeck),[desktop,setDesktop]=useState(isDesktop),[playing,setPlaying]=useState(false);
 const ask=useConfirm(),activeRef=useRef(active);activeRef.current=active;
 useEffect(()=>{const m=matchMedia(desktopQuery),sync=()=>setDesktop(isDesktop());m.addEventListener('change',sync);sync();return()=>m.removeEventListener('change',sync);},[]);
 useEffect(()=>{if(!active)setPlaying(false);},[active]);
 const edit=desktop&&active,index=deck.slides.findIndex(s=>s.id===deck.selected),slide=deck.slides[index];
 const change=(command:Command)=>setDeck(d=>changeDemoDeck(d,command,activeRef.current&&isDesktop()));
 async function remove(){const id=slide.id;if(await ask(deletion('刪除此示範投影片？'))&&activeRef.current&&isDesktop())change({type:'remove',id});}
 if(!active)return null;
 return <section className="glass-section" data-demo-presentation="demo-presentation-v1" aria-label="簡報工作區"><div className="section-heading"><h2>校園公共空間 · 教學示範</h2><span>16:9 · {deck.slides.length} 頁</span></div>
 <div className="lesson-actions"><button type="button" className="primary" onClick={()=>setPlaying(true)}>開始投影</button><button type="button" className="secondary" disabled={index===0} onClick={()=>change({type:'select',id:deck.slides[index-1].id})}>上一頁</button><label className="resource-control">投影片<select aria-label="選擇投影片" value={slide.id} onChange={e=>change({type:'select',id:Number(e.target.value)})}>{deck.slides.map((s,i)=><option key={s.id} value={s.id}>{i+1}. {s.title||'未命名'}</option>)}</select></label><button type="button" className="secondary" disabled={index===deck.slides.length-1} onClick={()=>change({type:'select',id:deck.slides[index+1].id})}>下一頁</button></div>
 <div data-presentation-layout style={edit?{display:'grid',gridTemplateColumns:'minmax(88px,132px) minmax(0,1fr)',gap:12,alignItems:'start'}:undefined}>
 {edit&&<nav aria-label="投影片縮圖" style={{display:'grid',gap:6,minWidth:0}}>{deck.slides.map((s,i)=><button type="button" key={s.id} className="secondary" aria-label={'前往投影片 '+(i+1)} aria-current={s.id===slide.id?'page':undefined} onClick={()=>change({type:'select',id:s.id})} style={{display:'grid',padding:4,minWidth:0,outline:s.id===slide.id?'2px solid var(--accent)':undefined}}><SlideCanvas slide={s} index={i}/><span>{i+1}</span></button>)}</nav>}
 <div style={{minWidth:0}}><div data-edit-canvas><SlideCanvas slide={slide} index={index}/></div>
 {edit?<fieldset className="lesson-fields" aria-label="桌面投影片編輯"><div className="lesson-actions"><button type="button" className="secondary" disabled={deck.slides.length>=MAX_SLIDES} onClick={()=>change({type:'add'})}>新增投影片</button><button type="button" className="secondary" disabled={index===0} onClick={()=>change({type:'move',id:slide.id,direction:-1})}>前移</button><button type="button" className="secondary" disabled={index===deck.slides.length-1} onClick={()=>change({type:'move',id:slide.id,direction:1})}>後移</button><button type="button" className="secondary danger" disabled={deck.slides.length===1} onClick={()=>void remove()}>刪除投影片</button></div><div className="lesson-meta"><label className="resource-control">版型<select aria-label="投影片版型" value={slide.layout} onChange={e=>change({type:'layout',id:slide.id,value:e.target.value==='center'?'center':'points'})}><option value="points">條列重點</option><option value="center">置中敘述</option></select></label>{[slide.title,...slide.points].map((value,i)=><label className="resource-control" key={i}>{i===0?'投影片標題':'重點 '+i}<input aria-label={i===0?'投影片標題':'重點 '+i} maxLength={i===0?TITLE_LIMIT:POINT_LIMIT} value={value} onChange={e=>change({type:'text',id:slide.id,field:i,value:e.target.value})}/></label>)}</div></fieldset>:<p className="small-note">目前裝置僅閱讀與投影；請使用桌面裝置編輯。</p>}</div></div>
 <p className="small-note">原生文字試作 · 重新整理即重置。不支援 PPTX 匯入／匯出，請勿輸入私人資料。</p>{playing&&<Player deck={deck} onClose={()=>setPlaying(false)}/>}</section>;
}
