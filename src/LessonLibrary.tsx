import {ReaderToolbar,ReaderEnd,useReadingNavigation} from './ReadingNavigation';
import CollectionState from './CollectionState';
import {explainOperation,invalidateLists} from './apiClient';
import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {BookOpen,Plus,Search,RefreshCw,ChevronLeft,ChevronRight,Copy} from 'lucide-react';
import ChunkBoundary from './ChunkBoundary';
import {Skeleton,PendingStatus} from './LoadingFeedback';
import {useConfirm,discard,deletion} from './Confirmation';
import ReadDocument from './ReadDocument';
import DocumentActions from './DocumentActions';
import {ApiError,demo,lessonApi} from './lessonApi';
import type {Draft,Filters,Summary} from './lessonApi';
import {applyLessonFilters} from './lib/listFilters.mjs';
const LessonEditor=lazy(()=>import('./features/lessons/LessonEditor'));
const emptyFilters:Filters={q:'',category:'',tag:'',page:1};
const blank=():Draft=>({id:crypto.randomUUID(),title_md:'',body_md:'## 教學目標\n\n## 教材準備\n\n## 課堂流程\n\n## 成果檢核\n\n## 課後反思',category_md:'',tags_md:'',revision:0});
function describe(e:unknown){if(e instanceof ApiError){if(e.status===409)return '版本衝突或容量限制，原稿仍保留；請重新載入雲端版本或另存副本。';if(e.status===401||e.status===403)return '登入或授權已失效，請重新登入；先匯出未儲存內容。';if(e.status===404)return '教案可能已刪除或不存在。';if(e.status===400||e.status===413)return '內容不符合格式或容量限制。';}return '連線或服務未確認，請勿視為已儲存；可重試或匯出。';}
export default function LessonLibrary({active,notify}:{active:boolean;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();const [opening,setOpening]=useState(false);
 const [filters,setFilters]=useState(emptyFilters),[search,setSearch]=useState(''),[category,setCategory]=useState(''),[tag,setTag]=useState('');
 const [rows,setRows]=useState<Summary[]>([]),[more,setMore]=useState(false),[draft,setDraft]=useState<Draft|null>(null),[dirty,setDirty]=useState(false);
 const [editing,setEditing]=useState(false);const original=useRef<Draft|null>(null);
 const [listBusy,setListBusy]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[listError,setListError]=useState(''),[saved,setSaved]=useState('');
 const listSeq=useRef(0),lock=useRef(false),[refresh,setRefresh]=useState(0);
 useEffect(()=>{if(!active)return;const visible=()=>{if(!document.hidden)setRefresh(n=>n+1);};document.addEventListener('visibilitychange',visible);return()=>document.removeEventListener('visibilitychange',visible);},[active]);
 useEffect(()=>{if(!active)return;const t=setTimeout(()=>setFilters(f=>applyLessonFilters(f,search,category,tag)),350);return()=>clearTimeout(t);},[active,search,category,tag]);
 const loadedKey=useRef(''),refreshSeen=useRef(refresh);const [retaining,setRetaining]=useState(false);
 useEffect(()=>{if(!active)return;const ac=new AbortController();if(refreshSeen.current!==refresh){refreshSeen.current=refresh;invalidateLists();}const key=JSON.stringify(filters);setRetaining(loadedKey.current===key);const seq=++listSeq.current;setListBusy(true);setListError('');void lessonApi.list(filters,ac.signal).then(r=>{if(seq!==listSeq.current)return;loadedKey.current=key;setRows(r.items);setMore(r.hasMore);}).catch(e=>{if(seq===listSeq.current){setRows([]);setMore(false);setListError(describe(e));}}).finally(()=>{if(seq===listSeq.current)setListBusy(false);});return()=>{listSeq.current++;ac.abort();};},[active,filters,refresh]);
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
 const canLeave=async()=>!dirty||await ask(discard());
 function change(k:keyof Pick<Draft,'title_md'|'body_md'|'category_md'|'tags_md'>,v:string){if(lock.current)return;setDraft(d=>d?{...d,[k]:v}:d);setDirty(true);setSaved('');}
 async function create(){rememberList();if(lock.current||!await canLeave()||lock.current)return;original.current=editing?original.current:draft?{...draft}:null;setEditing(true);setDraft(blank());setDirty(true);setSaved('');setError('');}
 function edit(){if(!draft||lock.current)return;original.current={...draft};setEditing(true);setError('');}
 async function cancelEdit(){if(lock.current||(dirty&&!await ask(discard()))||lock.current)return;setDraft(original.current);original.current=null;setEditing(false);setDirty(false);setError('');setSaved('已儲存');}
 async function run(fn:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await fn();}catch(e){setError(explainOperation(e,describe(e)));}finally{lock.current=false;setBusy(false);}}
 async function open(id:string){if(lock.current||!await canLeave()||lock.current)return;rememberList(id);setOpening(true);try{await run(async()=>{const l=await lessonApi.get(id);setDraft(l);setDirty(false);original.current=null;setEditing(false);setSaved(demo?'展示模式':'已儲存');});}finally{setOpening(false);}}
 async function save(copy=false){if(!draft||lock.current)return;if(!draft.title_md.trim()){setError('請先輸入教案標題。');return;}const snapshot=copy?{...draft,id:crypto.randomUUID(),revision:0}:draft;if(copy&&editing){setDraft(snapshot);setDirty(true);setSaved('');}await run(async()=>{const l=await lessonApi.save(snapshot);setDraft(l);setDirty(false);original.current=null;setEditing(false);setSaved(demo?'展示模式已儲存（重整會消失）':'已儲存');notify('教案已儲存');setRefresh(n=>n+1);});}
 async function remove(){if(!draft||lock.current||!draft.revision||!await ask(deletion('這份教案將永久刪除，且無法復原。')))return;await run(async()=>{await lessonApi.remove(draft);setDraft(null);original.current=null;setEditing(false);setDirty(false);setSaved('');notify('教案已刪除');setRefresh(n=>n+1);});}
 // Reset the reader on departure, but preserve in-progress modal drafts and filters.
 const leftCollection=useRef(false);
 useLayoutEffect(()=>{if(!active)leftCollection.current=true;if(!leftCollection.current)return;if(editing){if(active&&!busy&&!opening)leftCollection.current=false;return;}if(busy||opening)return;setDraft(null);original.current=null;setError('');leftCollection.current=false;},[active,editing,busy,opening]);
 const reading=opening||(!editing&&!!draft)||(editing&&!!original.current);
 const rememberList=useReadingNavigation(active,reading);
 function backToList(){if(lock.current||editing)return;setDraft(null);original.current=null;setError('');}
 return <section data-reading={reading} className="lesson-library" aria-label="教案庫">
 {!demo&&<p className="workspace-privacy">教案僅供你的帳號使用。請勿輸入學生個資。</p>}
 {/* Keep parent state and editor mounted; inactive collection DOM does not need to exist. */}
 {active&&<div className="lesson-list glass-section collection-list" hidden={reading}><div className="section-heading"><h2>教案庫</h2><button className="primary" disabled={busy} onClick={create}><Plus size={16}/>新增教案</button></div>
 <form className="lesson-filters" onSubmit={e=>{e.preventDefault();setFilters(f=>applyLessonFilters(f,search,category,tag,true));}}>
 <label className="search-field"><Search size={16}/><input aria-label="搜尋教案" value={search} maxLength={80} onChange={e=>setSearch(e.target.value)} placeholder="搜尋標題、內容、分類…"/></label><input aria-label="分類精確篩選" value={category} maxLength={80} onChange={e=>setCategory(e.target.value)} placeholder="分類"/><input aria-label="標籤篩選" value={tag} maxLength={80} onChange={e=>setTag(e.target.value)} placeholder="標籤"/><button className="secondary" type="submit">搜尋</button><button type="button" className="icon" title="重新載入清單" aria-label="重新載入清單" onClick={()=>setRefresh(n=>n+1)}><RefreshCw size={17}/></button></form>
 {listBusy&&!retaining?<Skeleton label="載入清單…" rows={Math.max(1,Math.min(3,rows.length||3))}/>:listError?<CollectionState kind="error" title="暫時無法載入" detail={listError} actionLabel="重新載入" onAction={()=>setRefresh(n=>n+1)}/>:rows.length?<div className="lesson-rows" aria-busy={listBusy}>{rows.map(r=><button className={'lesson-row '+(draft?.id===r.id?'selected':'')} aria-pressed={draft?.id===r.id} key={r.id} data-record-id={r.id} disabled={busy} onClick={()=>void open(r.id)}><BookOpen size={19}/><span className="lesson-row-text"><span className="row-title">{r.title_md}</span><small>{r.category_md||'未分類'}{r.tags_md?' · '+r.tags_md:''}</small></span></button>)}</div>:<CollectionState kind={filters.q||filters.category||filters.tag?'search':'empty'} title={filters.q||filters.category||filters.tag?'沒有符合條件的教案':'建立第一份教案'} detail={filters.q||filters.category||filters.tag?'試試其他關鍵字，或清除篩選條件。':'從教學目標、課程流程與活動開始。'} actionLabel={filters.q||filters.category||filters.tag?'清除篩選':'新增第一份教案'} disabled={busy} onAction={()=>{if(filters.q||filters.category||filters.tag){setSearch('');setCategory('');setTag('');setFilters(emptyFilters);}else void create();}}/>}
 <div className="lesson-pagination"><button className="icon" aria-label="上一頁" disabled={filters.page<=1||listBusy} onClick={()=>setFilters(f=>({...f,page:f.page-1}))}><ChevronLeft size={17}/></button><span>第 {filters.page} 頁</span><button className="icon" aria-label="下一頁" disabled={!more||listBusy} onClick={()=>setFilters(f=>({...f,page:f.page+1}))}><ChevronRight size={17}/></button></div></div>}
 {opening&&active&&!editing&&<div className="glass-section reader-panel"><Skeleton variant="document" label="載入詳細內容…"/></div>}{error&&!draft&&!opening&&<p role="alert" className="lesson-error">{error}</p>}{draft&&!editing&&!opening&&<div className="lesson-detail glass-section reader-panel"><ReaderToolbar onBack={backToList} busy={busy} more={<><DocumentActions doc={draft} disabled={busy}/><button className="secondary" disabled={busy} onClick={()=>void save(true)}><Copy size={16}/>另存副本</button><button className="secondary" disabled={busy} onClick={()=>void open(draft.id)}>重新讀取</button><button className="secondary danger" disabled={busy} onClick={()=>void remove()}>刪除</button></>}>{busy&&<PendingStatus label="處理中…"/>}<button className="primary" disabled={busy} onClick={edit}>編輯教案</button></ReaderToolbar>{error&&<p role="alert" className="lesson-error">{error}</p>}<ReadDocument doc={draft}/><ReaderEnd onBack={backToList} busy={busy}/></div>}
 {editing&&original.current&&!opening&&<div className="glass-section reader-panel reader-behind" aria-hidden="true"><ReadDocument doc={original.current}/></div>}{draft&&editing&&<ChunkBoundary><Suspense fallback={active?<div className="glass-section" aria-label="教案編輯器載入中"><Skeleton variant="compact" label="載入教案編輯器…"/><button className="secondary" onClick={()=>void cancelEdit()}>取消編輯</button></div>:null}><LessonEditor active={active} draft={draft} busy={busy} dirty={dirty} saved={saved} error={error} notify={notify} change={change} cancelEdit={cancelEdit} save={save} open={open} remove={remove}/></Suspense></ChunkBoundary>}</section>;
}
