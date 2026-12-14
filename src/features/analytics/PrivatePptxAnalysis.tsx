// 僅當伺服器明確授權才載入；目前 production handler 保持關閉。
import {useEffect,useRef,useState} from 'react';
import {jsonRequest,jsonBodyRequest} from '../../apiClient';
import {Link} from 'react-router-dom';
import {getConnection,subscribeConnection} from '../../connection';
const base='/api/pptx-analysis/';
const labels=['古典文學','現代詩與意象','閱讀理解','寫作表達','課堂活動','教學反思與評量'];
const ids=['classical','modern-poetry','reading','writing','activities','reflection'];
const states:Record<string,string>={ready:'已分析',failed:'失敗',running:'分析中',unanalysed:'未分析'};
type Source={attachmentId:string;page:number;field:string;term:string};
type Suggestion={review:{state:string;topics:string[];revision:number;sourceKey:string};topics:{id:string;label:string;sources:Source[]}[]};
type Data={complete:boolean;remaining?:number;materials?:number;uniqueOriginals?:number;confirmedMaterials?:number;states?:Record<string,number>;topics?:{id:string;label:string;materialCount:number;confirmedMaterialCount:number}[];ruleVersion?:string;suggestion?:Suggestion|null;files?:{id:string;filename:string;state:string;attempts:number}[]};
export default function PrivatePptxAnalysis({resourceId,onClose}:{resourceId?:string;onClose?:()=>void}){
 const [data,setData]=useState<Data|null>(null),[error,setError]=useState(false),[busy,setBusy]=useState(false),[tick,setTick]=useState(0),[choice,setChoice]=useState<string[]>([]);
 const lock=useRef(false);
 const [ready,setReady]=useState(()=>getConnection().kind==='ready');
 useEffect(()=>subscribeConnection(()=>setReady(getConnection().kind==='ready')),[]);
 const path=base+(resourceId?'resources/'+resourceId:'summary');
 useEffect(()=>{setData(null);if(!ready)return;const ac=new AbortController();void jsonRequest<Data>(path,'GET',undefined,undefined,15000,ac.signal).then(v=>{if(!ac.signal.aborted){setData(v);setChoice(v.suggestion?.review.revision?v.suggestion.review.topics:v.suggestion?.topics.map(t=>t.id)||[]);}},()=>{if(!ac.signal.aborted)setError(true);});return()=>ac.abort();},[path,tick,ready]);
 async function act(fn:()=>Promise<unknown>){if(lock.current||!ready)return;lock.current=true;setBusy(true);setError(false);try{await fn();}catch{setError(true);}finally{lock.current=false;setBusy(false);setTick(n=>n+1);}}
 const button=(label:string,fn:()=>void,disabled=false)=><button type="button" className="secondary" style={{minHeight:44,minWidth:44}} disabled={busy||disabled} onClick={fn}>{label}</button>;
 const suggestion=data?.suggestion;
 if(!ready)return null;
 return <section className="glass-section analytics-panel" aria-label="PPTX 分析" data-private-pptx-analysis="">
 <h2>簡報主題分析 {onClose&&button('返回分類',onClose)}</h2>
 {error&&<p role="alert">操作未確認，請重新取得狀態。</p>}
 {button('更新狀態',()=>{setError(false);setTick(n=>n+1)})}
 {!data&&!error&&<p role="status">取得分析狀態…</p>}
 {data?.files?.map(f=><div key={f.id}><p>{f.filename} · {states[f.state]}（{f.attempts}/3）</p>{(f.state==='failed'||f.state==='unanalysed')&&f.attempts<3&&button(f.state==='failed'?'重試分析':'分析原檔',()=>void act(()=>jsonRequest(base+'files/'+f.id,'POST',undefined,undefined,130000)))}</div>)}
 {data&&!data.complete&&<p>尚有 {data.remaining} 份證據待處理。{button('建立分類證據',()=>void act(()=>jsonRequest(base+'refresh','POST',undefined,undefined,130000)))}</p>}
 {data?.complete&&!resourceId&&<><p>教材 {data.materials} · 唯一原檔 {data.uniqueOriginals} · 已確認 {data.confirmedMaterials}</p><p>{Object.entries(data.states||{}).map(([k,n])=>states[k]+' '+n).join(' · ')}</p>{data.topics?.map(t=><p key={t.id}>{t.label}：建議 {t.materialCount} / 確認 {t.confirmedMaterialCount}</p>)}<small>與原首頁文件統計分開，未分析不代表未備課。</small><p><Link to="/library">前往素材庫檢視原教材</Link></p></>}
 {suggestion&&<><p>{suggestion.review.state==='confirmed'?'已確認':suggestion.review.state==='stale'?'來源改變，需重新確認':'待確認'}</p>
 {suggestion.topics.map(t=><p key={t.id}>{t.label}：{t.sources.map(s=>(data?.files?.find(f=>f.id===s.attachmentId)?.filename||'原檔')+' 第'+s.page+'頁 '+(s.field==='notes'?'備忘稿':'文字')+'・'+s.term).join('、')}</p>)}
 <div className="category-targets">{ids.map((id,i)=><button className="secondary" type="button" key={id} style={{minHeight:44,minWidth:44,borderColor:choice.includes(id)?'var(--accent)':undefined}} disabled={busy} aria-pressed={choice.includes(id)} onClick={()=>setChoice(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id])}>{labels[i]}</button>)}</div>
 {button('確認分類',()=>void act(()=>jsonBodyRequest(path,'PUT',{ruleVersion:data?.ruleVersion,sourceKey:suggestion.review.sourceKey,revision:suggestion.review.revision,topics:choice})),!suggestion.review.sourceKey)}
 {button('取消調整',()=>setChoice(suggestion.review.revision?suggestion.review.topics:suggestion.topics.map(t=>t.id)))}</>}
 </section>;
}
