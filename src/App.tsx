import type {CourseScope} from './plannerApi';
import type {LinkedCreate} from './components/LinkedCreate';
import {memo,lazy,Suspense,useCallback,useEffect,useRef,useState,useLayoutEffect} from 'react';
import type {CSSProperties,PointerEvent,KeyboardEvent,MouseEvent} from 'react';
import {flushSync} from 'react-dom';
import {useNavSpotlight,animatePage,revealTheme,useNavSelection} from './motion';
import ChunkBoundary from './ChunkBoundary';
import {Skeleton} from './LoadingFeedback';
import {publicDemo,staging} from './demoMode';
// 依路由延遲載入各功能，避免首頁下載整站編輯器。
// 僅 Staging 建置保留診斷的延遲載入入口；正式及公開 Demo 不產生此 chunk。
const StagingMetrics=import.meta.env.MODE==='staging'?lazy(()=>import('./StagingMetrics')):null;
const AnalyticsHome=lazy(()=>import('./features/analytics/AnalyticsHome'));
const LibrarySearch=lazy(()=>import('./LibrarySearch'));
import {Link,Route,Routes,useNavigate,useLocation,Navigate} from 'react-router-dom';
import {BookOpen,LayoutGrid,CalendarDays,Settings,Sun,Moon,PanelLeftClose,PanelLeftOpen,CheckCircle2,AlertCircle,Info,Menu,X,StickyNote} from 'lucide-react';
const loadNote=()=>import('./CloudNote');const CloudNote=lazy(loadNote);
const BackupPanel=lazy(()=>import('./BackupPanel'));
const CategorySettings=lazy(()=>import('./features/settings/CategorySettings'));
const loadLessons=()=>import('./LessonLibrary');const LessonLibrary=lazy(loadLessons);
const loadResources=()=>import('./ResourceLibrary');const ResourceLibrary=lazy(loadResources);
const loadPlanner=()=>import('./Planner');const Planner=lazy(loadPlanner);
const warmed=new Set<string>();function warmRoute(path:string){const key=path==='/notes'?'home':path==='/lessons'?'lesson':['/resources','/films','/presentations'].includes(path)?'resource':path==='/settings'?'settings':'planner';if(path==='/'||path==='/library'||key==='settings'||warmed.has(key))return;const c=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;if(c?.saveData||['slow-2g','2g'].includes(c?.effectiveType||''))return;warmed.add(key);const load=key==='home'?loadNote:key==='lesson'?loadLessons:key==='resource'?loadResources:loadPlanner;void load().catch(()=>warmed.delete(key));}
import {plannerPages} from './features/planner/pages';
import ConnectionBanner from './ConnectionBanner';
import {useCloudStatus} from './useCloudStatus';
import {clamp} from './lib/policy.mjs';

