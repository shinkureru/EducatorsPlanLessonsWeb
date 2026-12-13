import {AlertCircle} from 'lucide-react';
import EditDialog,{EditorMeta} from '../../EditDialog';
import {EditorTitleField,EditorBodyField} from '../../components/EditorFields';
import {CategoryTags} from '../../components/DocumentFields';
import EditorActions from '../../components/EditorActions';
import type {Draft} from '../../lessonApi';
type Props={active:boolean;quick:boolean;draft:Draft;busy:boolean;dirty:boolean;saved:string;error:string;notify:(s:string,kind?:'success'|'error'|'info')=>void;change:(k:keyof Pick<Draft,'title_md'|'body_md'|'category_md'|'tags_md'>,v:string)=>void;cancelEdit:()=>Promise<void>;save:(copy?:boolean)=>Promise<void>;open:(id:string)=>Promise<void>;remove:()=>Promise<void>};
// 教案編輯器只負責呈現；草稿、確認視窗與持久化由父層教案庫管理。
export default function LessonEditor({active,quick,draft,busy,dirty,saved,error,notify,change,cancelEdit,save,open,remove}:Props){
 // 快速模式不掛載正文編輯器，沿用同一草稿、確認與儲存契約。
 // 共用標題及正文元件保留原欄位標籤、草稿回呼與 ID 切換時重設編輯器的行為。
 return <EditDialog active={active} title={quick?'快速建立課程':draft.revision?'編輯教案':'新增教案'} busy={busy} onCancel={cancelEdit} actions={<EditorActions active={active} busy={busy} dirty={dirty} doc={draft} cancel={cancelEdit} save={()=>void save()} saveLabel="儲存教案" copy={()=>void save(true)} read={draft.revision>0?()=>void open(draft.id):undefined} remove={draft.revision>0?()=>void remove():undefined}/>}><div className="edit-dialog-content"><div className="section-heading"><h2>{quick?'快速建立課程':draft.revision?'編輯教案':'新增教案'}</h2><span role="status">{dirty?'尚未儲存':saved}</span></div>
 
 {error&&<div className="lesson-error" role="alert"><AlertCircle size={17}/>{error}</div>}
 <fieldset disabled={busy} className="lesson-fields"><EditorTitleField heading="教案標題" value={draft.title_md} onChange={v=>change('title_md',v)} label="教案標題" notify={notify}/>
 <EditorMeta><CategoryTags active={active} category={draft.category_md} tags={draft.tags_md} notify={notify} onCategory={v=>change('category_md',v)} onTags={v=>change('tags_md',v)} heading="標籤（每行一個）"/>
 </EditorMeta>{quick?<p className="small-note">只需標題即可建立；儲存後可關聯簡報及教材，正文可日後補充。</p>:<EditorBodyField key={draft.id+'-body'} heading="教案內容" active={active} value={draft.body_md} onChange={v=>change('body_md',v)} label="教案內容" notify={notify} storageLabel={dirty?'尚未儲存':saved}/>}</fieldset>
 </div></EditDialog>;
}
