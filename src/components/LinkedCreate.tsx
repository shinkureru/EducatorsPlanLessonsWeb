import {useEffect,useRef} from 'react';
export type LinkedCreate={path:'/resources'|'/worksheets';lessonId:string};
export function useLinkedCreate(active:boolean,request:LinkedCreate|null,blocked:boolean,start:()=>void,notify:(s:string,kind:'info')=>void){
 const handled=useRef<LinkedCreate|null>(null);
 // Process once per navigation request, not per render. A blocked request is explicit, never auto-replayed.
 useEffect(()=>{if(!request){handled.current=null;return;}if(!active||handled.current===request)return;handled.current=request;if(blocked){notify('保留目前草稿或操作；完成後可選擇建立關聯內容。','info');return;}start();});
}
export function LinkedCreatePending({request,blocked,start,clear}:{request:LinkedCreate;blocked:boolean;start:()=>void;clear:()=>void}){
 return <div className="section-heading linked-create-pending"><span>尚有關聯內容待建立</span><button type="button" className="secondary" disabled={blocked} onClick={start}>建立關聯{request.path==='/resources'?'教材':'學習單'}</button><button type="button" className="secondary" onClick={clear}>取消捷徑</button></div>;
}