// 導覽與頁面標題的共用來源；簡報庫沿用教材元件，不建立另一套資料。
const pages=[
 {path:'/',label:'備課分析',en:'Insights',desc:'掌握累積內容、準備方向與值得補充的素材'},
 {path:'/lessons',label:'我的課程',en:'Lessons',desc:'建立課程，從備課到上課、課後整理'},
 {path:'/calendar',label:'課程行事曆',en:'Schedule',desc:'依日期安排授課與查看進度'},
 {path:'/resources',label:'教材資源庫',en:'Resources',desc:'收藏教材、參考資料與附件'},
 {path:'/films',label:'影片與作文',en:'Film & writing',desc:'短片主題、引導提問與作文題目'},
 {path:'/worksheets',label:'學習單與活動',en:'Worksheets',desc:'課堂任務、學習單與活動設計'},
 {path:'/ideas',label:'靈感與提示詞',en:'Ideas',desc:'收藏備課靈感及 GPT 提示詞'},
 {path:'/templates',label:'教案範本',en:'Templates',desc:'建立可重複使用的教學結構'},
 {path:'/reflection',label:'教學反思',en:'Reflection',desc:'課後調整與教學心得（不含學生個資）'},
 {path:'/notes',label:'筆記庫',en:'Notes',desc:'集中隨手記、快速筆記與備課想法'},
 {path:'/settings',label:'工作台設定',en:'Settings',desc:'外觀、資料及安全設定'},
 {path:'/presentations',label:'簡報資產庫',en:'Presentations',desc:'整理 PowerPoint 原檔、雲端簡報連結與課程教材'},
 {path:'/library',label:'舊素材管理',en:'Library',desc:'保留既有素材、簡報及紀錄，僅在需要時管理'}
];
// 四個日常任務直接導覽；舊素材歸入設定，保留精確路由、草稿、附件及分析導流。
const corePages=[{...pages[0],Icon:LayoutGrid},{...pages[1],Icon:BookOpen},{...pages[2],Icon:CalendarDays},{...pages[9],Icon:StickyNote}];
const corePath=(path:string)=>path==='/'||path==='/lessons'||path==='/calendar'||path==='/settings'||path==='/notes'?path:'/settings';
// 保留用途分組的原管理入口；IA-3 搜尋另依已授權的各庫 API 讀取分頁摘要。
const libraryGroups=[['教學素材',[11,3,4,5]],['備課筆記',[6,7,9]],['歷史教學紀錄',[8]]] as const;
function LibraryEntry(){return <section className="glass-section" data-material-hub=""><div className="section-heading"><h2>既有素材與紀錄</h2></div>{libraryGroups.map(([title,indices])=><div key={title}><h3>{title}</h3><div className="lesson-filters">{indices.map(i=>{const {path,label}=pages[i];return <Link className="secondary" key={path} to={path} state={{fromLibrary:true}} onPointerEnter={()=>warmRoute(path)} onFocus={()=>warmRoute(path)}>{label}</Link>})}</div></div>)}</section>}

