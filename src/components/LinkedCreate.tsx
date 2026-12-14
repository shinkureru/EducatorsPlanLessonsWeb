import {useEffect,useRef} from 'react';
// 有 ID 時開啟原資產；課程新增必須有 lessonId，素材庫明確要求 standalone 才建立無關聯草稿。
export type LinkedCreate={path:'/resources'|'/worksheets'|'/presentations'|'/calendar'|'/ideas'|'/films'|'/reflection'|'/templates'|'/notes';lessonId:string|undefined;resourceId?:string;standalone?:true};
// 每個導覽請求只處理一次，避免重複新增草稿。
export function useLinkedCreate(active:boolean,request:LinkedCreate|null,blocked:boolean,start:()=>void,notify:(s:string,kind:'info')=>void){
 const handled=useRef<LinkedCreate|null>(null);
 // 每個導覽請求只處理一次；受阻時明確提示，不自動重播。
 useEffect(()=>{if(!request){handled.current=null;return;}if(!active||handled.current===request)return;handled.current=request;if(blocked){notify('保留目前草稿或操作；完成後可選擇執行關聯捷徑。','info');return;}start();});
}
// 有草稿或忙碌時顯示待處理捷徑，由使用者決定是否繼續。
export function LinkedCreatePending({request,blocked,start,clear}:{request:LinkedCreate;blocked:boolean;start:()=>void;clear:()=>void}){
 return <div className="section-heading linked-create-pending"><span>{request.resourceId?'尚有關聯資產待開啟':request.standalone?'尚有素材待新增':'尚有關聯內容待建立'}</span><button type="button" className="secondary" disabled={blocked} onClick={start}>{request.resourceId?'開啟關聯資產':request.standalone?'新增素材':'建立關聯內容'}</button><button type="button" className="secondary" onClick={clear}>取消捷徑</button></div>;
}
