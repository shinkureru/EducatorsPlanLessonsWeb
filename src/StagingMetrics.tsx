import {useEffect,useRef,useState} from 'react';
import {authenticatedFetch} from './apiClient';
import {measurePairs} from './lib/stagingMetrics.mjs';
import {downloadBlob} from './lib/download';
import {staging} from './demoMode';
import packageInfo from '../package.json';
const names:Record<string,string>={session:'登入狀態',health:'資料庫及附件健康檢查',lessons:'教案清單',resources:'教材清單',notes:'筆記清單'};
type Report={version:string;recordedAt:string;navigationMs:number|null;rows:Awaited<ReturnType<typeof measurePairs>>};
export default function StagingMetrics(){const controller=useRef<AbortController|null>(null),[progress,setProgress]=useState(''),[report,setReport]=useState<Report|null>(null),[error,setError]=useState('');
 useEffect(()=>()=>controller.current?.abort(),[]);
 async function run(){if(!staging||controller.current)return;const ac=new AbortController();controller.current=ac;setError('');setReport(null);setProgress('準備量測…');try{
 const rows=await measurePairs(async(path,signal)=>{const request=new AbortController(),abort=()=>request.abort();if(signal?.aborted)abort();signal?.addEventListener('abort',abort,{once:true});const timer=setTimeout(abort,15000);try{const r=await authenticatedFetch(path,{signal:request.signal});if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Error('read_failed');await r.json();}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}},{signal:ac.signal,onProgress:(n,total)=>setProgress(n+' / '+total+' 次讀取')});
 const nav=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;setReport({version:packageInfo.version,recordedAt:new Date().toISOString(),navigationMs:nav&&nav.loadEventEnd>0?Math.round(nav.loadEventEnd):null,rows});
 }catch{setError(ac.signal.aborted?'已取消量測。':'量測中止：請確認登入、網路及測試環境，不會自動重試。');}finally{controller.current=null;setProgress('');}}
 if(!staging)return null;
 return <section className="settings staging-metrics" aria-label="雲端效能量測"><h2>雲端效能量測</h2><p>每項執行三組首次／立即重複讀取，共 30 次。只讀取，不寫入資料；繞過前端清單快取。並非真正冷啟動或 R2 傳檔速度。</p><div className="lesson-actions"><button className="primary" disabled={!!progress} onClick={()=>void run()}>開始量測</button>{progress&&<button className="secondary" onClick={()=>controller.current?.abort()}>取消量測</button>}{report&&<button className="secondary" onClick={()=>downloadBlob(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'lesson-studio-staging-metrics.json')}>匯出量測報告</button>}</div>{progress&&<p role="status">{progress}</p>}{error&&<p role="alert" className="lesson-error">{error}</p>}{report&&<div className="markdown" style={{width:'100%',minWidth:0}}><p>版本：{report.version} · 目前頁面導覽完成：{report.navigationMs===null?'未取得':report.navigationMs+' ms'}</p><div className="markdown-table-scroll" tabIndex={0}><table><thead><tr><th>項目</th><th>首次中位數</th><th>重複中位數</th></tr></thead><tbody>{report.rows.map(row=><tr key={row.name}><td>{names[row.name]}</td><td>{row.first.median} ms</td><td>{row.repeat.median} ms</td></tr>)}</tbody></table></div><p>報告僅含時間、樣本及版本，不含帳號、教材內容或憑證。</p></div>}</section>;
}
