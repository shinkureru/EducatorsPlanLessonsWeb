import MarkdownEditor from '../MarkdownEditor';
import {PlainField} from './DocumentFields';
import {TEXT_LIMITS} from '../lib/documentFields.mjs';
type FieldProps={heading?:string;label:string;value:string;onChange:(v:string)=>void;notify:(s:string,kind?:'success'|'error'|'info')=>void};
// 只在教案、教材或規劃編輯器載入後使用；原 DOM、標籤與 UTF-8 上限維持不變。
export function EditorTitleField({heading='標題',label,value,onChange,notify}:FieldProps){
 return <div className="compact-editor"><h3>{heading}</h3><PlainField label={label} value={value} onChange={onChange} maxBytes={TEXT_LIMITS.title_md} notify={notify}/></div>;
}
// 正文保留完整 Markdown 編輯與預覽；父層以草稿 ID 為 key，避免切換文件時沿用編輯狀態。
export function EditorBodyField({heading,active,storageLabel,...field}:FieldProps&{heading:string;active:boolean;storageLabel:string}){
 return <><h3>{heading}</h3><MarkdownEditor {...field} active={active} maxBytes={TEXT_LIMITS.body_md} storageLabel={storageLabel}/></>;
}
