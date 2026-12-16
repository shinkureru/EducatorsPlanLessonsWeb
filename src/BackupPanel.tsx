import {useEffect,useRef,useState} from 'react';
import {Download,Upload,Database,RefreshCw} from 'lucide-react';
import {Skeleton,PendingStatus} from './LoadingFeedback';
import {useConfirm} from './Confirmation';
import {demo} from './demoMode';
import './features/settings/backup-panel.css';
import {workspaceApi} from './workspaceApi';
import type {Inventory} from './workspaceApi';
import {exportBackup,inspectBackup,restoreBackup,downloadBlob,ZIP_LIMIT} from './backup';
import type {Checked} from './backup';
const mib=(n:number)=>(n/1024/1024).toFixed(2)+' MiB';
// 工作台備份介面；匯入與匯出只處理已儲存資料，不保存登入憑證或草稿。
export default function BackupPanel({active,notify}:{active:boolean;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();
 const [i,setI]=useState<Inventory|null>(null),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[checked,setChecked]=useState<Checked|null>(null),[log,setLog]=useState<string[]>([]);
 const [inventoryBusy,setInventoryBusy]=useState(false);
 const picker=useRef<HTMLInputElement>(null),lock=useRef(false);
 // 只在已授權環境讀取庫存；公開 Demo 不呼叫私人 API。
 async function load(){if(import.meta.env.DEV||import.meta.env.MODE==='demo')return;setInventoryBusy(true);try{setI(await workspaceApi.inventory());}catch{setError('無法確認雲端容量，請重新讀取。');}finally{setInventoryBusy(false);}}
 useEffect(()=>{if(active&&!demo&&!lock.current)void load();},[active]);
 useEffect(()=>{if(!busy)return;const f=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',f);return()=>window.removeEventListener('beforeunload',f);},[busy]);
 // 單次操作鎖與離頁保護；失敗保留已確認紀錄，避免盲目重送造成重複副本。
 async function run(fn:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError('');setStatus('處理中…');try{await fn();}catch(e){const code=e instanceof Error?e.message:'';setError(code==='pptx_restore_disabled'?'PPTX 還原尚未啟用，未寫入。':code==='pptx_backup_disabled'?'PPTX 原檔無法讀取，未備份。':code==='restore_category_quota'?'分類超過100個，未寫入。請先調整。':code==='restore_quota'?'還原超過容量或筆數，未寫入。':code==='workspace_changed'?'資料已變更，未備份。請停止其他裝置編輯再試。':code==='incomplete_attachments'?'有未完成或失敗的附件，請先處理。':'操作未確認。請檢查網路、格式、附件與容量；可能已部分還原，先核對紀錄，勿直接重跑。');}finally{lock.current=false;setBusy(false);setStatus('');}}
 // 選檔僅驗證，尚未還原；另經使用者確認才開始寫入。
 async function pick(f:File){setChecked(null);setLog([]);await run(async()=>{if(f.size>ZIP_LIMIT)throw Error('archive_limit');setChecked(await inspectBackup(f,setStatus));});}
 async function restore(){if(!checked||lock.current||!await ask({title:'匯入備份？',message:checked.manifest.version>=3?'合併分類（保留原有、同名去重）後新增副本，不覆蓋文章。中斷可能留下分類或部分副本。':'新增副本，不覆蓋資料；中斷可能留下部分副本。',confirmLabel:'開始匯入'}))return;const source=checked;setChecked(null);setLog([]);await run(async()=>{const n=await restoreBackup(source,setStatus,s=>setLog(old=>[...old,s]));notify('已還原 '+n+' 項');await load();});}
 const bytes=i?.files.reduce((a,f)=>a+f.size_bytes,0)||0;
 return <section className="glass-section backup-panel"><div className="section-heading"><h2>資料與備份</h2><Database size={18}/></div><p>備份已儲存的教案、教材、課程、教學文件、筆記、分類及附件，不含憑證或草稿。請存於私人裝置。</p>
 {(import.meta.env.DEV||import.meta.env.MODE==='demo')?<p className="notice">測試站不連接私人資料，完整備份請於正式工作台使用。</p>:<><div className="lesson-actions"><button className="secondary" disabled={busy} onClick={()=>void load()}><RefreshCw size={16}/>更新使用量</button></div>{inventoryBusy&&<Skeleton variant="compact" label="讀取使用量…"/>}{i&&<div className="capacity-grid"><span>教案 {i.lessons.length} / 500</span><span>教材 {i.resources.length} / 500</span><span>教學文件 {i.planner.length} / 2500</span><span>附件 {i.files.length} / 500</span><span>筆記 {i.history.length} / 500</span><span>附件已使用 {mib(bytes)} / 250 MiB</span><progress max={250*1024*1024} value={bytes} aria-label="附件容量"/></div>}<div className="lesson-actions"><button className="primary" disabled={busy} onClick={()=>void run(async()=>{await exportBackup(setStatus);notify('已提出 ZIP 下載','info');})}><Download size={16}/>完整 ZIP 備份</button><button className="secondary" disabled={busy} onClick={()=>picker.current?.click()}><Upload size={16}/>選擇還原檔案</button><input ref={picker} hidden type="file" accept=".zip,application/zip" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void pick(f);}}/></div>{busy&&<div className="operation-progress"><PendingStatus immediate label={status||"處理中…"}/><progress aria-label="備份作業進行中"/></div>}<p className="small-note">接受本站未壓縮 ZIP v1～v3，PPTX 啟用時支援 v4；教師分析授權時支援 v5（320 MiB、JSON 48 MiB）。請勿重新壓縮。v3～v5 合併分類；還原新增副本，筆記匯入歷史，不覆蓋現有資料。先儲存草稿並停止其他裝置編輯。</p></>}
 {import.meta.env.MODE!=='demo'&&checked&&<div className="focus-card"><h3>備份已通過檢查</h3><p>教案 {checked.manifest.lessons.length}、教材 {checked.manifest.resources.length}、教學文件 {checked.manifest.planner.length}、附件 {checked.manifest.files.length}、筆記 {(checked.manifest.history?.length||0)+checked.manifest.notes.length}、{checked.manifest.version>=3?'分類選項 '+checked.manifest.categories?.length:'舊版備份（不含分類清單）'}</p>{checked.manifest.version===5&&<p>教師確認 {checked.manifest.topicReviews?.length||0} 筆；還原為歷史決策，須重新分析原檔才計入確認統計。</p>}<div className="lesson-actions"><button className="primary" disabled={busy} onClick={()=>void restore()}>確認匯入副本</button><button className="secondary" disabled={busy} onClick={()=>setChecked(null)}>取消</button></div></div>}
 {import.meta.env.MODE!=='demo'&&error&&<p className="lesson-error" role="alert">{error}</p>}{import.meta.env.MODE!=='demo'&&log.length>0&&<div><p>已確認還原 {log.length} 項。請核對各頁；最後失敗的請求也可能已成功。</p><button className="secondary" onClick={()=>downloadBlob(new Blob([log.join('\n')],{type:'text/plain'}),'restore-log.txt')}>下載還原紀錄</button></div>}
 </section>;
}
