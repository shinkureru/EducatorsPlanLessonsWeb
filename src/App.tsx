import {memo,lazy,Suspense,useCallback,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import type {CSSProperties,PointerEvent,KeyboardEvent} from 'react';
import ChunkBoundary from './ChunkBoundary';
import {Skeleton} from './LoadingFeedback';
import {publicDemo,staging} from './demoMode';
const StagingMetrics=lazy(()=>import('./StagingMetrics'));
import {NavLink,Route,Routes,useNavigate,useLocation,Navigate} from 'react-router-dom';
import {BookOpen,LayoutGrid,CalendarDays,FolderOpen,Film,FileText,Lightbulb,LibraryBig,Settings,Sun,Moon,PanelLeftClose,PanelLeftOpen,PanelRightClose,PanelRightOpen,Plus,ArrowUpRight,CheckCircle2,AlertCircle,Info,Menu,X,Layers3,Clock3} from 'lucide-react';
const loadNote=()=>import('./CloudNote');const CloudNote=lazy(loadNote);
const BackupPanel=lazy(()=>import('./BackupPanel'));
const loadLessons=()=>import('./LessonLibrary');const LessonLibrary=lazy(loadLessons);
const loadResources=()=>import('./ResourceLibrary');const ResourceLibrary=lazy(loadResources);
const loadPlanner=()=>import('./Planner');const Planner=lazy(loadPlanner);
const warmed=new Set<string>();function warmRoute(path:string){const key=path==='/'?'home':path==='/lessons'?'lesson':['/resources','/films'].includes(path)?'resource':path==='/settings'?'settings':'planner';if(key==='settings'||warmed.has(key))return;const c=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;if(c?.saveData||['slow-2g','2g'].includes(c?.effectiveType||''))return;warmed.add(key);const load=key==='home'?loadNote:key==='lesson'?loadLessons:key==='resource'?loadResources:loadPlanner;void load().catch(()=>warmed.delete(key));}
import {plannerPages} from './plannerApi';
import ConnectionBanner from './ConnectionBanner';
import {useCloudStatus} from './useCloudStatus';
import {clamp} from './lib/policy.mjs';

const pages=[
 {path:'/',label:'工作總覽',en:'Overview',Icon:LayoutGrid,desc:'今日備課與課程靈感'},
 {path:'/lessons',label:'教案規劃',en:'Lessons',Icon:BookOpen,desc:'整理教學目標與課堂流程'},
 {path:'/calendar',label:'課程行事曆',en:'Schedule',Icon:CalendarDays,desc:'規劃每週與單元進度'},
 {path:'/resources',label:'教材資源庫',en:'Resources',Icon:FolderOpen,desc:'收藏教材、參考資料與附件'},
 {path:'/films',label:'影片與作文',en:'Film & writing',Icon:Film,desc:'短片主題、引導提問與作文題目'},
 {path:'/worksheets',label:'學習單與活動',en:'Worksheets',Icon:FileText,desc:'課堂任務、學習單與活動設計'},
 {path:'/ideas',label:'靈感與提示詞',en:'Ideas',Icon:Lightbulb,desc:'收藏備課靈感及 GPT 提示詞'},
 {path:'/templates',label:'教案範本',en:'Templates',Icon:LibraryBig,desc:'建立可重複使用的教學結構'},
 {path:'/reflection',label:'教學反思',en:'Reflection',Icon:Layers3,desc:'課後調整與教學心得（不含學生個資）'},
 {path:'/settings',label:'工作台設定',en:'Settings',Icon:Settings,desc:'外觀、資料及安全設定'}
];
const narrowQuery='(max-width: 1150px)';
const subscribeNarrow=(cb:()=>void)=>{const m=window.matchMedia(narrowQuery);m.addEventListener('change',cb);return()=>m.removeEventListener('change',cb);};
const getNarrow=()=>window.matchMedia(narrowQuery).matches;
const MemoNote=memo(CloudNote),MemoLessons=memo(LessonLibrary),MemoResources=memo(ResourceLibrary),MemoPlanner=memo(Planner),MemoBackup=memo(BackupPanel);
const waitView=<Skeleton variant="workspace" label="載入工作區…"/>;
function readPref(key:string,fallback:string){try{return localStorage.getItem(key)||fallback;}catch{return fallback;}}
function writePref(key:string,value:string){try{localStorage.setItem(key,value);}catch{/* appearance remains in memory */}}
export default function App(){
 const cloud=useCloudStatus();
 const [theme,setTheme]=useState(()=>readPref('lesson-theme','light')==='dark'?'dark':'light');
 const [left,setLeft]=useState(()=>clamp(Number(readPref('lesson-left','232'))||232,184,310));
 const [right,setRight]=useState(()=>clamp(Number(readPref('lesson-right','290'))||290,240,380));
 const [collapsed,setCollapsed]=useState(false),[hideRight,setHideRight]=useState(false),[mobileOpen,setMobileOpen]=useState(false);
 const narrow=useSyncExternalStore(subscribeNarrow,getNarrow);
 const [focusOpen,setFocusOpen]=useState(false),[focusVisited,setFocusVisited]=useState(!narrow);
 const focusVisible=narrow?focusOpen:!hideRight;
 const [toast,setToast]=useState('');const [toastKind,setToastKind]=useState<'success'|'error'|'info'>('success');const toastTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const location=useLocation(),navigate=useNavigate();const page=pages.find(p=>p.path===location.pathname)||pages[0];
 const [visited,setVisited]=useState(()=>new Set([page.path]));
 const seen=(path:string)=>path===page.path||visited.has(path);
 useEffect(()=>{setVisited(old=>old.has(page.path)?old:new Set([...old,page.path]));},[page.path]);
 useEffect(()=>{if(focusVisible)setFocusVisited(true);},[focusVisible]);
 useEffect(()=>{if(!narrow)setFocusOpen(false);},[narrow]);
 useEffect(()=>{const m=window.matchMedia('(max-width: 900px)');const close=()=>{if(!m.matches)setMobileOpen(false);};m.addEventListener('change',close);return()=>m.removeEventListener('change',close);},[]);
 useEffect(()=>{if(!mobileOpen&&!focusOpen)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';const close=(e:globalThis.KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){setMobileOpen(false);setFocusOpen(false);}};window.addEventListener('keydown',close);return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',close);};},[mobileOpen,focusOpen]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;writePref('lesson-theme',theme);},[theme]);
 useEffect(()=>{writePref('lesson-left',String(left));writePref('lesson-right',String(right));},[left,right]);
 useEffect(()=>()=>clearTimeout(toastTimer.current),[]);
 const notify=useCallback((msg:string,kind:'success'|'error'|'info'='success')=>{window.dispatchEvent(new CustomEvent('lesson:notice',{detail:{msg,kind}}));setToastKind(kind);setToast(msg);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),3200);},[]);
 function resize(e:PointerEvent<HTMLDivElement>,side:'left'|'right'){if(e.button!==0)return;const el=e.currentTarget;el.setPointerCapture(e.pointerId);const start=e.clientX,base=side==='left'?left:right;const move=(ev:globalThis.PointerEvent)=>{const delta=ev.clientX-start;side==='left'?setLeft(clamp(base+delta,184,310)):setRight(clamp(base-delta,240,380));};const end=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);el.removeEventListener('lostpointercapture',end);};el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end);}
 function keyboard(e:KeyboardEvent<HTMLDivElement>,side:'left'|'right'){if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const d=e.key==='ArrowRight'?12:-12;side==='left'?setLeft(v=>clamp(v+d,184,310)):setRight(v=>clamp(v-d,240,380));}
 const mobileLinks=[{...pages[0],short:'總覽'},{...pages[1],short:'教案'},{...pages[2],short:'課程'},{...pages[3],short:'教材'}];
 const toggleTheme=()=>setTheme(t=>t==='dark'?'light':'dark');
 return <div className={'workspace '+(collapsed?'collapsed ':'')+(hideRight?'hide-right':'')} style={{'--left':(collapsed?72:left)+'px','--right':right+'px'} as CSSProperties}>
 <aside className={'sidebar '+(mobileOpen?'mobile-open':'')}>
 <div className="brand"><span className="brand-mark"><Layers3 size={21}/></span><div className="brand-name">Lesson Studio<small>教師備課工作台</small></div><button className="icon desktop-toggle" aria-label={collapsed?'展開導覽':'收合導覽'} onClick={()=>setCollapsed(!collapsed)}>{collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button><button className="icon mobile-close" aria-label="關閉導覽" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
 <div className="nav-scroll"><div className="nav-label">Workspace</div><nav aria-label="主選單">{pages.slice(0,6).map(({path,label,Icon})=><NavLink key={path} to={path} end={path==='/'} title={label} onPointerEnter={()=>warmRoute(path)} onFocus={()=>warmRoute(path)} onClick={()=>setMobileOpen(false)}><Icon size={18}/><span>{label}</span></NavLink>)}</nav><div className="nav-label">Collection</div><nav aria-label="收藏與整理">{pages.slice(6,9).map(({path,label,Icon})=><NavLink key={path} to={path} title={label} onPointerEnter={()=>warmRoute(path)} onFocus={()=>warmRoute(path)} onClick={()=>setMobileOpen(false)}><Icon size={18}/><span>{label}</span></NavLink>)}</nav></div>
 <div className="sidebar-bottom"><NavLink to="/settings" title="設定" onClick={()=>setMobileOpen(false)}><Settings size={18}/><span>工作台設定</span></NavLink><button className="theme-btn" onClick={toggleTheme} title="切換主題">{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}<span>{theme==='dark'?'明亮模式':'深色模式'}</span></button><div className="account"><span className="avatar">L</span><div>{cloud.label}<small>{cloud.detail}</small></div></div></div></aside>
 {mobileOpen&&<button className="scrim" aria-label="關閉導覽" onClick={()=>setMobileOpen(false)}/>}
 {!collapsed&&<div className="resizer left-resizer" tabIndex={0} role="separator" aria-label="調整左欄寬度" aria-orientation="vertical" aria-valuemin={184} aria-valuemax={310} aria-valuenow={left} onPointerDown={e=>resize(e,'left')} onKeyDown={e=>keyboard(e,'left')}/>}
 <main className="main" data-route={page.path}><header className="topbar"><div className="breadcrumb"><button className="icon mobile-menu" onClick={()=>{setFocusOpen(false);setMobileOpen(true);}} aria-label="開啟導覽"><Menu size={20}/></button><span>Workspace</span><span>/</span><span>{page.en}</span></div><div className="top-actions"><span className="mode-pill"><span className="dot"/> {cloud.label}</span><button className="icon" onClick={toggleTheme} aria-label="切換明暗主題">{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button><button className="icon right-toggle" onClick={()=>{if(narrow){setMobileOpen(false);setFocusOpen(v=>!v);}else setHideRight(v=>!v);}} aria-expanded={focusVisible} aria-label="切換快速筆記">{!focusVisible?<PanelRightOpen size={18}/>:<PanelRightClose size={18}/>}</button></div></header>
 <div className="content"><ConnectionBanner/>{staging&&<div className="demo-banner staging-banner" role="note">獨立雲端測試站 · 資料會保留，僅限虛構測試資料。</div>}{publicDemo&&<div className="demo-banner" role="note">開發測試站 · 僅使用示範資料，重新整理即重置。請勿輸入私人資料。</div>}<div className="page-heading"><div><div className="eyebrow">LESSON STUDIO / {page.en.toUpperCase()}</div><h1>{page.label}</h1><p>{page.desc}</p></div>{page.path==='/'&&<button className="primary" onClick={()=>navigate('/lessons')}><Plus size={18}/>開始備課</button>}</div>
 <Routes><Route path="/" element={<><div className="hero"><div className="hero-text"><span className="eyebrow">YOUR TEACHING SPACE</span><h2>把靈感，變成一堂好課。</h2><p>整理教材、安排課程，將零散的想法慢慢累積成自己的教學資源。</p><button className="secondary" onClick={()=>navigate('/films')}>探索影片與作文 <ArrowUpRight size={15}/></button></div><div className="hero-art" aria-hidden="true"><span/><span/><span/></div></div><div className="section-heading"><h2>快速開始</h2><span>常用備課功能</span></div><div className="quick-grid">{[pages[1],pages[2],pages[3],pages[4],pages[5],pages[6]].map(p=><button className="quick-card" key={p.path} onPointerEnter={()=>warmRoute(p.path)} onFocus={()=>warmRoute(p.path)} onClick={()=>navigate(p.path)}><span className="quick-icon"><p.Icon size={22}/></span><span>{p.label}<small>{p.desc}</small></span><ArrowUpRight size={16} className="quick-arrow"/></button>)}</div><div className="section-heading"><h2>隨手記</h2><span>備課靈感與待辦</span></div></>}/>
 <Route path="/lessons" element={null}/><Route path="/resources" element={null}/><Route path="/films" element={null}/>
 {plannerPages.map(p=><Route key={p.path} path={p.path} element={null}/>)}
 <Route path="/settings" element={<div className="settings"><h2>外觀</h2><button className="secondary" onClick={toggleTheme}>切換{theme==='dark'?'明亮':'深色'}模式</button><h2>版面</h2><button className="secondary" onClick={()=>{setLeft(232);setRight(290);setCollapsed(false);setHideRight(false);notify('已恢復預設版面');}}>恢復預設欄寬</button><h2>資料與登入</h2><p>{cloud.detail}。教案、教材、附件與筆記可於登入後跨裝置使用。請勿輸入學生個資。</p>{staging&&<ChunkBoundary><Suspense fallback={waitView}><StagingMetrics/></Suspense></ChunkBoundary>}</div>}/>
 <Route path="*" element={<Navigate to="/" replace/>}/></Routes>
 {seen('/')&&<div hidden={page.path!=='/'}><ChunkBoundary><Suspense fallback={waitView}><MemoNote slot="home" label="備課隨手記" active={page.path==='/'} notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/settings')&&<div hidden={page.path!=='/settings'}><ChunkBoundary><Suspense fallback={waitView}><MemoBackup active={page.path==='/settings'} notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/lessons')&&<div hidden={page.path!=='/lessons'}><ChunkBoundary><Suspense fallback={waitView}><MemoLessons active={page.path==='/lessons'} notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/resources')&&<div hidden={page.path!=='/resources'}><ChunkBoundary><Suspense fallback={waitView}><MemoResources active={page.path==='/resources'} kind="material" notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/films')&&<div hidden={page.path!=='/films'}><ChunkBoundary><Suspense fallback={waitView}><MemoResources active={page.path==='/films'} kind="film" notify={notify}/></Suspense></ChunkBoundary></div>}
 {plannerPages.filter(p=>seen(p.path)).map(p=><div key={p.kind} hidden={page.path!==p.path}><ChunkBoundary><Suspense fallback={waitView}><MemoPlanner kind={p.kind} active={page.path===p.path} notify={notify}/></Suspense></ChunkBoundary></div>)}</div></main>
 {narrow&&focusOpen&&<button className="focus-scrim" aria-label="關閉快速筆記" onClick={()=>setFocusOpen(false)}/>}<div className="resizer right-resizer" hidden={narrow||hideRight} tabIndex={0} role="separator" aria-label="調整右欄寬度" aria-orientation="vertical" aria-valuemin={240} aria-valuemax={380} aria-valuenow={right} onPointerDown={e=>resize(e,'right')} onKeyDown={e=>keyboard(e,'right')}/><aside className={"right-panel "+(narrow?"focus-drawer":"")} hidden={!focusVisible}><div className="focus-drawer-header"><span>快速筆記</span><button className="icon" aria-label="關閉快速筆記面板" onClick={()=>setFocusOpen(false)}><X size={20}/></button></div><div className="eyebrow">FOCUS / NOTES</div><h2>備課小幫手</h2><p>把今天想完成的事情集中在這裡。</p><div className="focus-card"><span className="eyebrow">LESSON PLANNING</span><h3>教案工作區</h3><p>查看已儲存的教案，或開始規劃新課程。</p><button className="secondary" onClick={()=>navigate('/lessons')}>前往教案 <ArrowUpRight size={15}/></button></div><div className="section-heading"><h3>快速筆記</h3></div>{(focusVisible||focusVisited)&&<ChunkBoundary><Suspense fallback={waitView}><MemoNote slot="focus" label="快速筆記" active={focusVisible} notify={notify}/></Suspense></ChunkBoundary>}</aside>
 <nav className="mobile-tabbar" aria-label="手機快速導覽">{mobileLinks.map(p=><NavLink key={p.path} to={p.path} end={p.path==='/'} onPointerEnter={()=>warmRoute(p.path)} onFocus={()=>warmRoute(p.path)} onClick={()=>{setMobileOpen(false);setFocusOpen(false);}}><p.Icon size={21}/><span>{p.short}</span></NavLink>)}<button type="button" aria-label="更多功能" aria-expanded={mobileOpen} className={!mobileLinks.some(p=>p.path===page.path)?'active':''} onClick={()=>{setFocusOpen(false);setMobileOpen(v=>!v);}}><Menu size={21}/><span>更多</span></button></nav>
 {toast&&<div role={toastKind==='error'?'alert':'status'} className={"toast toast-"+toastKind}>{toastKind==='error'?<AlertCircle size={19}/>:toastKind==='info'?<Info size={19}/>:<CheckCircle2 size={19}/>}{toast}<button className="icon" aria-label="關閉提示" onClick={()=>setToast('')}><X size={16}/></button></div>}</div>;
}
