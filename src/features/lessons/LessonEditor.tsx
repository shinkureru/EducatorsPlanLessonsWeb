import {AlertCircle} from 'lucide-react';
import EditDialog,{EditorMeta} from '../../EditDialog';
import MarkdownEditor from '../../MarkdownEditor';
import {PlainField,CategoryTags} from '../../components/DocumentFields';
import EditorActions from '../../components/EditorActions';
import type {Draft} from '../../lessonApi';
type Props={active:boolean;draft:Draft;busy:boolean;dirty:boolean;saved:string;error:string;notify:(s:string,kind?:'success'|'error'|'info')=>void;change:(k:keyof Pick<Draft,'title_md'|'body_md'|'category_md'|'tags_md'>,v:string)=>void;cancelEdit:()=>Promise<void>;save:(copy?:boolean)=>Promise<void>;open:(id:string)=>Promise<void>;remove:()=>Promise<void>};
// View only: the collection retains all draft, confirmation and persistence state.
export default function LessonEditor({active,draft,busy,dirty,saved,error,notify,change,cancelEdit,save,open,remove}:Props){
 return <EditDialog active={active} title={draft.revision?'編輯教案':'新增教案'} busy={busy} onCancel={cancelEdit} actions={<EditorActions active={active} busy={busy} dirty={dirty} doc={draft} cancel={cancelEdit} save={()=>void save()} saveLabel="儲存教案" copy={()=>void save(true)} read={draft.revision>0?()=>void open(draft.id):undefined} remove={draft.revision>0?()=>void remove():undefined}/>}}><div className="edit-dialog-content"><div className="section-heading"><h2>{draft.revision?'編輯教案':'新增教案'}</h2><span role="status">{dirty?'尚未儲存':saved}</span></div>
 
 {error&&<div className="lesson-error" role="alert"><AlertCircle size={17}/>{error}</div>}
 <fieldset disabled={busy} className="lesson-fields"><div className="compact-editor"><h3>教案標題</h3><PlainField value={draft.title_md} onChange={v=>change('title_md',v)} label="教案標題" maxBytes={512} notify={notify}/></div>
 <EditorMeta><CategoryTags active={active} category={draft.category_md} tags={draft.tags_md} notify={notify} onCategory={v=>change('category_md',v)} onTags={v=>change('tags_md',v)} heading="標籤（每行一個）"/>
 </EditorMeta><h3>教案內容</h3><MarkdownEditor active={active} key={draft.id+'-body'} value={draft.body_md} onChange={v=>change('body_md',v)} label="教案內容" notify={notify} storageLabel={dirty?'尚未儲存':saved}/></fieldset>
 </div></EditDialog>;
}
