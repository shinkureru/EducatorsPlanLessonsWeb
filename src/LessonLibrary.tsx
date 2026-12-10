import './collection-density.css';
import CategoryScope from './components/CategoryScope';
import {ReaderToolbar,ReaderEnd,useReadingNavigation} from './ReadingNavigation';
import CollectionState from './CollectionState';
import CollectionPagination from './components/CollectionPagination';
import {useCollectionRead,useDraftGuard} from './lib/useCollectionRead';
import {lockedOperation} from './lib/lockedOperation';
import {lazy,Suspense,useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {BookOpen,Plus,Search,RefreshCw,ChevronLeft,ChevronRight,Copy} from 'lucide-react';
import ChunkBoundary from './ChunkBoundary';
import {Skeleton,PendingStatus} from './LoadingFeedback';
import {useConfirm,discard,deletion} from './Confirmation';
import ReadDocument from './ReadDocument';
import {DocumentMenu} from './DocumentActions';
import {ApiError,demo,lessonApi} from './lessonApi';
import type {Draft,Filters,Summary} from './lessonApi';
import {applyLessonFilters} from './lib/listFilters.mjs';
import {PRESENTATION_TAG,splitTags} from './lib/tags.mjs';
import type {LinkedCreate} from './components/LinkedCreate';
import type {ResourceSummary} from './resourceApi';
const LessonEditor=lazy(()=>import('./features/lessons/LessonEditor'));
const emptyFilters:Filters={q:'',category:'',tag:'',page:1};
// 新教案使用預設 Markdown 結構；revision 0 代表尚未儲存。
const blank=():Draft=>({id:crypto.randomUUID(),title_md:'',body_md:'## 教學目標\n\n## 教材準備\n\n## 課堂流程\n\n## 成果檢核\n\n## 課後反思',category_md:'',tags_md:'',revision:0});
function describe(e:unknown){if(e instanceof ApiError){if(e.status===409)return '版本衝突或容量限制，原稿仍保留；請重新載入雲端版本或另存副本。';if(e.status===401||e.status===403)return '登入或授權已失效，請重新登入；先匯出未儲存內容。';if(e.status===404)return '教案可能已刪除或不存在。';if(e.status===400||e.status===413)return '內容不符合格式或容量限制。';}return '連線或服務未確認，請勿視為已儲存；可重試或匯出。';}
// 教案閱讀器中的關聯資產只在展開時讀取；使用同一教材 API，按教案 ID 分頁。
function LessonAssets({id,onOpen}:{id:string;onOpen:(path:LinkedCreate['path'],lessonId:string,resourceId:string)=>void}){
 const [expanded,setExpanded]=useState(false),[page,setPage]=useState(1),[refresh,setRefresh]=useState(0);
 // 不預先載入教材 API；離開閱讀器或收合時取消尚未完成的清單請求。
 const load=useCallback(async(signal:AbortSignal)=>{const {resourceApi}=await import('./resourceApi');signal.throwIfAborted();return resourceApi.list('material','',false,page,signal,null,null,id);},[id,page]);
 const {rows,more,loading,listError}=useCollectionRead<ResourceSummary>(expanded,JSON.stringify([id,page]),refresh,setRefresh,load,describe);
 return <details className="reader-attachments" data-linked-assets="" onToggle={e=>setExpanded(e.currentTarget.open)}><summary>關聯簡報與教材</summary>{expanded&&<>{loading?<Skeleton label="載入關聯教材…" rows={2}/>:listError?<CollectionState kind="error" title="無法載入關聯教材" detail={listError} actionLabel="重新載入" onAction={()=>setRefresh(n=>n+1)}/>:rows.length?<div className="lesson-rows">{rows.map(r=>{const presentation=splitTags(r.tags_md).includes(PRESENTATION_TAG);return <button type="button" className="lesson-row" key={r.id} data-asset-id={r.id} onClick={()=>onOpen(presentation?'/presentations':'/resources',id,r.id)}><span className="lesson-row-text"><span className="row-title">{r.title_md}</span><small>{presentation?'簡報':'教材'} · {r.category_md||'未分類'}</small></span></button>;})}</div>:<p className="small-note">尚無關聯簡報或教材。可在教材資源庫設定關聯教案。</p>}{(page>1||more)&&<CollectionPagination page={page} busy={loading} more={more} previous={()=>setPage(p=>p-1)} next={()=>setPage(p=>p+1)}/>}</>}</details>;
}
// 教案庫集中管理草稿、版本、確認視窗與閱讀導覽。
export default function LessonLibrary({active,notify,scope,tagScope,clearScope,canLink,onLinkedOpen}:{active:boolean;canLink:boolean;onLinkedOpen:(path:LinkedCreate['path'],lessonId:string,resourceId:string)=>void;scope:string|null;tagScope:boolean;clearScope:()=>void;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();const [opening,setOpening]=useState(false);
 const [filters,setFilters]=useState(emptyFilters),[search,setSearch]=useState(''),[category,setCategory]=useState(''),[tag,setTag]=useState('');
 const [draft,setDraft]=useState<Draft|null>(null),[dirty,setDirty]=useState(false);
 const [editing,setEditing]=useState(false);const original=useRef<Draft|null>(null);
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
 async function create(){rememberList();if(lock.current||!await canLeave()||lock.current)return;original.current=editing?original.current:draft?{...draft}:null;setEditing(true);setDraft({...blank(),category_md:tagScope?'':scope??'',tags_md:tagScope?scope??'':''});setDirty(true);setSaved('');setError('');}
 function edit(){if(!draft||lock.current)return;original.current={...draft};setEditing(true);setError('');}
 async function cancelEdit(){if(lock.current||(dirty&&!await ask(discard()))||lock.current)return;setDraft(original.current);original.current=null;setEditing(false);setDirty(false);setError('');setSaved('已儲存');}
 const run=(fn:()=>Promise<void>)=>lockedOperation(lock,setBusy,setError,describe,fn);
 async function open(id:string){if(lock.current||!await canLeave()||lock.current)return;rememberList(id);setOpening(true);try{await run(async()=>{const l=await lessonApi.get(id);setDraft(l);setDirty(false);original.current=null;setEditing(false);setSaved(demo?'展示模式':'已儲存');});}finally{setOpening(false);}}
 // 儲存與另存副本共用版本契約；失敗不清除草稿。
 async function save(copy=false){if(!draft||lock.current)return;if(!draft.title_md.trim()){setError('請先輸入教案標題。');return;}const snapshot=copy?{...draft,id:crypto.randomUUID(),revision:0}:draft;if(copy&&editing){setDraft(snapshot);setDirty(true);setSaved('');}await run(async()=>{const l=await lessonApi.save(snapshot);setDraft(l);setDirty(false);original.current=null;setEditing(false);setSaved(demo?'展示模式已儲存（重整會消失）':'已儲存');notify('教案已儲存');setRefresh(n=>n+1);});}
 async function remove(){if(!draft||lock.current||!draft.revision||!await ask(deletion('這份教案將永久刪除，且無法復原。')))return;await run(async()=>{await lessonApi.remove(draft);setDraft(null);original.current=null;setEditing(false);setDirty(false);setSaved('');notify('教案已刪除');setRefresh(n=>n+1);});}
 // 離開功能時重置閱讀器，保留未完成的浮窗草稿與篩選。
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
 <label className="search-field"><Search size={16}/><input aria-label="搜尋教案" value={search} maxLength={80} onChange={e=>setSearch(e.target.value)} placeholder="搜尋標題、內容、分類…"/></label>{scope===null&&<input aria-label="分類精確篩選" value={category} maxLength={80} onChange={e=>setCategory(e.target.value)} placeholder="分類"/>}<CategoryScope scope={scope} tag={tagScope} clear={clearScope}/><input aria-label="標籤篩選" value={tag} maxLength={80} onChange={e=>setTag(e.target.value)} placeholder="標籤"/><button className="secondary" type="submit">搜尋</button><button type="button" className="icon" title="重新載入清單" aria-label="重新載入清單" onClick={()=>setRefresh(n=>n+1)}><RefreshCw size={17}/></button></form>
 {listBusy&&!retaining?<Skeleton label="載入清單…" rows={Math.max(1,Math.min(3,rows.length||3))}/>:listError?<CollectionState kind="error" title="暫時無法載入" detail={listError} actionLabel="重新載入" onAction={()=>setRefresh(n=>n+1)}/>:rows.length?<div className="lesson-rows" aria-busy={listBusy}>{rows.map(r=><button className={'lesson-row '+(draft?.id===r.id?'selected':'')} aria-pressed={draft?.id===r.id} key={r.id} data-record-id={r.id} disabled={busy} onClick={()=>void open(r.id)}><BookOpen size={19}/><span className="lesson-row-text"><span className="row-title">{r.title_md}</span><small>{r.category_md||'未分類'}{r.tags_md?' · '+r.tags_md:''}</small></span></button>)}</div>:<CollectionState kind={scope!==null||filters.q||filters.category||filters.tag?'search':'empty'} title={scope!==null||filters.q||filters.category||filters.tag?'沒有符合條件的教案':'建立第一份教案'} detail={scope!==null||filters.q||filters.category||filters.tag?'試試其他關鍵字，或清除篩選條件。':'從教學目標、課程流程與活動開始。'} actionLabel={scope!==null||filters.q||filters.category||filters.tag?'清除篩選':'新增第一份教案'} disabled={busy} onAction={()=>{if(scope!==null||filters.q||filters.category||filters.tag){setSearch('');setCategory('');setTag('');setFilters(emptyFilters);clearScope();}else void create();}}/>}
 <CollectionPagination page={filters.page} busy={listBusy} more={more} previous={()=>setFilters(f=>({...f,page:f.page-1}))} next={()=>setFilters(f=>({...f,page:f.page+1}))}/></div>}
 {opening&&active&&!editing&&<div className="glass-section reader-panel"><Skeleton variant="document" label="載入詳細內容…"/></div>}{error&&!draft&&!opening&&<p role="alert" className="lesson-error">{error}</p>}{draft&&!editing&&!opening&&<div className="lesson-detail glass-section reader-panel"><ReaderToolbar onBack={backToList} busy={busy} more={<DocumentMenu doc={draft} busy={busy} copy={()=>void save(true)} read={()=>void open(draft.id)} remove={()=>void remove()}/>}>{busy&&<PendingStatus label="處理中…"/>}<button className="primary" disabled={busy} onClick={edit}>編輯教案</button></ReaderToolbar>{error&&<p role="alert" className="lesson-error">{error}</p>}{active&&canLink&&draft.revision>0&&<LessonAssets key={draft.id} id={draft.id} onOpen={onLinkedOpen}/>}<ReadDocument doc={draft}/><ReaderEnd onBack={backToList} busy={busy}/></div>}
 {editing&&original.current&&!opening&&<div className="glass-section reader-panel reader-behind" aria-hidden="true"><ReadDocument doc={original.current}/></div>}{draft&&editing&&<ChunkBoundary><Suspense fallback={active?<div className="glass-section" aria-label="教案編輯器載入中"><Skeleton variant="compact" label="載入教案編輯器…"/><button className="secondary" onClick={()=>void cancelEdit()}>取消編輯</button></div>:null}><LessonEditor active={active} draft={draft} busy={busy} dirty={dirty} saved={saved} error={error} notify={notify} change={change} cancelEdit={cancelEdit} save={save} open={open} remove={remove}/></Suspense></ChunkBoundary>}</section>;
}
