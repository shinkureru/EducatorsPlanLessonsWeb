import {useEffect,useState} from 'react';
import {demo,publicDemo} from './demoMode';
type Status={label:string;detail:string};
export function useCloudStatus():Status {
 const [status,setStatus]=useState<Status>({label:'連線確認中',detail:'正在確認工作台身分'});
 useEffect(()=>{
  if(demo){setStatus({label:publicDemo?'公開測試站':'本機預覽',detail:'僅使用虛構資料，重新整理即重置'});return;}
  const controller=new AbortController();
  let active=true;
  const timer=setTimeout(()=>controller.abort(),8000);
  async function check(){
   try{
    const response=await fetch('/api/session',{credentials:'same-origin',cache:'no-store',signal:controller.signal,redirect:'error'});
    if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw new Error('unavailable');
    const body=await response.json();
    if(body.authenticated!==true)throw new Error('unauthenticated');
    if(active)setStatus({label:'已驗證登入',detail:'Google Access 已通過；教案庫支援雲端儲存'});
   }catch{if(active&&!controller.signal.aborted)setStatus({label:'尚未連線',detail:'無法確認雲端身分；僅展示'});}
   finally{clearTimeout(timer);if(active&&controller.signal.aborted)setStatus({label:'連線未確認',detail:'請重新整理頁面確認登入狀態'});}
  }
  void check();return()=>{active=false;clearTimeout(timer);controller.abort();};
 },[]);
 return status;
}
