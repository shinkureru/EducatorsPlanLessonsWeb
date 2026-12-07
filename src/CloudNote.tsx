import {ReaderToolbar,ReaderEnd,useReadingNavigation} from './ReadingNavigation';
import CollectionState from './CollectionState';
import {explainOperation,invalidateLists} from './apiClient';
import {lazy,memo,Suspense,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Plus,Search,RefreshCw,ChevronLeft,ChevronRight,StickyNote,Copy,Trash2,Download} from 'lucide-react';
import {Skeleton,PendingStatus} from './LoadingFeedback';
import {useConfirm,discard,deletion} from './Confirmation';
import ChunkBoundary from './ChunkBoundary';
import {downloadBlob} from './lib/download';
import {workspaceApi} from './workspaceApi';
import type {Slot,HistoryNote,HistorySummary} from './workspaceApi';
const Preview=lazy(()=>import('./MarkdownPreview'));
const NoteEditor=lazy(()=>import('./features/notes/NoteEditor'));
const eventName='lesson:notes-changed';
const time=(s:string|null)=>s?new Date(s).toLocaleString('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}):'舊筆記 · 原始時間未知';
const headline=(s:string)=>s.trim().split('\n')[0].replace(/^\s*[#>\-]+\s*/,'').slice(0,64)||'隨手記';
const empty=(slot:Slot):HistoryNote=>({id:crypto.randomUUID(),slot,body_md:'',revision:0,created_at:null,updated_at:''});
// Keep metadata formatting and the row subtree independent of draft/search-input renders.
const NoteRows=memo(function NoteRows({rows,selectedId,busy,loading,onOpen}:{rows:HistorySummary[];selectedId?:string;busy:boolean;loading:boolean;onOpen:(id:string)=>Promise<void>}){
 const display=useMemo(()=>rows.map(n=>({id:n.id,title:headline(n.excerpt),source:n.slot==='home'?'隨手記':'快速筆記',created:time(n.created_at),excerpt:n.excerpt})),[rows]);
 return <div className="note-rows" aria-busy={loading}>{display.map(n=><button className={'lesson-row '+(selectedId===n.id?'selected':'')} aria-pressed={selectedId===n.id} key={n.id} data-record-id={n.id} disabled={busy} onClick={()=>void onOpen(n.id)}><StickyNote size={18}/><span className="lesson-row-text"><span className="row-title">{n.title}</span><small>{n.source} · {n.created}</small><small className="note-excerpt">{n.excerpt}</small></span></button>)}</div>;
});
export default function CloudNote({slot,label,active,notify}:{slot:Slot;label:string;active:boolean;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();const [opening,setOpening]=useState(false);
 const [rows,setRows]=useState<HistorySummary[]>([]),[more,setMore]=useState(false),[page,setPage]=useState(1),[input,setInput]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState<Slot|''>(slot==='focus'?'focus':'');
 const [selected,setSelected]=useState<HistoryNote|null>(null),[draft,setDraft]=useState<HistoryNote|null>(null),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(''),[listError,setListError]=useState(''),[refresh,setRefresh]=useState(0);
 const lock=useRef(false),sequence=useRef(0);
 useEffect(()=>{const f=()=>{setPage(1);setRefresh(n=>n+1);};window.addEventListener(eventName,f);return()=>window.removeEventListener(eventName,f);},[]);
 useEffect(()=>{if(!active)return;const visible=()=>{if(!document.hidden)setRefresh(n=>n+1);};document.addEventListener('visibilitychange',visible);return()=>document.removeEventListener('visibilitychange',visible);},[active]);
 useEffect(()=>{if(!active||input.trim()===query)return;const t=setTimeout(()=>{setQuery(input.trim());setPage(1);},350);return()=>clearTimeout(t);},[active,input,query]);
 const loadedKey=useRef(''),refreshSeen=useRef(refresh);const [retaining,setRetaining]=useState(false);
 useEffect(()=>{if(!active)return;const ac=new AbortController();if(refreshSeen.current!==refresh){refreshSeen.current=refresh;invalidateLists();}const key=JSON.stringify([filter,query,page]);setRetaining(loadedKey.current===key);const n=++sequence.current;setLoading(true);setListError('');void workspaceApi.listHistory(filter,query,page,ac.signal).then(r=>{if(n===sequence.current){loadedKey.current=key;setRows(r.items);setMore(r.hasMore);}}).catch(()=>{if(n===sequence.current)setListError('無法載入筆記，請重新整理清單。');}).finally(()=>{if(n===sequence.current)setLoading(false);});return()=>{sequence.current++;ac.abort();};},[active,filter,query,page,refresh]);
 useEffect(()=>{if(!dirty)return;const f=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',f);return()=>window.removeEventListener('beforeunload',f);},[dirty]);
 function changed(){window.dispatchEvent(new Event(eventName));}
 const run=useCallback(async(f:()=>Promise<void>)=>{if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await f();}catch(e){setError(explainOperation(e,'操作未確認，可能是連線、版本衝突或筆記數量上限。原稿保留，請先核對或匯出。'));}finally{lock.current=false;setBusy(false);}},[]);
 function create(source:Slot=slot){rememberList();if(lock.current)return;setDraft(empty(source));setDirty(false);setError('');}
 async function cancel(){if(lock.current||(dirty&&!await ask(discard('尚未儲存的筆記將會遺失。')))||lock.current)return;setDraft(null);setDirty(false);setError('');}
 async function save(){if(!draft||!draft.body_md.trim()){setError('請先輸入筆記內容。');return;}await run(async()=>{const n=draft.revision?await workspaceApi.updateHistory(draft):await workspaceApi.createHistory({id:draft.id,slot:draft.slot,body_md:draft.body_md});setSelected(n);setDraft(null);setDirty(false);setQuery('');setInput('');setPage(1);if(slot==='home')setFilter('');changed();notify('筆記已儲存，可在歷史紀錄查看');});}
 async function remove(){if(!selected||!await ask(deletion('這筆筆記將永久刪除，且無法復原。')))return;await run(async()=>{await workspaceApi.removeHistory(selected);setSelected(null);changed();notify('筆記已刪除');});}
 function backToList(){if(lock.current||draft)return;setSelected(null);setError('');}
 // Reset the reader on departure, but preserve in-progress modal drafts and filters.
 const leftCollection=useRef(false);
 useLayoutEffect(()=>{if(!active)leftCollection.current=true;if(!leftCollection.current)return;if(draft){if(active&&!busy&&!opening)leftCollection.current=false;return;}if(busy||opening)return;setSelected(null);setError('');leftCollection.current=false;},[active,draft,busy,opening]);
 const reading=opening||!!selected;const rememberList=useReadingNavigation(active,reading);
 const open=useCallback(async(id:string)=>{if(lock.current)return;rememberList(id);setOpening(true);try{await run(async()=>setSelected(await workspaceApi.getHistory(id)));}finally{setOpening(false);}},[rememberList,run]);
 return <section data-reading={reading} className={'cloud-note note-history '+(slot==='focus'?'note-compact':'')} aria-label={label}>
 {/* Keep parent state and editor mounted; inactive collection DOM does not need to exist. */}
 {active&&<div className="glass-section collection-list note-collection" hidden={reading}><div className="note-history-head"><button className="primary" disabled={busy} onClick={()=>create()}><Plus size={17}/>新增筆記</button>{slot==='home'&&<button className="secondary" disabled={busy} onClick={()=>create('focus')}><Plus size={17}/>新增快速筆記</button>}<button className="icon" aria-label="重新載入筆記" onClick={()=>setRefresh(n=>n+1)}><RefreshCw size={17}/></button></div>
 <div className="section-heading"><h3>歷史紀錄</h3><span>每次新增獨立保存</span></div>
 <form className="note-search" onSubmit={e=>{e.preventDefault();setQuery(input.trim());setPage(1);}}><label className="search-field"><Search size={16}/><input aria-label={label+'搜尋'} maxLength={80} placeholder="搜尋筆記內容…" value={input} onChange={e=>setInput(e.target.value)}/></label><button className="secondary">搜尋</button></form>
 {slot==='home'&&<div className="note-filters">{([['','全部'],['home','隨手記'],['focus','快速筆記']] as const).map(([v,t])=><button key={v} className="secondary" aria-pressed={filter===v} onClick={()=>{setFilter(v);setPage(1);}}>{t}</button>)}</div>}
 {loading&&!retaining?<Skeleton label="載入筆記…" rows={Math.max(1,Math.min(rows.length||3,3))}/>:listError?<CollectionState kind="error" title="暫時無法載入" detail={listError} actionLabel="重新載入" onAction={()=>setRefresh(n=>n+1)}/>:rows.length?<NoteRows rows={rows} selectedId={selected?.id} busy={busy} loading={loading} onOpen={open}/>:<CollectionState kind={query||slot==='home'&&filter?'search':'empty'} title={query||slot==='home'&&filter?'沒有符合條件的筆記':'記下第一個靈感'} detail={query||slot==='home'&&filter?'清除篩選後即可查看所有筆記。':'隨時記錄課程想法與待辦事項。'} actionLabel={query||slot==='home'&&filter?'清除篩選':'建立第一則筆記'} disabled={busy} onAction={()=>{if(query||slot==='home'&&filter){setInput('');setQuery('');setFilter(slot==='focus'?'focus':'');setPage(1);}else create();}}/>}
 <div className="lesson-pagination"><button className="icon" aria-label="筆記上一頁" disabled={page===1||loading} onClick={()=>setPage(n=>n-1)}><ChevronLeft size={16}/></button><span>第 {page} 頁</span><button className="icon" aria-label="筆記下一頁" disabled={!more||loading} onClick={()=>setPage(n=>n+1)}><ChevronRight size={16}/></button></div>
 </div>}{error&&!draft&&<p role="alert" className="lesson-error">{error}</p>}
 {opening&&<Skeleton variant="document" label="載入筆記內容…"/>}{selected&&!opening&&<article className="read-document note-reader" aria-label="筆記詳情"><ReaderToolbar onBack={backToList} backLabel="返回筆記庫" busy={busy||!!draft} more={<><button className="secondary" disabled={busy} onClick={()=>{setDraft({...empty(selected.slot),body_md:selected.body_md});setDirty(true);setError('');}}><Copy size={15}/>另存新筆記</button><button className="secondary" onClick={()=>downloadBlob(new Blob([selected.body_md],{type:'text/markdown;charset=utf-8'}),'teaching-note.md')}><Download size={15}/>匯出</button><button className="secondary danger" disabled={busy} onClick={()=>void remove()}><Trash2 size={15}/>刪除</button></>}>{busy&&!draft&&<PendingStatus/>}<button className="primary" disabled={busy} onClick={()=>{setDraft({...selected});setDirty(false);setError('');}}>編輯筆記</button></ReaderToolbar><div className="reader-meta"><span>{selected.slot==='home'?'隨手記':'快速筆記'}</span><span>{time(selected.created_at)}</span>{selected.revision>1&&<span>更新 {time(selected.updated_at)}</span>}</div><ChunkBoundary><Suspense fallback={<Skeleton variant="document" label="載入筆記內容…"/>}><Preview value={selected.body_md} outline/></Suspense></ChunkBoundary><ReaderEnd onBack={backToList} backLabel="返回筆記庫" busy={busy||!!draft}/></article>}
 {draft&&<ChunkBoundary><Suspense fallback={active?<div role="status" className="glass-section"><Skeleton variant="compact" label="載入筆記編輯器…"/><button className="secondary" onClick={()=>void cancel()}>取消編輯</button></div>:null}><NoteEditor active={active} draft={draft} busy={busy} dirty={dirty} error={error} label={label} notify={notify} onCancel={cancel} onSave={()=>void save()} onChange={v=>{if(!lock.current){setDraft(d=>d?{...d,body_md:v}:d);setDirty(true);}}}/></Suspense></ChunkBoundary>}
 
 </section>;
}
