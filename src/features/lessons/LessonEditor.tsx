import {Save,Copy,RefreshCw,Trash2,AlertCircle} from 'lucide-react';
import EditDialog,{EditorMore,EditorMeta} from '../../EditDialog';
import MarkdownEditor from '../../MarkdownEditor';
import DocumentActions from '../../DocumentActions';
import {PendingStatus} from '../../LoadingFeedback';
import type {Draft} from '../../lessonApi';
type Props={active:boolean;draft:Draft;busy:boolean;dirty:boolean;saved:string;error:string;notify:(s:string,kind?:'success'|'error'|'info')=>void;change:(k:keyof Pick<Draft,'title_md'|'body_md'|'category_md'|'tags_md'>,v:string)=>void;cancelEdit:()=>Promise<void>;save:(copy?:boolean)=>Promise<void>;open:(id:string)=>Promise<void>;remove:()=>Promise<void>};
// View only: the collection retains all draft, confirmation and persistence state.
export default function LessonEditor({active,draft,busy,dirty,saved,error,notify,change,cancelEdit,save,open,remove}:Props){
 return <EditDialog active={active} title={draft.revision?'編輯教案':'新增教案'} busy={busy} onCancel={cancelEdit} actions={<div className="lesson-actions" aria-busy={busy}>{busy&&<PendingStatus label="處理中…"/>}<button className="secondary" disabled={busy} onClick={cancelEdit}>取消編輯</button><button className="primary" disabled={busy||!dirty} onClick={()=>void save()}><Save size={16}/>儲存教案</button><EditorMore busy={busy}><DocumentActions doc={draft} disabled={busy} allowPrint={false}/><button className="secondary" disabled={busy} onClick={()=>void save(true)}><Copy size={16}/>另存副本</button>{draft.revision>0&&<><button className="secondary" disabled={busy} onClick={()=>void open(draft.id)}><RefreshCw size={16}/>重新讀取</button><button className="secondary danger" disabled={busy} onClick={()=>void remove()}><Trash2 size={16}/>刪除</button></>}</EditorMore></div>}><div className="edit-dialog-content"><div className="section-heading"><h2>{draft.revision?'編輯教案':'新增教案'}</h2><span role="status">{dirty?'尚未儲存':saved}</span></div>
 
 {error&&<div className="lesson-error" role="alert"><AlertCircle size={17}/>{error}</div>}
 <fieldset disabled={busy} className="lesson-fields"><div className="compact-editor"><h3>教案標題</h3><MarkdownEditor key={draft.id+'-title'} value={draft.title_md} onChange={v=>change('title_md',v)} label="教案標題" maxBytes={512} notify={notify} storageLabel={dirty?'尚未儲存':saved}/></div>
 <EditorMeta><div className="lesson-meta"><div className="compact-editor"><h3>分類</h3><MarkdownEditor key={draft.id+'-cat'} value={draft.category_md} onChange={v=>change('category_md',v)} label="分類 Markdown" maxBytes={512} notify={notify} storageLabel={dirty?'尚未儲存':saved}/></div><div className="compact-editor"><h3>標籤（每行一個）</h3><MarkdownEditor key={draft.id+'-tags'} value={draft.tags_md} onChange={v=>change('tags_md',v)} label="標籤 Markdown" maxBytes={2048} notify={notify} storageLabel={dirty?'尚未儲存':saved}/></div></div>
 </EditorMeta><h3>教案內容</h3><MarkdownEditor key={draft.id+'-body'} value={draft.body_md} onChange={v=>change('body_md',v)} label="教案內容" notify={notify} storageLabel={dirty?'尚未儲存':saved}/></fieldset>
 </div></EditDialog>;
}
