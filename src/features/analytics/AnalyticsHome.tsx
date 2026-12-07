import type {CourseScope,CourseFilter} from '../../plannerApi';
import {useEffect,useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {RefreshCw} from 'lucide-react';
import {checkConnection} from '../../connection';
import type {ConnectionKind} from '../../connection';
import {getAnalytics} from './analyticsApi';
import type {Analytics} from './analyticsApi';
import {summarize} from './model.mjs';
import './analytics.css';

function Bar({ratio}:{ratio:number}){return <span className="analytics-track"><span style={{width:ratio*100+'%'}}/></span>;}
export default function AnalyticsHome({kind,onCategory,onCourse}:{kind:ConnectionKind;onCategory:(path:string,category:string)=>void;onCourse:(scope:CourseScope)=>void}){
 const [data,setData]=useState<Analytics|null>(null),[failed,setFailed]=useState(false),[refresh,setRefresh]=useState(0),[period,setPeriod]=useState<7|30>(30),[all,setAll]=useState(false),[expanded,setExpanded]=useState<string|null>(null);
 const allowed=kind==='ready'||kind==='demo';
 useEffect(()=>{setData(null);setFailed(false);if(!allowed)return;const ac=new AbortController();void getAnalytics(ac.signal).then(v=>{if(!ac.signal.aborted)setData(v);},()=>{if(!ac.signal.aborted)setFailed(true);});return()=>ac.abort();},[kind,allowed,refresh]);
 const summary=useMemo(()=>data?summarize(data):null,[data]);
 const reload=()=>{setData(null);setFailed(false);if(allowed)setRefresh(n=>n+1);else void checkConnection();};
 const error=failed||(!allowed&&kind!=='checking');
 const busy=!error&&(!summary||!allowed);
 if(!data||!summary||!allowed||failed)return <section className="analytics-home" aria-label="備課分析資料" aria-busy={busy}><div className="analytics-status glass-section">{error?<><p role="alert">暫時無法取得備課統計，未顯示未確認的數據。</p><button className="secondary" onClick={reload}>重新取得統計</button></>:<p role="status">正在取得備課統計…</p>}</div></section>;
 const coverage=data.coverage;
 const drill=(filter:CourseFilter)=>onCourse({from:coverage.from,to:coverage.to,filter});
 const categories=all?summary.categories:summary.categories.slice(0,5);
 const zero=summary.categories.filter(c=>c.state==='registered'&&c.total===0);
 const least=summary.documents.filter(c=>c.total===Math.min(...summary.documents.map(d=>d.total)));
 const maxCategory=Math.max(1,...summary.categories.map(c=>c.total));
 const days=summary.days.slice(-period),maxDay=Math.max(1,...days.map(d=>d.total));
 return <section className="analytics-home" aria-label="備課分析資料" aria-busy="false">
  <div className="analytics-toolbar"><span>統計至 {data.asOf}（台灣時間） · 依已儲存內容計算</span><button className="secondary" onClick={reload} aria-label="重新取得統計"><RefreshCw size={15}/>更新</button></div>
  <div className="analytics-counts">{summary.counts.map(c=><Link key={c.kind} to={c.path} className="analytics-count" data-kind={c.kind}><span>{c.label}</span><strong>{c.total}</strong></Link>)}</div>
  <div className="analytics-panels">
   <section className="glass-section analytics-panel"><h2>備課類型 <small>共 {summary.documentTotal} 份文件</small></h2><div className="analytics-bars">{summary.documents.map(c=><Link key={c.kind} to={c.path} className="analytics-row"><span>{c.label}</span><Bar ratio={summary.documentTotal?c.total/summary.documentTotal:0}/><span>{c.total} · {summary.documentTotal?Math.round(c.total/summary.documentTotal*100):0}%</span></Link>)}</div><p className="analytics-foot">排課與筆記獨立統計，不計入文件比例。</p></section>
   <section className="glass-section analytics-panel"><h2>分類分布 <small>{summary.documentTotal} 份文件</small></h2>{categories.length?<div className="analytics-bars">{categories.map(c=><div key={c.name} className="category-stat" data-category={c.name}><button type="button" className="analytics-row category-expand" aria-expanded={expanded===c.name} onClick={()=>setExpanded(v=>v===c.name?null:c.name)}><span title={c.name}>{c.name||'未分類'}{c.state==='legacy'?'（舊分類）':c.state==='unregistered'?'（未建立目錄）':''}</span><Bar ratio={c.total/maxCategory}/><span>{c.total} 份 · {expanded===c.name?'−':'+'}</span></button>{expanded===c.name&&<div className="category-targets">{summary.documents.map(d=><button type="button" key={d.kind} data-target={d.kind} onClick={()=>onCategory(d.path,c.name)}>{d.label} {data.groups.filter(g=>g.kind===d.kind&&(g.category||'')===c.name).reduce((n,g)=>n+g.total,0)}</button>)}</div>}</div>)}</div>:<p>尚無分類統計，可先至工作台設定新增分類。</p>}{summary.categories.length>5&&<button className="analytics-more" onClick={()=>setAll(v=>!v)} aria-expanded={all}>{all?'收合分類':'顯示全部 '+summary.categories.length+' 個分類'}</button>}<p className="analytics-foot"><Link to="/settings">管理分類</Link> · 包含零筆、舊分類及未分類</p></section>
   <section className="glass-section analytics-panel"><h2>新增趨勢 <span className="analytics-period">{([7,30] as const).map(n=><button key={n} aria-pressed={period===n} onClick={()=>setPeriod(n)}>{n} 天</button>)}</span></h2><div className="analytics-totals"><span>近 7 天 <strong>{summary.last7}</strong></span><span>近 30 天 <strong>{summary.last30}</strong></span><span>本月 <strong>{summary.month}</strong></span></div><div className="analytics-trend" aria-label={'近 '+period+' 天每日新增紀錄'}>{days.map(d=><div key={d.day} className="analytics-day" title={d.day+'：'+d.total+' 筆'} aria-label={d.day+'：'+d.total+' 筆'}><span style={{height:Math.max(d.total?4:1,d.total/maxDay*100)+'%'}}/></div>)}</div><div className="analytics-dates"><span>{days[0].day.slice(5)}</span><span>{days.at(-1)?.day.slice(5)}</span></div><p className="analytics-foot">依台灣日期（含今天）統計建立紀錄，不含未知日期{summary.unknown?'（'+summary.unknown+' 筆）':''}。</p></section>
   <section className="glass-section analytics-panel analytics-course"><h2>近期課程關聯 <small>{coverage.from.slice(5)} – {coverage.to.slice(5)}</small></h2><p><button className="course-link" onClick={()=>drill('total')}>未完成排課 <strong data-course="total">{coverage.total}</strong> 堂</button> · <button className="course-link" onClick={()=>drill('unlinked')}>未關聯教案 <strong data-course="unlinked">{coverage.total-coverage.linked}</strong> 堂</button></p>{coverage.linked>0&&<p>已關聯 {coverage.linked} 堂中：<button className="course-link" onClick={()=>drill('material')}>無關聯教材 <strong data-course="material">{coverage.missingMaterial}</strong></button> · <button className="course-link" onClick={()=>drill('worksheet')}>無關聯學習單 <strong data-course="worksheet">{coverage.missingWorksheet}</strong></button></p>}<p className="analytics-foot">台灣日期，含今天共 7 天；未關聯不代表未備課。</p><details className="analytics-directions"><summary>其他值得留意的方向</summary>{summary.total===0?<p>尚無已儲存內容，可從 <Link to="/lessons">建立教案</Link> 開始。</p>:<>{zero.length>0&&<p>尚未累積文件的分類：{zero.slice(0,3).map(c=>c.name).join('、')}{zero.length>3?' 等 '+zero.length+' 類':''}。可按未來課程需求補充。</p>}{summary.documentTotal>0&&least.length<summary.documents.length&&<p>相對較少的文件：{least.slice(0,3).map((c,i)=><span key={c.kind}>{i>0?'、':''}<Link to={c.path}>{c.label}（{c.total}）</Link></span>)}{least.length>3?' 等 '+least.length+' 種':''}。</p>}{summary.documentTotal===0&&<p>已有排課或筆記，可視需要整理成 <Link to="/lessons">教案</Link> 或 <Link to="/resources">教材</Link>。</p>}<p className="analytics-foot">這是數量提示，不是教學評分；無須平均準備每一類。</p></>}</details></section>
  </div>
 </section>;
}
