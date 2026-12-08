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
export default function BackupPanel({active,notify}:{active:boolean;notify:(s:string,kind?:'success'|'error'|'info')=>void}){
 const ask=useConfirm();
 const [i,setI]=useState<Inventory|null>(null),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[checked,setChecked]=useState<Checked|null>(null),[log,setLog]=useState<string[]>([]);
 const [inventoryBusy,setInventoryBusy]=useState(false);
 const picker=useRef<HTMLInputElement>(null),lock=useRef(false);
 async function load(){if(import.meta.env.DEV||import.meta.env.MODE==='demo')return;setInventoryBusy(true);try{setI(await workspaceApi.inventory());}catch{setError('無法確認雲端容量，請重新讀取。');}finally{setInventoryBusy(false);}}
 useEffect(()=>{if(active&&!demo&&!lock.current)void load();},[active]);
 useEffect(()=>{if(!busy)return;const f=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',f);return()=>window.removeEventListener('beforeunload',f);},[busy]);
 async function run(fn:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError('');setStatus('處理中…');try{await fn();}catch(e){const code=e instanceof Error?e.message:'';setError(code==='pptx_restore_disabled'?'本工作台尚未啟用 PPTX 備份還原，未開始寫入。':code==='pptx_backup_disabled'?'目前無法讀取 PPTX 原檔，未產生備份。':code==='restore_category_quota'?'分類合併後將超過 100 個，未開始寫入。請先調整分類清單。':code==='restore_quota'?'還原將超過容量或筆數上限，未開始寫入。':code==='workspace_changed'?'備份期間資料有變更，未產生檔案。請停止其他裝置編輯後重試。':code==='incomplete_attachments'?'仍有未完成或失敗的附件，請先到教材庫處理。':'操作未完整確認。請檢查網路、備份格式、附件狀態與容量；還原可能已寫入部分資料，請先核對紀錄，不要直接重跑。');}finally{lock.current=false;setBusy(false);setStatus('');}}
 async function pick(f:File){setChecked(null);setLog([]);await run(async()=>{if(f.size>ZIP_LIMIT)throw Error('archive_limit');setChecked(await inspectBackup(f,setStatus));});}
 async function restore(){if(!checked||lock.current||!await ask({title:'匯入備份？',message:checked.manifest.version>=3?'先合併分類（保留原有選項、同名去重），再建立文件副本，不會覆蓋文章。若中斷可能留下已合併分類或部分副本。':'將建立新副本，不會覆蓋現有資料。如果中斷，可能留下部分副本。',confirmLabel:'開始匯入'}))return;const source=checked;setChecked(null);setLog([]);await run(async()=>{const n=await restoreBackup(source,setStatus,s=>setLog(old=>[...old,s]));notify('已還原 '+n+' 項');await load();});}
 const bytes=i?.files.reduce((a,f)=>a+f.size_bytes,0)||0;
 return <section className="glass-section backup-panel"><div className="section-heading"><h2>資料與備份</h2><Database size={18}/></div><p>備份已儲存的教案、教材、課程、教學文件、筆記、分類及附件，不含憑證或草稿。請存於私人裝置。</p>
 {(import.meta.env.DEV||import.meta.env.MODE==='demo')?<p className="notice">測試站不連接私人資料，完整備份請於正式工作台使用。</p>:<><div className="lesson-actions"><button className="secondary" disabled={busy} onClick={()=>void load()}><RefreshCw size={16}/>更新使用量</button></div>{inventoryBusy&&<Skeleton variant="compact" label="讀取使用量…"/>}{i&&<div className="capacity-grid"><span>教案 {i.lessons.length} / 500</span><span>教材 {i.resources.length} / 500</span><span>教學文件 {i.planner.length} / 2500</span><span>附件 {i.files.length} / 500</span><span>筆記 {i.history.length} / 500</span><span>附件已使用 {mib(bytes)} / 250 MiB</span><progress max={250*1024*1024} value={bytes} aria-label="附件容量"/></div>}<p className="small-note">顯示工作台的資料及附件使用量。</p><div className="lesson-actions"><button className="primary" disabled={busy} onClick={()=>void run(async()=>{await exportBackup(setStatus);notify('已提出 ZIP 下載','info');})}><Download size={16}/>完整 ZIP 備份</button><button className="secondary" disabled={busy} onClick={()=>picker.current?.click()}><Upload size={16}/>選擇還原檔案</button><input ref={picker} hidden type="file" accept=".zip,application/zip" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void pick(f);}}/></div>{busy&&<div className="operation-progress"><PendingStatus immediate label={status||"處理中…"}/><progress aria-label="備份作業進行中"/></div>}<p className="small-note">接受本站未壓縮 ZIP v1～v3，PPTX 啟用時支援 v4（320 MiB、JSON 48 MiB）。請勿重新壓縮。v3／v4 合併分類；還原新增副本，筆記匯入歷史，不覆蓋現有資料。先儲存草稿並停止其他裝置編輯。</p></>}
 {import.meta.env.MODE!=='demo'&&checked&&<div className="focus-card"><h3>備份已通過檢查</h3><p>教案 {checked.manifest.lessons.length}、教材 {checked.manifest.resources.length}、教學文件 {checked.manifest.planner.length}、附件 {checked.manifest.files.length}、筆記 {(checked.manifest.history?.length||0)+checked.manifest.notes.length}、{checked.manifest.version>=3?'分類選項 '+checked.manifest.categories?.length:'舊版備份（不含分類清單）'}</p><div className="lesson-actions"><button className="primary" disabled={busy} onClick={()=>void restore()}>確認匯入副本</button><button className="secondary" disabled={busy} onClick={()=>setChecked(null)}>取消</button></div></div>}
 {import.meta.env.MODE!=='demo'&&error&&<p className="lesson-error" role="alert">{error}</p>}{import.meta.env.MODE!=='demo'&&log.length>0&&<div><p>已確認還原 {log.length} 項。請至各功能頁核對；最後一次失敗的請求也可能已成功。</p><button className="secondary" onClick={()=>downloadBlob(new Blob([log.join('\n')],{type:'text/plain'}),'restore-log.txt')}>下載還原紀錄</button></div>}
 </section>;
}
