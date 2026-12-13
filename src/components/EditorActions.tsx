import type {ReactNode} from 'react';
import {Save} from 'lucide-react';
import EditDialog,{EditorMore} from '../EditDialog';
import {PendingStatus} from '../LoadingFeedback';
import {DocumentMenu} from '../DocumentActions';
import type {Doc} from '../DocumentActions';
// 共用編輯動作，忙碌時禁止重複提交，未修改時禁止儲存。
export default function EditorActions({active,busy,dirty,doc,saveLabel='儲存',cancel,save,copy,read,remove,children}:{active:boolean;busy:boolean;dirty:boolean;doc:Doc;saveLabel?:string;cancel:()=>void;save:()=>void;copy?:()=>void;read?:()=>void;remove?:()=>void;children?:ReactNode}){
 return <div className="lesson-actions" aria-busy={busy}>{busy&&<PendingStatus label="處理中…"/>}<button className="secondary" disabled={busy} onClick={cancel}>取消編輯</button><button className="primary" disabled={busy||!dirty} onClick={save}><Save size={16}/>{saveLabel}</button><EditorMore active={active} busy={busy}><DocumentMenu editor doc={doc} busy={busy} copy={copy} read={read} remove={remove}/>{children}</EditorMore></div>;
}

// 三庫共用編輯浮窗外框與版本操作；原欄位、草稿與資料讀寫仍由各庫負責。
export function EditorFrame({active,busy,dirty,doc,title,heading=title,status,headingActions,error,errorIcon,saveLabel,cancel,save,copy,open,remove,actions,children}:{active:boolean;busy:boolean;dirty:boolean;doc:Doc&{id:string;revision:number};title:string;heading?:string;status:ReactNode;headingActions?:ReactNode;error:string;errorIcon?:ReactNode;saveLabel?:string;cancel:()=>void;save:()=>void;copy?:()=>void;open:(id:string)=>void;remove:()=>void;actions?:ReactNode;children:ReactNode}){
 return <EditDialog active={active} title={title} busy={busy} onCancel={cancel} actions={<EditorActions active={active} busy={busy} dirty={dirty} doc={doc} cancel={cancel} save={save} saveLabel={saveLabel} copy={copy} read={doc.revision>0?()=>open(doc.id):undefined} remove={doc.revision>0?remove:undefined}>{actions}</EditorActions>}><div className="edit-dialog-content"><div className="section-heading"><h2>{heading}</h2>{headingActions}<span role="status">{status}</span></div>{error&&(errorIcon?<div className="lesson-error" role="alert">{errorIcon}{error}</div>:<p role="alert" className="lesson-error">{error}</p>)}<fieldset disabled={busy} className="lesson-fields">{children}</fieldset></div></EditDialog>;
}
