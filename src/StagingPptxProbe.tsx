import {useRef} from 'react';
import {authenticatedFetch} from './apiClient';
import {staging} from './demoMode';
import {measurePptxPreflight} from './lib/stagingPptxProbe.mjs';
import {useStagingMeasurement} from './lib/useStagingMeasurement';
type Result={result:Awaited<ReturnType<typeof measurePptxPreflight>>};
export default function StagingPptxProbe(){
 const input=useRef<HTMLInputElement>(null);
 const {progress,report,error,run,cancel,exportReport}=useStagingMeasurement<Result>('staging-pptx-preflight.json');
 const busy=!!progress;
 const start=(file:File)=>run(async signal=>({result:await measurePptxPreflight(file,authenticatedFetch,{signal})}),(e,aborted)=>aborted?'量測取消或逾時。':e instanceof Error&&e.message==='pptx_disabled'?'Staging 尚未開啟 PPTX 原檔模式。':e instanceof Error&&e.message==='file_too_large'?'檔案需介於 1 byte 與 10 MiB。':'無法確認預檢結果，請檢查登入及連線。',45000);
 if(!staging)return null;
 return <div className="focus-card" aria-label="PPTX 原檔預檢量測"><h3>PPTX 原檔預檢量測</h3><p>選擇自製或合成簡報，檔案傳到已登入的 Staging Worker 做一次預檢，不寫入教材庫或 R2。只測端到端延遲，不是 CPU 或記憶體使用量。</p><div className="lesson-actions"><button className="secondary" disabled={busy} onClick={()=>input.current?.click()}>選擇合成 PPTX</button><input ref={input} hidden type="file" accept=".pptx" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void start(f);}}/>{busy&&<button className="secondary" onClick={cancel}>取消</button>}{report&&<button className="secondary" onClick={exportReport}>匯出預檢報告</button>}</div>{busy&&<p role="status">預檢中…</p>}{error&&<p role="alert" className="lesson-error">{error}</p>}{report&&<p role="status">{report.result.outcome==='accepted'?'預檢通過':report.result.outcome==='rejected'?'文件規格不支援':'超出容量'} · {report.result.bytes.toLocaleString()} bytes · {report.result.elapsedMs} ms · HTTP {report.result.httpStatus} · {report.result.mode}</p>}<p className="small-note">報告不含檔名、教材內容、帳號或憑證。預檢通過不代表完成上傳或防毒掃描。</p></div>;
}
