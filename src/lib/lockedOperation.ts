import type {RefObject} from 'react';
import {explainOperation} from '../apiClient';
export async function lockedOperation(lock:RefObject<boolean>,setBusy:(v:boolean)=>void,setError:(v:string)=>void,describe:(e:unknown)=>string,fn:()=>Promise<void>){
 if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await fn();}catch(e){setError(explainOperation(e,describe(e)));}finally{lock.current=false;setBusy(false);}
}
