import EditDialog from '../../EditDialog';
import MarkdownEditor from '../../MarkdownEditor';
import {PendingStatus} from '../../LoadingFeedback';
import type {HistoryNote} from '../../workspaceApi';
type Props={active:boolean;draft:HistoryNote;busy:boolean;dirty:boolean;error:string;label:string;notify:(s:string,kind?:'success'|'error'|'info')=>void;onCancel:()=>void;onSave:()=>void;onChange:(value:string)=>void};
// Only loaded when a note is created, edited or duplicated. The collection owns the draft.
export default function NoteEditor({active,draft,busy,dirty,error,label,notify,onCancel,onSave,onChange}:Props){
 return <EditDialog active={active} title={draft.revision?'編輯筆記':'新增筆記'} busy={busy} onCancel={onCancel} actions={<div className="lesson-actions" aria-busy={busy}>{busy&&<PendingStatus label="儲存筆記…"/>}<button className="secondary" disabled={busy} onClick={onCancel}>取消編輯</button><button className="primary" disabled={busy||!dirty||!draft.body_md.trim()} onClick={onSave}>儲存筆記</button><span role="status">{dirty?'尚未儲存':draft.revision?'已儲存':'新筆記'}</span></div>}><div className="edit-dialog-content">{error&&<p role="alert" className="lesson-error">{error}</p>}<fieldset disabled={busy} className="lesson-fields"><MarkdownEditor active={active} key={draft.id} label={label} value={draft.body_md} onChange={onChange} notify={notify} storageLabel={dirty?'尚未儲存':'筆記內容'}/></fieldset></div></EditDialog>;
}
