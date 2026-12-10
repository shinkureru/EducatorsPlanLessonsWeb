import {useRef} from 'react';
import {Upload,Download,Link2,FileText,Trash2} from 'lucide-react';
import {EditorTitleField,EditorBodyField} from '../../components/EditorFields';
import FavoriteToggle from '../../components/FavoriteToggle';
import {CategoryTags,LinkedLesson} from '../../components/DocumentFields';
import EditDialog,{EditorMeta} from '../../EditDialog';
import EditorActions from '../../components/EditorActions';
import {demo} from '../../demoMode';
import {PPTX_MEDIA_TYPE} from '../../lib/attachmentPolicy.mjs';
import type {Kind,Resource,Attachment} from '../../resourceApi';
import type {Summary} from '../../lessonApi';
// 父層傳入資料及操作函式；此元件只呈現欄位，不直接發送 API。
type Props={presentation?:boolean;pptxUpload:boolean;pptxDownload:boolean;active:boolean;kind:Kind;draft:Resource;busy:boolean;dirty:boolean;error:string;notify:(s:string,kind?:'success'|'error'|'info')=>void;change:(p:Partial<Resource>)=>void;cancelEdit:()=>Promise<void>;save:()=>Promise<void>;open:(id:string)=>Promise<void>;remove:()=>Promise<void>;safe:(v:string)=>string;optionsBusy:boolean;lessons:Summary[];lessonPage:number;lessonMore:boolean;previousLessons:()=>void;nextLessons:()=>void;keep:boolean;setKeep:(v:boolean)=>void;attachments:Attachment[];upload:(f:File)=>Promise<void>;deleteFile:(id:string)=>Promise<void>;download:(f:Attachment)=>Promise<void>};
// 教材、影片及簡報共用浮窗；簡報僅調整欄位名稱及用途。
export default function ResourceEditor({presentation=false,pptxUpload,pptxDownload,active,kind,draft,busy,dirty,error,notify,change,cancelEdit,save,open,remove,safe,optionsBusy,lessons,lessonPage,lessonMore,previousLessons,nextLessons,keep,setKeep,attachments,upload,deleteFile,download}:Props){
 // 原生檔案選擇器由按鈕開啟；可選格式取決於授權能力。
 const picker=useRef<HTMLInputElement>(null),name=presentation?'簡報':kind==='film'?'短片':'教材';
 // 共用標題及正文元件保留原欄位標籤、草稿回呼與 ID 切換時重設編輯器的行為。
 return <EditDialog active={active} title={(draft.revision?'編輯':'新增')+name} busy={busy} onCancel={cancelEdit} actions={<EditorActions active={active} busy={busy} dirty={dirty} doc={draft} cancel={cancelEdit} save={()=>void save()} read={draft.revision>0?()=>void open(draft.id):undefined} remove={draft.revision>0?()=>void remove():undefined}/>}><div className="edit-dialog-content"><div className="section-heading"><h2>{(draft.revision?'編輯':'新增')+(presentation?'簡報':'教材')}</h2><FavoriteToggle pressed={draft.favorite===1} disabled={busy} onToggle={()=>change({favorite:draft.favorite?0:1})}/><span role="status">{dirty?'尚未儲存':demo?'展示模式':'已儲存或讀取'}{!draft.revision&&draft.lesson_id?' · 已選擇關聯教案':''}</span></div>
 {error&&<p role="alert" className="lesson-error">{error}</p>}
 <fieldset disabled={busy} className="lesson-fields"><EditorTitleField value={draft.title_md} onChange={v=>change({title_md:v})} label={presentation?"簡報標題":"教材標題"} notify={notify}/><EditorMeta><CategoryTags active={active} category={draft.category_md} tags={draft.tags_md} notify={notify} onCategory={v=>change({category_md:v})} onTags={v=>change({tags_md:v})} label={presentation?"簡報標籤":"教材標籤"}/>
 <label className="resource-control">{presentation?'簡報原始連結（HTTPS）':'來源網址（HTTPS）'}<input type="url" value={draft.url} maxLength={2048} onChange={e=>change({url:e.target.value})} placeholder="https://…"/></label>{safe(draft.url)&&<a className="secondary external-link" href={safe(draft.url)} target="_blank" rel="noopener noreferrer"><Link2 size={16}/>開啟原始來源</a>}
 <LinkedLesson value={draft.lesson_id} onChange={v=>change({lesson_id:v})} busy={optionsBusy} lessons={lessons} page={lessonPage} more={lessonMore} previous={previousLessons} next={nextLessons}/>
 </EditorMeta><EditorBodyField key={draft.id+'body_md'} heading={presentation?'使用說明與版本備註':kind==='film'?'影片、作文題目與引導問題':'教材內容及使用說明'} active={active} value={draft.body_md} onChange={v=>change({body_md:v})} label={presentation?"簡報備註":"教材內容"} notify={notify} storageLabel={dirty?'尚未儲存':demo?'展示模式':'已儲存'}/>
 <div className="section-heading"><h3>附件</h3><span>每檔 10 MiB</span></div><label className="keep-image"><input type="checkbox" checked={keep} onChange={e=>setKeep(e.target.checked)}/>保留原始圖片畫質</label><button className="secondary" type="button" disabled={!draft.revision||dirty} onClick={()=>picker.current?.click()}><Upload size={16}/>{pptxUpload?'上傳附件':'上傳圖片或 PDF'}</button><input ref={picker} hidden type="file" accept={"image/jpeg,image/png,image/webp,application/pdf"+(pptxUpload?",.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation":"")} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void upload(f);}}/><p className="small-note">先儲存教材再上傳；預設嘗試將圖片長邊限制在 1920px 並轉 WebP，僅在檔案較小時採用。PDF 不壓縮。{import.meta.env.MODE!=='demo'&&pptxUpload?' PPTX 僅供原檔下載，未開放播放或編輯。可上傳同名 PDF 備援，請核對版本。':''}</p>
 {attachments.map(f=><div className="attachment-row" key={f.id}><FileText size={17}/><span>{f.filename}<small>{(f.size_bytes/1024).toFixed(1)} KiB · {f.state==='ready'?'可下載':f.state}</small></span><button className="icon" type="button" disabled={f.state!=='ready'||import.meta.env.MODE!=='demo'&&f.media_type===PPTX_MEDIA_TYPE&&!pptxDownload} aria-label={'下載 '+f.filename} onClick={()=>void download(f)}><Download size={17}/></button><button className="icon danger" type="button" aria-label={'刪除 '+f.filename} onClick={()=>void deleteFile(f.id)}><Trash2 size={17}/></button></div>)}</fieldset></div></EditDialog>;
}
