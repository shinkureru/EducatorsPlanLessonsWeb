import CollectionRow from './components/CollectionRow';
import './collection-density.css';
import {ReaderToolbar,ReaderEnd,useReadingNavigation,useResetReaderOnDeparture} from './ReadingNavigation';
import CollectionState,{collectionFeedback,CollectionSearch,CollectionRefresh,CollectionAdd} from './CollectionState';
import CollectionPagination from './components/CollectionPagination';
import {useLinkedCreate,LinkedCreatePending} from './components/LinkedCreate';
import type {LinkedCreate} from './components/LinkedCreate';
import {useCollectionRead,useDraftGuard,useDebouncedQuery} from './lib/useCollectionRead';
import {lockedOperation} from './lib/lockedOperation';
import {lazy,memo,Suspense,useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,StickyNote,Copy,Trash2,Download} from 'lucide-react';
import {Skeleton,PendingStatus} from './LoadingFeedback';
import {useConfirm,discard,deletion} from './Confirmation';
import ChunkBoundary from './ChunkBoundary';
import {downloadBlob} from './lib/download';
import {workspaceApi} from './workspaceApi';
import type {Slot,HistoryNote,HistorySummary} from './workspaceApi';
const Preview=lazy(()=>import('./MarkdownPreview'));
const NoteEditor=lazy(()=>import('./features/notes/NoteEditor'));
const eventName='lesson:notes-changed';
const noteListError=()=> '無法載入筆記，請重新整理清單。';
const time=(s:string|null)=>s?new Date(s).toLocaleString('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}):'舊筆記 · 原始時間未知';
const headline=(s:string)=>s.trim().split('\n')[0].replace(/^\s*[#>\-]+\s*/,'').slice(0,64)||'隨手記';
const empty=(slot:Slot):HistoryNote=>({id:crypto.randomUUID(),slot,body_md:'',revision:0,created_at:null,updated_at:''});
// Keep metadata formatting and the row subtree independent of draft/search-input renders.
const NoteRows=memo(function NoteRows({rows,selectedId,busy,loading,onOpen}:{rows:HistorySummary[];selectedId?:string;busy:boolean;loading:boolean;onOpen:(id:string)=>Promise<void>}){
 const display=useMemo(()=>rows.map(n=>({id:n.id,title:headline(n.excerpt),source:n.slot==='home'?'隨手記':'快速筆記',created:time(n.created_at),excerpt:n.excerpt})),[rows]);
 return <div className="note-rows" aria-busy={loading}>{display.map(n=><CollectionRow key={n.id} id={n.id} selected={selectedId===n.id} busy={busy} open={onOpen} icon={<StickyNote size={18}/>} title={n.title} detail={n.source+' · '+n.created} excerpt={n.excerpt}/>)}</div>;
});
export default function CloudNote({slot,label,active,notify,linkedCreate,clearLinkedCreate}:{slot:Slot;label:string;active:boolean;linkedCreate:LinkedCreate|null;clearLinkedCreate:()=>void;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();const [opening,setOpening]=useState(false);
 const [page,setPage]=useState(1),[input,setInput]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState<Slot|''>(slot==='focus'?'focus':'');
 const [selected,setSelected]=useState<HistoryNote|null>(null),[draft,setDraft]=useState<HistoryNote|null>(null),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[refresh,setRefresh]=useState(0);
 const lock=useRef(false);
 useEffect(()=>{const f=()=>{setPage(1);setRefresh(n=>n+1);};window.addEventListener(eventName,f);return()=>window.removeEventListener(eventName,f);},[]);
 useDebouncedQuery(active,input,query,setQuery,setPage);
 const load=useCallback((signal:AbortSignal)=>workspaceApi.listHistory(filter,query,page,signal),[filter,query,page]);
 const {rows,more,loading,listError,retaining}=useCollectionRead(active,JSON.stringify([filter,query,page]),refresh,setRefresh,load,noteListError,true,true);
 useDraftGuard(dirty);
 function changed(){window.dispatchEvent(new Event(eventName));}
 const run=useCallback((f:()=>Promise<void>)=>lockedOperation(lock,setBusy,setError,()=>'操作未確認，可能是連線、版本衝突或筆記數量上限。原稿保留，請先核對或匯出。',f),[]);
 function create(source:Slot=slot){rememberList();if(lock.current)return;setDraft(empty(source));setDirty(false);setError('');}
 async function cancel(){if(lock.current||(dirty&&!await ask(discard('尚未儲存的筆記將會遺失。')))||lock.current)return;setDraft(null);setDirty(false);setError('');}
 async function save(){if(!draft||!draft.body_md.trim()){setError('請先輸入筆記內容。');return;}await run(async()=>{const n=draft.revision?await workspaceApi.updateHistory(draft):await workspaceApi.createHistory({id:draft.id,slot:draft.slot,body_md:draft.body_md});setSelected(n);setDraft(null);setDirty(false);setQuery('');setInput('');setPage(1);if(slot==='home')setFilter('');changed();notify('筆記已儲存，可在歷史紀錄查看');});}
 async function remove(){if(!selected||!await ask(deletion('這筆筆記將永久刪除，且無法復原。')))return;await run(async()=>{await workspaceApi.removeHistory(selected);setSelected(null);changed();notify('筆記已刪除');});}
 function backToList(){if(lock.current||draft)return;setSelected(null);setError('');}
 // 共用離頁清理流程；各庫仍負責清除自己的資料及附件。
 useResetReaderOnDeparture(active,draft,busy,opening,()=>{setSelected(null);setError('');});
 const reading=opening||!!selected;const rememberList=useReadingNavigation(active,reading);
 const open=useCallback(async(id:string)=>{if(lock.current)return;rememberList(id);setOpening(true);try{await run(async()=>setSelected(await workspaceApi.getHistory(id)));}finally{setOpening(false);}},[rememberList,run]);
 // 素材庫捷徑開啟原筆記或明確新增；草稿或操作進行中保留待處理捷徑，不自動重播。
 const linkedBlocked=!!draft||dirty||busy||opening;
 function startLinked(){if(!active||!linkedCreate||linkedBlocked||lock.current)return;const {resourceId,standalone}=linkedCreate;clearLinkedCreate();if(resourceId)void open(resourceId);else if(standalone)create();}
 useLinkedCreate(active,linkedCreate,linkedBlocked||lock.current,startLinked,notify);
 return <section data-reading={reading} className={'cloud-note note-history '+(slot==='focus'?'note-compact':'')} aria-label={label}>
 {active&&linkedCreate&&!draft&&<LinkedCreatePending request={linkedCreate} blocked={linkedBlocked} start={startLinked} clear={clearLinkedCreate}/>}
 {/* 保留父層狀態與編輯器；不活躍的清單無須保留 DOM。 */}
 {active&&<div className="glass-section collection-list note-collection" hidden={reading}><div className="note-history-head"><CollectionAdd busy={busy} create={()=>create()} size={17}>新增筆記</CollectionAdd>{slot==='home'&&<CollectionAdd busy={busy} create={()=>create('focus')} size={17} secondary>新增快速筆記</CollectionAdd>}<CollectionRefresh note size={17} refresh={()=>setRefresh(n=>n+1)}/></div>
 <div className="section-heading"><h3>歷史紀錄</h3><span>每次新增獨立保存</span></div>
 <div className="note-query-tools"><CollectionSearch className="note-search" label={label+'搜尋'} value={input} change={setInput} placeholder="搜尋筆記內容…" submit={()=>{setQuery(input.trim());setPage(1);}}/>
 {slot==='home'&&<div className="note-filters">{([['','全部'],['home','隨手記'],['focus','快速筆記']] as const).map(([v,t])=><button key={v} className="secondary" aria-pressed={filter===v} onClick={()=>{setFilter(v);setPage(1);}}>{t}</button>)}</div>}</div>
 {collectionFeedback(loading&&!retaining,rows.length,listError,()=>setRefresh(n=>n+1),'載入筆記…')??(rows.length?<NoteRows rows={rows} selectedId={selected?.id} busy={busy} loading={loading} onOpen={open}/>:<CollectionState kind={query||slot==='home'&&filter?'search':'empty'} title={query||slot==='home'&&filter?'沒有符合條件的筆記':'記下第一個靈感'} detail={query||slot==='home'&&filter?'清除篩選後即可查看所有筆記。':'隨時記錄課程想法與待辦事項。'} actionLabel={query||slot==='home'&&filter?'清除篩選':'建立第一則筆記'} disabled={busy} onAction={()=>{if(query||slot==='home'&&filter){setInput('');setQuery('');setFilter(slot==='focus'?'focus':'');setPage(1);}else create();}}/>)}
 <CollectionPagination page={page} busy={loading} more={more} previous={()=>setPage(x=>x-1)} next={()=>setPage(x=>x+1)} note size={16}/>
 </div>}{error&&!draft&&<p role="alert" className="lesson-error">{error}</p>}
 {opening&&<Skeleton variant="document" label="載入筆記內容…"/>}{selected&&!opening&&<article className="read-document note-reader" aria-label="筆記詳情"><ReaderToolbar onBack={backToList} backLabel="返回筆記庫" busy={busy||!!draft} more={<><button className="secondary" disabled={busy} onClick={()=>{setDraft({...empty(selected.slot),body_md:selected.body_md});setDirty(true);setError('');}}><Copy size={15}/>另存新筆記</button><button className="secondary" onClick={()=>downloadBlob(new Blob([selected.body_md],{type:'text/markdown;charset=utf-8'}),'teaching-note.md')}><Download size={15}/>匯出</button><button className="secondary danger" disabled={busy} onClick={()=>void remove()}><Trash2 size={15}/>刪除</button></>}>{busy&&!draft&&<PendingStatus/>}<button className="primary" disabled={busy} onClick={()=>{setDraft({...selected});setDirty(false);setError('');}}>編輯筆記</button></ReaderToolbar><div className="reader-meta"><span>{selected.slot==='home'?'隨手記':'快速筆記'}</span><span>{time(selected.created_at)}</span>{selected.revision>1&&<span>更新 {time(selected.updated_at)}</span>}</div><ChunkBoundary><Suspense fallback={<Skeleton variant="document" label="載入筆記內容…"/>}><Preview value={selected.body_md} outline/></Suspense></ChunkBoundary><ReaderEnd onBack={backToList} backLabel="返回筆記庫" busy={busy||!!draft}/></article>}
 {draft&&<ChunkBoundary><Suspense fallback={active?<div role="status" className="glass-section"><Skeleton variant="compact" label="載入筆記編輯器…"/><button className="secondary" onClick={()=>void cancel()}>取消編輯</button></div>:null}><NoteEditor active={active} draft={draft} busy={busy} dirty={dirty} error={error} label={label} notify={notify} onCancel={cancel} onSave={()=>void save()} onChange={v=>{if(!lock.current){setDraft(d=>d?{...d,body_md:v}:d);setDirty(true);}}}/></Suspense></ChunkBoundary>}
 
 </section>;
}
