import type {ReactNode} from 'react';
import {Save} from 'lucide-react';
import {EditorMore} from '../EditDialog';
import {PendingStatus} from '../LoadingFeedback';
import {DocumentMenu} from '../DocumentActions';
import type {Doc} from '../DocumentActions';
// 共用編輯動作，忙碌時禁止重複提交，未修改時禁止儲存。
export default function EditorActions({active,busy,dirty,doc,saveLabel='儲存',cancel,save,copy,read,remove,children}:{active:boolean;busy:boolean;dirty:boolean;doc:Doc;saveLabel?:string;cancel:()=>void;save:()=>void;copy?:()=>void;read?:()=>void;remove?:()=>void;children?:ReactNode}){
 return <div className="lesson-actions" aria-busy={busy}>{busy&&<PendingStatus label="處理中…"/>}<button className="secondary" disabled={busy} onClick={cancel}>取消編輯</button><button className="primary" disabled={busy||!dirty} onClick={save}><Save size={16}/>{saveLabel}</button><EditorMore active={active} busy={busy}><DocumentMenu editor doc={doc} busy={busy} copy={copy} read={read} remove={remove}/>{children}</EditorMore></div>;
}
