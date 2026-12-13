import type {ReactNode} from 'react';
// 四庫共用已儲存文件的列結構；選取狀態、操作鎖、紀錄 ID 與原本的焦點恢復契約不變。
// 工作空間捷徑沒有選取狀態與圖示；沿用同一列及原紀錄 ID，不讀寫資料。
export default function CollectionRow({id,selected,busy,open,icon,title,detail,excerpt,trailing}:{id:string;selected?:boolean;busy?:boolean;open:(id:string)=>void|Promise<void>;icon?:ReactNode;title:string;detail:ReactNode;excerpt?:string;trailing?:ReactNode}){
 return <button type="button" className={'lesson-row '+(selected?'selected':'')} aria-pressed={selected} data-record-id={id} disabled={busy} onClick={()=>void open(id)}>{icon}<span className="lesson-row-text"><span className="row-title">{title}</span><small>{detail}</small>{excerpt!==undefined&&<small className="note-excerpt">{excerpt}</small>}</span>{trailing}</button>;
}
