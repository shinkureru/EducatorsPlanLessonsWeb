import {useEffect,useRef,useState} from 'react';
import {downloadBlob} from './download';
// 只匯入版本欄位，避免診斷 chunk 保留完整套件 metadata。
import {version} from '../../package.json';
import {staging} from '../demoMode';
// 兩種診斷共用可取消的生命週期及限定欄位報告；卸載時取消量測。
export function useStagingMeasurement<T>(filename:string){
 const controller=useRef<AbortController|null>(null),[progress,setProgress]=useState(''),[report,setReport]=useState<(T&{version:string;recordedAt:string})|null>(null),[error,setError]=useState('');
 useEffect(()=>()=>controller.current?.abort(),[]);
 // 單次量測鎖與逾時控制；成功才產生包含版本及時間的報告。
 async function run(task:(signal:AbortSignal,progress:(s:string)=>void)=>Promise<T>,message:(e:unknown,aborted:boolean)=>string,timeout?:number){
  if(!staging||controller.current)return;
  const ac=new AbortController();controller.current=ac;setError('');setReport(null);setProgress('準備量測…');
  const timer=timeout?setTimeout(()=>ac.abort(),timeout):undefined;
  try{const data=await task(ac.signal,setProgress);ac.signal.throwIfAborted();setReport({...data,version,recordedAt:new Date().toISOString()});}
  catch(e){setError(message(e,ac.signal.aborted));}finally{clearTimeout(timer);controller.current=null;setProgress('');}
 }
 return {progress,report,error,run,cancel:()=>controller.current?.abort(),exportReport:()=>downloadBlob(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),filename)};
}
