import {ReaderToolbar,ReaderEnd,useReadingNavigation} from './ReadingNavigation';
import CollectionState from './CollectionState';
import CollectionPagination from './components/CollectionPagination';
import {explainOperation,invalidateLists} from './apiClient';
import {lockedOperation} from './lib/lockedOperation';
import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Plus,Search,Star,Download,RefreshCw,ChevronLeft,ChevronRight,FileText} from 'lucide-react';
import ChunkBoundary from './ChunkBoundary';
import {Skeleton,PendingStatus} from './LoadingFeedback';
import {useConfirm,discard,deletion} from './Confirmation';
import ReadDocument from './ReadDocument';
import FavoriteToggle from './components/FavoriteToggle';
import AttachmentPreview from './AttachmentPreview';
import {DocumentMenu} from './DocumentActions';
import {lessonApi,demo,ApiError} from './lessonApi';
import type {Summary} from './lessonApi';
import {resourceApi,prepareImage} from './resourceApi';
import type {Kind,Resource,ResourceSummary,Attachment} from './resourceApi';
const ResourceEditor=lazy(()=>import('./features/resources/ResourceEditor'));
const blank=(kind:Kind):Resource=>({id:crypto.randomUUID(),kind,title_md:'',body_md:kind==='film'?'## 影片主題與長度\n\n## 課堂引導問題\n\n## 作文題目\n\n## 延伸活動':'## 教材用途\n\n## 教學引導',category_md:'',tags_md:'',url:'',favorite:0,lesson_id:null,revision:0});
const msg=(e:unknown)=>e instanceof ApiError&&e.status===409?'發生版本衝突、容量限制或仍有附件。保留原稿，請重新整理確認。':e instanceof ApiError&&[401,403].includes(e.status)?'登入或授權失效，請先匯出草稿。':'操作未確認，請檢查網路、檔案格式及容量；上傳失敗請先重新讀取附件再重試。';
const safe=(v:string)=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
export default function ResourceLibrary({active,kind,notify}:{active:boolean;kind:Kind;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();const [opening,setOpening]=useState(false);
 const [rows,setRows]=useState<ResourceSummary[]>([]),[draft,setDraft]=useState<Resource|null>(null),[attachments,setAttachments]=useState<Attachment[]>([]),[lessons,setLessons]=useState<Summary[]>([]),[lessonPage,setLessonPage]=useState(1),[lessonMore,setLessonMore]=useState(false);
 const [editing,setEditing]=useState(false);const original=useRef<Resource|null>(null);const originalAttachments=useRef<Attachment[]>([]);
 const [search,setSearch]=useState(''),[q,setQ]=useState(''),[fav,setFav]=useState(false),[page,setPage]=useState(1),[more,setMore]=useState(false),[refresh,setRefresh]=useState(0),[listBusy,setListBusy]=useState(false),[listError,setListError]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[dirty,setDirty]=useState(false),[keep,setKeep]=useState(false);
 const lock=useRef(false),seq=useRef(0);
 useEffect(()=>{if(!active)return;const visible=()=>{if(!document.hidden)setRefresh(n=>n+1);};document.addEventListener('visibilitychange',visible);return()=>document.removeEventListener('visibilitychange',visible);},[active]);
 useEffect(()=>{if(!active||search.trim()===q)return;const t=setTimeout(()=>{setQ(search.trim());setPage(1);},350);return()=>clearTimeout(t);},[active,search,q]);
 const loadedKey=useRef(''),refreshSeen=useRef(refresh);const [retaining,setRetaining]=useState(false);
 useEffect(()=>{if(!active)return;const ac=new AbortController();if(refreshSeen.current!==refresh){refreshSeen.current=refresh;invalidateLists();}const key=JSON.stringify([kind,q,fav,page]);setRetaining(loadedKey.current===key);const s=++seq.current;setListBusy(true);setListError('');void resourceApi.list(kind,q,fav,page,ac.signal).then(r=>{if(s===seq.current){loadedKey.current=key;setRows(r.items);setMore(r.hasMore);}}).catch(e=>{if(s===seq.current){setRows([]);setMore(false);setListError(msg(e));}}).finally(()=>{if(s===seq.current)setListBusy(false);});return()=>{seq.current++;ac.abort();};},[active,kind,q,fav,page,refresh]);
 const [optionsBusy,setOptionsBusy]=useState(false);
 const hasDraft=!!draft&&editing;
 useEffect(()=>{if(!active||!hasDraft)return;const ac=new AbortController();let live=true;setOptionsBusy(true);void lessonApi.list({q:'',category:'',tag:'',page:lessonPage},ac.signal).then(r=>{if(live){setLessons(r.items);setLessonMore(r.hasMore);}}).catch(()=>{if(live){setLessons([]);setLessonMore(false);}}).finally(()=>{if(live)setOptionsBusy(false);});return()=>{live=false;ac.abort();};},[active,hasDraft,lessonPage,refresh]);
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
 const leave=async()=>!dirty||await ask(discard());
 function change(p:Partial<Resource>){if(lock.current)return;setDraft(d=>d?{...d,...p}:d);setDirty(true);}
 function edit(){if(!draft||lock.current)return;original.current={...draft};originalAttachments.current=attachments;setEditing(true);setError('');}
 async function cancelEdit(){if(lock.current||(dirty&&!await ask(discard()))||lock.current)return;setDraft(original.current);setAttachments(original.current?originalAttachments.current:[]);original.current=null;setEditing(false);setDirty(false);setError('');}
 const run=(fn:()=>Promise<void>)=>lockedOperation(lock,setBusy,setError,msg,fn);
 async function create(){rememberList();if(lock.current||!await leave()||lock.current)return;original.current=editing?original.current:draft?{...draft}:null;if(!editing)originalAttachments.current=attachments;setEditing(true);setDraft(blank(kind));setAttachments([]);setDirty(true);setError('');}
 async function open(id:string){if(lock.current||!await leave()||lock.current)return;rememberList(id);setOpening(true);try{await run(async()=>{const r=await resourceApi.get(id);setDraft(r.resource);setAttachments(r.files);setDirty(false);original.current=null;setEditing(false);});}finally{setOpening(false);}}
 async function save(){if(!draft||!draft.title_md.trim()){setError('請輸入標題。');return;}if(draft.url&&!safe(draft.url)){setError('只接受不含帳密的 HTTPS 網址。');return;}await run(async()=>{const r=await resourceApi.save(draft);setDraft(r);setDirty(false);original.current=null;setEditing(false);notify('教材已儲存');setRefresh(x=>x+1);});}
 // Reader favorites persist immediately through the existing owner/revision-checked save path.
 async function toggleFavorite(){if(!draft?.revision||editing||dirty||lock.current)return;const favorite=draft.favorite?0:1;await run(async()=>{const r=await resourceApi.save({...draft,favorite});setDraft(r);setRefresh(x=>x+1);notify(favorite?'已加入收藏':'已取消收藏');});}
 async function remove(){if(!draft||!draft.revision||!await ask(deletion('教材將永久刪除；如有附件，請先移除附件。')))return;await run(async()=>{await resourceApi.remove(draft);setDraft(null);original.current=null;setEditing(false);setAttachments([]);setDirty(false);setRefresh(x=>x+1);notify('已刪除教材');});}
 async function upload(file:File){if(!draft?.revision||dirty)return;await run(async()=>{const f=await prepareImage(file,keep);await resourceApi.upload(draft.id,f);const r=await resourceApi.get(draft.id);setAttachments(r.files);originalAttachments.current=r.files;notify('附件已上傳');});}
 async function deleteFile(id:string){if(!draft||!await ask(deletion('此附件將永久刪除，無法復原。')))return;await run(async()=>{await resourceApi.deleteFile(id);setAttachments(a=>a.filter(f=>f.id!==id));originalAttachments.current=originalAttachments.current.filter(f=>f.id!==id);notify('附件已移除');});}
 // Reset the reader on departure, but preserve in-progress modal drafts and filters.
 const leftCollection=useRef(false);
 useLayoutEffect(()=>{if(!active)leftCollection.current=true;if(!leftCollection.current)return;if(editing){if(active&&!busy&&!opening)leftCollection.current=false;return;}if(busy||opening)return;setDraft(null);original.current=null;setError('');setAttachments([]);originalAttachments.current=[];leftCollection.current=false;},[active,editing,busy,opening]);
 const reading=opening||(!editing&&!!draft)||(editing&&!!original.current);
 const rememberList=useReadingNavigation(active,reading);
 function backToList(){if(lock.current||editing)return;setDraft(null);setAttachments([]);original.current=null;setError('');}
 return <section data-reading={reading} className="lesson-library">{!demo&&<p className="workspace-privacy">私人教材庫；影片僅收藏連結，不會下載或自動載入外部影片。</p>}
 {/* Keep parent state and editor mounted; inactive collection DOM does not need to exist. */}
 {active&&<div className="glass-section collection-list" hidden={reading}><div className="section-heading"><h2>{kind==='film'?'短片與作文收藏':'教材資源庫'}</h2><button className="primary" disabled={busy} onClick={create}><Plus size={16}/>新增{kind==='film'?'短片':'教材'}</button></div>
 <form className="lesson-filters" onSubmit={e=>{e.preventDefault();setQ(search.trim());setPage(1);}}><label className="search-field"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} maxLength={80} placeholder="搜尋標題、內文、標籤" aria-label="搜尋教材"/></label><button className="secondary">搜尋</button><button type="button" className="secondary" aria-pressed={fav} onClick={()=>{setFav(x=>!x);setPage(1);}}><Star size={16} fill={fav?'currentColor':'none'}/>收藏</button><button type="button" className="icon" aria-label="重新載入清單" onClick={()=>setRefresh(x=>x+1)}><RefreshCw size={16}/></button></form>
 {listBusy&&!retaining?<Skeleton label="載入清單…" rows={Math.max(1,Math.min(3,rows.length||3))}/>:listError?<CollectionState kind="error" title="暫時無法載入" detail={listError} actionLabel="重新載入" onAction={()=>setRefresh(n=>n+1)}/>:rows.length?<div className="lesson-rows" aria-busy={listBusy}>{rows.map(r=><button key={r.id} data-record-id={r.id} className={'lesson-row '+(draft?.id===r.id?'selected':'')} aria-pressed={draft?.id===r.id} disabled={busy} onClick={()=>void open(r.id)}><FileText size={18}/><span className="lesson-row-text"><span className="row-title">{r.title_md}</span><small>{r.category_md||'未分類'} · {r.tags_md}</small></span>{r.favorite===1&&<Star size={16} fill="currentColor"/>}</button>)}</div>:<CollectionState kind={q||fav?'search':'empty'} title={q||fav?'沒有符合條件的資料':kind==='film'?'收藏第一部短片':'建立第一份教材'} detail={q||fav?'清除搜尋及收藏篩選，查看所有資料。':kind==='film'?'整理影片來源、引導提問與作文靈感。':'集中課程素材、參考資料與附件。'} actionLabel={q||fav?'清除篩選':kind==='film'?'新增第一部短片':'新增第一份教材'} disabled={busy} onAction={()=>{if(q||fav){setSearch('');setQ('');setFav(false);setPage(1);}else void create();}}/>}
 <CollectionPagination page={page} busy={listBusy} more={more} previous={()=>setPage(x=>x-1)} next={()=>setPage(x=>x+1)}/></div>}
 {opening&&active&&!editing&&<div className="glass-section reader-panel"><Skeleton variant="document" label="載入詳細內容…"/></div>}{error&&!draft&&!opening&&<p role="alert" className="lesson-error">{error}</p>}{draft&&!editing&&!opening&&<div className="glass-section reader-panel"><ReaderToolbar onBack={backToList} busy={busy} more={<DocumentMenu doc={draft} busy={busy} read={()=>void open(draft.id)} remove={()=>void remove()}/>}>{busy&&<PendingStatus label="處理中…"/>}<FavoriteToggle pressed={draft.favorite===1} disabled={busy} onToggle={()=>void toggleFavorite()}/><button className="primary" disabled={busy} onClick={edit}>編輯{kind==='film'?'短片':'教材'}</button></ReaderToolbar>{error&&<p role="alert" className="lesson-error">{error}</p>}<ReadDocument doc={draft}>{attachments.length>0&&<section className="reader-attachments"><h3>附件</h3><div className="attachment-grid">{attachments.map(f=><div className="attachment-tile" key={f.id}><AttachmentPreview file={f} active={active&&!editing}/><div className="attachment-row"><FileText size={17}/><span>{f.filename}</span><button className="secondary" disabled={busy||f.state!=='ready'} onClick={()=>void run(async()=>resourceApi.download(f))}><Download size={16}/>下載</button></div></div>)}</div></section>}</ReadDocument><ReaderEnd onBack={backToList} busy={busy}/></div>}
 {editing&&original.current&&!opening&&<div className="glass-section reader-panel reader-behind" aria-hidden="true"><ReadDocument doc={original.current}/></div>}{draft&&editing&&<ChunkBoundary><Suspense fallback={active?<div className="glass-section" aria-label="教材編輯器載入中"><Skeleton variant="compact" label="載入教材編輯器…"/><button className="secondary" onClick={()=>void cancelEdit()}>取消編輯</button></div>:null}><ResourceEditor active={active} kind={kind} draft={draft} busy={busy} dirty={dirty} error={error} notify={notify} change={change} cancelEdit={cancelEdit} save={save} open={open} remove={remove} safe={safe} optionsBusy={optionsBusy} lessons={lessons} lessonPage={lessonPage} lessonMore={lessonMore} previousLessons={()=>setLessonPage(x=>x-1)} nextLessons={()=>setLessonPage(x=>x+1)} keep={keep} setKeep={setKeep} attachments={attachments} upload={upload} deleteFile={deleteFile} download={f=>run(async()=>resourceApi.download(f))}/></Suspense></ChunkBoundary>}
 </section>;
}
