// 私人候選只由伺服器明確授權的入口載入。
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {jsonBodyRequest,jsonRequest} from '../../apiClient';
import {Link} from 'react-router-dom';
import {getConnection,subscribeConnection} from '../../connection';
const base='/api/pptx-analysis/';
const states:Record<string,string>={ready:'已分析',failed:'失敗',running:'分析中',unanalysed:'未分析',confirmed:'已確認',stale:'需重新確認',pending:'待確認'};
type Topic={id:string;label:string;materialCount:number;confirmedMaterialCount:number};
type Suggestion={review:{state:string;topics:string[];revision:number;sourceKey:string};topics:{id:string;label:string;sources:{attachmentId:string;page:number;field:string;term:string}[]}[]};
type Data={complete:boolean;remaining?:number;materials?:number;uniqueOriginals?:number;confirmedMaterials?:number;states?:Record<string,number>;topics?:Topic[];ruleVersion?:string;suggestion?:Suggestion|null;files?:{id:string;filename:string;state:string;attempts:number}[]};
const initial=(s?:Suggestion|null)=>s?.review.revision?s.review.topics:s?.topics.map(t=>t.id)||[];
export default function PrivatePptxAnalysis({resourceId,onClose}:{resourceId?:string;onClose?:()=>void}){
 const [data,setData]=useState<Data>(),[error,setError]=useState(false),[busy,setBusy]=useState(false),[tick,setTick]=useState(0),[choice,setChoice]=useState<string[]>([]);
 const lock=useRef(false),ready=useSyncExternalStore(subscribeConnection,getConnection).kind==='ready',path=resourceId?'resources/'+resourceId:'summary';
 const reload=()=>setTick(n=>n+1);
 useEffect(()=>{setData(undefined);if(!ready)return;const ac=new AbortController();void jsonRequest<Data>(base+path,'GET',undefined,undefined,15000,ac.signal).then(v=>{if(!ac.signal.aborted){setData(v);setChoice(initial(v.suggestion));}},()=>{if(!ac.signal.aborted)setError(true);});return()=>ac.abort();},[path,tick,ready]);
 async function act(p:string,body?:unknown){if(lock.current||!ready)return;lock.current=true;setBusy(true);setError(false);try{await jsonBodyRequest(base+p,body?'PUT':'POST',body,130000);}catch{setError(true);}finally{lock.current=false;setBusy(false);reload();}}
 const button=(label:string,fn:()=>void,disabled=false,pressed?:boolean)=><button key={label} type="button" className="secondary" style={{minHeight:44,minWidth:44,borderColor:pressed?'var(--accent)':undefined}} disabled={busy||disabled} aria-pressed={pressed} onClick={fn}>{label}</button>;
 const s=data?.suggestion;
 if(!ready)return null;
 return <section className="glass-section analytics-panel" aria-label="PPTX 分析" data-private-pptx-analysis="">
 <h2>簡報主題分析 {onClose&&button('返回分類',onClose)}</h2>
 {error&&<p role="alert">操作未確認，請重新取得狀態。</p>}
 {button('更新狀態',()=>{setError(false);reload()})}
 {!data&&!error&&<p role="status">取得分析狀態…</p>}
 {data?.files?.map(f=><p key={f.id}>{f.filename} · {states[f.state]}（{f.attempts}/3） {['failed','unanalysed'].includes(f.state)&&f.attempts<3&&button(f.attempts?'重試分析':'分析原檔',()=>void act('files/'+f.id))}</p>)}
 {data&&!data.complete&&<p>尚有 {data.remaining} 份證據待處理。{button('建立分類證據',()=>void act('refresh'))}</p>}
 {data?.complete&&!resourceId&&<><p>教材 {data.materials} · 唯一原檔 {data.uniqueOriginals} · 已確認 {data.confirmedMaterials}</p><p>{Object.entries(data.states||{}).map(([k,n])=>states[k]+' '+n).join(' · ')}</p>{data.topics?.map(t=><p key={t.id}>{t.label}：建議 {t.materialCount} / 確認 {t.confirmedMaterialCount}</p>)}<small>獨立統計；未分析不代表未備課。</small><Link to="/library">前往素材庫</Link></>}
 {s&&<><p>{states[s.review.state]}</p>
 {s.topics.map(t=><p key={t.id}>{t.label}：{t.sources.map(x=>(data?.files?.find(f=>f.id===x.attachmentId)?.filename||'原檔')+' 第'+x.page+'頁 '+(x.field==='notes'?'備忘稿':'文字')+'・'+x.term).join('、')}</p>)}
 <div className="category-targets">{data?.topics?.map(t=>button(t.label,()=>setChoice(v=>v.includes(t.id)?v.filter(x=>x!==t.id):[...v,t.id]),false,choice.includes(t.id)))}</div>
 {button('確認分類',()=>void act(path,{ruleVersion:data?.ruleVersion,sourceKey:s.review.sourceKey,revision:s.review.revision,topics:choice}),!s.review.sourceKey)}
 {button('取消調整',()=>setChoice(initial(s)))}</>}
 </section>;
}
