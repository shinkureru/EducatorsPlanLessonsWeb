// 私人候選只由伺服器明確授權的入口載入。
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {jsonBodyRequest} from '../../apiClient';
import {Link} from 'react-router-dom';
import {getConnection,subscribeConnection} from '../../connection';
const base='/api/pptx-analysis/';
// 讀取與操作共用路徑及請求方法；保留讀取取消與兩種逾時。
const request=<T,>(path:string,body?:unknown,signal?:AbortSignal)=>jsonBodyRequest<T>(base+path,signal?'GET':body?'PUT':'POST',body,signal?15000:130000,signal);
const states:Record<string,string>={ready:'已分析',failed:'失敗',running:'分析中',unanalysed:'未分析',confirmed:'已確認',stale:'需重新確認',pending:'待確認'};
type Topic={id:string;label:string;materialCount:number;confirmedMaterialCount:number};
type Suggestion={review:{state:string;topics:string[];revision:number;sourceKey:string};topics:{id:string;label:string;sources:{filename:string;page:number;field:string;term:string}[]}[]};
type Data={complete:boolean;remaining?:number;materials?:number;uniqueOriginals?:number;confirmedMaterials?:number;states?:Record<string,number>;topics?:Topic[];ruleVersion?:string;suggestion?:Suggestion|null;files?:{id:string;filename:string;state:string;attempts:number}[]};
const initial=(s?:Suggestion|null)=>s?.review.revision?s.review.topics:s?.topics.map(t=>t.id)||[];
export default function PrivatePptxAnalysis({resourceId,onClose}:{resourceId?:string;onClose?:()=>void}){
 const [data,setData]=useState<Data>(),[status,setStatus]=useState(''),[tick,setTick]=useState(0),[choice,setChoice]=useState<string[]>([]);
 const lock=useRef(false),ready=useSyncExternalStore(subscribeConnection,getConnection).kind==='ready',path=resourceId?'resources/'+resourceId:'summary';
 const reload=()=>setTick(n=>n+1),error=status==='error';
 // 分析執行期間顯示實際進行狀態；回到頁面重新讀取伺服器結果，不自動重送寫入。
 useEffect(()=>{if(!ready)return;const update=()=>{if(!document.hidden&&!lock.current)reload();};document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update);},[ready]);
 useEffect(()=>{setData(undefined);if(!ready)return;const ac=new AbortController();void request<Data>(path,undefined,ac.signal).then(v=>{if(!ac.signal.aborted){setData(v);setChoice(initial(v.suggestion));}},()=>{if(!ac.signal.aborted)setStatus('error');});return()=>ac.abort();},[path,tick,ready]);
 async function act(p:string,body?:unknown){if(lock.current||!ready)return;lock.current=true;setStatus('busy');try{await request(p,body);setStatus('');}catch{setStatus('error');}finally{lock.current=false;reload();}}
 const button=(label:string,fn:()=>void,disabled=false,pressed?:boolean)=><button key={label} type="button" className="secondary" style={{minHeight:44,minWidth:44,borderColor:pressed?'var(--accent)':undefined}} disabled={status==='busy'||disabled} aria-pressed={pressed} onClick={fn}>{label}</button>;
 const s=data?.suggestion;
 if(!ready)return null;
 return <section className="glass-section analytics-panel" data-private-pptx-analysis="">
 <h2>簡報主題分析 {onClose&&button('返回分類',onClose)}</h2>
 {error&&<p role="alert">未確認，請更新狀態。</p>}{status==='busy'&&<p role="status">處理中，請勿重複操作。</p>}
 {button('更新狀態',()=>{setStatus('');reload()})}
 {!data&&!error&&<p role="status">讀取中…</p>}
 {data?.files?.map(f=><p key={f.id}>{f.filename} · {states[f.state]}（{f.attempts}/3） {(f.state==='failed'||f.state==='unanalysed')&&f.attempts<3&&button(f.attempts?'重試分析':'分析原檔',()=>void act('files/'+f.id))}</p>)}
 {data&&!data.complete&&<p>待處理證據：{data.remaining}{button('建立分類證據',()=>void act('refresh'))}</p>}
 {data?.complete&&!resourceId&&<><p>教材 {data.materials} · 唯一原檔 {data.uniqueOriginals} · 已確認 {data.confirmedMaterials}</p><p>{Object.entries(data.states||{}).map(([k,n])=>states[k]+' '+n).join(' · ')}</p>{data.topics?.map(t=><div key={t.id} className="analytics-row"><span>{t.label}</span><span className="analytics-track"><span style={{width:100*t.confirmedMaterialCount/Math.max(1,data.materials||0)+'%'}}/></span><span>建議 {t.materialCount} / 確認 {t.confirmedMaterialCount}</span></div>)}<small>未分析不代表未備課。</small><Link to="/library">管理既有簡報</Link></>}
 {s&&<><p>{states[s.review.state]}</p>
 {s.topics.map(t=><p key={t.id}>{t.label}：{t.sources.map(x=>x.filename+' 第'+x.page+'頁 '+(x.field==='notes'?'備忘稿':'文字')+'・'+x.term).join('、')}</p>)}
 <div className="category-targets">{data?.topics?.map(t=>button(t.label,()=>setChoice(v=>v.includes(t.id)?v.filter(x=>x!==t.id):[...v,t.id]),false,choice.includes(t.id)))}</div>
 {button('確認分類',()=>void act(path,{ruleVersion:data?.ruleVersion,sourceKey:s.review.sourceKey,revision:s.review.revision,topics:choice}),!s.review.sourceKey)}
 {button('取消調整',()=>setChoice(initial(s)))}</>}
 </section>;
}
