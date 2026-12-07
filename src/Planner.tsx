import {ReaderToolbar,ReaderEnd,useReadingNavigation} from './ReadingNavigation';
import './features/planner/calendar-layout.css';
import CollectionState from './CollectionState';
import {explainOperation,invalidateLists} from './apiClient';
import {lazy,Suspense,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Plus,Search,RefreshCw,BookOpen,CheckCircle2} from 'lucide-react';
import ChunkBoundary from './ChunkBoundary';
import {Skeleton,PendingStatus} from './LoadingFeedback';
import {useConfirm,discard,deletion} from './Confirmation';
import ReadDocument from './ReadDocument';
import DocumentActions from './DocumentActions';
import {lessonApi,demo,ApiError} from './lessonApi';
import type {Summary} from './lessonApi';
import {plannerApi} from './plannerApi';
import {plannerPages} from './features/planner/pages';
import type {Kind,Entry,EntrySummary} from './plannerApi';
import {todayLocal,calendarPeriodAnchor,calendarRange,shiftPeriod,validDate} from './lib/calendar.mjs';
const detail=(e:unknown)=>e instanceof ApiError&&e.status===409?'版本衝突或容量上限，原稿仍保留。請重新讀取或另存副本。':e instanceof ApiError&&[401,403].includes(e.status)?'登入失效，請先匯出草稿。':'操作未確認，請檢查網路與欄位，原稿仍保留。';
const PlannerEditor=lazy(()=>import('./features/planner/PlannerEditor'));
const weekday=['一','二','三','四','五','六','日'];
export default function Planner({kind,active,notify}:{kind:Kind;active:boolean;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();const [opening,setOpening]=useState(false);
 const meta=plannerPages.find(p=>p.kind===kind)!;
 const calendar=kind==='calendar';
 const [anchor,setAnchor]=useState(todayLocal),[mode,setMode]=useState<'month'|'week'>(()=>window.matchMedia('(max-width: 600px)').matches?'week':'month'),[selected,setSelected]=useState(todayLocal);
 const [rows,setRows]=useState<EntrySummary[]>([]),[draft,setDraft]=useState<Entry|null>(null),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[loading,setLoading]=useState(false),[listError,setListError]=useState(''),[error,setError]=useState('');
 const [editing,setEditing]=useState(false);const original=useRef<Entry|null>(null);
 const [search,setSearch]=useState(''),[q,setQ]=useState(''),[page,setPage]=useState(1),[more,setMore]=useState(false),[refresh,setRefresh]=useState(0);
 const [lessons,setLessons]=useState<Summary[]>([]),[lp,setLp]=useState(1),[lm,setLm]=useState(false),[lessonError,setLessonError]=useState('');
 const lock=useRef(false),seq=useRef(0),templateCopy=useRef<{source:string;id:string}|null>(null);
 // A selected date is not a new list query if its visible period is unchanged.
 const periodAnchor=calendar?calendarPeriodAnchor(anchor,mode):null;
 const range=useMemo(()=>periodAnchor?calendarRange(periodAnchor,mode):null,[periodAnchor,mode]);
 const from=range?(range.from<'2000-01-01'?'2000-01-01':range.from):null,to=range?(range.to>'2099-12-31'?'2099-12-31':range.to):null;
 useEffect(()=>{if(!active)return;const visible=()=>{if(!document.hidden)setRefresh(n=>n+1);};document.addEventListener('visibilitychange',visible);return()=>document.removeEventListener('visibilitychange',visible);},[active]);
 useEffect(()=>{if(!active||search.trim()===q)return;const t=setTimeout(()=>{setQ(search.trim());setPage(1);},350);return()=>clearTimeout(t);},[active,search,q]);
 const loadedKey=useRef(''),refreshSeen=useRef(refresh);const [retaining,setRetaining]=useState(false);
 useEffect(()=>{if(!active)return;const ac=new AbortController();if(refreshSeen.current!==refresh){refreshSeen.current=refresh;invalidateLists();}const key=JSON.stringify([kind,q,page,from,to]);setRetaining(loadedKey.current===key);const n=++seq.current;setLoading(true);setListError('');void plannerApi.list(kind,q,page,from&&to?{from,to}:undefined,ac.signal).then(v=>{if(n===seq.current){loadedKey.current=key;setRows(v.items);setMore(v.hasMore);}}).catch(e=>{if(n===seq.current){setRows([]);setMore(false);setListError(detail(e));}}).finally(()=>{if(n===seq.current)setLoading(false);});return()=>{seq.current++;ac.abort();};},[active,kind,q,page,from,to,refresh]);
 const [optionsBusy,setOptionsBusy]=useState(false);
 const hasDraft=!!draft&&editing;
 useEffect(()=>{if(!active||!hasDraft)return;const ac=new AbortController();let live=true;setOptionsBusy(true);setLessonError('');void lessonApi.list({q:'',category:'',tag:'',page:lp},ac.signal).then(r=>{if(live){setLessons(r.items);setLm(r.hasMore);}}).catch(()=>{if(live){setLessons([]);setLm(false);setLessonError('無法載入教案選項');}}).finally(()=>{if(live)setOptionsBusy(false);});return()=>{live=false;ac.abort();};},[active,hasDraft,lp,refresh]);
 useEffect(()=>{if(!dirty)return;const f=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',f);return()=>window.removeEventListener('beforeunload',f);},[dirty]);
 const leave=async()=>!dirty||await ask(discard());
 function change(v:Partial<Entry>){if(lock.current)return;setDraft(d=>d?{...d,...v}:d);setDirty(true);}
 async function create(){rememberList();if(lock.current||!await leave()||lock.current)return;original.current=editing?original.current:draft?{...draft}:null;setEditing(true);setDraft({id:crypto.randomUUID(),kind,title_md:'',body_md:meta.starter,category_md:'',tags_md:'',scheduled_date:calendar?selected:null,start_time:null,end_time:null,status:'planned',lesson_id:null,revision:0});setDirty(true);setError('');}
 function edit(){if(!draft||lock.current)return;original.current={...draft};setEditing(true);setError('');}
 async function cancelEdit(){if(lock.current||(dirty&&!await ask(discard()))||lock.current)return;setDraft(original.current);original.current=null;setEditing(false);setDirty(false);setError('');}
 async function run(f:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await f();}catch(e){setError(explainOperation(e,detail(e)));}finally{lock.current=false;setBusy(false);}}
 async function open(id:string){if(lock.current||!await leave()||lock.current)return;rememberList(id);setOpening(true);try{await run(async()=>{const e=await plannerApi.get(id);if(e.kind!==kind)throw new Error('kind');setDraft(e);setDirty(false);original.current=null;setEditing(false);});}finally{setOpening(false);}}
 async function save(copy=false){
  if(!draft||lock.current)return;if(!draft.title_md.trim()){setError('請先填寫標題');return;}
  if(calendar&&(!validDate(draft.scheduled_date)||!((!draft.start_time&&!draft.end_time)||(draft.start_time&&draft.end_time&&draft.start_time<draft.end_time)))){setError('日期不正確，時間須同時填寫且結束晚於開始；或兩者留空。');return;}
  const e=copy?{...draft,id:crypto.randomUUID(),revision:0}:draft;
  if(copy&&editing){setDraft(e);setDirty(true);}
  await run(async()=>{const next=await plannerApi.save(e);setDraft(next);setDirty(false);original.current=null;setEditing(false);if(next.scheduled_date){setAnchor(next.scheduled_date);setSelected(next.scheduled_date);}setRefresh(x=>x+1);notify('已儲存');});
 }
 async function remove(){if(!draft?.revision||!await ask(deletion('這筆內容將永久刪除，無法復原。')))return;await run(async()=>{await plannerApi.remove(draft);setDraft(null);original.current=null;setEditing(false);setDirty(false);setRefresh(x=>x+1);notify('已刪除');});}
 async function useTemplate(){if(!draft||dirty||!draft.revision||!await ask({title:'建立新教案？',message:'將此範本複製為一份獨立教案，原範本不會變更。',confirmLabel:'建立教案'}))return;const key=draft.id+':'+draft.revision;if(templateCopy.current?.source!==key)templateCopy.current={source:key,id:crypto.randomUUID()};await run(async()=>{await lessonApi.save({id:templateCopy.current!.id,title_md:draft.title_md,body_md:draft.body_md,category_md:draft.category_md,tags_md:draft.tags_md,revision:0});templateCopy.current=null;notify('已建立獨立教案，請前往教案規劃查看');});}
 async function copyPrompt(){if(!draft)return;try{await navigator.clipboard.writeText(draft.body_md);notify('已複製 Markdown，可貼至 GPT');}catch{setError('無法存取剪貼簿，請使用 Markdown 匯出或手動複製。');}}
 function shift(n:number){const next=shiftPeriod(anchor,mode,n);if(validDate(next)){setAnchor(next);setSelected(next);}}
 const shown=useMemo(()=>calendar?rows.filter(e=>e.scheduled_date===selected).sort((a,b)=>(a.start_time||'99:99').localeCompare(b.start_time||'99:99')||a.title_md.localeCompare(b.title_md)):rows,[calendar,rows,selected]);
 const counts=useMemo(()=>{const map=new Map<string,number>();if(calendar)for(const r of rows)if(r.scheduled_date)map.set(r.scheduled_date,(map.get(r.scheduled_date)||0)+1);return map;},[calendar,rows]);
 const today=calendar?todayLocal():null;
 const agendaRef=useRef<HTMLDivElement>(null);
 function selectCalendarDate(date:string){
  setSelected(date);
  // In a stacked layout, reveal the selected day's agenda without a second manual scroll.
  const agenda=agendaRef.current;
  if(agenda&&agenda.getBoundingClientRect().top>innerHeight-160)agenda.scrollIntoView({block:'start',behavior:'instant'});
 }
 const chooseMode=(next:'month'|'week')=>{setAnchor(selected);setMode(next);};
 // Reset the reader on departure, but preserve in-progress modal drafts and filters.
 const leftCollection=useRef(false);
 useLayoutEffect(()=>{if(!active)leftCollection.current=true;if(!leftCollection.current)return;if(editing){if(active&&!busy&&!opening)leftCollection.current=false;return;}if(busy||opening)return;setDraft(null);original.current=null;setError('');leftCollection.current=false;},[active,editing,busy,opening]);
 const reading=opening||(!editing&&!!draft)||(editing&&!!original.current);
 const rememberList=useReadingNavigation(active,reading);
 function backToList(){if(lock.current||editing)return;setDraft(null);original.current=null;setError('');}
 const results=active?(loading&&!retaining?<Skeleton label="載入清單…" rows={Math.max(1,Math.min(3,shown.length||3))}/>:listError?<CollectionState kind="error" title="暫時無法載入" detail={listError} actionLabel="重新載入" onAction={()=>setRefresh(n=>n+1)}/>:shown.length?<div className="lesson-rows" aria-busy={loading}>{shown.map(e=><button key={e.id} data-record-id={e.id} className={'lesson-row '+(draft?.id===e.id?'selected':'')} aria-pressed={draft?.id===e.id} disabled={busy} onClick={()=>void open(e.id)}>{e.status==='done'?<CheckCircle2 size={18}/>:<BookOpen size={18}/>}<span className="lesson-row-text"><span className="row-title">{e.title_md}</span><small>{calendar?(e.start_time?e.start_time+' – '+e.end_time:'未指定時間'):e.category_md||'未分類'} · {e.status==='done'?'完成':'待處理'}</small></span></button>)}</div>:<CollectionState kind={q&&!calendar?'search':'empty'} title={calendar?'這一天尚無課程':q?'沒有符合條件的資料':'尚未建立'+meta.label} detail={calendar?'可以直接為選取日期安排新課程。':q?'清除關鍵字，回到完整清單。':'從一份新的教學文件開始。'} actionLabel={q&&!calendar?'清除篩選':calendar?'安排課程':'建立'+meta.label} disabled={busy} onAction={()=>{if(q&&!calendar){setSearch('');setQ('');setPage(1);}else void create();}}/>):null;
 return <section data-reading={reading} className="lesson-library" aria-label={meta.label}>
 {!demo&&<p className="workspace-privacy">私人教學工作區；請勿輸入學生姓名、成績或聯絡資料。</p>}
 {/* Keep parent state and editor mounted; inactive collection DOM does not need to exist. */}
 {active&&<div className={"glass-section collection-list"+(calendar?" calendar-workspace":"")} hidden={reading}><div className="section-heading"><h2>{calendar?'選擇日期':meta.label+'管理'}</h2><button className="primary" disabled={busy} onClick={create}><Plus size={16}/>新增{meta.label}</button></div>
 {calendar&&range?<div className="calendar-board"><div className="calendar-picker"><div className="calendar-controls"><button className="icon" aria-label="上一期間" onClick={()=>shift(-1)}><ChevronLeft size={18}/></button><span>{mode==='month'?anchor.slice(0,7):range.from+' — '+range.to}</span><button className="icon" aria-label="下一期間" onClick={()=>shift(1)}><ChevronRight size={18}/></button><button className="secondary" onClick={()=>{const t=todayLocal();setAnchor(t);setSelected(t);}}>今天</button><button className="secondary" aria-pressed={mode==='month'} onClick={()=>chooseMode('month')}>月</button><button className="secondary" aria-pressed={mode==='week'} onClick={()=>chooseMode('week')}>週</button></div><label className="calendar-jump">前往日期<input type="date" aria-label="前往日期" min="2000-01-01" max="2099-12-31" value={selected} onChange={e=>{if(validDate(e.target.value)){setAnchor(e.target.value);setSelected(e.target.value);}}}/></label><div className="calendar-grid" data-mode={mode} aria-busy={loading}>{weekday.map(d=><div key={d} className="calendar-weekday">{d}</div>)}{range.dates.map(date=>{const count=loading&&!retaining?0:counts.get(date)||0;return <button key={date} type="button" disabled={!validDate(date)} aria-label={date+'，'+count+' 筆課程'} aria-pressed={date===selected} className={'calendar-day '+(date===selected?'selected ':'')+(date===today?'today ':'')+(date.slice(0,7)!==anchor.slice(0,7)&&mode==='month'?'outside':'')} onClick={()=>selectCalendarDate(date)}><span>{Number(date.slice(-2))}</span>{count>0&&<small><span className="calendar-count-dot" aria-hidden="true"/>{count}<span className="calendar-count-unit"> 筆</span></small>}</button>;})}</div></div><div ref={agendaRef} className="calendar-agenda" aria-label="當日課程"><div className="section-heading"><h3>{selected} 課程</h3><span>{loading?'載入中':shown.length+' 筆'}</span></div>{results}</div></div>:<><form className="lesson-filters" onSubmit={e=>{e.preventDefault();setQ(search.trim());setPage(1);}}><label className="search-field"><Search size={16}/><input aria-label="搜尋內容" value={search} maxLength={80} onChange={e=>setSearch(e.target.value)} placeholder="搜尋標題、分類、內容"/></label><button className="secondary">搜尋</button><button className="icon" type="button" aria-label="重新載入清單" onClick={()=>setRefresh(x=>x+1)}><RefreshCw size={16}/></button></form>{results}</>}
 {!calendar&&<div className="lesson-pagination"><button className="icon" aria-label="上一頁" disabled={page===1||loading} onClick={()=>setPage(x=>x-1)}><ChevronLeft size={16}/></button>第 {page} 頁<button className="icon" aria-label="下一頁" disabled={!more||loading} onClick={()=>setPage(x=>x+1)}><ChevronRight size={16}/></button></div>}</div>}
 {opening&&active&&!editing&&<div className="glass-section reader-panel"><Skeleton variant="document" label="載入詳細內容…"/></div>}{error&&!draft&&!opening&&<p role="alert" className="lesson-error">{error}</p>}{draft&&!editing&&!opening&&<div className="glass-section reader-panel"><ReaderToolbar onBack={backToList} busy={busy} more={<><DocumentActions doc={draft} disabled={busy}/><button className="secondary" disabled={busy} onClick={()=>void save(true)}>另存副本</button><button className="secondary" disabled={busy} onClick={()=>void open(draft.id)}>重新讀取</button><button className="secondary danger" disabled={busy} onClick={()=>void remove()}>刪除</button></>}>{busy&&<PendingStatus label="處理中…"/>}<button className="primary" disabled={busy} onClick={edit}>編輯{meta.label}</button>{kind==='template'&&<button className="secondary" disabled={busy} onClick={()=>void useTemplate()}>套用至新教案</button>}{kind==='idea'&&<button className="secondary" disabled={busy} onClick={()=>void copyPrompt()}>複製內容至 GPT</button>}</ReaderToolbar>{error&&<p role="alert" className="lesson-error">{error}</p>}<ReadDocument doc={draft}/><ReaderEnd onBack={backToList} busy={busy}/></div>}
 {editing&&original.current&&!opening&&<div className="glass-section reader-panel reader-behind" aria-hidden="true"><ReadDocument doc={original.current}/></div>}{draft&&editing&&<ChunkBoundary><Suspense fallback={active?<div className="glass-section" aria-label="規劃編輯器載入中"><Skeleton variant="compact" label="載入規劃編輯器…"/><button className="secondary" onClick={()=>void cancelEdit()}>取消編輯</button></div>:null}><PlannerEditor active={active} kind={kind} label={meta.label} draft={draft} busy={busy} dirty={dirty} error={error} notify={notify} change={change} cancelEdit={cancelEdit} save={save} open={open} remove={remove} useTemplate={useTemplate} copyPrompt={copyPrompt} optionsBusy={optionsBusy} lessons={lessons} lessonError={lessonError} lp={lp} lm={lm} previousLessons={()=>setLp(x=>x-1)} nextLessons={()=>setLp(x=>x+1)}/></Suspense></ChunkBoundary>}
 </section>;
}
