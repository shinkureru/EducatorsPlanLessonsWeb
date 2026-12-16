// 公開 Demo 記憶體操作樣本。不是私人附件、正式分析結果或真實頁碼；不呼叫分析 API。
import {useEffect,useState} from 'react';
import {resourceApi} from '../../resourceApi';
const id='00000000-0000-4000-8000-000000000201';
const labels=['古典文學','現代詩與意象','閱讀理解','寫作表達','課堂活動','教學反思與評量'];
const proposed=[2,4];
let confirmed:number[]|null=null;
const target={minWidth:44,minHeight:44};
export default function DemoPptxTopics({onClose,onResource}:{onClose?:()=>void;onResource:(id:string)=>void}){
 const [choice,setChoice]=useState<number[]>(()=>[...(confirmed??proposed)]),[saved,setSaved]=useState<number[]|null>(confirmed),[title,setTitle]=useState<string|null>(null),[missing,setMissing]=useState(false);
 const changed=JSON.stringify([...choice].sort())!==JSON.stringify([...(saved??proposed)].sort());
 useEffect(()=>{let active=true;void resourceApi.get(id).then(v=>{if(active)setTitle(v.resource.title_md);},()=>{if(active)setMissing(true);});return()=>{active=false;};},[]);
 return <section className="glass-section analytics-panel" data-demo-pptx-topics="">
  <h2>簡報主題分析 {onClose&&<button type="button" className="secondary" style={target} onClick={onClose}>返回分類</button>}</h2>
  <p className="analytics-foot">合成示範 · 模擬分析資料，並非現有 PDF 的擷取結果；不計入原首頁統計。重新整理即重置。</p>
  <div className="analytics-totals"><span>素材 <strong>1</strong></span><span>附件 <strong>3</strong></span><span>唯一原檔 <strong>1</strong></span><span>已確認 <strong data-pptx-confirmed="">{saved===null?0:1}</strong></span></div>
  <p>狀態：已分析 2 · 未分析 1；同素材、相同原檔只計一次。</p>
  <div className="analytics-bars">{labels.map((label,i)=><div className="analytics-row" key={label}><span>{label}</span><span className="analytics-track"><span style={{width:(proposed.includes(i)?100:0)+'%'}}/></span><span>{proposed.includes(i)?1:0} / {saved?.includes(i)?1:0}</span></div>)}</div>
  <p className="analytics-foot">左：系統建議素材數；右：教師已確認素材數。數量不是教學評分。</p>
  <p><strong>{title??(missing?'原示範教材已不存在':'載入示範教材…')}</strong></p>
  <details><summary style={{minHeight:44,alignContent:'center',cursor:'pointer'}}>分析來源（模擬）</summary><p>第 2 頁・文字：閱讀理解；第 4 頁・備忘稿：小組討論。固定詞庫建議，需教師確認。</p></details>
  <div className="category-targets" role="group" aria-label="調整簡報主題">{labels.map((label,i)=><button type="button" style={{...target,borderColor:choice.includes(i)?'var(--accent)':undefined,background:choice.includes(i)?'var(--soft)':undefined}} key={label} aria-pressed={choice.includes(i)} onClick={()=>setChoice(v=>v.includes(i)?v.filter(x=>x!==i):[...v,i])}>{label}</button>)}</div>
  <div className="category-targets"><button type="button" style={target} disabled={missing||!title} onClick={()=>{const next=[...choice].sort();confirmed=next;setSaved(next);}}>確認分類</button><button type="button" style={target} disabled={!changed} onClick={()=>setChoice([...(saved??proposed)])}>取消調整</button><button type="button" style={target} disabled={!title||missing} onClick={()=>onResource(id)}>開啟原教材</button></div>
  <p role="status">{changed?'尚未確認調整':saved===null?'待教師確認':'已確認（僅 Demo 記憶體）'}</p>
 </section>;
}
