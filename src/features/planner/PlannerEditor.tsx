import {BookOpen,Clipboard} from 'lucide-react';
import MarkdownEditor from '../../MarkdownEditor';
import {PlainField,CategoryTags,LinkedLesson} from '../../components/DocumentFields';
import EditDialog,{EditorMeta} from '../../EditDialog';
import EditorActions from '../../components/EditorActions';
import {demo} from '../../demoMode';
import type {Kind,Entry} from '../../plannerApi';
import type {Summary} from '../../lessonApi';
type Props={active:boolean;kind:Kind;label:string;draft:Entry;busy:boolean;dirty:boolean;error:string;notify:(s:string,kind?:'success'|'error'|'info')=>void;change:(v:Partial<Entry>)=>void;cancelEdit:()=>Promise<void>;save:(copy?:boolean)=>Promise<void>;open:(id:string)=>Promise<void>;remove:()=>Promise<void>;useTemplate:()=>Promise<void>;copyPrompt:()=>Promise<void>;optionsBusy:boolean;lessons:Summary[];lessonError:string;lp:number;lm:boolean;previousLessons:()=>void;nextLessons:()=>void};
// Presentation only: Planner owns drafts, dates, linked lessons, confirmations and persistence.
export default function PlannerEditor({active,kind,label,draft,busy,dirty,error,notify,change,cancelEdit,save,open,remove,useTemplate,copyPrompt,optionsBusy,lessons,lessonError,lp,lm,previousLessons,nextLessons}:Props){
 const calendar=kind==='calendar';
 return <EditDialog active={active} title={(draft.revision?'編輯':'新增')+label} busy={busy} onCancel={cancelEdit} actions={<EditorActions active={active} busy={busy} dirty={dirty} doc={draft} cancel={cancelEdit} save={()=>void save()} copy={()=>void save(true)} read={draft.revision>0?()=>void open(draft.id):undefined} remove={draft.revision>0?()=>void remove():undefined}>{kind==='template'&&<button className="secondary" disabled={busy||dirty||!draft.revision} onClick={()=>void useTemplate()}><BookOpen size={16}/>套用至新教案</button>}{kind==='idea'&&<button className="secondary" disabled={busy} onClick={()=>void copyPrompt()}><Clipboard size={16}/>複製內容至 GPT</button>}</EditorActions>}><div className="edit-dialog-content"><div className="section-heading"><h2>{draft.revision?'編輯':'新增'}{label}</h2><span role="status">{dirty?'尚未儲存':demo?'展示模式':'已讀取或儲存'}{!draft.revision&&draft.lesson_id?' · 已選擇關聯教案':''}</span></div>
 {error&&<p role="alert" className="lesson-error">{error}</p>}
 <fieldset disabled={busy} className="lesson-fields"><div className="compact-editor"><h3>標題</h3><PlainField value={draft.title_md} onChange={v=>change({title_md:v})} label={label+'標題'} maxBytes={512} notify={notify}/></div>
 <EditorMeta>{calendar&&<div className="calendar-fields"><label className="resource-control">日期<input type="date" min="2000-01-01" max="2099-12-31" value={draft.scheduled_date||''} onChange={e=>change({scheduled_date:e.target.value||null})}/></label><label className="resource-control">開始<input type="time" value={draft.start_time||''} onChange={e=>change({start_time:e.target.value||null})}/></label><label className="resource-control">結束<input type="time" value={draft.end_time||''} onChange={e=>change({end_time:e.target.value||null})}/></label></div>}
 <CategoryTags active={active} category={draft.category_md} tags={draft.tags_md} notify={notify} onCategory={v=>change({category_md:v})} onTags={v=>change({tags_md:v})}/>
 <label className="resource-control">狀態<select value={draft.status} onChange={e=>change({status:e.target.value==='done'?'done':'planned'})}><option value="planned">待處理</option><option value="done">已完成</option></select></label>
 <LinkedLesson value={draft.lesson_id} onChange={v=>change({lesson_id:v})} busy={optionsBusy} lessons={lessons} page={lp} more={lm} previous={previousLessons} next={nextLessons} error={lessonError}/>
 </EditorMeta><h3>內容</h3><MarkdownEditor active={active} key={draft.id+'body_md'} value={draft.body_md} onChange={v=>change({body_md:v})} label={label+'內容'} notify={notify} maxBytes={262144} storageLabel={dirty?'尚未儲存':demo?'展示模式':'已儲存'}/></fieldset></div></EditDialog>;
}