const MemoNote=memo(CloudNote),MemoLessons=memo(LessonLibrary),MemoResources=memo(ResourceLibrary),MemoPlanner=memo(Planner),MemoBackup=memo(BackupPanel);
const waitView=<Skeleton variant="workspace" label="載入工作區…"/>;
// Start the analytical module after the shell font decision, keeping startup bandwidth for the shell.
function AnalyticsEntry({kind,onCategory,onCourse,onTopic,onResource}:{kind:ReturnType<typeof useCloudStatus>['kind'];onCategory:(path:string,category:string)=>void;onCourse:(scope:CourseScope)=>void;onTopic:(path:string,tag:string)=>void;onResource:(id:string)=>void}){
 const [ready,setReady]=useState(()=>['ready','fallback'].includes(document.documentElement.dataset.fontStatus||''));
 useEffect(()=>{if(ready)return;const check=()=>{if(['ready','fallback'].includes(document.documentElement.dataset.fontStatus||''))setReady(true);};const observer=new MutationObserver(check);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-font-status']});check();return()=>observer.disconnect();},[ready]);
 return ready?<ChunkBoundary><Suspense fallback={<Skeleton variant="compact" label="載入備課分析…"/>}><AnalyticsHome kind={kind} onCategory={onCategory} onCourse={onCourse} onTopic={onTopic} onResource={onResource}/></Suspense></ChunkBoundary>:<Skeleton variant="compact" label="載入備課分析…"/>;
}
function readPref(key:string,fallback:string){try{return localStorage.getItem(key)||fallback;}catch{return fallback;}}
function writePref(key:string,value:string){try{localStorage.setItem(key,value);}catch{/* appearance remains in memory */}}
// 工作台外殼：負責路由、導覽、主題與跨頁捷徑，不直接管理教材內容。
export default function App(){
 const cloud=useCloudStatus();
 const [theme,setTheme]=useState(()=>(document.documentElement.dataset.themeBoot==='true'?document.documentElement.dataset.theme:readPref('lesson-theme','light'))==='dark'?'dark':'light');
 const [left,setLeft]=useState(()=>clamp(Number(readPref('lesson-left','232'))||232,184,310));
 const [collapsed,setCollapsed]=useState(false),[mobileOpen,setMobileOpen]=useState(false),[mobileLayout,setMobileLayout]=useState(()=>window.matchMedia('(max-width: 900px)').matches);
 const drawerOpen=mobileLayout&&mobileOpen;
 const drawerRef=useRef<HTMLElement>(null),drawerOpener=useRef<HTMLButtonElement|null>(null),drawerWasOpen=useRef(false),drawerRouteChosen=useRef(false);
 function openDrawer(e:MouseEvent<HTMLButtonElement>){drawerOpener.current=e.currentTarget;drawerRouteChosen.current=false;setMobileOpen(true);}
 function closeDrawer(navigated=false){if(drawerOpen)drawerRouteChosen.current=navigated;setMobileOpen(false);}
 function drawerKeys(e:KeyboardEvent<HTMLElement>){
  if(!drawerOpen||e.key!=='Tab'||document.querySelector('dialog[open]'))return;
  const items=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)')).filter(el=>el.getClientRects().length>0&&el.tabIndex>=0&&getComputedStyle(el).visibility==='visible');
  const first=items[0],last=items.at(-1);if(!first||!last)return;
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }
 const themeIntent=useRef(theme),themeTransition=useRef<ViewTransition|null>(null),contentRef=useRef<HTMLDivElement>(null),previousPage=useRef('');const spotlight=useNavSpotlight();
 const [toast,setToast]=useState('');const [toastKind,setToastKind]=useState<'success'|'error'|'info'>('success');const toastTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const location=useLocation(),navigate=useNavigate();const page=pages.find(p=>p.path===location.pathname)||pages[0],sectionPath=corePath(page.path);
 const [categoryScope,setCategoryScope]=useState<{path:string;category:string;tag?:boolean}|null>(null);
 const openCategory=useCallback((path:string,category:string)=>{setCategoryScope({path,category});navigate(path);},[navigate]);
 const openTopic=useCallback((path:string,tag:string)=>{setCategoryScope({path,category:tag,tag:true});navigate(path);},[navigate]);
 const tagFor=(path:string)=>page.path===path&&categoryScope?.path===path&&categoryScope.tag===true;
 const clearCategory=useCallback(()=>setCategoryScope(null),[]);
 const [courseScope,setCourseScope]=useState<CourseScope|null>(null);
 const openCourse=useCallback((scope:CourseScope)=>{setCourseScope(scope);navigate('/calendar');},[navigate]);
 const clearCourse=useCallback(()=>setCourseScope(null),[]);
 // 關聯建立請求只在目標頁有效，帳號狀態不允許時立即取消。
 const [linkedCreate,setLinkedCreate]=useState<LinkedCreate|null>(null),[courseRoute,setCourseRoute]=useState<string|null>(null);
 const canLink=cloud.kind==='ready'||cloud.kind==='demo';
 // 關聯捷徑只留在記憶體；帶資產 ID 時開啟現有文件，不另建紀錄。
 const openLinkedCreate=useCallback((path:LinkedCreate['path'],lessonId:string|undefined,resourceId?:string,standalone?:true)=>{if(!canLink||!lessonId&&!resourceId&&!(standalone&&page.path==='/library'&&path!=='/calendar'))return;setCourseRoute(page.path==='/lessons'?path:null);setLinkedCreate({path,lessonId,resourceId,standalone});navigate(path,{state:{fromLibrary:page.path==='/library'}});},[navigate,canLink,page.path]);
 // 僅本次由課程發起的捷徑可返回原讀取畫面；一般導覽或失去授權即清除。
 // 返回時路由可能延後提交；目的地已改為教案庫時仍保留來源，避免中途清理。
 const keepCourse=canLink&&(courseRoute===page.path||courseRoute==='/lessons');
 const clearLinkedCreate=useCallback(()=>setLinkedCreate(null),[]);
 useEffect(()=>{setLinkedCreate(r=>r&&(!canLink||r.path!==page.path)?null:r);setCourseRoute(r=>canLink&&r===page.path?r:null);},[page.path,canLink]);
 const linkedFor=(path:string)=>canLink&&page.path===path&&linkedCreate?.path===path?linkedCreate:null;
 useEffect(()=>{if(page.path!=='/calendar'||cloud.kind==='changed')setCourseScope(null);},[page.path,cloud.kind]);
 useEffect(()=>{setCategoryScope(s=>s&&(s.path!==page.path||cloud.kind==='changed')?null:s);},[page.path,cloud.kind]);
 const scopeFor=(path:string)=>page.path===path&&categoryScope?.path===path?categoryScope.category:null;
 // 已造訪的頁面保持掛載以保留草稿；隱藏頁由 active 暫停讀取與監聽。
 const [visited,setVisited]=useState(()=>new Set([page.path]));
 const seen=(path:string)=>path===page.path||visited.has(path);
 useEffect(()=>{setVisited(old=>old.has(page.path)?old:new Set([...old,page.path]));},[page.path]);
 useLayoutEffect(()=>{window.scrollTo({top:0,behavior:'instant'});const changed=previousPage.current&&previousPage.current!==page.path;previousPage.current=page.path;if(changed){themeTransition.current?.skipTransition();if(contentRef.current)return animatePage(contentRef.current);}},[page.path]);
 useNavSelection(drawerRef,sectionPath,mobileLayout,collapsed,left);
 useEffect(()=>{const m=window.matchMedia('(max-width: 900px)');const close=()=>{setMobileLayout(m.matches);if(!m.matches)setMobileOpen(false);};m.addEventListener('change',close);return()=>m.removeEventListener('change',close);},[]);
 useLayoutEffect(()=>{
  if(drawerOpen){
   drawerWasOpen.current=true;drawerRef.current?.querySelector<HTMLButtonElement>('.mobile-close')?.focus({preventScroll:true});
  }else if(drawerWasOpen.current){
   drawerWasOpen.current=false;
   const opener=drawerOpener.current;
   const target=!drawerRouteChosen.current&&opener?.isConnected&&opener.getClientRects().length?opener:contentRef.current?.querySelector<HTMLElement>('.page-heading h1');
   target?.focus({preventScroll:true});drawerOpener.current=null;drawerRouteChosen.current=false;
  }
 },[drawerOpen]);
 useEffect(()=>{if(!drawerOpen)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';const close=(e:globalThis.KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();setMobileOpen(false);}};window.addEventListener('keydown',close);return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',close);};},[drawerOpen]);
 useLayoutEffect(()=>{const root=document.documentElement;root.dataset.theme=theme;if(root.dataset.themeBoot==='true'){root.style.removeProperty('background-color');root.style.removeProperty('color-scheme');delete root.dataset.themeBoot;}writePref('lesson-theme',theme);},[theme]);
 useEffect(()=>{const timer=setTimeout(()=>writePref('lesson-left',String(left)),180);return()=>clearTimeout(timer);},[left]);
 useEffect(()=>()=>clearTimeout(toastTimer.current),[]);
 const notify=useCallback((msg:string,kind:'success'|'error'|'info'='success')=>{window.dispatchEvent(new CustomEvent('lesson:notice',{detail:{msg,kind}}));setToastKind(kind);setToast(msg);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),3200);},[]);
 // 拖曳側欄寬度：用指標捕獲與逐幀更新，結束時解除所有監聽。
 function resize(e:PointerEvent<HTMLDivElement>){if(e.button!==0||collapsed)return;const el=e.currentTarget,workspace=el.closest<HTMLElement>('.workspace');el.setPointerCapture(e.pointerId);workspace?.setAttribute('data-resizing','true');const start=e.clientX,base=left;let frame=0,next=left;const move=(ev:globalThis.PointerEvent)=>{next=clamp(base+ev.clientX-start,184,310);if(!frame)frame=requestAnimationFrame(()=>{frame=0;setLeft(next);});};const end=()=>{if(frame)cancelAnimationFrame(frame);setLeft(next);workspace?.removeAttribute('data-resizing');el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);el.removeEventListener('lostpointercapture',end);};el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end);}
 function keyboard(e:KeyboardEvent<HTMLDivElement>){if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const d=e.key==='ArrowRight'?12:-12;setLeft(v=>clamp(v+d,184,310));}
 const mobileLinks=corePages.map((p,i)=>({...p,short:['分析','課程','行事曆','筆記'][i]}));
 const toggleTheme=()=>{themeIntent.current=themeIntent.current==='dark'?'light':'dark';revealTheme(themeTransition,()=>flushSync(()=>setTheme(themeIntent.current)));};
 return <div className={'workspace '+(collapsed?'collapsed ':'')} style={{'--left':(collapsed?72:left)+'px'} as CSSProperties}>
 <aside id="workspace-navigation" ref={drawerRef} className={'sidebar '+(drawerOpen?'mobile-open':'')} role={drawerOpen?'dialog':undefined} aria-modal={drawerOpen?true:undefined} aria-label={drawerOpen?'工作台導覽':undefined} inert={mobileLayout&&!drawerOpen} aria-hidden={mobileLayout&&!drawerOpen?true:undefined} onKeyDown={drawerKeys} onPointerMove={spotlight.move} onPointerLeave={spotlight.leave} onPointerCancel={spotlight.leave}>
 <div className="nav-controls"><div className="nav-label nav-primary-label">Workspace</div><button className="icon desktop-toggle" aria-label={collapsed?'展開導覽':'收合導覽'} aria-expanded={!collapsed} onClick={()=>setCollapsed(v=>!v)}>{collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button><button className="icon mobile-close" aria-label="關閉導覽" onClick={()=>closeDrawer()}><X size={18}/></button></div>
 <div className="nav-scroll"><nav aria-label="主選單">{corePages.map(({path,label,Icon})=><Link key={path} to={path} className={sectionPath===path?'active':''} aria-current={sectionPath===path?(page.path===path?'page':'location'):undefined} title={label} aria-label={label} onPointerEnter={()=>warmRoute(path)} onFocus={()=>warmRoute(path)} onClick={()=>closeDrawer(true)}><Icon size={18}/><span>{label}</span></Link>)}</nav></div>
 <div className="sidebar-bottom"><Link to="/settings" className={sectionPath==='/settings'?'active':''} aria-current={sectionPath==='/settings'?(page.path==='/settings'?'page':'location'):undefined} title="設定" aria-label="工作台設定" onClick={()=>closeDrawer(true)}><Settings size={18}/><span>工作台設定</span></Link><button className="theme-btn" data-theme-toggle="true" onClick={toggleTheme} title="切換主題" aria-label="切換側欄主題">{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}<span>{theme==='dark'?'明亮模式':'深色模式'}</span></button><div className="account"><span className="avatar">L</span><div>{cloud.label}<small>{cloud.detail}</small></div></div></div></aside>
 {drawerOpen&&<button className="scrim" tabIndex={-1} aria-hidden="true" onClick={()=>closeDrawer()}/>}
 <div className="resizer left-resizer" aria-hidden={collapsed?true:undefined} tabIndex={collapsed?-1:0} role="separator" aria-label="調整左欄寬度" aria-orientation="vertical" aria-valuemin={184} aria-valuemax={310} aria-valuenow={left} onPointerDown={e=>resize(e)} onKeyDown={e=>keyboard(e)}/>
 <main className="main" inert={drawerOpen} data-route={page.path}><header className="topbar"><div className="breadcrumb"><button className="icon mobile-menu" onClick={openDrawer} aria-label="開啟導覽" aria-controls="workspace-navigation" aria-expanded={drawerOpen}><Menu size={20}/></button><span>Workspace</span><span>/</span><span>{sectionPath==='/settings'&&page.path!=='/settings'&&page.path!=='/library'?'舊素材管理 / ':''}{page.en}</span></div><div className="top-actions"><span className="mode-pill"><span className="dot"/> {cloud.label}</span><button className="icon" data-theme-toggle="true" onClick={toggleTheme} aria-label="切換明暗主題">{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button><button className="icon notes-shortcut" onPointerEnter={()=>warmRoute('/notes')} onFocus={()=>warmRoute('/notes')} onClick={()=>navigate('/notes')} aria-label="前往筆記庫" title="筆記庫"><StickyNote size={19}/></button></div></header>
 <div className="content" ref={contentRef}><ConnectionBanner/>{staging&&<div className="demo-banner staging-banner" role="note">獨立雲端測試站 · 資料會保留，僅限虛構測試資料。</div>}{publicDemo&&<div className="demo-banner" role="note">開發測試站 · 僅使用示範資料，重新整理即重置。請勿輸入私人資料。</div>}<div className="page-heading"><div><div className="eyebrow">{page.en.toUpperCase()}</div><h1 tabIndex={-1}>{page.label}</h1><p>{page.desc}</p></div>{page.path==='/library'&&<Link className="secondary" to="/settings">返回設定</Link>}{((sectionPath==='/settings'&&page.path!=='/settings'&&page.path!=='/library')||page.path==='/notes'&&location.state?.fromLibrary===true)&&courseRoute!==page.path&&<Link className="secondary" to="/library">返回舊素材管理</Link>}{canLink&&courseRoute===page.path&&page.path!=='/lessons'&&<button type="button" className="secondary" onClick={()=>{setCourseRoute('/lessons');clearLinkedCreate();navigate('/lessons');}}>返回原課程</button>}</div>
 <Routes><Route path="/" element={<AnalyticsEntry kind={cloud.kind} onCategory={openCategory} onCourse={openCourse} onTopic={openTopic} onResource={id=>openLinkedCreate('/resources',undefined,id)}/>}/>
 <Route path="/library" element={null}/>
 <Route path="/presentations" element={null}/>
 <Route path="/notes" element={null}/><Route path="/lessons" element={null}/><Route path="/resources" element={null}/><Route path="/films" element={null}/>
 {plannerPages.map(p=><Route key={p.path} path={p.path} element={null}/>)}
 <Route path="/settings" element={<div className="settings"><div className="settings-quick"><section aria-label="外觀設定"><h2>外觀</h2><button className="secondary" data-theme-toggle="true" onClick={toggleTheme}>切換{theme==='dark'?'明亮':'深色'}模式</button></section><section aria-label="版面設定"><h2>版面</h2><button className="secondary" onClick={()=>{setLeft(232);setCollapsed(false);notify('已恢復預設版面');}}>恢復預設欄寬</button></section></div><ChunkBoundary><Suspense fallback={waitView}><CategorySettings notify={notify}/></Suspense></ChunkBoundary><section className="settings-account" aria-label="舊素材管理"><h2>既有資料</h2><p>過去建立的教材、簡報及其他素材仍保留，可於需要時查找或管理。</p><Link className="secondary" data-legacy-library="" to="/library">管理舊素材</Link></section><section className="settings-account" aria-label="資料與登入"><h2>資料與登入</h2>{publicDemo&&<p>高三專題閱讀與研究示範資料僅存在記憶體，重新整理會恢復原始資料。</p>}<p>{cloud.detail}。教案、教材、附件與筆記可於登入後跨裝置使用。請勿輸入學生個資。</p></section>{StagingMetrics&&<ChunkBoundary><Suspense fallback={waitView}><StagingMetrics/></Suspense></ChunkBoundary>}</div>}/>
 <Route path="*" element={<Navigate to="/" replace/>}/></Routes>
 {seen('/library')&&<div hidden={page.path!=='/library'}>{canLink&&<ChunkBoundary fallbackContent={<LibraryEntry/>}><Suspense fallback={<>{waitView}<LibraryEntry/></>}><LibrarySearch active={page.path==='/library'} onOpen={openLinkedCreate} onCreate={path=>openLinkedCreate(path,undefined,undefined,true)} management={<LibraryEntry/>}/></Suspense></ChunkBoundary>}{!canLink&&page.path==='/library'&&<LibraryEntry/>}</div>}
 {seen('/presentations')&&<div hidden={page.path!=='/presentations'}><ChunkBoundary><Suspense fallback={waitView}><MemoResources presentation active={page.path==='/presentations'} scope={null} tagScope={false} clearScope={clearCategory} kind="material" linkedCreate={linkedFor('/presentations')} clearLinkedCreate={clearLinkedCreate} notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/notes')&&<div hidden={page.path!=='/notes'}><ChunkBoundary><Suspense fallback={waitView}><MemoNote slot="home" label="備課隨手記" active={page.path==='/notes'} linkedCreate={linkedFor('/notes')} clearLinkedCreate={clearLinkedCreate} notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/settings')&&<div hidden={page.path!=='/settings'}><ChunkBoundary><Suspense fallback={waitView}><MemoBackup active={page.path==='/settings'} notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/lessons')&&<div hidden={page.path!=='/lessons'}><ChunkBoundary><Suspense fallback={waitView}><MemoLessons keepCourse={keepCourse} canLink={canLink} onLinkedOpen={openLinkedCreate} active={page.path==='/lessons'} scope={scopeFor('/lessons')} tagScope={tagFor('/lessons')} clearScope={clearCategory} notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/resources')&&<div hidden={page.path!=='/resources'}><ChunkBoundary><Suspense fallback={waitView}><MemoResources active={page.path==='/resources'} scope={scopeFor('/resources')} tagScope={tagFor('/resources')} clearScope={clearCategory} kind="material" linkedCreate={linkedFor('/resources')} clearLinkedCreate={clearLinkedCreate} notify={notify}/></Suspense></ChunkBoundary></div>}
 {seen('/films')&&<div hidden={page.path!=='/films'}><ChunkBoundary><Suspense fallback={waitView}><MemoResources active={page.path==='/films'} scope={scopeFor('/films')} tagScope={tagFor('/films')} clearScope={clearCategory} kind="film" linkedCreate={linkedFor('/films')} clearLinkedCreate={clearLinkedCreate} notify={notify}/></Suspense></ChunkBoundary></div>}
 {plannerPages.filter(p=>seen(p.path)).map(p=><div key={p.kind} hidden={page.path!==p.path}><ChunkBoundary><Suspense fallback={waitView}><MemoPlanner kind={p.kind} active={page.path===p.path} courseScope={p.path==='/calendar'&&page.path==='/calendar'?courseScope:null} clearCourse={clearCourse} linkedCreate={linkedFor(p.path)} clearLinkedCreate={clearLinkedCreate} onLinkedCreate={openLinkedCreate} scope={scopeFor(p.path)} tagScope={tagFor(p.path)} clearScope={clearCategory} notify={notify}/></Suspense></ChunkBoundary></div>)}</div></main>

 <nav className="mobile-tabbar" inert={drawerOpen} aria-label="手機快速導覽">{mobileLinks.map(p=><Link key={p.path} to={p.path} className={sectionPath===p.path?'active':''} aria-label={p.label} aria-current={sectionPath===p.path?(page.path===p.path?'page':'location'):undefined} onPointerEnter={()=>warmRoute(p.path)} onFocus={()=>warmRoute(p.path)} onClick={()=>{setMobileOpen(false);}}><p.Icon size={21}/><span>{p.short}</span></Link>)}<button type="button" aria-label="更多功能" aria-expanded={drawerOpen} aria-controls="workspace-navigation" className={!mobileLinks.some(p=>p.path===sectionPath)?'active':''} onClick={openDrawer}><Menu size={21}/><span>更多</span></button></nav>
 {toast&&<div inert={drawerOpen} role={toastKind==='error'?'alert':'status'} className={"toast toast-"+toastKind}>{toastKind==='error'?<AlertCircle size={19}/>:toastKind==='info'?<Info size={19}/>:<CheckCircle2 size={19}/>}{toast}<button className="icon" aria-label="關閉提示" onClick={()=>setToast('')}><X size={16}/></button></div>}</div>;
}
