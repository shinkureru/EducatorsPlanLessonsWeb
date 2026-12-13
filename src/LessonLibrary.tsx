import CollectionRow from './components/CollectionRow';
import './collection-density.css';
import CategoryScope from './components/CategoryScope';
import {ReaderToolbar,ReaderEnd,useReadingNavigation,useResetReaderOnDeparture} from './ReadingNavigation';
import CollectionState,{collectionFeedback} from './CollectionState';
import CollectionPagination from './components/CollectionPagination';
import {useCollectionRead,useDraftGuard} from './lib/useCollectionRead';
import {lockedOperation} from './lib/lockedOperation';
import {lazy,Suspense,useCallback,useEffect,useRef,useState} from 'react';
import {BookOpen,Plus,Search,RefreshCw,ChevronLeft,ChevronRight,Copy} from 'lucide-react';
import ChunkBoundary from './ChunkBoundary';
import {Skeleton,PendingStatus,ReaderLoading,EditorLoading} from './LoadingFeedback';
import {useConfirm,discard,deletion} from './Confirmation';
import ReadDocument from './ReadDocument';
import {DocumentMenu} from './DocumentActions';
import {ApiError,demo,lessonApi} from './lessonApi';
import type {Draft,Filters,Summary} from './lessonApi';
import {applyLessonFilters} from './lib/listFilters.mjs';
import {PRESENTATION_TAG,splitTags} from './lib/tags.mjs';
import type {LinkedCreate} from './components/LinkedCreate';
import type {ResourceSummary} from './resourceApi';
import type {EntrySummary} from './plannerApi';
const LessonEditor=lazy(()=>import('./features/lessons/LessonEditor'));
const emptyFilters:Filters={q:'',category:'',tag:'',page:1};
// 新教案使用預設 Markdown 結構；revision 0 代表尚未儲存。
const blank=():Draft=>({id:crypto.randomUUID(),title_md:'',body_md:'## 教學目標\n\n## 教材準備\n\n## 課堂流程\n\n## 成果檢核\n\n## 課後反思',category_md:'',tags_md:'',revision:0});
function describe(e:unknown){if(e instanceof ApiError){if(e.status===409)return '版本衝突或容量限制，原稿仍保留；請重新載入雲端版本或另存副本。';if(e.status===401||e.status===403)return '登入或授權已失效，請重新登入；先匯出未儲存內容。';if(e.status===404)return '教案可能已刪除或不存在。';if(e.status===400||e.status===413)return '內容不符合格式或容量限制。';}return '連線或服務未確認，請勿視為已儲存；可重試或匯出。';}
// 課程工作空間沿用既有關聯，依選定類型按需查詢，不建立第二份資料或預載其他庫。
function LessonAssets({id,initialOpen,onOpen}:{id:string;initialOpen:boolean;onOpen:(path:LinkedCreate['path'],lessonId:string|undefined,resourceId?:string)=>void}){
 const [expanded,setExpanded]=useState(initialOpen),[page,setPage]=useState(1),[refresh,setRefresh]=useState(0);
 const [kind,setKind]=useState<'material'|'worksheet'|'calendar'|'idea'|'film'>('material'),[all,setAll]=useState(false),[q,setQ]=useState('');
 const path=kind==='calendar'?'/calendar':kind==='worksheet'?'/worksheets':kind==='idea'?'/ideas':kind==='film'?'/films':'/resources';
 const label=kind==='calendar'?'課程':kind==='worksheet'?'學習單':kind==='idea'?'靈感／提示詞':kind==='film'?'影片':'教材';
 // 全部素材只供查閱，不會搬移舊關聯；新增草稿只在目前課程範圍。
 const related=all?null:id;
 // 只讀摘要並按教案 ID 分頁；收合、切換類型或離頁時取消舊請求。
 const load=useCallback(async(signal:AbortSignal)=>{
  if(kind==='material'||kind==='film'){const {resourceApi}=await import('./resourceApi');signal.throwIfAborted();return resourceApi.list(kind,q,false,page,signal,null,null,related);}
  const {plannerApi}=await import('./plannerApi');signal.throwIfAborted();return plannerApi.list(kind,q,page,undefined,signal,null,undefined,null,related);
 },[related,page,kind,q]);
 const {rows,more,loading,listError}=useCollectionRead<ResourceSummary|EntrySummary>(expanded,JSON.stringify([related,kind,page,q]),refresh,setRefresh,load,describe);
 return <details className="reader-attachments" data-linked-assets="" open={expanded} onToggle={e=>setExpanded(e.currentTarget.open)}><summary>課程工作空間｜關聯簡報與教材</summary>{expanded&&<>
 <div className="lesson-filters"><select className="secondary" aria-label="課程關聯類型" value={kind} onChange={e=>{setKind(e.target.value as typeof kind);setPage(1);}}><option value="material">簡報與教材</option><option value="worksheet">學習單</option><option value="calendar">授課安排</option><option value="film">影片與作文</option><option value="idea">靈感／提示詞</option></select><button type="button" className="secondary" aria-pressed={all} onClick={()=>{setAll(v=>!v);setPage(1);}}>{all?'全部素材（查閱）':'已關聯素材'}</button>{!all&&<><button className="secondary" onClick={()=>onOpen(path,id)}>新增關聯{label}</button>{kind==='material'&&<button className="secondary" onClick={()=>onOpen('/presentations',id)}>新增關聯簡報</button>}</>}</div>
 <form className="lesson-filters" onSubmit={e=>{e.preventDefault();setQ(String(new FormData(e.currentTarget).get('q')||'').trim());setPage(1);}}><input name="q" aria-label="搜尋課程素材" maxLength={80} placeholder="搜尋素材…" defaultValue={q}/><button className="secondary" type="submit">搜尋素材</button></form>
 {loading?<Skeleton label="載入關聯內容…" rows={2}/>:listError?<CollectionState kind="error" title="無法載入關聯內容" detail={listError} actionLabel="重新載入" onAction={()=>setRefresh(n=>n+1)}/>:rows.length?<div className="lesson-rows">{rows.map(r=>{const presentation=kind==='material'&&splitTags(r.tags_md).includes(PRESENTATION_TAG);return <button type="button" className="lesson-row" key={r.id} data-asset-id={r.id} onClick={()=>onOpen(presentation?'/presentations':path,all?undefined:id,r.id)}><span className="lesson-row-text"><span className="row-title">{r.title_md}</span><small>{presentation?'簡報':label} · {'scheduled_date' in r&&r.scheduled_date?r.scheduled_date:r.category_md||'未分類'}</small></span></button>;})}</div>:<p className="small-note">{all||q?'沒有符合的素材。':'尚無關聯內容，可新增或在原資料庫設定關聯。'}</p>}
 {(page>1||more)&&<CollectionPagination page={page} busy={loading} more={more} previous={()=>setPage(p=>p-1)} next={()=>setPage(p=>p+1)}/>}</>}</details>;
}
// 教案庫集中管理草稿、版本、確認視窗與閱讀導覽。
export default function LessonLibrary({active,notify,scope,tagScope,clearScope,canLink,onLinkedOpen}:{active:boolean;canLink:boolean;onLinkedOpen:(path:LinkedCreate['path'],lessonId:string|undefined,resourceId?:string)=>void;scope:string|null;tagScope:boolean;clearScope:()=>void;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();const [opening,setOpening]=useState(false);
 const [filters,setFilters]=useState(emptyFilters),[search,setSearch]=useState(''),[category,setCategory]=useState(''),[tag,setTag]=useState('');
 const [draft,setDraft]=useState<Draft|null>(null),[dirty,setDirty]=useState(false);
 const [editing,setEditing]=useState(false),[quick,setQuick]=useState(false);const original=useRef<Draft|null>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState('');
 const lock=useRef(false),[refresh,setRefresh]=useState(0);
 // 分析頁帶入的分類或標籤改變時重設本地搜尋與頁碼。
 const scopeKey=JSON.stringify([scope,tagScope]),[previousScope,setPreviousScope]=useState(scopeKey);
 if(scopeKey!==previousScope){setPreviousScope(scopeKey);setSearch('');setCategory('');setTag('');setFilters(emptyFilters);}
 useEffect(()=>{if(!active)return;const t=setTimeout(()=>setFilters(f=>applyLessonFilters(f,search,category,tag)),350);return()=>clearTimeout(t);},[active,search,category,tag]);
 const load=useCallback((signal:AbortSignal)=>lessonApi.list(filters,signal,tagScope?null:scope,tagScope?scope:null),[filters,scope,tagScope]);
 const {rows,more,loading:listBusy,listError,retaining}=useCollectionRead(active,JSON.stringify([filters,scope,tagScope]),refresh,setRefresh,load,describe);
 useDraftGuard(dirty);
 const canLeave=async()=>!dirty||await ask(discard());
 function change(k:keyof Pick<Draft,'title_md'|'body_md'|'category_md'|'tags_md'>,v:string){if(lock.current)return;setDraft(d=>d?{...d,[k]:v}:d);setDirty(true);setSaved('');}
 // 快速建立只儲存必要標題及選填分類；正文仍可日後用原編輯器補充。
 async function create(quickStart=false){rememberList();if(lock.current||!await canLeave()||lock.current)return;original.current=editing?original.current:draft?{...draft}:null;setQuick(quickStart);setEditing(true);setDraft({...blank(),...(quickStart?{body_md:''}:{}),category_md:tagScope?'':scope??'',tags_md:tagScope?scope??'':''});setDirty(true);setSaved('');setError('');}
 function edit(){if(!draft||lock.current)return;setQuick(false);original.current={...draft};setEditing(true);setError('');}
 async function cancelEdit(){if(lock.current||(dirty&&!await ask(discard()))||lock.current)return;setDraft(original.current);original.current=null;setEditing(false);setDirty(false);setError('');setSaved('已儲存');}
 const run=(fn:()=>Promise<void>)=>lockedOperation(lock,setBusy,setError,describe,fn);
 async function open(id:string){if(lock.current||!await canLeave()||lock.current)return;rememberList(id);setOpening(true);try{await run(async()=>{const l=await lessonApi.get(id);setDraft(l);setDirty(false);original.current=null;setEditing(false);setSaved(demo?'展示模式':'已儲存');});}finally{setOpening(false);}}
 // 儲存與另存副本共用版本契約；失敗不清除草稿。
 async function save(copy=false){if(!draft||lock.current)return;if(!draft.title_md.trim()){setError('請先輸入教案標題。');return;}const snapshot=copy?{...draft,id:crypto.randomUUID(),revision:0}:draft;if(copy&&editing){setDraft(snapshot);setDirty(true);setSaved('');}await run(async()=>{const l=await lessonApi.save(snapshot);setDraft(l);setDirty(false);original.current=null;setEditing(false);setSaved(demo?'展示模式已儲存（重整會消失）':'已儲存');notify('教案已儲存');setRefresh(n=>n+1);});}
 async function remove(){if(!draft||lock.current||!draft.revision||!await ask(deletion('這份教案將永久刪除，且無法復原。')))return;await run(async()=>{await lessonApi.remove(draft);setDraft(null);original.current=null;setEditing(false);setDirty(false);setSaved('');notify('教案已刪除');setRefresh(n=>n+1);});}
 // 離開功能時重置閱讀器，保留未完成的浮窗草稿與篩選。
 // 共用離頁清理流程；各庫仍負責清除自己的資料及附件。
 useResetReaderOnDeparture(active,editing,busy,opening,()=>{setDraft(null);original.current=null;setError('');});
 const reading=opening||(!editing&&!!draft)||(editing&&!!original.current);
 const rememberList=useReadingNavigation(active,reading);
 function backToList(){if(lock.current||editing)return;setDraft(null);original.current=null;setError('');}
 return <section data-reading={reading} className="lesson-library" aria-label="教案庫">
 {!demo&&<p className="workspace-privacy">教案僅供你的帳號使用。請勿輸入學生個資。</p>}
 {/* 保留父層狀態與編輯器；不活躍的清單無須保留 DOM。 */}
 {active&&<div className="lesson-list glass-section collection-list" hidden={reading}><div className="section-heading"><h2>教案庫</h2><div className="lesson-filters"><button className="primary" disabled={busy} onClick={()=>void create(true)}><Plus size={16}/>快速建立課程</button><button className="secondary" disabled={busy} onClick={()=>void create()}>新增教案</button></div></div>
 <form className="lesson-filters" onSubmit={e=>{e.preventDefault();setFilters(f=>applyLessonFilters(f,search,category,tag,true));}}>
 <label className="search-field"><Search size={16}/><input aria-label="搜尋教案" value={search} maxLength={80} onChange={e=>setSearch(e.target.value)} placeholder="搜尋標題、內容、分類…"/></label>{scope===null&&<input aria-label="分類精確篩選" value={category} maxLength={80} onChange={e=>setCategory(e.target.value)} placeholder="分類"/>}<CategoryScope scope={scope} tag={tagScope} clear={clearScope}/><input aria-label="標籤篩選" value={tag} maxLength={80} onChange={e=>setTag(e.target.value)} placeholder="標籤"/><button className="secondary" type="submit">搜尋</button><button type="button" className="icon" title="重新載入清單" aria-label="重新載入清單" onClick={()=>setRefresh(n=>n+1)}><RefreshCw size={17}/></button></form>
 {collectionFeedback(listBusy&&!retaining,rows.length,listError,()=>setRefresh(n=>n+1))??(rows.length?<div className="lesson-rows" aria-busy={listBusy}>{rows.map(r=><CollectionRow key={r.id} id={r.id} selected={draft?.id===r.id} busy={busy} open={open} icon={<BookOpen size={19}/>} title={r.title_md} detail={(r.category_md||'未分類')+(r.tags_md?' · '+r.tags_md:'')}/>)}</div>:<CollectionState kind={scope!==null||filters.q||filters.category||filters.tag?'search':'empty'} title={scope!==null||filters.q||filters.category||filters.tag?'沒有符合條件的教案':'建立第一份教案'} detail={scope!==null||filters.q||filters.category||filters.tag?'試試其他關鍵字，或清除篩選條件。':'從教學目標、課程流程與活動開始。'} actionLabel={scope!==null||filters.q||filters.category||filters.tag?'清除篩選':'新增第一份教案'} disabled={busy} onAction={()=>{if(scope!==null||filters.q||filters.category||filters.tag){setSearch('');setCategory('');setTag('');setFilters(emptyFilters);clearScope();}else void create();}}/>)}
 <CollectionPagination page={filters.page} busy={listBusy} more={more} previous={()=>setFilters(f=>({...f,page:f.page-1}))} next={()=>setFilters(f=>({...f,page:f.page+1}))}/></div>}
 {opening&&active&&!editing&&<ReaderLoading/>}{error&&!draft&&!opening&&<p role="alert" className="lesson-error">{error}</p>}{draft&&!editing&&!opening&&<div className="lesson-detail glass-section reader-panel"><ReaderToolbar onBack={backToList} busy={busy} more={<DocumentMenu doc={draft} busy={busy} copy={()=>void save(true)} read={()=>void open(draft.id)} remove={()=>void remove()}/>}>{busy&&<PendingStatus label="處理中…"/>}<button className="primary" disabled={busy} onClick={edit}>編輯教案</button></ReaderToolbar>{error&&<p role="alert" className="lesson-error">{error}</p>}{active&&canLink&&draft.revision>0&&<LessonAssets key={draft.id} id={draft.id} initialOpen={!draft.body_md.trim()} onOpen={onLinkedOpen}/>}<ReadDocument doc={draft}/><ReaderEnd onBack={backToList} busy={busy}/></div>}
 {editing&&original.current&&!opening&&<div className="glass-section reader-panel reader-behind" aria-hidden="true"><ReadDocument doc={original.current}/></div>}{draft&&editing&&<ChunkBoundary><Suspense fallback={active?<EditorLoading name="教案" cancel={cancelEdit}/>:null}><LessonEditor active={active} quick={quick} draft={draft} busy={busy} dirty={dirty} saved={saved} error={error} notify={notify} change={change} cancelEdit={cancelEdit} save={save} open={open} remove={remove}/></Suspense></ChunkBoundary>}</section>;
}
