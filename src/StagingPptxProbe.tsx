import {useRef} from 'react';
import {authenticatedFetch} from './apiClient';
import {staging} from './demoMode';
import {measurePptxPreflight} from './lib/stagingPptxProbe.mjs';
import {useStagingMeasurement} from './lib/useStagingMeasurement';
type Result={result:Awaited<ReturnType<typeof measurePptxPreflight>>};
// Staging 原檔預檢量測；只傳輸使用者選擇的合成檔案，不建立教材或附件。
export default function StagingPptxProbe(){
 const input=useRef<HTMLInputElement>(null);
 const {progress,report,error,run,cancel,exportReport}=useStagingMeasurement<Result>('staging-pptx-preflight.json');
 const busy=!!progress;
 const start=(file:File)=>run(async signal=>({result:await measurePptxPreflight(file,authenticatedFetch,{signal})}),(e,aborted)=>aborted?'量測取消或逾時。':e instanceof Error&&e.message==='pptx_disabled'?'Staging 尚未開啟 PPTX 原檔模式。':e instanceof Error&&e.message==='file_too_large'?'檔案需介於 1 byte 與 10 MiB。':'預檢未確認，請檢查登入與連線。',45000);
 if(!staging)return null;
 return <div className="focus-card" aria-label="PPTX 原檔預檢量測"><h3>PPTX 原檔預檢量測</h3><p>僅自製／合成 PPTX，Staging 預檢不寫入教材庫或 R2。端到端延遲，非 CPU／記憶體。</p><div className="lesson-actions"><button className="secondary" disabled={busy} onClick={()=>input.current?.click()}>選擇合成 PPTX</button><input ref={input} hidden type="file" accept=".pptx" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void start(f);}}/><MeasurementActions busy={busy} ready={!!report} cancel={cancel} exportReport={exportReport} cancelLabel="取消" exportLabel="匯出預檢報告"/></div><MeasurementStatus progress={busy?'預檢中…':''} error={error}/>{report&&<p role="status">{report.result.outcome==='accepted'?'預檢通過':report.result.outcome==='rejected'?'文件規格不支援':'超出容量'} · {report.result.bytes.toLocaleString()} bytes · {report.result.elapsedMs} ms · HTTP {report.result.httpStatus} · {report.result.mode}</p>}<p className="small-note">報告無檔名、內容、帳號、憑證。預檢非上傳或防毒。</p></div>;
}

// 兩個診斷共用取消、報告及狀態呈現，原本的量測與取消生命週期不變。
export function MeasurementActions({busy,ready,cancel,exportReport,cancelLabel,exportLabel}:{busy:boolean;ready:boolean;cancel:()=>void;exportReport:()=>void;cancelLabel:string;exportLabel:string}){return <>{busy&&<button className="secondary" onClick={cancel}>{cancelLabel}</button>}{ready&&<button className="secondary" onClick={exportReport}>{exportLabel}</button>}</>;}
export function MeasurementStatus({progress,error}:{progress:string;error:string}){return <>{progress&&<p role="status">{progress}</p>}{error&&<p role="alert" className="lesson-error">{error}</p>}</>;}
