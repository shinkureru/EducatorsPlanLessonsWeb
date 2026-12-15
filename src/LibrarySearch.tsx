import {useCallback,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {jsonRequest} from './apiClient';
import {resourceApi,attachmentCapabilities} from './resourceApi';
import {plannerApi} from './plannerApi';
import {workspaceApi} from './workspaceApi';
import {PRESENTATION_TAG,splitTags} from './lib/tags.mjs';
import {useCollectionRead} from './lib/useCollectionRead';
import {CollectionSearch,collectionFeedback} from './CollectionState';
import CollectionRow from './components/CollectionRow';
import CollectionPagination from './components/CollectionPagination';
import type {LinkedCreate} from './components/LinkedCreate';
import type {ResourceSummary} from './resourceApi';
import type {EntrySummary} from './plannerApi';
import type {HistorySummary} from './workspaceApi';

// 統一入口只讀取各庫原有分頁摘要；簡報屬於 material，不再發出重複查詢。
const sources=[['material','簡報與教材',1,'/resources'],['film','影片與作文',1,'/films'],['worksheet','學習單與活動',1,'/worksheets'],['idea','靈感與提示詞',2,'/ideas'],['template','教案範本',2,'/templates'],['note','備課筆記',2,'/notes'],['reflection','教學反思',3,'/reflection']] as const;
type Source=typeof sources[number];
type Row=ResourceSummary|EntrySummary|HistorySummary;
type Open=(path:LinkedCreate['path'],lessonId:undefined,id:string)=>void;
// 收藏沿用 material/film 的伺服器篩選，不虛構其他來源的收藏欄位。
const createOptions=[['/presentations','簡報'],['/resources','教材'],...sources.slice(1).map(s=>[s[3],s[1]] as const)] as const;
const groups=['全部素材','教學素材','備課筆記','歷史教學紀錄','已收藏（教材與影片）'];
const errorText=()=> '無法確認此類素材，請重新載入。';
function Results({source,active,q,onOpen,favorite}:{source:Source;active:boolean;q:string;onOpen:Open;favorite:boolean}){
 const [kind,label,,path]=source,[page,setPage]=useState(1),[refresh,setRefresh]=useState(0);
 const load=useCallback((signal:AbortSignal):Promise<{items:Row[];hasMore:boolean}>=>kind==='material'||kind==='film'?resourceApi.list(kind,q,favorite,page,signal):kind==='note'?workspaceApi.listHistory('',q,page,signal):plannerApi.list(kind,q,page,undefined,signal),[kind,q,page,favorite]);
 const {rows,more,loading,listError}=useCollectionRead<Row>(active,JSON.stringify([kind,q,page,favorite]),refresh,setRefresh,load,errorText,false,true);
 // 每類資料的 hasMore 各自決定分頁；零筆僅表示此類已確認無結果，錯誤不呈現為零。
 return active?<section className="glass-section" data-library-source={kind}><div className="section-heading"><h3>{label}</h3></div>{collectionFeedback(loading,rows.length,listError,()=>setRefresh(n=>n+1))??(rows.length?<div className="lesson-rows">{rows.map(r=>{const presentation='tags_md' in r&&kind==='material'&&splitTags(r.tags_md).includes(PRESENTATION_TAG);return <CollectionRow key={r.id} id={r.id} open={id=>onOpen(presentation?'/presentations':path,undefined,id)} title={'title_md' in r?r.title_md:r.excerpt.trim().split('\n')[0].replace(/^\s*[#>\-]+\s*/,'').slice(0,64)||'備課筆記'} detail={(presentation?'簡報':label)+('favorite' in r&&r.favorite===1?' · 已收藏':'')}/>;})}</div>:<p className="small-note">沒有符合的素材。</p>)}{(page>1||more)&&<CollectionPagination page={page} busy={loading} more={more&&!listError} previous={()=>setPage(p=>p-1)} next={()=>setPage(p=>p+1)}/>}</section>:null;
}
// 私人簡報逐頁搜尋沿用清單讀取、錯誤與分頁；只在明確授權且送出關鍵字時呼叫。
type SlideHit={attachmentId:string;resourceId:string;page:number;text:string;notes:string};
function PptxResults({active,q,onOpen}:{active:boolean;q:string;onOpen:Open}){
 const [page,setPage]=useState(1),[refresh,setRefresh]=useState(0);
 const load=useCallback(async(signal:AbortSignal)=>{
  const r=await jsonRequest<{results:SlideHit[];hasMore:boolean}>('/api/pptx-analysis/search?'+new URLSearchParams({q,offset:String((page-1)*25)}),'GET',undefined,undefined,15000,signal);
  return {items:r.results,hasMore:r.hasMore};
 },[q,page]);
 const {rows,more,loading,listError}=useCollectionRead(active,JSON.stringify([q,page]),refresh,setRefresh,load,errorText,false,true);
 return active?<section className="glass-section" data-library-source="pptx"><h3>簡報內文與備忘稿</h3>{collectionFeedback(loading,rows.length,listError,()=>setRefresh(n=>n+1))??(rows.length?<div className="lesson-rows">{rows.map(r=><CollectionRow key={r.attachmentId+':'+r.page} id={r.resourceId} open={id=>onOpen('/resources',undefined,id)} title={'第 '+r.page+' 頁'} detail="PPTX 原教材" excerpt={(r.text+' '+r.notes).slice(0,180)}/>)}</div>:<p className="small-note">沒有符合的已分析簡報。</p>)}{(page>1||more)&&<CollectionPagination page={page} busy={loading} more={more&&!listError} previous={()=>setPage(p=>p-1)} next={()=>setPage(p=>p+1)}/>}</section>:null;
}
// 搜尋只在使用者送出後開始；返回素材庫保留條件與分頁，離頁取消讀取，失去授權由外殼卸載。
export default function LibrarySearch({active,onOpen,onCreate,management}:{active:boolean;onOpen:Open;onCreate:(path:LinkedCreate['path'])=>void;management:ReactNode}){
 const [input,setInput]=useState(''),[group,setGroup]=useState('0'),[search,setSearch]=useState<{q:string;group:string;run:number}|null>(null);
 const [pptx,setPptx]=useState(false);
 useEffect(()=>{if(!active)return;let live=true;setPptx(false);void attachmentCapabilities().then(c=>{if(live)setPptx(c.pptxAnalysis===true);},()=>{});return()=>{live=false;};},[active]);
 return <div data-library-search="">{active&&<section className="glass-section"><div className="section-heading"><h2>搜尋備課素材</h2></div><CollectionSearch label="搜尋全部素材" placeholder="輸入關鍵字，或留空瀏覽" value={input} change={setInput} submit={()=>setSearch(s=>({q:input.trim(),group,run:(s?.run||0)+1}))}><select aria-label="素材用途" className="secondary" value={group} onChange={e=>setGroup(e.target.value)}>{groups.map((label,i)=><option key={i} value={i}>{label}</option>)}</select></CollectionSearch><p className="small-note">搜尋原資料庫，各類獨立分頁；點選原紀錄即可閱讀、編輯及管理。</p><form className="lesson-filters" onSubmit={e=>{e.preventDefault();const path=new FormData(e.currentTarget).get('kind');const option=createOptions.find(s=>s[0]===path);if(option)onCreate(option[0]);}}><select className="secondary" name="kind" aria-label="新增素材類型">{createOptions.map(([path,label])=><option key={path} value={path}>{label}</option>)}</select><button className="primary" type="submit">新增素材</button></form></section>}{active&&management}{active&&search&&<p role="status" data-library-applied="">搜尋結果：{groups[Number(search.group)]} · {search.q||'不限關鍵字'}{(input.trim()!==search.q||group!==search.group)&&'（條件已變更，請按搜尋套用）'}</p>}{search&&sources.filter(s=>search.group==='4'?s[0]==='material'||s[0]==='film':search.group==='0'||String(s[2])===search.group).map(s=><Results key={s[0]+search.run} source={s} active={active} q={search.q} onOpen={onOpen} favorite={search.group==='4'}/>)}{pptx&&search?.q&&['0','1'].includes(search.group)&&<PptxResults key={search.run} active={active} q={search.q} onOpen={onOpen}/>}</div>;
}
